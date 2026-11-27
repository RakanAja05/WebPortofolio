import type {
  ChunkSlot,
  ChunkTelemetryState,
  EngineSnapshot,
  LifecycleState,
  SectionId,
  SectionTelemetryState,
} from './types';

type SnapshotListener = (snapshot: EngineSnapshot) => void;

const SECTION_LABELS: Record<SectionId, string> = {
  sec00: 'HERO // PROFILE',
  sec01: 'WORK // CASE_STUDIES',
  sec02: 'STACK // MATRIX',
  sec03: 'ABOUT // ORG_TIMELINE',
  sec04: 'CONTACT // AVAILABILITY',
};

// Baseline un-cached sizes aligned with actual Rollup JS chunks until fetched
const BASELINE_C1_BYTES: Record<SectionId, number> = {
  sec00: 760,
  sec01: 680,
  sec02: 690,
  sec03: 640,
  sec04: 660,
};

const BASELINE_C2_BYTES: Record<SectionId, number> = {
  sec00: 1850,
  sec01: 2210,
  sec02: 2360,
  sec03: 1700,
  sec04: 1255,
};

function createInitialSection(id: SectionId): SectionTelemetryState {
  return {
    id,
    label: SECTION_LABELS[id],
    inViewport: false,
    lifecycle: 'PAUSED',
    c0: { status: 'IDLE', bytes: 0, durationMs: 0, fromCache: true, tier: 'CRITICAL' },
    c1: {
      status: 'IDLE',
      bytes: 0,
      durationMs: 0,
      fromCache: false,
      tier: id === 'sec00' ? 'CRITICAL' : 'PREDICTIVE',
    },
    c2: { status: 'IDLE', bytes: 0, durationMs: 0, fromCache: false, tier: 'IDLE' },
  };
}

export class TelemetryBus {
  private snapshot: EngineSnapshot;
  private listeners = new Set<SnapshotListener>();
  private notifyScheduled = false;
  private fpsRafId: number | null = null;
  private fpsFrames = 0;
  private fpsWindowStart = 0;
  private criticalBaselineBytes = 0;

  constructor(hasBlueprintSections: boolean, initialSaveData: boolean) {
    this.snapshot = {
      hasBlueprintSections,
      fps: 60,
      streamedJsBytes: 0,
      totalJsBytes: 0,
      deferredJsBytes: 0,
      deferredJsPct: 94,
      activeLoops: 0,
      xrayMode: false,
      saveDataMode: initialSaveData,
      replayingSlow3G: false,
      replayProgressText: '',
      sections: {
        sec00: createInitialSection('sec00'),
        sec01: createInitialSection('sec01'),
        sec02: createInitialSection('sec02'),
        sec03: createInitialSection('sec03'),
        sec04: createInitialSection('sec04'),
      },
    };
    this.recomputeTotals();
  }

  public getSnapshot(): EngineSnapshot {
    return this.snapshot;
  }

  public subscribe(listener: SnapshotListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public updateChunk(
    sectionId: SectionId,
    slot: ChunkSlot,
    patch: Partial<ChunkTelemetryState>
  ): void {
    const section = this.snapshot.sections[sectionId];
    section[slot] = { ...section[slot], ...patch };

    if (sectionId === 'sec00' && slot === 'c1' && patch.status === 'CACHED' && patch.bytes) {
      this.criticalBaselineBytes = patch.bytes;
    }

    this.recomputeTotals();
    this.scheduleNotify();
  }

  public updateSectionLifecycle(
    sectionId: SectionId,
    inViewport: boolean,
    lifecycle: LifecycleState
  ): void {
    const section = this.snapshot.sections[sectionId];
    if (section.inViewport === inViewport && section.lifecycle === lifecycle) {
      return;
    }
    section.inViewport = inViewport;
    section.lifecycle = lifecycle;
    this.recomputeTotals();
    this.scheduleNotify();
  }

  public setGlobalFlags(patch: Partial<EngineSnapshot>): void {
    Object.assign(this.snapshot, patch);
    this.recomputeTotals();
    this.scheduleNotify();
  }

  public resetChunksForReplay(saveDataMode: boolean): void {
    const ids: SectionId[] = ['sec00', 'sec01', 'sec02', 'sec03', 'sec04'];
    for (const id of ids) {
      const sec = this.snapshot.sections[id];
      sec.c1 = {
        status: 'IDLE',
        bytes: 0,
        durationMs: 0,
        fromCache: false,
        tier: id === 'sec00' ? 'CRITICAL' : 'PREDICTIVE',
      };
      sec.c2 = {
        status: saveDataMode ? 'SKIPPED' : 'IDLE',
        bytes: 0,
        durationMs: 0,
        fromCache: false,
        tier: 'IDLE',
      };
    }
    this.criticalBaselineBytes = 0;
    this.recomputeTotals();
    this.scheduleNotify();
  }

  public startFpsMonitor(reducedMotion: boolean): void {
    if (reducedMotion || this.fpsRafId !== null) {
      return;
    }

    this.fpsFrames = 0;
    this.fpsWindowStart = performance.now();

    const tick = (now: number) => {
      this.fpsFrames++;
      const elapsed = now - this.fpsWindowStart;
      if (elapsed >= 500) {
        const measured = Math.min(240, Math.max(1, Math.round((this.fpsFrames * 1000) / elapsed)));
        if (measured !== this.snapshot.fps) {
          this.snapshot.fps = measured;
          this.scheduleNotify();
        }
        this.fpsFrames = 0;
        this.fpsWindowStart = now;
      }
      this.fpsRafId = requestAnimationFrame(tick);
    };

    this.fpsRafId = requestAnimationFrame(tick);
  }

  public stopFpsMonitor(): void {
    if (this.fpsRafId !== null) {
      cancelAnimationFrame(this.fpsRafId);
      this.fpsRafId = null;
    }
  }

  private recomputeTotals(): void {
    if (!this.snapshot.hasBlueprintSections) {
      this.snapshot.streamedJsBytes = 0;
      this.snapshot.totalJsBytes = 0;
      this.snapshot.deferredJsBytes = 0;
      this.snapshot.deferredJsPct = 0;
      this.snapshot.activeLoops = 0;
      return;
    }

    let streamedJs = 0;
    let totalJs = 0;
    let activeLoops = 0;

    for (const sec of Object.values(this.snapshot.sections)) {
      const c1Bytes = sec.c1.status === 'CACHED' ? sec.c1.bytes : BASELINE_C1_BYTES[sec.id];
      const c2Bytes = sec.c2.status === 'CACHED' ? sec.c2.bytes : BASELINE_C2_BYTES[sec.id];

      if (sec.c1.status === 'CACHED') {
        streamedJs += sec.c1.bytes;
      }
      if (sec.c2.status === 'CACHED') {
        streamedJs += sec.c2.bytes;
      }

      totalJs += c1Bytes + c2Bytes;

      if (sec.lifecycle === 'PLAYING' && (sec.c1.status === 'CACHED' || sec.c2.status === 'CACHED')) {
        activeLoops++;
      }
    }

    // Critical eager chunk is only sec00:c1; the other 9 bp-sec* JS chunks are deferred until scroll/idle
    const eagerJsCost = this.criticalBaselineBytes || BASELINE_C1_BYTES.sec00;
    const deferredBytes = Math.max(0, totalJs - eagerJsCost);
    const deferredPct = totalJs > 0 ? Math.round((deferredBytes / totalJs) * 100) : 0;

    this.snapshot.streamedJsBytes = streamedJs;
    this.snapshot.totalJsBytes = totalJs;
    this.snapshot.deferredJsBytes = deferredBytes;
    this.snapshot.deferredJsPct = Math.max(0, Math.min(99, deferredPct));
    this.snapshot.activeLoops = activeLoops;
  }

  private scheduleNotify(): void {
    if (this.notifyScheduled) {
      return;
    }
    this.notifyScheduled = true;
    queueMicrotask(() => {
      this.notifyScheduled = false;
      for (const listener of this.listeners) {
        listener(this.snapshot);
      }
    });
  }
}
