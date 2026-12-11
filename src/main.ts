import './styles/main.css';
import { STAGE_META, StageId } from './data/profile';
import { EarthScene } from './scene/EarthScene';
import { AppUI } from './ui/AppUI';
import { CommandPalette } from './ui/CommandPalette';
import { PortfolioViewer } from './ui/PortfolioViewer';
import { SpaceSoundEngine } from './ui/sound';

const stageOrder: StageId[] = STAGE_META.map((s) => s.id);
let currentStage: StageId = 'earth';

const webglContainer = document.getElementById('webgl-container')!;
const markersLayer = document.getElementById('markers-layer')!;
const uiRoot = document.getElementById('ui-root')!;
const pvOverlay = document.getElementById('pv-overlay')!;
const detailModal = document.getElementById('detail-modal')!;
const toastEl = document.getElementById('toast')!;
const topProgressFill = document.getElementById('top-progress-fill');
const preloader = document.getElementById('preloader')!;
const loaderNum = document.getElementById('loader-num');
const loaderBarFill = document.getElementById('loader-bar-fill');

const sound = new SpaceSoundEngine();

let earthScene: EarthScene;
let appUI: AppUI;
let commandPalette: CommandPalette;
let portfolioViewer: PortfolioViewer;

function syncWebGLPause(): void {
  const shouldPause = currentStage === 'capabilities' || portfolioViewer.isOpen();
  earthScene.setPaused(shouldPause);
}

function goToStage(next: StageId, scrollTarget?: string): void {
  currentStage = next;
  if (next !== 'capabilities') {
    earthScene.setStage(next, false);
  }
  appUI.setState(next, false, scrollTarget);
  syncWebGLPause();
}

function toggleCinema(): void {
  if (currentStage === 'capabilities') return;
  const nextCinema = !earthScene.isCinemaView();
  earthScene.setCinemaView(nextCinema);
  appUI.setState(currentStage, nextCinema);
}

function stepStage(delta: 1 | -1): void {
  const idx = stageOrder.indexOf(currentStage);
  const nextIdx = Math.max(0, Math.min(stageOrder.length - 1, idx + delta));
  if (nextIdx !== idx) {
    sound.playTransition();
    goToStage(stageOrder[nextIdx]);
  }
}

// CV01 0 → 100 curtain preloader counter
let loaderVal = 0;
let texturesReady = false;
let loaderDismissed = false;

function dismissPreloader(): void {
  if (loaderDismissed) return;
  loaderDismissed = true;
  if (loaderNum) loaderNum.textContent = '100';
  if (loaderBarFill) loaderBarFill.style.transform = 'scaleX(1)';
  window.setTimeout(() => {
    preloader.classList.add('is-done');
  }, 180);
}

function tickLoader(): void {
  if (loaderDismissed) return;
  const cap = texturesReady ? 100 : 88;
  loaderVal += texturesReady ? 12 : Math.max(1.5, (cap - loaderVal) * 0.08);
  if (loaderVal >= 99.5 && texturesReady) {
    dismissPreloader();
    return;
  }
  const shown = Math.min(99, Math.floor(loaderVal));
  if (loaderNum) loaderNum.textContent = String(shown).padStart(2, '0');
  if (loaderBarFill) loaderBarFill.style.transform = `scaleX(${(shown / 100).toFixed(3)})`;
  requestAnimationFrame(tickLoader);
}
requestAnimationFrame(tickLoader);

portfolioViewer = new PortfolioViewer({
  overlay: pvOverlay,
  sound,
  onClose: () => syncWebGLPause(),
  onToggleLang: () => appUI.toggleLang(),
});

commandPalette = new CommandPalette({
  sound,
  onGoStage: (stage) => goToStage(stage),
  onOpenProject: (projectId) => {
    portfolioViewer.open(projectId);
    syncWebGLPause();
  },
  onToggleLang: () => appUI.toggleLang(),
  onToggleCinema: () => toggleCinema(),
  onToggleAudio: () => appUI.toggleAudio(),
  onResetView: () => earthScene.resetView(),
  onCopy: (val) => appUI.copyText(val),
});

appUI = new AppUI({
  root: uiRoot,
  markersLayer,
  detailModal,
  toastEl,
  topProgressFill,
  sound,
  onStageChange: (stage, scrollTarget) => goToStage(stage, scrollTarget),
  onOpenProject: (projectId) => {
    portfolioViewer.open(projectId);
    syncWebGLPause();
  },
  onToggleCinemaView: () => toggleCinema(),
  onOpenCommandPalette: () => commandPalette.open(),
  onLangChange: (lang) => {
    commandPalette.setLang(lang);
    portfolioViewer.setLang(lang);
  },
  onZoomIn: () => earthScene.zoomBy(-0.65),
  onZoomOut: () => earthScene.zoomBy(0.65),
  onResetView: () => earthScene.resetView(),
});

earthScene = new EarthScene({
  container: webglContainer,
  onCitySelect: (cityId) => {
    sound.playTransition();
    goToStage(cityId);
  },
  onMarkersUpdate: (markers) => appUI.updateMarkers(markers),
  onTelemetryUpdate: (telemetry) => appUI.updateTelemetry(telemetry),
  onReady: () => {
    texturesReady = true;
  },
});

// Safety curtain dismiss
window.setTimeout(() => {
  texturesReady = true;
  dismissPreloader();
}, 3200);

// Global keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (appUI.isModalOpen()) appUI.closeDetailModal();
    if (portfolioViewer.isOpen()) {
      portfolioViewer.close();
    }
    commandPalette.toggle();
    return;
  }

  if (commandPalette.getIsOpen()) return;

  if (e.key === 'Escape') {
    if (portfolioViewer.isOpen()) {
      portfolioViewer.close();
      return;
    }
    if (appUI.isModalOpen()) {
      appUI.closeDetailModal();
      return;
    }
    if (earthScene.isCinemaView()) {
      earthScene.setCinemaView(false);
      appUI.setState(currentStage, false);
    }
    return;
  }

  if (portfolioViewer.isOpen() || appUI.isModalOpen()) return;

  if (currentStage !== 'capabilities') {
    if (e.key === '+' || e.key === '=') {
      earthScene.zoomBy(-0.6);
      return;
    }
    if (e.key === '-' || e.key === '_') {
      earthScene.zoomBy(0.6);
      return;
    }
  }

  if (e.key === 'ArrowRight' || (currentStage !== 'capabilities' && (e.key === 'ArrowDown' || e.key === 'PageDown'))) {
    stepStage(1);
  } else if (e.key === 'ArrowLeft' || (currentStage !== 'capabilities' && (e.key === 'ArrowUp' || e.key === 'PageUp'))) {
    stepStage(-1);
  } else if (e.key >= '1' && e.key <= '6') {
    const idx = Number(e.key) - 1;
    if (stageOrder[idx]) {
      sound.playTransition();
      goToStage(stageOrder[idx]);
    }
  }
});
