import {
  DEFAULT_HEIGHTS,
  MAX_ARRAY_LENGTH,
  MAX_BAR_HEIGHT,
  MIN_ARRAY_LENGTH,
  MIN_BAR_HEIGHT,
  executeTrapAlgorithm,
  parseHeightInput,
  validateSingleHeight,
  type TrapExecutionResult,
  type TrapStep,
} from './algorithm';

const SPEED_DELAY_MS: Record<number, number> = {
  0.5: 1100,
  1: 600,
  2: 320,
  4: 160,
};

interface BarColumnRefs {
  columnEl: HTMLElement;
  barEl: HTMLElement;
  waterEl: HTMLElement;
  bedaBadgeEl: HTMLElement;
  indexEl: HTMLElement;
  pointersEl: HTMLElement;
}

/**
 * Mounts and controls the interactive Trapping Rain Water visualizer section.
 */
export function mountTrappingRainWater(rootEl: HTMLElement): () => void {
  const arrayInput = rootEl.querySelector<HTMLInputElement>('[data-trw-array-input]');
  const applyBtn = rootEl.querySelector<HTMLButtonElement>('[data-trw-apply]');
  const resetArrayBtn = rootEl.querySelector<HTMLButtonElement>('[data-trw-reset-array]');
  const addInput = rootEl.querySelector<HTMLInputElement>('[data-trw-add-input]');
  const addBtn = rootEl.querySelector<HTMLButtonElement>('[data-trw-add-btn]');
  const chipsContainer = rootEl.querySelector<HTMLElement>('[data-trw-chips]');
  const errorEl = rootEl.querySelector<HTMLElement>('[data-trw-error]');
  const countBadgeEl = rootEl.querySelector<HTMLElement>('[data-trw-count]');

  const chartEl = rootEl.querySelector<HTMLElement>('[data-trw-chart]');
  const gridEl = rootEl.querySelector<HTMLElement>('[data-trw-grid]');
  const guideEl = rootEl.querySelector<HTMLElement>('[data-trw-guide]');
  const guideLabelEl = rootEl.querySelector<HTMLElement>('[data-trw-guide-label]');
  const barsRowEl = rootEl.querySelector<HTMLElement>('[data-trw-bars]');

  const statStepEl = rootEl.querySelector<HTMLElement>('[data-trw-stat="step"]');
  const statLEl = rootEl.querySelector<HTMLElement>('[data-trw-stat="l"]');
  const statREl = rootEl.querySelector<HTMLElement>('[data-trw-stat="r"]');
  const statMaxLEl = rootEl.querySelector<HTMLElement>('[data-trw-stat="maxl"]');
  const statMaxREl = rootEl.querySelector<HTMLElement>('[data-trw-stat="maxr"]');
  const statBedaEl = rootEl.querySelector<HTMLElement>('[data-trw-stat="beda"]');
  const statWaterEl = rootEl.querySelector<HTMLElement>('[data-trw-stat="water"]');

  const phaseBadgeEl = rootEl.querySelector<HTMLElement>('[data-trw-phase]');
  const traceTextEl = rootEl.querySelector<HTMLElement>('[data-trw-trace]');

  const finalBoxEl = rootEl.querySelector<HTMLElement>('[data-trw-final]');
  const finalValueEl = rootEl.querySelector<HTMLElement>('[data-trw-final-value]');
  const finalExplainEl = rootEl.querySelector<HTMLElement>('[data-trw-final-explain]');

  const playBtn = rootEl.querySelector<HTMLButtonElement>('[data-trw-play]');
  const pauseBtn = rootEl.querySelector<HTMLButtonElement>('[data-trw-pause]');
  const prevBtn = rootEl.querySelector<HTMLButtonElement>('[data-trw-prev]');
  const nextBtn = rootEl.querySelector<HTMLButtonElement>('[data-trw-next]');
  const resetRunBtn = rootEl.querySelector<HTMLButtonElement>('[data-trw-reset-run]');
  const speedButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('[data-trw-speed]'));
  const presetButtons = Array.from(rootEl.querySelectorAll<HTMLButtonElement>('[data-trw-preset]'));
  const codeLineEls = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-trw-code-line]'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let heights: number[] = [...DEFAULT_HEIGHTS];
  let result: TrapExecutionResult = executeTrapAlgorithm(heights);
  let currentStepIndex = 0;
  let isPlaying = false;
  let speedMultiplier = prefersReducedMotion ? 0.5 : 1;
  let timerId: number | null = null;
  let scaleMax = computeScaleMax(heights);
  let barColumns: BarColumnRefs[] = [];

  const cleanups: Array<() => void> = [];

  function computeScaleMax(arr: number[]): number {
    return Math.min(MAX_BAR_HEIGHT, Math.max(4, ...arr));
  }

  function clearTimer(): void {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
  }

  function setError(message: string): void {
    if (!errorEl) return;
    if (message) {
      errorEl.textContent = message;
      errorEl.hidden = false;
      arrayInput?.setAttribute('aria-invalid', 'true');
    } else {
      errorEl.textContent = '';
      errorEl.hidden = true;
      arrayInput?.removeAttribute('aria-invalid');
    }
  }

  function syncArrayControls(): void {
    if (arrayInput) {
      arrayInput.value = heights.join(', ');
    }
    if (countBadgeEl) {
      countBadgeEl.textContent = `${heights.length} / ${MAX_ARRAY_LENGTH} bars`;
    }
    if (addBtn) {
      addBtn.disabled = heights.length >= MAX_ARRAY_LENGTH;
    }
    if (addInput) {
      addInput.disabled = heights.length >= MAX_ARRAY_LENGTH;
    }
    const serialized = heights.join(',');
    presetButtons.forEach((btn) => {
      const presetVal = (btn.dataset.trwPreset || '').replace(/\s+/g, '');
      btn.classList.toggle('is-active', presetVal === serialized);
    });
    renderChips();
  }

  function renderChips(): void {
    if (!chipsContainer) return;
    chipsContainer.replaceChildren();
    const canRemove = heights.length > MIN_ARRAY_LENGTH;

    heights.forEach((h, idx) => {
      const chip = document.createElement('span');
      chip.className = 'trw-chip';

      const textEl = document.createElement('span');
      textEl.className = 'trw-chip-val';
      textEl.textContent = `[${idx}]=${h}`;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'trw-chip-remove';
      removeBtn.textContent = '×';
      removeBtn.disabled = !canRemove;
      removeBtn.setAttribute(
        'aria-label',
        canRemove
          ? `Remove bar at index ${idx} with height ${h}`
          : `Minimum ${MIN_ARRAY_LENGTH} bars required`
      );
      removeBtn.addEventListener('click', () => {
        removeBarAt(idx);
      });

      chip.append(textEl, removeBtn);
      chipsContainer.appendChild(chip);
    });
  }

  function buildChartSkeleton(): void {
    scaleMax = computeScaleMax(heights);

    if (gridEl) {
      gridEl.replaceChildren();
      for (let level = scaleMax; level >= 0; level--) {
        const row = document.createElement('div');
        row.className = 'trw-grid-line';
        const pct = (level / scaleMax) * 100;
        row.style.bottom = `${pct}%`;

        const label = document.createElement('span');
        label.className = 'trw-grid-label';
        label.textContent = String(level);
        row.appendChild(label);
        gridEl.appendChild(row);
      }
    }

    if (!barsRowEl) return;
    barsRowEl.replaceChildren();
    barColumns = [];

    const unitHeightPct = (1 / scaleMax) * 100;

    heights.forEach((h, idx) => {
      const columnEl = document.createElement('div');
      columnEl.className = 'trw-col';
      columnEl.dataset.index = String(idx);

      const plotArea = document.createElement('div');
      plotArea.className = 'trw-col-plot';

      const stackEl = document.createElement('div');
      stackEl.className = 'trw-stack';

      const waterEl = document.createElement('div');
      waterEl.className = 'trw-water-fill';
      waterEl.style.height = '0%';
      waterEl.style.setProperty('--trw-unit-size', `${(1 / scaleMax) * 100}%`);
      if (unitHeightPct > 0) {
        waterEl.style.backgroundSize = `100% ${100 / Math.max(1, scaleMax)}%`;
      }

      const bedaBadgeEl = document.createElement('span');
      bedaBadgeEl.className = 'trw-beda-badge';
      bedaBadgeEl.hidden = true;

      const barEl = document.createElement('div');
      barEl.className = 'trw-bar';
      barEl.style.height = `${(h / scaleMax) * 100}%`;

      if (h > 0) {
        const barHeightLabel = document.createElement('span');
        barHeightLabel.className = 'trw-bar-height';
        barHeightLabel.textContent = String(h);
        barEl.appendChild(barHeightLabel);
      }

      stackEl.append(bedaBadgeEl, waterEl, barEl);
      plotArea.appendChild(stackEl);

      const footerEl = document.createElement('div');
      footerEl.className = 'trw-col-footer';

      const indexEl = document.createElement('span');
      indexEl.className = 'trw-col-index';
      indexEl.textContent = String(idx);

      const pointersEl = document.createElement('div');
      pointersEl.className = 'trw-col-pointers';

      footerEl.append(indexEl, pointersEl);
      columnEl.append(plotArea, footerEl);
      barsRowEl.appendChild(columnEl);

      barColumns.push({
        columnEl,
        barEl,
        waterEl,
        bedaBadgeEl,
        indexEl,
        pointersEl,
      });
    });

    if (chartEl) {
      chartEl.style.setProperty('--trw-bar-count', String(heights.length));
    }
  }

  function createPointerPill(label: string, variant: 'l' | 'r' | 'maxl' | 'maxr'): HTMLElement {
    const pill = document.createElement('span');
    pill.className = `trw-ptr-pill trw-ptr-pill--${variant}`;
    pill.textContent = label;
    return pill;
  }

  function renderStep(): void {
    const step: TrapStep = result.steps[currentStepIndex] ?? result.steps[result.steps.length - 1];
    const totalSteps = result.steps.length;

    // Update bar columns
    barColumns.forEach((refs, idx) => {
      const waterUnits = step.waterByIndex[idx] ?? 0;
      const barHeight = heights[idx] ?? 0;

      refs.waterEl.style.height = `${(waterUnits / scaleMax) * 100}%`;
      if (waterUnits > 0) {
        refs.waterEl.style.backgroundSize = `100% ${100 / waterUnits}%`;
      }
      refs.waterEl.title = `Index ${idx}: height ${barHeight}, trapped water ${waterUnits}`;

      const isTarget = step.activeIndex === idx && step.phase !== 'done';
      const isBoundarySnapshot =
        (step.activeSide === 'left' && step.maxl === idx) ||
        (step.activeSide === 'right' && step.maxr === idx);
      const isMeetPoint = step.phase === 'done' && step.l === idx;

      refs.columnEl.classList.toggle('is-active-target', isTarget);
      refs.columnEl.classList.toggle('is-boundary-snapshot', isBoundarySnapshot);
      refs.columnEl.classList.toggle('is-meet-point', isMeetPoint);
      refs.columnEl.classList.toggle('has-water', waterUnits > 0);

      if (step.phase === 'inner-trap' && step.activeIndex === idx && step.beda !== null) {
        refs.bedaBadgeEl.textContent = `+${step.beda}`;
        refs.bedaBadgeEl.hidden = false;
      } else {
        refs.bedaBadgeEl.hidden = true;
      }

      refs.pointersEl.replaceChildren();
      if (step.l === idx) {
        refs.pointersEl.appendChild(createPointerPill('l', 'l'));
      }
      if (step.r === idx) {
        refs.pointersEl.appendChild(createPointerPill('r', 'r'));
      }
      if (step.activeSide === 'left' && step.maxl === idx && step.maxl !== step.l) {
        refs.pointersEl.appendChild(createPointerPill('maxl', 'maxl'));
      }
      if (step.activeSide === 'right' && step.maxr === idx && step.maxr !== step.r) {
        refs.pointersEl.appendChild(createPointerPill('maxr', 'maxr'));
      }
    });

    // Update active boundary ceiling guide line
    if (guideEl && guideLabelEl) {
      const activeSnapshotIdx =
        step.activeSide === 'left' ? step.maxl : step.activeSide === 'right' ? step.maxr : null;

      if (activeSnapshotIdx !== null && step.phase !== 'done') {
        const boundaryH = heights[activeSnapshotIdx] ?? 0;
        const startIdx = Math.min(activeSnapshotIdx, step.l, step.r);
        const endIdx = Math.max(activeSnapshotIdx, step.l, step.r);
        const n = heights.length;

        if (endIdx > startIdx) {
          const leftPct = ((startIdx + 0.5) / n) * 100;
          const widthPct = ((endIdx - startIdx) / n) * 100;
          const bottomPct = (boundaryH / scaleMax) * 100;

          guideEl.hidden = false;
          guideEl.style.left = `${leftPct}%`;
          guideEl.style.width = `${widthPct}%`;
          guideEl.style.bottom = `${bottomPct}%`;
          guideLabelEl.textContent = `${step.activeSide === 'left' ? 'maxl' : 'maxr'}=${boundaryH}`;
        } else {
          guideEl.hidden = true;
        }
      } else {
        guideEl.hidden = true;
      }
    }

    // Update live variable strip
    if (statStepEl) statStepEl.textContent = `${currentStepIndex + 1} / ${totalSteps}`;
    if (statLEl) statLEl.textContent = String(step.l);
    if (statREl) statREl.textContent = String(step.r);
    if (statMaxLEl) statMaxLEl.textContent = step.maxl === null ? '—' : String(step.maxl);
    if (statMaxREl) statMaxREl.textContent = step.maxr === null ? '—' : String(step.maxr);
    if (statBedaEl) statBedaEl.textContent = step.beda === null ? '—' : `+${step.beda}`;
    if (statWaterEl) statWaterEl.textContent = String(step.water);

    // Update step narration
    if (phaseBadgeEl) {
      phaseBadgeEl.textContent = step.title;
      phaseBadgeEl.dataset.phase = step.phase;
    }
    if (traceTextEl) {
      traceTextEl.textContent = step.description;
    }

    // Update Final Result Banner
    if (finalBoxEl && finalValueEl && finalExplainEl) {
      const isDone = step.phase === 'done';
      finalBoxEl.dataset.complete = isDone ? 'true' : 'false';
      if (isDone) {
        finalValueEl.textContent = `Total Trapped Rainwater: ${result.totalWater} Units`;
        finalExplainEl.textContent = result.summaryExplanation;
      } else {
        finalValueEl.textContent = `Accumulated So Far: ${step.water} Units`;
        finalExplainEl.textContent = `Run to completion (step ${totalSteps}) to confirm the final trapped rainwater total of ${result.totalWater} units.`;
      }
    }

    // Update playback button states
    const atStart = currentStepIndex === 0;
    const atEnd = currentStepIndex >= totalSteps - 1;
    if (playBtn) {
      playBtn.disabled = isPlaying;
      playBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
      playBtn.textContent = atEnd && !isPlaying ? 'Replay' : 'Play';
    }
    if (pauseBtn) {
      pauseBtn.disabled = !isPlaying;
    }
    if (prevBtn) {
      prevBtn.disabled = atStart;
    }
    if (nextBtn) {
      nextBtn.disabled = atEnd;
    }
    if (resetRunBtn) {
      resetRunBtn.disabled = atStart && !isPlaying;
    }

    // Highlight active Python reference lines
    const activeLines = new Set(step.codeLines);
    codeLineEls.forEach((lineEl) => {
      const lineNum = Number(lineEl.dataset.trwCodeLine);
      lineEl.dataset.active = activeLines.has(lineNum) ? 'true' : 'false';
    });
  }

  function scheduleNextTick(): void {
    clearTimer();
    if (!isPlaying) return;

    const baseDelay = SPEED_DELAY_MS[speedMultiplier] ?? 600;
    const delay = prefersReducedMotion ? Math.max(baseDelay, 1100) : baseDelay;
    timerId = window.setTimeout(() => {
      if (!isPlaying) return;
      if (currentStepIndex < result.steps.length - 1) {
        currentStepIndex += 1;
        renderStep();
        if (currentStepIndex < result.steps.length - 1) {
          scheduleNextTick();
        } else {
          isPlaying = false;
          renderStep();
        }
      } else {
        isPlaying = false;
        renderStep();
      }
    }, delay);
  }

  function play(): void {
    if (currentStepIndex >= result.steps.length - 1) {
      currentStepIndex = 0;
    }
    isPlaying = true;
    renderStep();
    scheduleNextTick();
  }

  function pause(): void {
    clearTimer();
    if (isPlaying) {
      isPlaying = false;
      renderStep();
    }
  }

  function stepNext(): void {
    pause();
    if (currentStepIndex < result.steps.length - 1) {
      currentStepIndex += 1;
      renderStep();
    }
  }

  function stepPrev(): void {
    pause();
    if (currentStepIndex > 0) {
      currentStepIndex -= 1;
      renderStep();
    }
  }

  function resetPlayback(): void {
    pause();
    currentStepIndex = 0;
    renderStep();
  }

  function applyHeights(nextHeights: number[]): void {
    pause();
    setError('');
    heights = [...nextHeights];
    result = executeTrapAlgorithm(heights);
    currentStepIndex = 0;
    syncArrayControls();
    buildChartSkeleton();
    renderStep();
  }

  function handleApplyInput(): void {
    if (!arrayInput) return;
    const parsed = parseHeightInput(arrayInput.value);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    applyHeights(parsed.heights);
  }

  function handleAddBar(): void {
    if (!addInput) return;
    if (heights.length >= MAX_ARRAY_LENGTH) {
      setError(`Maximum of ${MAX_ARRAY_LENGTH} bars reached.`);
      return;
    }
    const parsed = validateSingleHeight(addInput.value);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    const next = [...heights, parsed.value];
    addInput.value = '';
    applyHeights(next);
  }

  function removeBarAt(idx: number): void {
    if (heights.length <= MIN_ARRAY_LENGTH) {
      setError(`At least ${MIN_ARRAY_LENGTH} bars are required.`);
      return;
    }
    const next = heights.filter((_, i) => i !== idx);
    applyHeights(next);
  }

  function handleResetArray(): void {
    if (addInput) {
      addInput.value = '';
    }
    applyHeights([...DEFAULT_HEIGHTS]);
  }

  // Event listeners
  if (applyBtn) {
    applyBtn.addEventListener('click', handleApplyInput);
    cleanups.push(() => applyBtn.removeEventListener('click', handleApplyInput));
  }

  if (arrayInput) {
    const onArrayKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleApplyInput();
      }
    };
    arrayInput.addEventListener('keydown', onArrayKeyDown);
    cleanups.push(() => arrayInput.removeEventListener('keydown', onArrayKeyDown));
  }

  if (resetArrayBtn) {
    resetArrayBtn.addEventListener('click', handleResetArray);
    cleanups.push(() => resetArrayBtn.removeEventListener('click', handleResetArray));
  }

  if (addBtn) {
    addBtn.addEventListener('click', handleAddBar);
    cleanups.push(() => addBtn.removeEventListener('click', handleAddBar));
  }

  if (addInput) {
    const onAddKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAddBar();
      }
    };
    addInput.addEventListener('keydown', onAddKeyDown);
    cleanups.push(() => addInput.removeEventListener('keydown', onAddKeyDown));
  }

  if (playBtn) {
    playBtn.addEventListener('click', play);
    cleanups.push(() => playBtn.removeEventListener('click', play));
  }
  if (pauseBtn) {
    pauseBtn.addEventListener('click', pause);
    cleanups.push(() => pauseBtn.removeEventListener('click', pause));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', stepNext);
    cleanups.push(() => nextBtn.removeEventListener('click', stepNext));
  }
  if (prevBtn) {
    prevBtn.addEventListener('click', stepPrev);
    cleanups.push(() => prevBtn.removeEventListener('click', stepPrev));
  }
  if (resetRunBtn) {
    resetRunBtn.addEventListener('click', resetPlayback);
    cleanups.push(() => resetRunBtn.removeEventListener('click', resetPlayback));
  }

  speedButtons.forEach((btn) => {
    const btnSpeed = Number(btn.dataset.trwSpeed);
    if (prefersReducedMotion) {
      const isFast = btnSpeed > 1;
      btn.disabled = isFast;
      if (isFast) {
        btn.title = 'Rapid playback disabled when prefers-reduced-motion is active';
      }
      const active = btnSpeed === speedMultiplier;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }

    const onClick = () => {
      const nextSpeed = Number(btn.dataset.trwSpeed);
      if (!Number.isFinite(nextSpeed) || !(nextSpeed in SPEED_DELAY_MS)) return;
      if (prefersReducedMotion && nextSpeed > 1) return;
      speedMultiplier = nextSpeed;
      speedButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (isPlaying) {
        scheduleNextTick();
      }
    };
    btn.addEventListener('click', onClick);
    cleanups.push(() => btn.removeEventListener('click', onClick));
  });

  presetButtons.forEach((btn) => {
    const onClick = () => {
      const raw = btn.dataset.trwPreset || '';
      const parsed = parseHeightInput(raw);
      if (!parsed.ok) return;
      if (addInput) addInput.value = '';
      applyHeights(parsed.heights);
    };
    btn.addEventListener('click', onClick);
    cleanups.push(() => btn.removeEventListener('click', onClick));
  });

  // Pause automatically if the tab becomes hidden
  const onVisibilityChange = () => {
    if (document.hidden && isPlaying) {
      pause();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);
  cleanups.push(() => document.removeEventListener('visibilitychange', onVisibilityChange));

  // Initial mount render
  if (addInput) {
    addInput.min = String(MIN_BAR_HEIGHT);
    addInput.max = String(MAX_BAR_HEIGHT);
  }
  syncArrayControls();
  buildChartSkeleton();
  renderStep();

  return () => {
    clearTimer();
    cleanups.forEach((fn) => fn());
  };
}
