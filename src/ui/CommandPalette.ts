import { Lang, PROFILE, StageId } from '../data/profile';
import { SpaceSoundEngine } from './sound';

export interface CommandItem {
  id: string;
  group: { zh: string; en: string };
  label: { zh: string; en: string };
  hint?: string;
  keywords: string;
  action: () => void;
}

/**
 * Raycast / CV01-styled zero-lag Command Palette (⌘K / Ctrl+K).
 */
export class CommandPalette {
  private overlay: HTMLDivElement;
  private inputEl: HTMLInputElement;
  private listEl: HTMLDivElement;
  private footerHintEl: HTMLElement;

  private isOpen = false;
  private lang: Lang = 'zh';
  private selectedIndex = 0;
  private filtered: CommandItem[] = [];
  private items: CommandItem[] = [];
  private sound: SpaceSoundEngine;

  constructor(opts: {
    sound: SpaceSoundEngine;
    onGoStage: (stage: StageId) => void;
    onOpenProject: (projectId: string) => void;
    onToggleLang: () => void;
    onToggleCinema: () => void;
    onToggleAudio: () => void;
    onResetView: () => void;
    onCopy: (value: string) => void;
  }) {
    this.sound = opts.sound;

    const projectItems: CommandItem[] = PROFILE.portfolioProjects.map((p) => ({
      id: `proj-${p.id}`,
      group: { zh: '精選作品集', en: 'SELECTED WORKS' },
      label: { zh: `${p.index} · ${p.titleZh}`, en: `${p.index} · ${p.titleEn}` },
      hint: 'VIEW ↗',
      keywords: `${p.titleZh} ${p.titleEn} ${p.categories.zh} ${p.categories.en} 中國禮物 蜀文化 竹子 熊貓 三星堆 茶具 敦煌 作品集 project work panda bamboo sanxingdui`,
      action: () => opts.onOpenProject(p.id),
    }));

    this.items = [
      ...projectItems,
      {
        id: 'go-earth',
        group: { zh: '星軌導覽', en: 'NAVIGATION' },
        label: { zh: '00 深空地球 · 軌道全景', en: '00 Deep Space Orbit' },
        hint: '1',
        keywords: 'earth orbit 地球 軌道 首頁 home',
        action: () => opts.onGoStage('earth'),
      },
      {
        id: 'go-china',
        group: { zh: '星軌導覽', en: 'NAVIGATION' },
        label: { zh: '01 聚焦中國 · 三城時間軌跡', en: '01 Focus China · Overview' },
        hint: '2',
        keywords: 'china overview 中國 總覽 簡介',
        action: () => opts.onGoStage('china'),
      },
      {
        id: 'go-zhengzhou',
        group: { zh: '星軌導覽', en: 'NAVIGATION' },
        label: { zh: '02 鄭州 · 影像敘事教學 (2019)', en: '02 Zhengzhou · Film Mentorship' },
        hint: '3',
        keywords: 'zhengzhou 鄭州 郑州 2019 教學 編導',
        action: () => opts.onGoStage('zhengzhou'),
      },
      {
        id: 'go-chengdu',
        group: { zh: '星軌導覽', en: 'NAVIGATION' },
        label: { zh: '03 成都 · Bilibili AI 協同與內容生態 (2018–2024)', en: '03 Chengdu · Bilibili & AI Workflow' },
        hint: '4',
        keywords: 'chengdu 成都 bilibili 嗶哩嗶哩 ai 數據 紀錄片',
        action: () => opts.onGoStage('chengdu'),
      },
      {
        id: 'go-hongkong',
        group: { zh: '星軌導覽', en: 'NAVIGATION' },
        label: { zh: '04 香港 · 嶺南大學藝術科技碩士 (2025–2027)', en: '04 Hong Kong · Lingnan ArtTech MSc' },
        hint: '5',
        keywords: 'hongkong hk 香港 嶺南 碩士 arttech mscatb',
        action: () => opts.onGoStage('hongkong'),
      },
      {
        id: 'go-capabilities',
        group: { zh: '星軌導覽', en: 'NAVIGATION' },
        label: { zh: '05 作品集、經歷與能力總覽', en: '05 Works, Experience & Capabilities' },
        hint: '6',
        keywords: 'capabilities skills outcomes works cv 能力 成果 作品 榮譽 簡歷',
        action: () => opts.onGoStage('capabilities'),
      },
      {
        id: 'copy-email',
        group: { zh: '快速聯絡', en: 'CONTACT' },
        label: { zh: `複製郵箱 · ${PROFILE.contact.email}`, en: `Copy Email · ${PROFILE.contact.email}` },
        hint: 'COPY',
        keywords: 'email mail 郵箱 邮箱 contact 聯繫',
        action: () => opts.onCopy(PROFILE.contact.email),
      },
      {
        id: 'copy-phone',
        group: { zh: '快速聯絡', en: 'CONTACT' },
        label: { zh: `複製香港電話 · ${PROFILE.contact.phone}`, en: `Copy HK Phone · ${PROFILE.contact.phone}` },
        hint: 'COPY',
        keywords: 'phone tel 電話 电话 +852 contact 聯繫',
        action: () => opts.onCopy(PROFILE.contact.phone),
      },
      {
        id: 'toggle-lang',
        group: { zh: '系統控制', en: 'CONTROLS' },
        label: { zh: '切換語言 · 繁體中文 / English', en: 'Switch Language · EN / 繁體中文' },
        hint: 'LANG',
        keywords: 'language english chinese 語言 英文 中文 繁體',
        action: () => opts.onToggleLang(),
      },
      {
        id: 'toggle-cinema',
        group: { zh: '系統控制', en: 'CONTROLS' },
        label: { zh: '沉浸觀星 · 隱藏 / 顯示介面面板', en: 'Toggle Cinema View (Hide/Show UI)' },
        hint: 'VIEW',
        keywords: 'cinema orbit hide ui 沉浸 觀星 隱藏 地球',
        action: () => opts.onToggleCinema(),
      },
      {
        id: 'toggle-audio',
        group: { zh: '系統控制', en: 'CONTROLS' },
        label: { zh: '開關深空環境音效', en: 'Toggle Deep-Space Audio' },
        hint: 'AUDIO',
        keywords: 'audio sound music 音效 聲音 靜音',
        action: () => opts.onToggleAudio(),
      },
      {
        id: 'reset-view',
        group: { zh: '系統控制', en: 'CONTROLS' },
        label: { zh: '重置當前 3D 地球視角', en: 'Reset 3D Earth Camera View' },
        hint: '↺',
        keywords: 'reset camera zoom 重置 視角 縮放',
        action: () => opts.onResetView(),
      },
    ];

    this.overlay = document.createElement('div');
    this.overlay.className = 'cmdk-overlay';
    this.overlay.setAttribute('role', 'dialog');
    this.overlay.setAttribute('aria-modal', 'true');
    this.overlay.setAttribute('aria-label', 'Command Palette');
    this.overlay.innerHTML = `
      <div class="cmdk-dialog">
        <div class="cmdk-input-row">
          <span class="cmdk-search-icon">⌘</span>
          <input type="text" class="cmdk-input" autocomplete="off" spellcheck="false" />
          <kbd class="cmdk-esc">ESC</kbd>
        </div>
        <div class="cmdk-list"></div>
        <div class="cmdk-footer">
          <span class="cmdk-footer-hint"></span>
          <span class="cmdk-footer-keys"><kbd>↑↓</kbd> <kbd>↵</kbd></span>
        </div>
      </div>
    `;

    this.inputEl = this.overlay.querySelector('.cmdk-input')!;
    this.listEl = this.overlay.querySelector('.cmdk-list')!;
    this.footerHintEl = this.overlay.querySelector('.cmdk-footer-hint')!;

    this.overlay.addEventListener('pointerdown', (e) => {
      if (e.target === this.overlay) this.close();
    });

    this.inputEl.addEventListener('input', () => {
      this.selectedIndex = 0;
      this.renderList();
    });

    this.inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (this.filtered.length > 0) {
          this.selectedIndex = (this.selectedIndex + 1) % this.filtered.length;
          this.renderList();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (this.filtered.length > 0) {
          this.selectedIndex = (this.selectedIndex - 1 + this.filtered.length) % this.filtered.length;
          this.renderList();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = this.filtered[this.selectedIndex];
        if (chosen) this.execute(chosen);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.close();
      }
    });

    document.body.appendChild(this.overlay);
  }

  public setLang(lang: Lang): void {
    this.lang = lang;
    if (this.isOpen) this.renderList();
  }

  public getIsOpen(): boolean {
    return this.isOpen;
  }

  public open(): void {
    this.isOpen = true;
    this.selectedIndex = 0;
    this.inputEl.value = '';
    this.inputEl.placeholder =
      this.lang === 'zh'
        ? '搜尋中國禮物、尋彩敦煌、三城經歷或快捷指令…'
        : 'Search China Gifts, Dunhuang, cities, or commands…';
    this.footerHintEl.textContent =
      this.lang === 'zh' ? '即時索引 · 零延遲跳轉' : 'Instant Index · Zero-Latency Jump';
    this.overlay.classList.add('open');
    this.renderList();
    this.inputEl.focus();
  }

  public close(): void {
    this.isOpen = false;
    this.overlay.classList.remove('open');
  }

  public toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  private execute(item: CommandItem): void {
    this.sound.playTransition();
    this.close();
    item.action();
  }

  private renderList(): void {
    const q = this.inputEl.value.trim().toLowerCase();
    this.filtered = q
      ? this.items.filter(
          (item) =>
            item.label.zh.toLowerCase().includes(q) ||
            item.label.en.toLowerCase().includes(q) ||
            item.keywords.toLowerCase().includes(q)
        )
      : this.items;

    if (this.filtered.length === 0) {
      this.listEl.innerHTML = `<div class="cmdk-empty">${
        this.lang === 'zh' ? '沒有匹配的指令' : 'No matching commands'
      }</div>`;
      return;
    }

    if (this.selectedIndex >= this.filtered.length) {
      this.selectedIndex = 0;
    }

    let html = '';
    let lastGroup = '';

    this.filtered.forEach((item, idx) => {
      const grp = item.group[this.lang];
      if (grp !== lastGroup) {
        html += `<div class="cmdk-group">${grp}</div>`;
        lastGroup = grp;
      }
      html += `
        <button type="button" class="cmdk-item ${idx === this.selectedIndex ? 'selected' : ''}" data-cmd-idx="${idx}">
          <span class="cmdk-item-label">${item.label[this.lang]}</span>
          ${item.hint ? `<kbd class="cmdk-item-hint">${item.hint}</kbd>` : ''}
        </button>
      `;
    });

    this.listEl.innerHTML = html;

    this.listEl.querySelectorAll<HTMLButtonElement>('.cmdk-item').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        const idx = Number(btn.dataset.cmdIdx);
        if (idx !== this.selectedIndex) {
          this.selectedIndex = idx;
          this.listEl.querySelectorAll('.cmdk-item').forEach((el, i) => {
            el.classList.toggle('selected', i === this.selectedIndex);
          });
        }
      });
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.cmdIdx);
        const chosen = this.filtered[idx];
        if (chosen) this.execute(chosen);
      });
    });

    const activeEl = this.listEl.querySelector<HTMLElement>('.cmdk-item.selected');
    activeEl?.scrollIntoView({ block: 'nearest' });
  }
}
