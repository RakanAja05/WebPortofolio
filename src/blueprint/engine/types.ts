export type SectionId = 'sec00' | 'sec01' | 'sec02' | 'sec03' | 'sec04';

export type ChunkSlot = 'c0' | 'c1' | 'c2';

export type ChunkKey = `${SectionId}:${'c1' | 'c2'}`;

export type ChunkTier = 'CRITICAL' | 'PREDICTIVE' | 'IDLE';

export type ChunkStatus = 'IDLE' | 'QUEUED' | 'FETCHING' | 'CACHED' | 'SKIPPED';

export type LifecycleState = 'PLAYING' | 'PAUSED';

export type ScrollProgressMode = 'hero' | 'mid' | 'bottom';

export interface ScrollDriverOptions {
  reducedMotion: boolean;
  onTick: (dt: number) => boolean | void;
  onDestroy?: () => void;
}

export interface ScrollDriverHandle {
  play: () => void;
  pause: () => void;
  destroy: () => void;
  kick: () => void;
}

export interface ChoreographyHelpers {
  clamp01: (v: number) => number;
  lerp: (a: number, b: number, t: number) => number;
  getHeaderHeight: () => number;
  computeCompactionK: (panelEl: HTMLElement) => number;
  computeRunwayProgress: (panelEl: HTMLElement) => { progress: number; k: number };
  computeSectionProgress: (sectionEl: HTMLElement, mode: ScrollProgressMode) => number;
  applyStandardTrackScrub: (
    panelEl: HTMLElement,
    progress: number,
    k: number,
    formatPill: (p: number) => string
  ) => void;
  resetStandardTrack: (panelEl: HTMLElement) => void;
  syncSlidingPill: (barEl: HTMLElement, activeBtn: HTMLElement) => void;
  crossFadeText: (el: HTMLElement | null, text: string) => void;
  createScrollDriver: (opts: ScrollDriverOptions) => ScrollDriverHandle;
}

export interface ChunkMountContext {
  sectionId: SectionId;
  sectionEl: HTMLElement;
  stageEl: HTMLElement;
  layerEl: HTMLElement;
  choreo: ChoreographyHelpers;
  reducedMotion: boolean;
}

export interface ChunkInstance {
  play: () => void;
  pause: () => void;
  destroy: () => void;
}

export interface BlueprintChunkModule {
  CHUNK_ID: ChunkKey;
  CHUNK_URL: string;
  mount: (ctx: ChunkMountContext) => ChunkInstance;
}

export interface ChunkTelemetryState {
  status: ChunkStatus;
  bytes: number;
  durationMs: number;
  fromCache: boolean;
  tier: ChunkTier;
}

export interface SectionTelemetryState {
  id: SectionId;
  label: string;
  inViewport: boolean;
  lifecycle: LifecycleState;
  c0: ChunkTelemetryState;
  c1: ChunkTelemetryState;
  c2: ChunkTelemetryState;
}

export interface EngineSnapshot {
  hasBlueprintSections: boolean;
  fps: number;
  streamedJsBytes: number;
  totalJsBytes: number;
  deferredJsBytes: number;
  deferredJsPct: number;
  activeLoops: number;
  xrayMode: boolean;
  saveDataMode: boolean;
  replayingSlow3G: boolean;
  replayProgressText: string;
  sections: Record<SectionId, SectionTelemetryState>;
}
