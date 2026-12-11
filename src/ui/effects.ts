/**
 * Kinetic Micro-Interaction Primitives inspired by React Bits, Magic UI & Apple Fluid Design:
 * - Telemetry text scramble decode
 * - Smooth ease-out number ticker
 * - Liquid Glass pointer spotlight tracking
 * - Physics-driven starlight particle burst
 */

const REDUCED_MOTION =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const DECODE_GLYPHS = '0123456789ABCDEF°·//';

export function scrambleDecode(el: HTMLElement, targetText: string, durationMs = 340): void {
  if (REDUCED_MOTION) {
    el.textContent = targetText;
    return;
  }

  const start = performance.now();
  let lastStep = 0;
  const len = targetText.length;

  const tick = (now: number) => {
    const progress = Math.min(1, (now - start) / durationMs);
    // Step at ~30fps instead of hammering text layout every 16ms during camera transitions
    if (progress < 1 && now - lastStep < 32) {
      requestAnimationFrame(tick);
      return;
    }
    lastStep = now;
    const revealed = Math.floor(progress * len);
    let out = '';

    for (let i = 0; i < len; i++) {
      const ch = targetText[i];
      if (i < revealed || ch === ' ' || ch === '·' || ch === '/' || ch === '–' || ch === '→') {
        out += ch;
      } else {
        out += DECODE_GLYPHS[Math.floor(Math.random() * DECODE_GLYPHS.length)];
      }
    }

    el.textContent = out;
    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = targetText;
    }
  };

  requestAnimationFrame(tick);
}

export function animateNumberTicker(el: HTMLElement, rawText: string, durationMs = 620): void {
  if (REDUCED_MOTION) {
    el.textContent = rawText;
    return;
  }

  const match = rawText.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) {
    el.textContent = rawText;
    return;
  }

  const [, prefix, numStr, suffix] = match;
  const targetVal = parseFloat(numStr);
  const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
  const start = performance.now();
  let lastStep = 0;

  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / durationMs);
    if (t < 1 && now - lastStep < 32) {
      requestAnimationFrame(tick);
      return;
    }
    lastStep = now;
    // Strong ease-out-expo curve for crisp kinetic punch
    const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    const curr = targetVal * eased;
    el.textContent = `${prefix}${curr.toFixed(decimals)}${suffix}`;
    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = rawText;
    }
  };

  requestAnimationFrame(tick);
}

/**
 * Attaches mouse-tracking Liquid Glass radial spotlight variables (--mx, --my)
 * and optional 3D subtle tilt to interactive cards.
 */
export function attachLiquidSpotlight(container: HTMLElement): void {
  const cards = container.querySelectorAll<HTMLElement>('[data-spotlight="true"], [data-tilt="true"]');
  cards.forEach((card) => {
    const isTilt = card.dataset.tilt === 'true';

    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);

      if (isTilt && !REDUCED_MOTION) {
        const rx = (0.5 - py) * 7.5;
        const ry = (px - 0.5) * 7.5;
        card.style.transform = `perspective(960px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
      }
    });

    card.addEventListener('pointerleave', () => {
      if (isTilt) {
        card.style.transform = 'perspective(960px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      }
    });
  });
}

/**
 * Physics-driven starlight micro-particle burst triggered by high-delight user actions
 * (such as Star Signal or Copy confirmation).
 */
export function spawnStarburst(originEl: HTMLElement, accent = '#38bdf8'): void {
  if (REDUCED_MOTION) return;

  const rect = originEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const colors = [accent, '#7dd3fc', '#fde68a', '#c4b5fd', '#ffffff'];
  const count = 16;

  for (let i = 0; i < count; i++) {
    const spark = document.createElement('span');
    spark.className = 'star-spark';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const dist = 34 + Math.random() * 42;
    const size = 3 + Math.random() * 3.5;

    spark.style.left = `${cx}px`;
    spark.style.top = `${cy}px`;
    spark.style.width = `${size}px`;
    spark.style.height = `${size}px`;
    spark.style.background = colors[i % colors.length];
    spark.style.setProperty('--tx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
    spark.style.setProperty('--ty', `${(Math.sin(angle) * dist - 8).toFixed(1)}px`);

    document.body.appendChild(spark);
    window.setTimeout(() => spark.remove(), 680);
  }
}
