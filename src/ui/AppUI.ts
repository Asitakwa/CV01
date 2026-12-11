import {
  PROFILE,
  STAGE_META,
  Lang,
  StageId,
  BilingualText,
  ExperienceMilestone,
} from '../data/profile';
import { ProjectedMarker, TelemetryData } from '../scene/EarthScene';
import { animateNumberTicker, scrambleDecode, spawnStarburst } from './effects';
import { SpaceSoundEngine } from './sound';

const STAR_STORAGE_KEY = 'zrm_portfolio_star_state_v1';

export class AppUI {
  private root: HTMLElement;
  private markersLayer: HTMLElement;
  private detailModal: HTMLElement;
  private toastEl: HTMLElement;
  private topProgressFill: HTMLElement | null;
  private sound: SpaceSoundEngine;

  private lang: Lang = 'zh';
  private stage: StageId = 'earth';
  private cinemaView = false;
  private toastTimer = 0;

  // Star Signal persisted state
  private starred = false;
  private starCount = 128;

  // Stage 00 Hero Featured Portfolio Carousel state
  private heroSlideIdx = 0;
  private heroCarouselTimer = 0;
  private heroCarouselPaused = false;

  // Persistent HUD chrome elements
  private chromeBuilt = false;
  private headerEl!: HTMLElement;
  private stageViewportEl!: HTMLElement;
  private cinemaBannerSlot!: HTMLElement;
  private zoomRailEl!: HTMLElement;
  private dockEl!: HTMLElement;
  private dockIndicatorEl!: HTMLElement;
  private markerEls = new Map<string, HTMLButtonElement>();
  private markerCache = new Map<string, { visible: boolean; x: number; y: number; scale: number; active: boolean }>();
  private lastTelLat = '';
  private lastTelLon = '';
  private lastTelAlt = '';
  private lastZoomPct = -1;
  private telemetryLatEl: HTMLElement | null = null;
  private telemetryLonEl: HTMLElement | null = null;
  private telemetryAltEl: HTMLElement | null = null;
  private zoomFillEl: HTMLElement | null = null;

  private onStageChange: (stage: StageId, scrollTarget?: string) => void;
  private onOpenProject: (projectId: string) => void;
  private onToggleCinemaView: () => void;
  private onOpenCommandPalette: () => void;
  private onLangChange: (lang: Lang) => void;
  private onZoomIn: () => void;
  private onZoomOut: () => void;
  private onResetView: () => void;

  constructor(opts: {
    root: HTMLElement;
    markersLayer: HTMLElement;
    detailModal: HTMLElement;
    toastEl: HTMLElement;
    topProgressFill: HTMLElement | null;
    sound: SpaceSoundEngine;
    onStageChange: (stage: StageId, scrollTarget?: string) => void;
    onOpenProject: (projectId: string) => void;
    onToggleCinemaView: () => void;
    onOpenCommandPalette: () => void;
    onLangChange: (lang: Lang) => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onResetView: () => void;
  }) {
    this.root = opts.root;
    this.markersLayer = opts.markersLayer;
    this.detailModal = opts.detailModal;
    this.toastEl = opts.toastEl;
    this.topProgressFill = opts.topProgressFill;
    this.sound = opts.sound;
    this.onStageChange = opts.onStageChange;
    this.onOpenProject = opts.onOpenProject;
    this.onToggleCinemaView = opts.onToggleCinemaView;
    this.onOpenCommandPalette = opts.onOpenCommandPalette;
    this.onLangChange = opts.onLangChange;
    this.onZoomIn = opts.onZoomIn;
    this.onZoomOut = opts.onZoomOut;
    this.onResetView = opts.onResetView;

    this.loadStarState();
    this.buildMarkersDOM();
    this.buildPersistentChrome();
    this.renderStage();
    this.syncChromeState();

    window.addEventListener('resize', () => this.positionDockIndicator());
    this.detailModal.addEventListener('pointerdown', (e) => {
      if (e.target === this.detailModal) this.closeDetailModal();
    });
  }

  private loadStarState(): void {
    try {
      const saved = window.localStorage.getItem(STAR_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.starred === 'boolean') this.starred = parsed.starred;
        if (typeof parsed.count === 'number') this.starCount = parsed.count;
      }
    } catch {
      // Ignore storage errors
    }
  }

  private saveStarState(): void {
    try {
      window.localStorage.setItem(
        STAR_STORAGE_KEY,
        JSON.stringify({ starred: this.starred, count: this.starCount })
      );
    } catch {
      // Ignore storage errors
    }
  }

  private t(text: BilingualText): string {
    return text[this.lang];
  }

  public getLang(): Lang {
    return this.lang;
  }

  public toggleLang(): void {
    this.lang = this.lang === 'zh' ? 'en' : 'zh';
    this.onLangChange(this.lang);
    this.refreshMarkerLabels();
    this.syncChromeState();
    this.renderStage();
  }

  public toggleAudio(): void {
    this.sound.toggle();
    this.syncChromeState();
  }

  public async copyText(val: string, triggerBtn?: HTMLElement): Promise<void> {
    this.sound.playTick();
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      // Ignore clipboard failures
    }
    if (triggerBtn) {
      triggerBtn.classList.add('copied');
      const prev = triggerBtn.textContent || '';
      if (triggerBtn.dataset.copyLabel) {
        triggerBtn.textContent = this.lang === 'zh' ? '✓ 已複製' : '✓ COPIED';
      }
      spawnStarburst(triggerBtn, '#e2ff3d');
      window.setTimeout(() => {
        triggerBtn.classList.remove('copied');
        if (triggerBtn.dataset.copyLabel) {
          triggerBtn.textContent = prev;
        }
      }, 1700);
    }
    this.showToast(this.lang === 'zh' ? `已複製：${val}` : `Copied: ${val}`);
  }

  public isModalOpen(): boolean {
    return this.detailModal.classList.contains('open');
  }

  public closeDetailModal(): void {
    this.detailModal.classList.remove('open');
    this.detailModal.setAttribute('aria-hidden', 'true');
  }

  private openExperienceModal(item: ExperienceMilestone): void {
    this.sound.playTransition();
    this.detailModal.innerHTML = `
      <div class="detail-modal-card">
        <div class="detail-modal-head">
          <span class="ed-chip ed-chip--accent">${item.index} · ${item.year} · ${this.t(item.location)}</span>
          <button type="button" class="detail-modal-close" id="detail-close-btn" aria-label="Close">✕</button>
        </div>
        <h3 class="detail-modal-title">${this.t(item.title)}</h3>
        <div class="detail-modal-role">${this.t(item.role)}</div>
        <ul class="detail-modal-points">
          ${item.highlights.map((h) => `<li>${this.t(h)}</li>`).join('')}
        </ul>
        <div class="tag-row" style="margin-top: 16px;">
          ${item.tags.map((tag) => `<span class="ed-pill-tag ed-pill-tag--dark">${tag}</span>`).join('')}
        </div>
      </div>
    `;
    this.detailModal.classList.add('open');
    this.detailModal.setAttribute('aria-hidden', 'false');
    this.detailModal.querySelector('#detail-close-btn')?.addEventListener('click', () => {
      this.sound.playTick();
      this.closeDetailModal();
    });
  }

  private buildMarkersDOM(): void {
    this.markersLayer.innerHTML = '';
    this.markerEls.clear();

    for (const city of PROFILE.cities) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'city-marker';
      btn.style.setProperty('--marker-accent', city.accentHex);
      btn.style.opacity = '0';
      btn.style.pointerEvents = 'none';
      btn.innerHTML = `
        <span class="marker-dot"></span>
        <span class="marker-name">${city.name[this.lang]}</span>
        <span class="marker-meta">${city.period}</span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.sound.playTransition();
        this.onStageChange(city.id);
      });
      btn.addEventListener('mouseenter', () => this.sound.playTick());
      this.markersLayer.appendChild(btn);
      this.markerEls.set(city.id, btn);
    }
  }

  private refreshMarkerLabels(): void {
    for (const city of PROFILE.cities) {
      const el = this.markerEls.get(city.id);
      if (!el) continue;
      const nameEl = el.querySelector('.marker-name');
      if (nameEl) nameEl.textContent = city.name[this.lang];
    }
  }

  public updateMarkers(markers: ProjectedMarker[]): void {
    for (const m of markers) {
      const el = this.markerEls.get(m.id);
      if (!el) continue;

      const shouldShow = m.visible && this.stage !== 'capabilities';
      const isActive = this.stage === m.id || m.hovered;
      const rx = Math.round(m.x * 2) / 2;
      const ry = Math.round((m.y - 12) * 2) / 2;
      const prev = this.markerCache.get(m.id);

      if (!shouldShow) {
        if (!prev || prev.visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          this.markerCache.set(m.id, { visible: false, x: rx, y: ry, scale: m.scale, active: false });
        }
        continue;
      }

      if (!prev || !prev.visible) {
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      }

      if (!prev || !prev.visible || prev.x !== rx || prev.y !== ry || prev.scale !== m.scale) {
        el.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -100%) scale(${m.scale.toFixed(2)})`;
      }

      if (!prev || prev.active !== isActive) {
        el.classList.toggle('active', isActive);
      }

      this.markerCache.set(m.id, { visible: true, x: rx, y: ry, scale: m.scale, active: isActive });
    }
  }

  public updateTelemetry(data: TelemetryData): void {
    if (this.telemetryLatEl) {
      const latDir = data.lat >= 0 ? 'N' : 'S';
      const nextLat = `${Math.abs(data.lat).toFixed(2)}°${latDir}`;
      if (nextLat !== this.lastTelLat) {
        this.lastTelLat = nextLat;
        this.telemetryLatEl.textContent = nextLat;
      }
    }
    if (this.telemetryLonEl) {
      const lonDir = data.lon >= 0 ? 'E' : 'W';
      const nextLon = `${Math.abs(data.lon).toFixed(2)}°${lonDir}`;
      if (nextLon !== this.lastTelLon) {
        this.lastTelLon = nextLon;
        this.telemetryLonEl.textContent = nextLon;
      }
    }
    if (this.telemetryAltEl) {
      const nextAlt = `${data.altitudeKm.toLocaleString()} KM`;
      if (nextAlt !== this.lastTelAlt) {
        this.lastTelAlt = nextAlt;
        this.telemetryAltEl.textContent = nextAlt;
      }
    }
    if (this.zoomFillEl && data.zoomPercent !== this.lastZoomPct) {
      this.lastZoomPct = data.zoomPercent;
      this.zoomFillEl.style.transform = `scaleY(${(data.zoomPercent / 100).toFixed(3)})`;
    }
  }

  public setState(stage: StageId, cinemaView: boolean, scrollTarget?: string): void {
    const stageChanged = this.stage !== stage;
    this.stage = stage;
    this.cinemaView = cinemaView;
    this.syncChromeState();
    if (stageChanged) {
      this.closeDetailModal();
      this.renderStage();
    }
    if (stage === 'capabilities' && scrollTarget) {
      requestAnimationFrame(() => {
        const el = this.stageViewportEl.querySelector<HTMLElement>(`#${scrollTarget}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  public showToast(msg: string): void {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('show');
    }, 2200);
  }

  private buildPersistentChrome(): void {
    if (this.chromeBuilt) return;
    this.chromeBuilt = true;

    const dockBtnsHtml = STAGE_META.map(
      (item) => `
      <button type="button" class="dock-btn" data-dock-stage="${item.id}">
        <span class="dock-idx">${item.index}</span>
        <span class="dock-lbl">${this.t(item.label)}</span>
      </button>
    `
    ).join('');

    this.root.innerHTML = `
      <header class="nav" id="hud-top">
        <div class="nav__brand" id="brand-home">
          <div class="nav__mark">ZRM</div>
          <div class="nav__brand-text">
            <span class="nav__brand-name" id="hud-brand-name">${this.t(PROFILE.name)}</span>
            <span class="nav__brand-sub">ZHANG RUIMIAO · 2026</span>
          </div>
        </div>

        <div class="telemetry-strip" id="telemetry-strip">
          <span class="telemetry-live">8K ORBIT</span>
          <span>LAT <strong id="tel-lat">18.00°N</strong></span>
          <span>LON <strong id="tel-lon">78.00°E</strong></span>
          <span>ALT <strong id="tel-alt">11,200 KM</strong></span>
        </div>

        <div class="nav__actions">
          <button type="button" class="nav__btn" id="btn-cmdk" title="Command Palette">
            <span id="lbl-cmdk">索引</span>
            <kbd class="nav__kbd">⌘K</kbd>
          </button>
          <button type="button" class="nav__btn" id="btn-cinema-view">
            <span id="lbl-cinema">沉浸觀星</span>
          </button>
          <button type="button" class="nav__btn" id="btn-lang">
            <span id="lbl-lang">EN</span>
          </button>
          <button type="button" class="nav__btn" id="btn-audio">
            <span id="lbl-audio">♪ OFF</span>
          </button>
          <button type="button" class="nav__cta" id="btn-contact-jump">
            <span id="lbl-contact">聯絡我</span> →
          </button>
        </div>
      </header>

      <div id="cinema-banner-slot"></div>

      <aside class="zoom-rail" id="zoom-rail" aria-label="Earth Zoom Controls">
        <button type="button" class="zoom-btn" id="btn-zoom-in" title="Zoom In (+)">+</button>
        <div class="zoom-meter" aria-hidden="true">
          <div class="zoom-meter-fill" id="zoom-meter-fill"></div>
        </div>
        <button type="button" class="zoom-btn" id="btn-zoom-out" title="Zoom Out (-)">−</button>
        <button type="button" class="zoom-btn zoom-reset" id="btn-zoom-reset" title="Reset View">↺</button>
      </aside>

      <main class="stage-viewport" id="stage-viewport"></main>

      <footer class="hud-bottom" id="hud-bottom">
        <nav class="stage-dock" id="stage-dock" aria-label="Journey Navigation">
          <span class="dock-indicator" id="dock-indicator"></span>
          ${dockBtnsHtml}
        </nav>
      </footer>
    `;

    this.headerEl = this.root.querySelector('#hud-top')!;
    this.stageViewportEl = this.root.querySelector('#stage-viewport')!;
    this.cinemaBannerSlot = this.root.querySelector('#cinema-banner-slot')!;
    this.zoomRailEl = this.root.querySelector('#zoom-rail')!;
    this.dockEl = this.root.querySelector('#stage-dock')!;
    this.dockIndicatorEl = this.root.querySelector('#dock-indicator')!;
    this.telemetryLatEl = this.root.querySelector('#tel-lat');
    this.telemetryLonEl = this.root.querySelector('#tel-lon');
    this.telemetryAltEl = this.root.querySelector('#tel-alt');
    this.zoomFillEl = this.root.querySelector('#zoom-meter-fill');

    // Bind persistent chrome listeners once
    this.root.querySelector('#brand-home')?.addEventListener('click', () => {
      this.sound.playTransition();
      this.onStageChange('earth');
    });

    this.root.querySelector('#btn-cmdk')?.addEventListener('click', () => {
      this.sound.playTick();
      this.onOpenCommandPalette();
    });

    this.root.querySelector('#btn-cinema-view')?.addEventListener('click', () => {
      this.sound.playTransition();
      this.onToggleCinemaView();
    });

    this.root.querySelector('#btn-lang')?.addEventListener('click', () => {
      this.sound.playTick();
      this.toggleLang();
    });

    this.root.querySelector('#btn-audio')?.addEventListener('click', () => {
      this.toggleAudio();
    });

    this.root.querySelector('#btn-contact-jump')?.addEventListener('click', () => {
      this.sound.playTransition();
      this.onStageChange('capabilities', 'sec-contact');
    });

    this.root.querySelector('#btn-zoom-in')?.addEventListener('click', () => {
      this.sound.playTick();
      this.onZoomIn();
    });

    this.root.querySelector('#btn-zoom-out')?.addEventListener('click', () => {
      this.sound.playTick();
      this.onZoomOut();
    });

    this.root.querySelector('#btn-zoom-reset')?.addEventListener('click', () => {
      this.sound.playTransition();
      this.onResetView();
    });

    this.dockEl.querySelectorAll<HTMLButtonElement>('[data-dock-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.dockStage as StageId;
        if (!target) return;
        this.sound.playTransition();
        this.onStageChange(target);
      });
      btn.addEventListener('mouseenter', () => this.sound.playTick());
    });
  }

  private syncChromeState(): void {
    const isEditorial = this.stage === 'capabilities';

    // Switch top navbar to CV01 frosted light editorial bar on Stage 05 & hide 3D markers cleanly
    this.headerEl.classList.toggle('is-editorial', isEditorial);
    this.root.classList.toggle('mode-editorial', isEditorial);
    this.zoomRailEl.classList.toggle('is-hidden', isEditorial);
    this.markersLayer.style.visibility = isEditorial ? 'hidden' : 'visible';
    this.markersLayer.style.opacity = isEditorial ? '0' : '1';

    const brandName = this.root.querySelector('#hud-brand-name');
    if (brandName) brandName.textContent = this.t(PROFILE.name);

    const lblCmdk = this.root.querySelector('#lbl-cmdk');
    if (lblCmdk) lblCmdk.textContent = this.lang === 'zh' ? '索引' : 'INDEX';

    const btnCinema = this.root.querySelector<HTMLButtonElement>('#btn-cinema-view');
    const lblCinema = this.root.querySelector('#lbl-cinema');
    if (btnCinema) {
      btnCinema.style.display = isEditorial ? 'none' : '';
      btnCinema.classList.toggle('active', this.cinemaView);
    }
    if (lblCinema) {
      lblCinema.textContent =
        this.lang === 'zh'
          ? this.cinemaView
            ? '顯示面板'
            : '沉浸觀星'
          : this.cinemaView
            ? 'SHOW UI'
            : 'ORBIT VIEW';
    }

    const lblLang = this.root.querySelector('#lbl-lang');
    if (lblLang) lblLang.textContent = this.lang === 'zh' ? 'EN' : '繁中';

    const btnAudio = this.root.querySelector('#btn-audio');
    const lblAudio = this.root.querySelector('#lbl-audio');
    btnAudio?.classList.toggle('active', this.sound.isEnabled());
    if (lblAudio) lblAudio.textContent = this.sound.isEnabled() ? '♪ ON' : '♪ OFF';

    const lblContact = this.root.querySelector('#lbl-contact');
    if (lblContact) lblContact.textContent = this.lang === 'zh' ? '聯絡我' : 'CONTACT';

    this.stageViewportEl.classList.toggle('free-orbit-hidden', this.cinemaView && !isEditorial);
    this.stageViewportEl.classList.toggle('is-editorial-viewport', isEditorial);

    // Top 3px acid-lime progress bar tracking current journey stage
    if (this.topProgressFill) {
      const idx = STAGE_META.findIndex((s) => s.id === this.stage);
      const frac = Math.max(0.08, (idx + 1) / STAGE_META.length);
      this.topProgressFill.style.transform = `scaleX(${frac.toFixed(3)})`;
    }

    if (this.cinemaView && !isEditorial) {
      this.cinemaBannerSlot.innerHTML = `
        <div class="free-orbit-banner">
          <span>✦ ${
            this.lang === 'zh'
              ? '純淨觀星模式：滑鼠滾輪縮放 · 拖曳甩動旋轉 · 點擊城市信標降落'
              : 'ORBIT VIEW: SCROLL TO ZOOM · FLICK TO SPIN · CLICK ANY CITY BEACON'
          }</span>
          <button type="button" class="nav__cta" id="exit-cinema-btn" style="padding: 5px 12px; font-size: 11px;">${
            this.lang === 'zh' ? '顯示面板' : 'SHOW UI'
          }</button>
        </div>
      `;
      this.cinemaBannerSlot.querySelector('#exit-cinema-btn')?.addEventListener('click', () => {
        this.sound.playTransition();
        this.onToggleCinemaView();
      });
    } else {
      this.cinemaBannerSlot.innerHTML = '';
    }

    STAGE_META.forEach((item) => {
      const btn = this.dockEl.querySelector<HTMLButtonElement>(`[data-dock-stage="${item.id}"]`);
      if (!btn) return;
      const lbl = btn.querySelector('.dock-lbl');
      if (lbl) lbl.textContent = this.t(item.label);
      btn.classList.toggle('active', this.stage === item.id && !this.cinemaView);
    });

    requestAnimationFrame(() => this.positionDockIndicator());
  }

  private positionDockIndicator(): void {
    const activeBtn = this.dockEl.querySelector<HTMLButtonElement>('.dock-btn.active');
    if (!activeBtn) {
      this.dockIndicatorEl.style.opacity = '0';
      return;
    }
    this.dockIndicatorEl.style.opacity = '1';
    this.dockIndicatorEl.style.width = `${activeBtn.offsetWidth}px`;
    this.dockIndicatorEl.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
  }

  private renderStageContent(): string {
    if (this.stage === 'earth') {
      const featured = PROFILE.portfolioProjects[this.heroSlideIdx] || PROFILE.portfolioProjects[0];
      const tabsHtml = PROFILE.portfolioProjects
        .map(
          (p, i) => `
          <button type="button" class="cv-hero__tab ${i === this.heroSlideIdx ? 'is-active' : ''}" data-hero-slide="${i}" aria-label="${p.titleZh}">
            <span>0${i + 1}</span>
            <span class="cv-hero__tab-bar"><span class="cv-hero__tab-fill"></span></span>
          </button>
        `
        )
        .join('');

      return `
        <div class="cv-hero">
          <div class="cv-hero__main">
            <div class="cv-eyebrow">
              <span class="cv-eyebrow__rule"></span>
              <span data-decode="true">${this.t(PROFILE.heroKicker)}</span>
            </div>
            <h1 class="cv-hero__title">
              <span>${this.t(PROFILE.heroTitle)}</span>
              <i>${this.lang === 'zh' ? 'Zhang Ruimiao' : '張睿淼'}</i>
            </h1>
            <p class="cv-hero__bio">${this.t(PROFILE.heroSubtitle)}</p>
            <div class="cv-hero__ctas">
              <button type="button" class="btn-pill btn-pill--accent" data-go-stage="china">
                <span>${this.lang === 'zh' ? '鎖定中國 · 三城軌跡' : 'ZOOM TO CHINA · 3 CITIES'}</span>
                <span>→</span>
              </button>
              <button type="button" class="btn-pill btn-pill--ghost" data-go-stage="capabilities">
                <span>${this.lang === 'zh' ? '瀏覽作品集（04）' : 'SELECTED WORKS (04)'}</span>
              </button>
              <button type="button" class="btn-pill btn-pill--ghost" data-open-project="chroma-dunhuang">
                <span>${this.lang === 'zh' ? '尋彩敦煌裝置 ↗' : 'CHROMA DUNHUANG ↗'}</span>
              </button>
            </div>
          </div>

          <div class="cv-hero__bar" id="hero-carousel-bar">
            <div class="cv-hero__carousel">
              <button type="button" class="cv-hero__feat" id="hero-feat-btn" data-open-project="${featured.id}">
                <span class="cv-hero__feat-idx" id="hero-feat-idx">${featured.index}</span>
                <span class="cv-hero__feat-title" id="hero-feat-title">
                  ${this.lang === 'zh' ? featured.titleZh : featured.titleEn}
                  <i>${this.lang === 'zh' ? featured.titleEn : featured.titleZh}</i>
                </span>
                <span class="cv-hero__feat-cta">${this.lang === 'zh' ? '查看項目 ↗' : 'VIEW PROJECT ↗'}</span>
              </button>
              <div class="cv-hero__tabs" id="hero-carousel-tabs">${tabsHtml}</div>
            </div>
            <div class="cv-hero__cue">
              <span>${this.lang === 'zh' ? 'SCROLL 縮放地球 · DRAG 慣性旋轉 · ⌘K' : 'SCROLL ZOOM · FLICK SPIN · ⌘K'}</span>
            </div>
          </div>
        </div>
      `;
    }

    if (this.stage === 'china') {
      const cityCardsHtml = PROFILE.cities
        .map(
          (city) => `
          <button type="button" class="ed-city-row" style="--row-accent: ${city.accentHex}" data-go-stage="${city.id}">
            <span class="ed-city-row__idx">${city.order}</span>
            <div class="ed-city-row__body">
              <div class="ed-city-row__top">
                <span class="ed-city-row__name">${this.t(city.name)}</span>
                <span class="ed-city-row__en">${this.lang === 'zh' ? city.name.en : city.name.zh}</span>
                <span class="ed-city-row__period">${city.period}</span>
              </div>
              <div class="ed-city-row__theme">${this.t(city.roleTheme)}</div>
            </div>
            <span class="ed-city-row__arrow">→</span>
          </button>
        `
        )
        .join('');

      return `
        <div class="panel-wrapper align-left">
          <section class="holo-panel" style="--panel-accent: #e2ff3d">
            <div class="panel-eyebrow">
              <span data-decode="true">01 // ${this.lang === 'zh' ? '聚焦中國 · 三城時間軌跡' : 'CHINA OVERVIEW · CHRONOLOGICAL ARC'}</span>
              <span class="ed-chip">2019 → 2027</span>
            </div>
            <h2 class="panel-title">
              <span>${this.t(PROFILE.name)}</span>
              <i>ZHENGZHOU · CHENGDU · HK</i>
            </h2>
            <p class="one-liner-quote">${this.t(PROFILE.chinaOneLiner)}</p>
            <div class="ed-city-list">${cityCardsHtml}</div>
            <div class="panel-footer">
              <button type="button" class="btn-pill btn-pill--ghost btn-pill--sm" data-go-stage="earth">
                ← ${this.lang === 'zh' ? '返回地球' : 'Orbit'}
              </button>
              <button type="button" class="btn-pill btn-pill--accent btn-pill--sm" data-go-stage="zhengzhou">
                ${this.lang === 'zh' ? '降落第一站：鄭州' : 'Start: Zhengzhou'} →
              </button>
            </div>
          </section>
        </div>
      `;
    }

    if (this.stage === 'zhengzhou' || this.stage === 'chengdu' || this.stage === 'hongkong') {
      const city = PROFILE.cities.find((c) => c.id === this.stage)!;
      const alignClass = this.stage === 'zhengzhou' ? 'align-right' : 'align-left';
      const stageOrder: StageId[] = ['china', 'zhengzhou', 'chengdu', 'hongkong', 'capabilities'];
      const curIdx = stageOrder.indexOf(this.stage);
      const prevStage = stageOrder[curIdx - 1];
      const nextStage = stageOrder[curIdx + 1];

      const nextLabels: Record<StageId, BilingualText> = {
        earth: { zh: '深空地球', en: 'Orbit' },
        china: { zh: '中國總覽', en: 'China Overview' },
        zhengzhou: { zh: '飛往鄭州', en: 'Fly to Zhengzhou' },
        chengdu: { zh: '下一站：成都', en: 'Next: Chengdu' },
        hongkong: { zh: '下一站：香港', en: 'Next: Hong Kong' },
        capabilities: { zh: '進入作品集與能力總覽', en: 'Open Works & CV' },
      };

      const metricsHtml = city.metrics
        .map(
          (m) => `
          <div class="ed-metric">
            <div class="ed-metric__val" data-ticker="true">${m.value}</div>
            <div class="ed-metric__lbl">${this.t(m.label)}</div>
          </div>
        `
        )
        .join('');

      const highlightsHtml = city.highlights
        .map(
          (h) => `
          <article class="ed-highlight">
            <div class="ed-highlight__head">
              <span class="ed-highlight__tag">${this.t(h.tag)}</span>
              <span class="ed-highlight__period">${h.period}</span>
            </div>
            <h3 class="ed-highlight__title">${this.t(h.title)}</h3>
            <ul class="ed-highlight__points">
              ${h.points.map((p) => `<li>${this.t(p)}</li>`).join('')}
            </ul>
          </article>
        `
        )
        .join('');

      return `
        <div class="panel-wrapper ${alignClass}">
          <section class="holo-panel" style="--panel-accent: ${city.accentHex}">
            <div class="panel-eyebrow">
              <span data-decode="true">${city.order} // ${city.coordsLabel}</span>
              <span class="ed-chip">${city.period}</span>
            </div>
            <h2 class="panel-title">
              <span>${this.t(city.name)}</span>
              <i>${this.lang === 'zh' ? city.name.en : city.name.zh}</i>
            </h2>
            <div class="panel-theme">${this.t(city.roleTheme)}</div>
            <p class="panel-summary">${this.t(city.summary)}</p>
            <div class="ed-metrics-row">${metricsHtml}</div>
            <div class="ed-highlights-list">${highlightsHtml}</div>
            <div class="panel-footer">
              <button type="button" class="btn-pill btn-pill--ghost btn-pill--sm" data-go-stage="${prevStage}">
                ← ${this.lang === 'zh' ? '上一站' : 'Prev'}
              </button>
              <button type="button" class="btn-pill btn-pill--accent btn-pill--sm" data-go-stage="${nextStage}">
                ${this.t(nextLabels[nextStage])} →
              </button>
            </div>
          </section>
        </div>
      `;
    }

    // ========== STAGE 05: CV01 M+ MUSEUM SWISS EDITORIAL SHOWCASE ==========
    const worksGridHtml = PROFILE.portfolioProjects
      .map((proj) => {
        const primary = this.lang === 'zh' ? proj.titleZh : proj.titleEn;
        const secondary = this.lang === 'zh' ? proj.titleEn : proj.titleZh;
        return `
        <button type="button" class="wcard" data-open-project="${proj.id}">
          <div class="wcard__media">
            <img src="${proj.coverImage}" alt="${primary}" loading="lazy" />
            <span class="wcard__badge">${proj.index}</span>
          </div>
          <div class="wcard__meta">
            <span>${this.t(proj.categories)}</span>
            <span>${proj.period}</span>
          </div>
          <h3 class="wcard__title">
            <span>${primary}</span>
            <i>${secondary}</i>
          </h3>
          <p class="wcard__desc">${this.t(proj.summary)}</p>
          <span class="wcard__cta">${this.lang === 'zh' ? '查看完整項目' : 'VIEW FULL PROJECT'} <span>↗</span></span>
        </button>
      `;
      })
      .join('');

    const statsHtml = PROFILE.impactStats
      .map(
        (s) => `
        <div class="cv-stat">
          <div class="cv-stat__num">
            <span data-ticker="true">${s.value}</span><sup>${s.sup}</sup>
          </div>
          <div class="cv-stat__lbl">${this.t(s.label)}</div>
        </div>
      `
      )
      .join('');

    const accordionHtml = PROFILE.capabilities
      .map(
        (cap, idx) => `
        <div class="acc-row ${idx === 0 ? 'is-open' : ''}" data-acc-row>
          <button type="button" class="acc-row__trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}">
            <span class="acc-row__idx">${cap.code}</span>
            <span class="acc-row__title">${this.t(cap.title)}</span>
            <span class="acc-row__sub">${this.t(cap.subtitle)}</span>
            <span class="acc-row__chev" aria-hidden="true">↓</span>
          </button>
          <div class="acc-row__body">
            <div class="acc-row__body-inner">
              <ul class="acc-row__list">
                ${cap.items.map((it) => `<li>${this.t(it)}</li>`).join('')}
              </ul>
              <div class="acc-row__tags">
                ${cap.tags.map((tg) => `<span class="ed-pill-tag">${tg}</span>`).join('')}
              </div>
            </div>
          </div>
        </div>
      `
      )
      .join('');

    const tagCloudHtml = PROFILE.tagCloud
      .map((tag) => `<span class="tagcloud__pill">${tag}</span>`)
      .join('');

    const expCardsHtml = PROFILE.experienceHighlights
      .map(
        (exp) => `
        <button type="button" class="exp-card" data-exp-id="${exp.id}">
          <div class="exp-card__top">
            <span class="exp-card__badge">${exp.year}</span>
            <span class="exp-card__idx">${exp.index}</span>
          </div>
          <h3 class="exp-card__title">
            <span>${this.t(exp.title)}</span>
            ${this.lang === 'zh' ? `<i>${exp.subtitleEn}</i>` : ''}
          </h3>
          <div class="exp-card__role">${this.t(exp.role)} · ${this.t(exp.location)}</div>
          <p class="exp-card__detail">${this.t(exp.detail)}</p>
          <div class="exp-card__foot">
            <div class="exp-card__tags">${exp.tags.slice(0, 3).map((t) => `<span>${t}</span>`).join('')}</div>
            <span class="exp-card__more">${this.lang === 'zh' ? '詳情 ↗' : 'DETAILS ↗'}</span>
          </div>
        </button>
      `
      )
      .join('');

    const honorsHtml = PROFILE.honorsTable
      .map(
        (row) => `
        <div class="honor-row">
          <span class="honor-row__year">${row.year}</span>
          <span class="honor-row__title">${this.t(row.title)}</span>
          <span class="honor-row__cat">${this.t(row.category)}</span>
        </div>
      `
      )
      .join('');

    const marqueeText =
      this.lang === 'zh'
        ? '中國禮物文創設計 · 尋彩敦煌體感裝置 · AI 人機協同 · 內容生態策略 · 影像敘事 · LET’S TALK · '
        : 'CHINA GIFTS DESIGN · CHROMA DUNHUANG ARTTECH · AI HUMAN-IN-THE-LOOP · CONTENT STRATEGY · VISUAL STORYTELLING · LET’S TALK · ';

    return `
      <div class="editorial-shell" id="editorial-shell">
        <!-- 01 — SELECTED WORKS (CV01 Warm Stone Band) -->
        <section class="ed-section ed-section--alt" id="sec-works">
          <div class="ed-wrap">
            <header class="sec-head">
              <div>
                <div class="sec-head__eyebrow">01 — ${this.lang === 'zh' ? '精選作品集 · 中國禮物 × 尋彩敦煌' : 'SELECTED WORKS · CHINA GIFTS × DUNHUANG'}</div>
                <h2 class="sec-head__title">${this.lang === 'zh' ? '精選作品集' : 'Selected Works'} <i>Portfolio</i></h2>
              </div>
              <div class="sec-head__right">
                <p class="sec-head__note">${
                  this.lang === 'zh'
                    ? '涵蓋 2026「中國禮物」香港預選賽三組原創文創禮品系統，以及可落地展廳體感交互藝術裝置《尋彩敦煌：壁畫修復跑酷》。點擊任一卡片展開全螢幕展板詳情。'
                    : 'Featuring three original cultural-creative gifting systems for 2026 China Gifts (HK Preliminary) alongside the exhibition-ready interactive installation Chroma Dunhuang. Click any card to inspect full spreads.'
                }</p>
                <button type="button" class="btn-pill btn-pill--ink btn-pill--sm" data-go-stage="earth">
                  ↺ ${this.lang === 'zh' ? '返回 8K 3D 地球' : 'Back to 8K 3D Earth'}
                </button>
              </div>
            </header>

            <div class="works-grid">${worksGridHtml}</div>
          </div>
        </section>

        <!-- 02 — METRICS & CAPABILITIES ACCORDION (CV01 Editorial Paper Band) -->
        <section class="ed-section ed-section--paper" id="sec-skills">
          <div class="ed-wrap">
            <header class="sec-head">
              <div>
                <div class="sec-head__eyebrow">02 — ${this.lang === 'zh' ? '核心能力與量化成果' : 'CAPABILITIES & QUANTIFIED IMPACT'}</div>
                <h2 class="sec-head__title">${this.lang === 'zh' ? '個人能力矩陣' : 'Capabilities'} <i>& Craft</i></h2>
              </div>
              <p class="sec-head__note">${
                this.lang === 'zh'
                  ? '跨越藝術管理、頭部內容平台運營與 AI 人機協同，將內容判斷力、流程提效與視覺製作能力轉化為可落地成果。'
                  : 'Bridging arts management, major-platform content operations, and AI human-in-the-loop workflows into tangible creative & commercial outcomes.'
              }</p>
            </header>

            <div class="cv-stats">${statsHtml}</div>
            <div class="acc-list">${accordionHtml}</div>
            <div class="tagcloud">${tagCloudHtml}</div>
          </div>
        </section>

        <!-- 03 — PERSONAL EXPERIENCE MILESTONES (CV01 Gallery-Black Band, Preserving All 4 Real Milestones) -->
        <section class="ed-section ed-section--ink" id="sec-experience">
          <div class="ed-wrap">
            <header class="sec-head sec-head--invert">
              <div>
                <div class="sec-head__eyebrow">03 — ${this.lang === 'zh' ? '個人實踐經歷檔案（保留四項核心經歷）' : 'PERSONAL EXPERIENCE MILESTONES'}</div>
                <h2 class="sec-head__title">${this.lang === 'zh' ? '核心實踐經歷' : 'Experience'} <i>Archive</i></h2>
              </div>
              <div class="sec-head__right">
                <p class="sec-head__note">${
                  this.lang === 'zh'
                    ? '完整記錄從鄭州編導教學、成都《閬中古城》紀錄片與 Bilibili 2.5 年 AI 標註提效，到香港嶺南藝術科技碩士進階的四段真實實踐。'
                    : 'Documenting four authentic career milestones across Zhengzhou mentorship, Langzhong documentary, 2.5 years at Bilibili, and Hong Kong Lingnan MScATB.'
                }</p>
                <button type="button" class="btn-pill btn-pill--ghost btn-pill--sm" data-go-stage="china">
                  ◎ ${this.lang === 'zh' ? '在 3D 地球查看三城軌跡' : 'View 3 Cities on 3D Globe'}
                </button>
              </div>
            </header>

            <div class="exp-grid">${expCardsHtml}</div>
          </div>
        </section>

        <!-- 04 — HONORS & CREDENTIALS (CV01 Paper Band) -->
        <section class="ed-section ed-section--paper" id="sec-honors">
          <div class="ed-wrap">
            <header class="sec-head">
              <div>
                <div class="sec-head__eyebrow">04 — ${this.lang === 'zh' ? '榮譽、學歷與語言認證' : 'HONORS & CREDENTIALS'}</div>
                <h2 class="sec-head__title">${this.lang === 'zh' ? '榮譽與認證' : 'Honors'} <i>& Awards</i></h2>
              </div>
            </header>
            <div class="honors-table">${honorsHtml}</div>
          </div>
        </section>

        <!-- PRE-FOOTER ACID-LIME MARQUEE -->
        <div class="cv-marquee" aria-hidden="true">
          <div class="cv-marquee__track">
            <span>${marqueeText}</span>
            <span>${marqueeText}</span>
            <span>${marqueeText}</span>
            <span>${marqueeText}</span>
          </div>
        </div>

        <!-- 05 — CONTACT FOOTER (CV01 Gallery Black) -->
        <footer class="ed-footer" id="sec-contact">
          <div class="ed-wrap">
            <div class="ed-footer__eyebrow">05 — ${this.lang === 'zh' ? '取得聯繫 · 基於香港' : 'GET IN TOUCH · BASED IN HONG KONG'}</div>
            <h2 class="ed-footer__title">${this.lang === 'zh' ? '取得聯繫' : 'Get in Touch'}</h2>

            <div class="ed-footer__contact-rows">
              <div class="ed-footer__contact-item">
                <a class="ed-footer__link" href="mailto:${PROFILE.contact.email}">${PROFILE.contact.email}</a>
                <button type="button" class="btn-pill btn-pill--accent btn-pill--sm" data-copy="${PROFILE.contact.email}" data-copy-label="1">
                  ${this.lang === 'zh' ? '複製郵箱 ⧉' : 'COPY EMAIL ⧉'}
                </button>
              </div>
              <div class="ed-footer__contact-item">
                <span class="ed-footer__phone">${PROFILE.contact.phone}</span>
                <button type="button" class="btn-pill btn-pill--ghost btn-pill--sm" data-copy="${PROFILE.contact.phone}" data-copy-label="1">
                  ${this.lang === 'zh' ? '複製電話 ⧉' : 'COPY PHONE ⧉'}
                </button>
                <button type="button" class="star-signal-btn ${this.starred ? 'starred' : ''}" id="btn-star-signal">
                  <span class="star-icon">${this.starred ? '★' : '☆'}</span>
                  <span>${this.lang === 'zh' ? (this.starred ? '已點亮星標' : '點亮星標') : (this.starred ? 'STARRED' : 'STAR SIGNAL')}</span>
                  <span class="star-count" id="star-count-val">${this.starCount}</span>
                </button>
              </div>
            </div>

            <div class="ed-footer__meta-grid">
              <div>
                <div class="ed-footer__meta-k">EDUCATION</div>
                <div class="ed-footer__meta-v">${
                  this.lang === 'zh'
                    ? '嶺南大學（香港）藝術科技與商業理學碩士（MScATB）<br/>四川傳媒學院 藝術管理（本科）'
                    : 'Lingnan University (HK) · MSc in ArtTech & Business<br/>Sichuan Univ. of Media & Comms · BA Arts Management'
                }</div>
              </div>
              <div>
                <div class="ed-footer__meta-k">FOCUS</div>
                <div class="ed-footer__meta-v">${
                  this.lang === 'zh'
                    ? '內容生態策略 · AI 人機協同 · 文化創意禮品 · 互動藝術裝置'
                    : 'Content Strategy · AI Human-in-the-Loop · Cultural Gifting · Interactive ArtTech'
                }</div>
              </div>
              <div>
                <div class="ed-footer__meta-k">LOCATION & LANGUAGES</div>
                <div class="ed-footer__meta-v">${this.t(PROFILE.contact.location)}<br/>${this.t(PROFILE.contact.languages)}</div>
              </div>
            </div>

            <div class="ed-footer__bottom">
              <span>© 2026 ${PROFILE.name.en} · ${this.lang === 'zh' ? '張睿淼個人主頁與作品集' : 'PERSONAL CV & PORTFOLIO'}</span>
              <div class="ed-footer__bottom-actions">
                <button type="button" class="ed-footer__top-btn" id="btn-scroll-top">↑ ${this.lang === 'zh' ? '回到頂部' : 'TOP'}</button>
                <button type="button" class="ed-footer__top-btn" data-go-stage="earth">◎ ${this.lang === 'zh' ? '返回 3D 地球' : '3D EARTH'}</button>
              </div>
            </div>
          </div>
        </footer>
      </div>
    `;
  }

  private stopHeroCarousel(): void {
    window.clearInterval(this.heroCarouselTimer);
    this.heroCarouselTimer = 0;
  }

  private setHeroSlide(nextIdx: number): void {
    const total = PROFILE.portfolioProjects.length;
    this.heroSlideIdx = ((nextIdx % total) + total) % total;
    const proj = PROFILE.portfolioProjects[this.heroSlideIdx];
    const featBtn = this.stageViewportEl.querySelector<HTMLButtonElement>('#hero-feat-btn');
    const idxEl = this.stageViewportEl.querySelector<HTMLElement>('#hero-feat-idx');
    const titleEl = this.stageViewportEl.querySelector<HTMLElement>('#hero-feat-title');
    if (!featBtn || !idxEl || !titleEl) return;

    featBtn.classList.add('is-swapping');
    window.setTimeout(() => {
      featBtn.dataset.openProject = proj.id;
      idxEl.textContent = proj.index;
      titleEl.innerHTML = `${this.lang === 'zh' ? proj.titleZh : proj.titleEn} <i>${this.lang === 'zh' ? proj.titleEn : proj.titleZh}</i>`;
      featBtn.classList.remove('is-swapping');
    }, 150);

    // Restart progress bar animation cleanly on active tab
    this.stageViewportEl.querySelectorAll<HTMLButtonElement>('[data-hero-slide]').forEach((tab, i) => {
      tab.classList.remove('is-active');
      if (i === this.heroSlideIdx) {
        void tab.offsetWidth;
        tab.classList.add('is-active');
      }
    });
  }

  private startHeroCarousel(): void {
    this.stopHeroCarousel();
    if (this.stage !== 'earth') return;

    const bar = this.stageViewportEl.querySelector<HTMLElement>('#hero-carousel-bar');
    bar?.addEventListener('mouseenter', () => {
      this.heroCarouselPaused = true;
      bar.classList.add('is-paused');
    });
    bar?.addEventListener('mouseleave', () => {
      this.heroCarouselPaused = false;
      bar.classList.remove('is-paused');
    });

    this.stageViewportEl.querySelectorAll<HTMLButtonElement>('[data-hero-slide]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = Number(tab.dataset.heroSlide);
        if (Number.isNaN(idx)) return;
        this.sound.playTick();
        this.setHeroSlide(idx);
        // Reset interval so user gets a full 5.5s on manually selected slide
        this.stopHeroCarousel();
        this.heroCarouselTimer = window.setInterval(() => {
          if (!this.heroCarouselPaused && this.stage === 'earth' && !this.cinemaView) {
            this.setHeroSlide(this.heroSlideIdx + 1);
          }
        }, 5500);
      });
    });

    this.heroCarouselPaused = false;
    this.heroCarouselTimer = window.setInterval(() => {
      if (!this.heroCarouselPaused && this.stage === 'earth' && !this.cinemaView) {
        this.setHeroSlide(this.heroSlideIdx + 1);
      }
    }, 5500);
  }

  private renderStage(): void {
    this.stopHeroCarousel();
    this.stageViewportEl.innerHTML = this.renderStageContent();

    if (this.stage === 'earth') {
      this.startHeroCarousel();
    }

    // Stage navigation triggers
    this.stageViewportEl.querySelectorAll<HTMLElement>('[data-go-stage]').forEach((el) => {
      el.addEventListener('click', () => {
        const target = el.dataset.goStage as StageId;
        if (!target) return;
        this.sound.playTransition();
        this.onStageChange(target);
      });
      el.addEventListener('mouseenter', () => this.sound.playTick());
    });

    // Open CV01 full-screen dark Project Viewer (.pv)
    this.stageViewportEl.querySelectorAll<HTMLElement>('[data-open-project]').forEach((el) => {
      el.addEventListener('click', () => {
        const projectId = el.dataset.openProject;
        if (projectId) this.onOpenProject(projectId);
      });
      el.addEventListener('mouseenter', () => this.sound.playTick());
    });

    // Open experience milestone detail modal
    this.stageViewportEl.querySelectorAll<HTMLElement>('[data-exp-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const item = PROFILE.experienceHighlights.find((x) => x.id === el.dataset.expId);
        if (item) this.openExperienceModal(item);
      });
      el.addEventListener('mouseenter', () => this.sound.playTick());
    });

    // CV01 Capability Accordion toggles
    this.stageViewportEl.querySelectorAll<HTMLElement>('[data-acc-row]').forEach((row) => {
      const trigger = row.querySelector<HTMLButtonElement>('.acc-row__trigger');
      trigger?.addEventListener('click', () => {
        this.sound.playTick();
        const isOpen = row.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    });

    // Copy buttons
    this.stageViewportEl.querySelectorAll<HTMLElement>('[data-copy]').forEach((el) => {
      el.addEventListener('click', () => {
        const val = el.dataset.copy;
        if (val) this.copyText(val, el);
      });
    });

    // Scroll to top of Stage 05 editorial shell
    this.stageViewportEl.querySelector('#btn-scroll-top')?.addEventListener('click', () => {
      this.sound.playTick();
      const shell = this.stageViewportEl.querySelector<HTMLElement>('#editorial-shell');
      shell?.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Star Signal burst button
    const starBtn = this.stageViewportEl.querySelector<HTMLButtonElement>('#btn-star-signal');
    starBtn?.addEventListener('click', () => {
      this.starred = !this.starred;
      this.starCount += this.starred ? 1 : -1;
      this.saveStarState();
      this.sound.playTransition();

      starBtn.classList.toggle('starred', this.starred);
      starBtn.classList.remove('pop');
      void starBtn.offsetWidth;
      starBtn.classList.add('pop');

      const iconEl = starBtn.querySelector('.star-icon');
      const countEl = starBtn.querySelector('#star-count-val');
      const textSpan = starBtn.querySelectorAll('span')[1];
      if (iconEl) iconEl.textContent = this.starred ? '★' : '☆';
      if (countEl) countEl.textContent = String(this.starCount);
      if (textSpan) {
        textSpan.textContent =
          this.lang === 'zh'
            ? this.starred
              ? '已點亮星標'
              : '點亮星標'
            : this.starred
              ? 'STARRED'
              : 'STAR SIGNAL';
      }

      if (this.starred) {
        spawnStarburst(starBtn, '#e2ff3d');
        this.showToast(this.lang === 'zh' ? '✦ 感謝點亮星標訊號！' : '✦ Star Signal illuminated!');
      }
    });

    // Defer kinetic decode & number ticker to next frame for zero mount hitch
    requestAnimationFrame(() => {
      this.stageViewportEl.querySelectorAll<HTMLElement>('[data-decode="true"]').forEach((el) => {
        scrambleDecode(el, el.textContent || '', 260);
      });
      this.stageViewportEl.querySelectorAll<HTMLElement>('[data-ticker="true"]').forEach((el) => {
        animateNumberTicker(el, el.textContent || '', 480);
      });
    });
  }
}
