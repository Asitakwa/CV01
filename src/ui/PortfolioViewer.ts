import { BilingualText, Lang, PROFILE, PortfolioProject, PortfolioSpread } from '../data/profile';
import { SpaceSoundEngine } from './sound';

/**
 * CV01-inspired Full-Screen Dark Editorial Project Viewer (.pv)
 * - Fixed top translucent gradient bar with project index, live EN/繁中 switcher, and pill close button
 * - Giant tight-tracked editorial title + light italic English subtitle + right-aligned mono metadata
 * - 4-column specs hairline strip + vertical full-width presentation spreads (hero images, authentic diagrams, Swiss editorial boards)
 * - Prev / Next project footer switcher + full keyboard Escape / Arrow navigation
 */
export class PortfolioViewer {
  private overlay: HTMLElement;
  private sound: SpaceSoundEngine;
  private lang: Lang = 'zh';
  private activeProject: PortfolioProject | null = null;
  private onCloseCallback: () => void;
  private onToggleLang: () => void;

  constructor(opts: {
    overlay: HTMLElement;
    sound: SpaceSoundEngine;
    onClose: () => void;
    onToggleLang: () => void;
  }) {
    this.overlay = opts.overlay;
    this.sound = opts.sound;
    this.onCloseCallback = opts.onClose;
    this.onToggleLang = opts.onToggleLang;

    this.overlay.addEventListener('pointerdown', (e) => {
      if (e.target === this.overlay) this.close();
    });
  }

  private t(text: BilingualText): string {
    return text[this.lang];
  }

  public isOpen(): boolean {
    return this.activeProject !== null;
  }

  public setLang(lang: Lang): void {
    this.lang = lang;
    if (this.activeProject) {
      const scrollEl = this.overlay.querySelector<HTMLElement>('.pv__scroll');
      const prevScroll = scrollEl ? scrollEl.scrollTop : 0;
      this.render();
      const nextScrollEl = this.overlay.querySelector<HTMLElement>('.pv__scroll');
      if (nextScrollEl) nextScrollEl.scrollTop = prevScroll;
    }
  }

  public open(projectId: string): void {
    const project = PROFILE.portfolioProjects.find((p) => p.id === projectId);
    if (!project) return;
    this.activeProject = project;
    this.sound.playTransition();
    this.render();
    this.overlay.classList.add('is-open');
    this.overlay.setAttribute('aria-hidden', 'false');
    const scrollEl = this.overlay.querySelector<HTMLElement>('.pv__scroll');
    if (scrollEl) scrollEl.scrollTop = 0;
  }

  public close(): void {
    if (!this.activeProject) return;
    this.activeProject = null;
    this.overlay.classList.remove('is-open');
    this.overlay.setAttribute('aria-hidden', 'true');
    this.onCloseCallback();
  }

  private renderSpread(spread: PortfolioSpread): string {
    if (spread.kind === 'hero-image' && spread.image) {
      return `
        <figure class="pv__spread">
          <div class="pv__media-frame">
            <img src="${spread.image}" alt="${spread.imageAlt ? this.t(spread.imageAlt) : ''}" loading="lazy" />
          </div>
          <figcaption class="pv__cap">
            <span>${spread.index}</span>
            <span>${this.t(spread.caption)}</span>
          </figcaption>
        </figure>
      `;
    }

    if (spread.kind === 'diagram-image' && spread.image) {
      return `
        <figure class="pv__spread">
          <div class="pv__diagram-board">
            <div class="pv__diagram-head">
              <div>
                ${spread.boardEyebrow ? `<div class="pv__board-eyebrow">${this.t(spread.boardEyebrow)}</div>` : ''}
                ${spread.boardTitle ? `<h3 class="pv__board-title">${this.t(spread.boardTitle)}</h3>` : ''}
              </div>
              ${spread.boardSummary ? `<p class="pv__board-summary">${this.t(spread.boardSummary)}</p>` : ''}
            </div>
            <div class="pv__diagram-img-wrap">
              <img src="${spread.image}" alt="${spread.imageAlt ? this.t(spread.imageAlt) : ''}" loading="lazy" />
            </div>
          </div>
          <figcaption class="pv__cap">
            <span>${spread.index}</span>
            <span>${this.t(spread.caption)}</span>
          </figcaption>
        </figure>
      `;
    }

    const swatchesHtml = spread.swatches
      ? `
      <div class="pv__swatches">
        ${spread.swatches
          .map(
            (s) => `
          <div class="pv__swatch">
            <span class="pv__swatch-chip" style="background: ${s.hex}"></span>
            <div class="pv__swatch-meta">
              <div class="pv__swatch-name">${this.t(s.name)} <span class="pv__swatch-hex">${s.hex}</span></div>
              <div class="pv__swatch-note">${this.t(s.note)}</div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `
      : '';

    const isDunhuang = spread.kind === 'dunhuang-mechanics';
    const blocksHtml = spread.blocks
      ? `
      <div class="pv__blocks ${isDunhuang ? 'pv__blocks--2col' : spread.blocks.length === 2 ? 'pv__blocks--2col' : 'pv__blocks--3col'}">
        ${spread.blocks
          .map(
            (b) => `
          <div class="pv__block" ${b.accent ? `style="--block-accent: ${b.accent}"` : ''}>
            <div class="pv__block-top">
              <span class="pv__block-kicker">${this.t(b.kicker)}</span>
              ${b.badge ? `<span class="pv__block-badge">${b.badge}</span>` : ''}
            </div>
            <h4 class="pv__block-heading">${this.t(b.heading)}</h4>
            <p class="pv__block-body">${this.t(b.body)}</p>
          </div>
        `
          )
          .join('')}
      </div>
    `
      : '';

    return `
      <figure class="pv__spread">
        <div class="pv__editorial-board">
          <div class="pv__board-head">
            ${spread.boardEyebrow ? `<div class="pv__board-eyebrow">${this.t(spread.boardEyebrow)}</div>` : ''}
            ${spread.boardTitle ? `<h3 class="pv__board-title">${this.t(spread.boardTitle)}</h3>` : ''}
          </div>
          ${swatchesHtml}
          ${blocksHtml}
        </div>
        <figcaption class="pv__cap">
          <span>${spread.index}</span>
          <span>${this.t(spread.caption)}</span>
        </figcaption>
      </figure>
    `;
  }

  private render(): void {
    const project = this.activeProject;
    if (!project) return;

    const all = PROFILE.portfolioProjects;
    const idx = all.findIndex((p) => p.id === project.id);
    const prevProj = all[(idx - 1 + all.length) % all.length];
    const nextProj = all[(idx + 1) % all.length];

    const specsHtml = project.specs
      .map(
        (s) => `
        <div class="pv__spec-cell">
          <div class="pv__spec-k">${this.t(s.label)}</div>
          <div class="pv__spec-v">${this.t(s.value)}</div>
        </div>
      `
      )
      .join('');

    const spreadsHtml = project.spreads.map((s) => this.renderSpread(s)).join('');

    const primaryTitle = this.lang === 'zh' ? project.titleZh : project.titleEn;
    const secondaryTitle = this.lang === 'zh' ? project.titleEn : project.titleZh;

    this.overlay.innerHTML = `
      <div class="pv__bar">
        <div class="pv__bar-left">
          <span class="pv__bar-idx">${project.index}</span>
          <span class="pv__bar-dash">—</span>
          <span class="pv__bar-name">${primaryTitle}</span>
        </div>
        <div class="pv__bar-actions">
          <button type="button" class="pv__lang-btn" id="pv-lang-btn">${this.lang === 'zh' ? 'EN' : '繁中'}</button>
          <button type="button" class="pv__close" id="pv-close-btn">✕ ${this.lang === 'zh' ? '返回主頁' : 'CLOSE'}</button>
        </div>
      </div>

      <div class="pv__scroll">
        <div class="pv__inner">
          <header class="pv__head">
            <div class="pv__head-main">
              <div class="pv__eyebrow">${project.index.split(' ')[0]} — ${this.lang === 'zh' ? '精選項目詳情' : 'SELECTED PROJECT'}</div>
              <h2 class="pv__title">
                <span>${primaryTitle}</span>
                <i>${secondaryTitle}</i>
              </h2>
            </div>
            <div class="pv__head-meta">
              <div>${this.t(project.categories)}</div>
              <div>${this.t(project.scope)}</div>
              <div>${project.period}</div>
            </div>
          </header>

          <div class="pv__intro-grid">
            <p class="pv__desc">${this.t(project.curatorialNote)}</p>
            <div class="pv__role-box">
              <span class="pv__spec-k">${this.lang === 'zh' ? '核心角色與職能' : 'ROLE & CONTRIBUTION'}</span>
              <div class="pv__role-val">${this.t(project.role)}</div>
            </div>
          </div>

          <div class="pv__specs-grid">${specsHtml}</div>

          <div class="pv__spreads">
            ${spreadsHtml}
          </div>

          <footer class="pv__pager">
            <button type="button" class="pv__pager-btn" data-pv-jump="${prevProj.id}">
              <span class="pv__pager-k">← ${this.lang === 'zh' ? '上一個項目' : 'PREVIOUS PROJECT'}</span>
              <span class="pv__pager-v">${prevProj.index} · ${this.lang === 'zh' ? prevProj.titleZh : prevProj.titleEn}</span>
            </button>
            <button type="button" class="pv__pager-btn pv__pager-btn--next" data-pv-jump="${nextProj.id}">
              <span class="pv__pager-k">${this.lang === 'zh' ? '下一個項目' : 'NEXT PROJECT'} →</span>
              <span class="pv__pager-v">${nextProj.index} · ${this.lang === 'zh' ? nextProj.titleZh : nextProj.titleEn}</span>
            </button>
          </footer>
        </div>
      </div>
    `;

    this.overlay.querySelector('#pv-close-btn')?.addEventListener('click', () => {
      this.sound.playTick();
      this.close();
    });

    this.overlay.querySelector('#pv-lang-btn')?.addEventListener('click', () => {
      this.sound.playTick();
      this.onToggleLang();
    });

    this.overlay.querySelectorAll<HTMLButtonElement>('[data-pv-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.pvJump;
        if (targetId) this.open(targetId);
      });
    });
  }
}
