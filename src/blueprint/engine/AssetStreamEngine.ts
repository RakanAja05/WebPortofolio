import { TelemetryBus } from './TelemetryBus';
import { choreographyHelpers } from './choreography';
import type {
  BlueprintChunkModule,
  ChunkInstance,
  ChunkKey,
  ChunkSlot,
  ChunkTier,
  EngineSnapshot,
  SectionId,
} from './types';

type ChunkLoader = () => Promise<BlueprintChunkModule>;

const CHUNK_LOADERS: Record<ChunkKey, ChunkLoader> = {
  'sec00:c1': () => import('../chunks/bp-sec00-c1'),
  'sec00:c2': () => import('../chunks/bp-sec00-c2'),
  'sec01:c1': () => import('../chunks/bp-sec01-c1'),
  'sec01:c2': () => import('../chunks/bp-sec01-c2'),
  'sec02:c1': () => import('../chunks/bp-sec02-c1'),
  'sec02:c2': () => import('../chunks/bp-sec02-c2'),
  'sec03:c1': () => import('../chunks/bp-sec03-c1'),
  'sec03:c2': () => import('../chunks/bp-sec03-c2'),
  'sec04:c1': () => import('../chunks/bp-sec04-c1'),
  'sec04:c2': () => import('../chunks/bp-sec04-c2'),
};

const ALL_SECTIONS: SectionId[] = ['sec00', 'sec01', 'sec02', 'sec03', 'sec04'];

interface NetworkInfoLike {
  saveData?: boolean;
}

interface StreamCacheEntry {
  bytes: number;
  durationMs: number;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error('Aborted'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error('Aborted'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function scheduleIdle(cb: () => void): number {
  const win = window as Window & {
    requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    return win.requestIdleCallback(cb, { timeout: 650 });
  }
  return window.setTimeout(cb, 120);
}

export class AssetStreamEngine {
  public readonly bus: TelemetryBus;

  private readonly reducedMotion: boolean;
  private readonly sectionElements = new Map<SectionId, HTMLElement>();
  private readonly moduleRegistry = new Map<ChunkKey, BlueprintChunkModule>();
  private readonly byteSizeRegistry = new Map<ChunkKey, number>();
  private readonly streamCache = new Map<ChunkKey, StreamCacheEntry>();
  private readonly mountedInstances = new Map<ChunkKey, ChunkInstance>();
  private readonly inFlightLoads = new Map<ChunkKey, Promise<void>>();
  private readonly idleQueue: SectionId[] = [];
  private idlePumpScheduled = false;
  private runGeneration = 0;
  private replayAbortController: AbortController | null = null;
  private predictiveObserver: IntersectionObserver | null = null;
  private lifecycleObserver: IntersectionObserver | null = null;
  private visibilityMap = new Map<SectionId, boolean>();
  private initialized = false;

  constructor() {
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = (navigator as Navigator & { connection?: NetworkInfoLike }).connection;
    const initialSaveData = Boolean(conn?.saveData);
    const sectionEls = document.querySelectorAll<HTMLElement>('[data-bp-section]');
    sectionEls.forEach((el) => {
      const id = el.dataset.bpSection as SectionId | undefined;
      if (id && ALL_SECTIONS.includes(id)) {
        this.sectionElements.set(id, el);
      }
    });

    this.bus = new TelemetryBus(this.sectionElements.size > 0, initialSaveData);
  }

  public init(): void {
    if (this.initialized) {
      return;
    }
    this.initialized = true;

    const initialXRay = document.documentElement.getAttribute('data-xray') === 'true';
    this.bus.setGlobalFlags({ xrayMode: initialXRay });

    document.addEventListener('visibilitychange', () => {
      this.handleGlobalVisibility();
    });

    if (this.sectionElements.size === 0) {
      return;
    }

    this.measureAllChunk0Shells();

    if (this.bus.getSnapshot().saveDataMode) {
      for (const id of this.sectionElements.keys()) {
        this.bus.updateChunk(id, 'c2', { status: 'SKIPPED', bytes: 0, durationMs: 0 });
      }
    }

    this.setupObservers();
    this.bus.startFpsMonitor(this.reducedMotion);

    // Tier 1 (Critical Above-the-Fold): immediately fetch Hero Chunk 1
    if (this.sectionElements.has('sec00')) {
      void this.loadAndMountChunk('sec00', 'c1', 'CRITICAL').then(() => {
        this.enqueueIdleChunk2('sec00');
      });
    }
  }

  public subscribe(listener: (snapshot: EngineSnapshot) => void): () => void {
    return this.bus.subscribe(listener);
  }

  public toggleXRay(force?: boolean): boolean {
    const next = typeof force === 'boolean' ? force : !this.bus.getSnapshot().xrayMode;
    document.documentElement.setAttribute('data-xray', next ? 'true' : 'false');
    this.bus.setGlobalFlags({ xrayMode: next });

    const headerBtn = document.getElementById('xray-toggle');
    if (headerBtn) {
      headerBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
      headerBtn.classList.toggle('is-active', next);
    }

    this.syncAllXRayTags();
    return next;
  }

  public toggleSaveData(force?: boolean): boolean {
    const next = typeof force === 'boolean' ? force : !this.bus.getSnapshot().saveDataMode;
    this.bus.setGlobalFlags({ saveDataMode: next });

    if (next) {
      this.idleQueue.length = 0;
      for (const id of this.sectionElements.keys()) {
        const key: ChunkKey = `${id}:c2`;
        this.unmountChunk(key);
        this.streamCache.delete(key);
        this.bus.updateChunk(id, 'c2', { status: 'SKIPPED', bytes: 0, durationMs: 0 });
      }
    } else {
      for (const id of this.sectionElements.keys()) {
        const sec = this.bus.getSnapshot().sections[id];
        if (sec.c1.status === 'CACHED') {
          this.bus.updateChunk(id, 'c2', { status: 'IDLE', bytes: 0, durationMs: 0 });
          this.enqueueIdleChunk2(id);
        }
      }
    }

    this.syncAllXRayTags();
    return next;
  }

  public async replaySlow3G(): Promise<void> {
    if (this.sectionElements.size === 0) {
      return;
    }

    this.runGeneration++;
    const currentGen = this.runGeneration;
    this.replayAbortController?.abort();
    this.replayAbortController = new AbortController();
    const { signal } = this.replayAbortController;

    this.idleQueue.length = 0;
    this.inFlightLoads.clear();
    for (const key of Array.from(this.mountedInstances.keys())) {
      this.unmountChunk(key);
    }
    this.streamCache.clear();

    const saveData = this.bus.getSnapshot().saveDataMode;
    this.bus.resetChunksForReplay(saveData);
    this.bus.setGlobalFlags({
      replayingSlow3G: true,
      replayProgressText: 'SLOW 3G // RESET TO C0 STATIC SHELLS...',
    });
    this.syncAllXRayTags();

    try {
      await sleep(260, signal);

      const orderedIds = ALL_SECTIONS.filter((id) => this.sectionElements.has(id));
      for (const id of orderedIds) {
        if (this.runGeneration !== currentGen || signal.aborted) {
          return;
        }
        const tier: ChunkTier = id === 'sec00' ? 'CRITICAL' : 'PREDICTIVE';
        this.bus.setGlobalFlags({
          replayProgressText: `STREAMING ${id.toUpperCase()} :: C1 SCROLL CHOREOGRAPHY...`,
        });
        await this.streamChunkWithSlow3G(id, 'c1', tier, currentGen, signal);
      }

      if (!saveData) {
        for (const id of orderedIds) {
          if (this.runGeneration !== currentGen || signal.aborted) {
            return;
          }
          this.bus.setGlobalFlags({
            replayProgressText: `STREAMING ${id.toUpperCase()} :: C2 TELEMETRY & FX...`,
          });
          await this.streamChunkWithSlow3G(id, 'c2', 'IDLE', currentGen, signal);
        }
      }

      if (this.runGeneration === currentGen) {
        this.bus.setGlobalFlags({
          replayingSlow3G: false,
          replayProgressText: 'STREAM COMPLETE // ALL CHUNKS ACTIVE',
        });
      }
    } catch {
      if (this.runGeneration === currentGen) {
        this.bus.setGlobalFlags({
          replayingSlow3G: false,
          replayProgressText: '',
        });
      }
    }
  }

  private measureAllChunk0Shells(): void {
    const encoder = new TextEncoder();
    for (const [id, sectionEl] of this.sectionElements.entries()) {
      const c0Els = sectionEl.querySelectorAll<HTMLElement>('[data-bp-c0]');
      let bytes = 0;
      c0Els.forEach((el) => {
        bytes += encoder.encode(el.outerHTML).byteLength;
      });
      if (bytes === 0) {
        bytes = 640;
      }
      this.bus.updateChunk(id, 'c0', {
        status: 'CACHED',
        bytes,
        durationMs: 0,
        fromCache: true,
      });
    }
    this.syncAllXRayTags();
  }

  private setupObservers(): void {
    this.predictiveObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          const id = (entry.target as HTMLElement).dataset.bpSection as SectionId | undefined;
          if (!id) {
            continue;
          }
          const snap = this.bus.getSnapshot();
          if (snap.replayingSlow3G) {
            continue;
          }
          const secState = snap.sections[id];
          if (secState.c1.status === 'IDLE') {
            const tier: ChunkTier = id === 'sec00' ? 'CRITICAL' : 'PREDICTIVE';
            void this.loadAndMountChunk(id, 'c1', tier).then(() => {
              this.enqueueIdleChunk2(id);
            });
          } else if (secState.c1.status === 'CACHED' && secState.c2.status === 'IDLE') {
            this.enqueueIdleChunk2(id);
          }
        }
      },
      {
        rootMargin: '400px 0px',
        threshold: 0,
      }
    );

    this.lifecycleObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.bpSection as SectionId | undefined;
          if (!id) {
            continue;
          }
          this.visibilityMap.set(id, entry.isIntersecting);
          this.applySectionLifecycle(id);
        }
      },
      {
        threshold: 0.04,
      }
    );

    for (const el of this.sectionElements.values()) {
      this.predictiveObserver.observe(el);
      this.lifecycleObserver.observe(el);
    }
  }

  private handleGlobalVisibility(): void {
    if (document.hidden) {
      this.bus.stopFpsMonitor();
    } else if (this.sectionElements.size > 0) {
      this.bus.startFpsMonitor(this.reducedMotion);
    }

    for (const id of this.sectionElements.keys()) {
      this.applySectionLifecycle(id);
    }
  }

  private applySectionLifecycle(id: SectionId): void {
    const inViewport = Boolean(this.visibilityMap.get(id));
    const shouldPlay = inViewport && !document.hidden && !this.reducedMotion;
    const lifecycle = shouldPlay ? 'PLAYING' : 'PAUSED';

    const c1 = this.mountedInstances.get(`${id}:c1`);
    const c2 = this.mountedInstances.get(`${id}:c2`);

    if (shouldPlay) {
      c1?.play();
      c2?.play();
    } else {
      c1?.pause();
      c2?.pause();
    }

    this.bus.updateSectionLifecycle(id, inViewport, lifecycle);
    this.syncSectionXRayTag(id);
  }

  private enqueueIdleChunk2(id: SectionId): void {
    if (this.bus.getSnapshot().saveDataMode || this.bus.getSnapshot().replayingSlow3G) {
      return;
    }
    const sec = this.bus.getSnapshot().sections[id];
    if (sec.c2.status !== 'IDLE') {
      return;
    }
    this.bus.updateChunk(id, 'c2', { status: 'QUEUED' });
    if (!this.idleQueue.includes(id)) {
      this.idleQueue.push(id);
    }
    this.pumpIdleQueue();
  }

  private pumpIdleQueue(): void {
    if (this.idlePumpScheduled || this.idleQueue.length === 0) {
      return;
    }
    this.idlePumpScheduled = true;
    scheduleIdle(() => {
      this.idlePumpScheduled = false;
      if (this.bus.getSnapshot().saveDataMode || this.bus.getSnapshot().replayingSlow3G) {
        this.idleQueue.length = 0;
        return;
      }
      const nextId = this.idleQueue.shift();
      if (!nextId) {
        return;
      }
      void this.loadAndMountChunk(nextId, 'c2', 'IDLE').finally(() => {
        if (this.idleQueue.length > 0) {
          this.pumpIdleQueue();
        }
      });
    });
  }

  private async loadAndMountChunk(
    sectionId: SectionId,
    slot: 'c1' | 'c2',
    tier: ChunkTier
  ): Promise<void> {
    const key: ChunkKey = `${sectionId}:${slot}`;
    if (slot === 'c2' && this.bus.getSnapshot().saveDataMode) {
      this.bus.updateChunk(sectionId, 'c2', { status: 'SKIPPED', bytes: 0, durationMs: 0 });
      return;
    }

    const cached = this.streamCache.get(key);
    const modCached = this.moduleRegistry.get(key);
    if (cached && modCached) {
      this.mountChunkModule(sectionId, slot, modCached);
      this.bus.updateChunk(sectionId, slot, {
        status: 'CACHED',
        bytes: cached.bytes,
        durationMs: cached.durationMs,
        fromCache: true,
        tier,
      });
      this.syncSectionXRayTag(sectionId);
      return;
    }

    const existingFlight = this.inFlightLoads.get(key);
    if (existingFlight) {
      return existingFlight;
    }

    const generationAtStart = this.runGeneration;
    const job = (async () => {
      this.bus.updateChunk(sectionId, slot, { status: 'FETCHING', tier });
      this.syncSectionXRayTag(sectionId);

      const t0 = performance.now();
      const mod = modCached ?? (await CHUNK_LOADERS[key]());
      const durationMs = Math.max(1, Math.round(performance.now() - t0));

      if (this.runGeneration !== generationAtStart) {
        return;
      }

      this.moduleRegistry.set(key, mod);
      const bytes = await this.measureChunkBytes(key, mod.CHUNK_URL);

      if (this.runGeneration !== generationAtStart) {
        return;
      }

      if (slot === 'c2' && this.bus.getSnapshot().saveDataMode) {
        this.bus.updateChunk(sectionId, 'c2', { status: 'SKIPPED', bytes: 0, durationMs: 0 });
        return;
      }

      this.streamCache.set(key, { bytes, durationMs });
      this.mountChunkModule(sectionId, slot, mod);
      this.bus.updateChunk(sectionId, slot, {
        status: 'CACHED',
        bytes,
        durationMs,
        fromCache: false,
        tier,
      });
      this.syncSectionXRayTag(sectionId);
    })().finally(() => {
      this.inFlightLoads.delete(key);
    });

    this.inFlightLoads.set(key, job);
    return job;
  }

  private async streamChunkWithSlow3G(
    sectionId: SectionId,
    slot: 'c1' | 'c2',
    tier: ChunkTier,
    generation: number,
    signal: AbortSignal
  ): Promise<void> {
    const key: ChunkKey = `${sectionId}:${slot}`;
    this.bus.updateChunk(sectionId, slot, { status: 'QUEUED', tier });
    this.syncSectionXRayTag(sectionId);

    await sleep(90, signal);
    if (this.runGeneration !== generation || signal.aborted) {
      return;
    }

    this.bus.updateChunk(sectionId, slot, { status: 'FETCHING', tier });
    this.syncSectionXRayTag(sectionId);

    const t0 = performance.now();
    const mod = this.moduleRegistry.get(key) ?? (await CHUNK_LOADERS[key]());
    this.moduleRegistry.set(key, mod);

    const cleanUrl = mod.CHUNK_URL.split('?')[0].split('#')[0];
    let measuredBytes = this.byteSizeRegistry.get(key) ?? 0;

    try {
      const response = await fetch(`${cleanUrl}?replay=${Date.now()}`, {
        cache: 'no-store',
        signal,
      });
      const blob = await response.blob();
      if (blob.size > 0) {
        measuredBytes = blob.size;
        this.byteSizeRegistry.set(key, measuredBytes);
      }
    } catch {
      if (signal.aborted) {
        throw new Error('Aborted');
      }
      measuredBytes = await this.measureChunkBytes(key, mod.CHUNK_URL);
    }

    const slow3gDelay = Math.round(240 + (measuredBytes / 1024) * 55);
    await sleep(slow3gDelay, signal);

    if (this.runGeneration !== generation || signal.aborted) {
      return;
    }

    const durationMs = Math.max(1, Math.round(performance.now() - t0));
    this.streamCache.set(key, { bytes: measuredBytes, durationMs });
    this.mountChunkModule(sectionId, slot, mod);
    this.bus.updateChunk(sectionId, slot, {
      status: 'CACHED',
      bytes: measuredBytes,
      durationMs,
      fromCache: false,
      tier,
    });
    this.syncSectionXRayTag(sectionId);
  }

  private async measureChunkBytes(key: ChunkKey, chunkUrl: string): Promise<number> {
    const known = this.byteSizeRegistry.get(key);
    if (known && known > 0) {
      return known;
    }

    try {
      const targetPath = new URL(chunkUrl, window.location.href).pathname;
      const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      for (let i = entries.length - 1; i >= 0; i--) {
        const entry = entries[i];
        const entryPath = new URL(entry.name, window.location.href).pathname;
        if (entryPath === targetPath) {
          const size = entry.decodedBodySize || entry.encodedBodySize || entry.transferSize;
          if (size > 0) {
            this.byteSizeRegistry.set(key, size);
            return size;
          }
        }
      }
    } catch {
      // Fallback to fetch blob below
    }

    try {
      const res = await fetch(chunkUrl, { cache: 'force-cache' });
      const blob = await res.blob();
      if (blob.size > 0) {
        this.byteSizeRegistry.set(key, blob.size);
        return blob.size;
      }
    } catch {
      // Fallback estimate
    }

    const fallback = key.endsWith(':c1') ? 2400 : 1900;
    this.byteSizeRegistry.set(key, fallback);
    return fallback;
  }

  private mountChunkModule(
    sectionId: SectionId,
    slot: 'c1' | 'c2',
    mod: BlueprintChunkModule
  ): void {
    const sectionEl = this.sectionElements.get(sectionId);
    if (!sectionEl) {
      return;
    }

    const stageEl = sectionEl.querySelector<HTMLElement>('[data-bp-stage]');
    const layerEl = sectionEl.querySelector<HTMLElement>(`[data-bp-${slot}]`);
    if (!stageEl || !layerEl) {
      return;
    }

    const key: ChunkKey = `${sectionId}:${slot}`;
    this.unmountChunk(key);

    const instance = mod.mount({
      sectionId,
      sectionEl,
      stageEl,
      layerEl,
      choreo: choreographyHelpers,
      reducedMotion: this.reducedMotion,
    });

    layerEl.setAttribute('data-mounted', 'true');
    this.mountedInstances.set(key, instance);
    this.applySectionLifecycle(sectionId);
  }

  private unmountChunk(key: ChunkKey): void {
    const existing = this.mountedInstances.get(key);
    if (existing) {
      existing.destroy();
      this.mountedInstances.delete(key);
    }
    const [sectionId, slot] = key.split(':') as [SectionId, ChunkSlot];
    const sectionEl = this.sectionElements.get(sectionId);
    const layerEl = sectionEl?.querySelector<HTMLElement>(`[data-bp-${slot}]`);
    if (layerEl) {
      layerEl.removeAttribute('data-mounted');
      layerEl.replaceChildren();
    }
  }

  private syncAllXRayTags(): void {
    for (const id of this.sectionElements.keys()) {
      this.syncSectionXRayTag(id);
    }
  }

  private syncSectionXRayTag(id: SectionId): void {
    const sectionEl = this.sectionElements.get(id);
    if (!sectionEl) {
      return;
    }
    const tagEl = sectionEl.querySelector<HTMLElement>('[data-bp-xray-tag]');
    const statusEl = sectionEl.querySelector<HTMLElement>('[data-bp-stage-status]');
    const sec = this.bus.getSnapshot().sections[id];

    const c1Kb = (sec.c1.bytes / 1024).toFixed(1);
    const c2Kb = (sec.c2.bytes / 1024).toFixed(1);
    const totalKb = ((sec.c0.bytes + sec.c1.bytes + sec.c2.bytes) / 1024).toFixed(1);

    if (tagEl) {
      const c1Text =
        sec.c1.status === 'CACHED' ? `C1:${c1Kb}KB/${sec.c1.durationMs}ms` : `C1:${sec.c1.status}`;
      const c2Text =
        sec.c2.status === 'CACHED' ? `C2:${c2Kb}KB/${sec.c2.durationMs}ms` : `C2:${sec.c2.status}`;
      tagEl.textContent = `${id.toUpperCase()} :: ${c1Text} • ${c2Text} • ${sec.lifecycle}`;
    }

    if (statusEl) {
      const stateLabel =
        sec.c1.status === 'FETCHING' || sec.c2.status === 'FETCHING'
          ? 'STREAMING...'
          : sec.c1.status === 'CACHED'
            ? sec.c2.status === 'CACHED'
              ? `C0+C1+C2 READY (${totalKb} KB)`
              : sec.c2.status === 'SKIPPED'
                ? 'C0+C1 READY · C2 SKIPPED'
                : 'C0+C1 READY'
            : 'C0 STATIC';
      statusEl.textContent = stateLabel;
    }
  }
}

let singletonEngine: AssetStreamEngine | null = null;

export function getAssetStreamEngine(): AssetStreamEngine {
  if (!singletonEngine) {
    singletonEngine = new AssetStreamEngine();
  }
  return singletonEngine;
}
