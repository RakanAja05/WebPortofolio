import type { ChunkInstance, ChunkMountContext } from '../engine/types';

export const CHUNK_ID = 'sec00:c2' as const;
export const CHUNK_URL = import.meta.url;

interface DriftNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  accent: boolean;
}

export function mount(ctx: ChunkMountContext): ChunkInstance {
  const { sectionEl, layerEl, reducedMotion } = ctx;

  layerEl.hidden = false;
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-ambient-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  layerEl.replaceChildren(canvas);

  const ctx2d = canvas.getContext('2d');
  if (!ctx2d) {
    return {
      play: () => {},
      pause: () => {},
      destroy: () => {
        layerEl.hidden = true;
        layerEl.replaceChildren();
      },
    };
  }

  let width = sectionEl.clientWidth || 800;
  let height = sectionEl.clientHeight || 600;
  const nodes: DriftNode[] = Array.from({ length: 14 }, (_, idx) => {
    const angle = (idx * 137.5 * Math.PI) / 180;
    const speed = 0.1 + (idx % 3) * 0.035;
    return {
      x: (idx * 97) % Math.max(width, 320),
      y: (idx * 157) % Math.max(height, 320),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: idx % 4 === 0 ? 1.9 : 1.25,
      accent: idx % 4 === 0,
    };
  });

  const resizeCanvas = () => {
    width = Math.max(300, sectionEl.clientWidth);
    height = Math.max(300, sectionEl.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (const n of nodes) {
      if (n.x > width) n.x = n.x % width;
      if (n.y > height) n.y = n.y % height;
    }
  };

  const drawFrame = (advance: boolean) => {
    ctx2d.clearRect(0, 0, width, height);

    if (advance) {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0) n.x = width;
        if (n.x > width) n.x = 0;
        if (n.y < 0) n.y = height;
        if (n.y > height) n.y = 0;
      }
    }

    ctx2d.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          const isCobalt = a.accent || b.accent;
          const alpha = (1 - dist / 140) * (isCobalt ? 0.05 : 0.032);
          ctx2d.strokeStyle = isCobalt
            ? `rgba(29, 78, 216, ${alpha.toFixed(3)})`
            : `rgba(15, 23, 42, ${alpha.toFixed(3)})`;
          ctx2d.beginPath();
          ctx2d.moveTo(a.x, a.y);
          ctx2d.lineTo(b.x, b.y);
          ctx2d.stroke();
        }
      }
    }

    for (const n of nodes) {
      ctx2d.fillStyle = n.accent ? 'rgba(29, 78, 216, 0.16)' : 'rgba(15, 23, 42, 0.09)';
      ctx2d.beginPath();
      ctx2d.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx2d.fill();
    }
  };

  resizeCanvas();
  drawFrame(false);

  const ro = new ResizeObserver(() => {
    resizeCanvas();
    drawFrame(false);
  });
  ro.observe(sectionEl);

  let rafId: number | null = null;
  let playing = false;

  const loop = () => {
    if (!playing || reducedMotion || document.hidden) {
      rafId = null;
      return;
    }
    drawFrame(true);
    rafId = requestAnimationFrame(loop);
  };

  return {
    play: () => {
      if (reducedMotion || document.hidden) {
        drawFrame(false);
        return;
      }
      playing = true;
      if (rafId === null) {
        rafId = requestAnimationFrame(loop);
      }
    },
    pause: () => {
      playing = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    destroy: () => {
      playing = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      ro.disconnect();
      layerEl.hidden = true;
      layerEl.replaceChildren();
    },
  };
}
