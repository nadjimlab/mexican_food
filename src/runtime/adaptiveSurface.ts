type Surface = 'mobile' | 'tablet' | 'desktop' | 'tv' | 'kiosk';
type InputMode = 'touch' | 'keyboard' | 'hybrid';

const SURFACE_OVERRIDE = new Set<Surface>(['tv', 'kiosk']);
const mobileQuery = window.matchMedia('(max-width: 640px)');
const tabletQuery = window.matchMedia('(min-width: 641px) and (max-width: 1024px)');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const coarseQuery = window.matchMedia('(pointer: coarse)');
const fineQuery = window.matchMedia('(pointer: fine)');
const hoverQuery = window.matchMedia('(hover: hover)');
const fullscreenQuery = window.matchMedia('(display-mode: fullscreen)');

function readSurfaceOverride(): Surface | null {
  const value = new URLSearchParams(window.location.search).get('surface');
  return value && SURFACE_OVERRIDE.has(value as Surface) ? (value as Surface) : null;
}

function detectSurface(width: number): Surface {
  const override = readSurfaceOverride();
  if (override) return override;

  const isFullscreen = Boolean(document.fullscreenElement) || fullscreenQuery.matches;
  if (isFullscreen) return 'kiosk';
  if (width <= 640) return 'mobile';
  if (width <= 1024) return 'tablet';
  if (width >= 1441) return 'tv';
  return 'desktop';
}

function detectInputMode(): InputMode {
  if (coarseQuery.matches && fineQuery.matches) return 'hybrid';
  if (coarseQuery.matches) return 'touch';
  return 'keyboard';
}

function applyAdaptiveSurface(): void {
  const root = document.documentElement;
  const width = Math.max(root.clientWidth, window.innerWidth || 0);
  const height = Math.max(root.clientHeight, window.innerHeight || 0);
  const surface = detectSurface(width);
  const input = detectInputMode();
  const orientation = width >= height ? 'landscape' : 'portrait';

  root.dataset.surface = surface;
  root.dataset.input = input;
  root.dataset.orientation = orientation;
  root.dataset.motion = reducedMotionQuery.matches ? 'reduced' : 'full';
  root.style.setProperty('--viewport-inline', `${width}px`);
  root.style.setProperty('--viewport-block', `${height}px`);
  root.style.setProperty('--surface-ratio', String(width / Math.max(height, 1)));
  root.classList.toggle('has-hover', hoverQuery.matches);
}

const mediaQueries = [
  mobileQuery,
  tabletQuery,
  reducedMotionQuery,
  coarseQuery,
  fineQuery,
  hoverQuery,
  fullscreenQuery,
];

let frame = 0;
function scheduleUpdate(): void {
  if (frame) cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    frame = 0;
    applyAdaptiveSurface();
  });
}

applyAdaptiveSurface();
window.addEventListener('resize', scheduleUpdate, { passive: true });
window.addEventListener('orientationchange', scheduleUpdate, { passive: true });
document.addEventListener('fullscreenchange', scheduleUpdate);
mediaQueries.forEach((query) => query.addEventListener('change', scheduleUpdate));


function handleRemoteNavigation(event: KeyboardEvent): void {
  const root = document.documentElement;
  if (root.dataset.surface !== 'tv' && root.dataset.surface !== 'kiosk') return;
  if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;

  const active = document.activeElement as HTMLElement | null;
  if (active && (
    active.isContentEditable ||
    active.matches('input, textarea, select, [role="textbox"], [data-arrow-keys="native"]')
  )) return;

  const candidates = Array.from(document.querySelectorAll<HTMLElement>(
    'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [role="button"]:not([aria-disabled="true"]), [tabindex]:not([tabindex="-1"])',
  )).filter((element) => {
    const style = window.getComputedStyle(element);
    return style.visibility !== 'hidden' && style.display !== 'none' && element.getClientRects().length > 0;
  });

  if (!candidates.length) return;
  const origin = active?.getBoundingClientRect();
  if (!origin || !active || !candidates.includes(active)) {
    event.preventDefault();
    candidates[0]?.focus({ preventScroll: false });
    return;
  }

  const fromX = origin.left + origin.width / 2;
  const fromY = origin.top + origin.height / 2;
  const direction = event.key;
  let winner: HTMLElement | null = null;
  let winnerScore = Number.POSITIVE_INFINITY;

  for (const candidate of candidates) {
    if (candidate === active) continue;
    const rect = candidate.getBoundingClientRect();
    const dx = rect.left + rect.width / 2 - fromX;
    const dy = rect.top + rect.height / 2 - fromY;
    const primary = direction === 'ArrowRight' ? dx
      : direction === 'ArrowLeft' ? -dx
      : direction === 'ArrowDown' ? dy : -dy;
    if (primary <= 0) continue;
    const cross = direction === 'ArrowLeft' || direction === 'ArrowRight' ? Math.abs(dy) : Math.abs(dx);
    const score = primary + cross * 1.65;
    if (score < winnerScore) {
      winner = candidate;
      winnerScore = score;
    }
  }

  if (winner) {
    event.preventDefault();
    winner.focus({ preventScroll: true });
    winner.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}

document.addEventListener('keydown', handleRemoteNavigation);

export function refreshAdaptiveSurface(): void {
  scheduleUpdate();
}
