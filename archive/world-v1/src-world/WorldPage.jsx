import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { World, detectQuality, webglAvailable } from './World';
import { districts, districtById, tourOrder } from './districts';
import { profile, projects } from '../data/content';
import { useEscapeKey, useFocusTrap, useMediaQuery } from '../hooks';
import Icon from '../components/ui/Icon';
import DistrictPanel from './panels/DistrictPanel';
import Joystick from './Joystick';
import YuriChat from '../assistant/YuriChat';

const CaseStudyModal = lazy(() => import('../components/CaseStudyModal'));

const store = {
  get: (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(`jm-world:${k}`)) ?? d;
    } catch {
      return d;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(`jm-world:${k}`, JSON.stringify(v));
    } catch {
      /* private mode: settings just won't persist */
    }
  },
};

export default function WorldPage() {
  const [supported] = useState(webglAvailable);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const touch = useMediaQuery('(pointer: coarse)');
  const canvasRef = useRef(null);
  const minimapRef = useRef(null);
  const worldRef = useRef(null);

  const params = new URLSearchParams(window.location.search);
  const startAt = districtById[params.get('d')] ? params.get('d') : null;

  const [error, setError] = useState(null);
  const [near, setNear] = useState(null);
  const [panel, setPanel] = useState(null);
  const [caseStudy, setCaseStudy] = useState(null);
  const [menu, setMenu] = useState(null); // 'pause' | 'map' | null
  const [intro, setIntro] = useState(!startAt);
  const [quality, setQuality] = useState(() => store.get('quality', 'auto'));
  const [sound, setSound] = useState(false); // always starts muted
  const [visited, setVisited] = useState(() => store.get('visited', []));
  const [toast, setToast] = useState(null);
  const [tour, setTour] = useState(null);
  const [announce, setAnnounce] = useState('');

  const openPanel = useCallback((id) => {
    setPanel(id);
    setIntro(false);
  }, []);

  // ------------------------------------------------------------ world lifecycle
  useEffect(() => {
    if (!supported) return;
    const initial = quality === 'auto' ? detectQuality() : quality;
    let world;
    try {
      world = new World(canvasRef.current, {
        quality: initial,
        auto: quality === 'auto',
        reducedMotion,
        skipIntro: Boolean(startAt) || reducedMotion,
        start: startAt,
        visited,
        minimap: minimapRef,
        onNear: (id) => {
          setNear(id);
          if (id) setAnnounce(`Near ${districtById[id].name}. Press E to enter.`);
        },
        onDiscover: (id, all) => {
          setVisited(all);
          store.set('visited', all);
          setToast(`Discovered: ${districtById[id].name}`);
        },
        onSelect: (id) => {
          worldRef.current?.teleport(id);
          openPanel(id);
        },
        onInteract: () => worldRef.current?.near && openPanel(worldRef.current.near),
        onError: setError,
      });
    } catch (e) {
      setError(e?.message ?? 'The 3D renderer could not start.');
      return;
    }
    worldRef.current = world;
    if (startAt) openPanel(startAt);
    return () => {
      world.dispose();
      worldRef.current = null;
    };
    // Quality changes are applied live below; the world is built once.
  }, [supported]);

  useEffect(() => {
    const w = worldRef.current;
    if (!w) return;
    if (quality === 'auto') w.setQuality(detectQuality(), true);
    else w.setQuality(quality, false);
    store.set('quality', quality);
  }, [quality]);

  useEffect(() => worldRef.current?.setSound(sound), [sound]);

  // Overlays pause driving so typing in a panel never steers the rover.
  useEffect(() => {
    const w = worldRef.current;
    if (!w) return;
    w.setPaused(menu === 'pause');
    w.inputLocked = Boolean(panel || caseStudy || menu);
  }, [panel, caseStudy, menu]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // The opening card leaves as soon as the visitor starts driving.
  useEffect(() => {
    if (!intro) return;
    const hide = (e) => ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && setIntro(false);
    window.addEventListener('keydown', hide);
    return () => window.removeEventListener('keydown', hide);
  }, [intro]);

  // ------------------------------------------------------------ keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
      if (panel || caseStudy) return; // dialogs handle their own keys (Escape closes)
      const w = worldRef.current;
      if ((e.code === 'KeyE' || e.code === 'Enter') && !menu && w?.near) {
        e.preventDefault();
        openPanel(w.near);
      } else if (e.code === 'KeyM') setMenu((m) => (m === 'map' ? null : 'map'));
      else if ((e.code === 'Escape' || e.code === 'KeyP') && !menu) setMenu('pause');
      else if (e.code === 'KeyR' && !menu) w?.teleport('arrival');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel, caseStudy, menu, openPanel]);

  const travel = (id) => {
    setMenu(null);
    setPanel(null);
    worldRef.current?.teleport(id);
    setIntro(false);
    setAnnounce(`Travelled to ${districtById[id].name}.`);
  };

  const startTour = () => {
    setMenu(null);
    setTour(0);
    travel(tourOrder[0]);
    openPanel(tourOrder[0]);
  };
  const tourCtl = tour === null ? null : {
    index: tour,
    total: tourOrder.length,
    next: () => {
      const n = tour + 1;
      setTour(n);
      travel(tourOrder[n]);
      openPanel(tourOrder[n]);
    },
    end: () => {
      setTour(null);
      setPanel(null);
    },
  };

  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };

  if (!supported || error) return <Fallback reason={error} />;

  const project = projects.find((p) => p.id === caseStudy) ?? null;
  const hud = 'inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#1b1528]/80 px-3 text-sm text-fg backdrop-blur hover:border-accent/60';

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#120e1b] select-none">
      <canvas ref={canvasRef} className="block h-full w-full touch-none" aria-label="Interactive 3D world. Use the Map button or the district list for the same content without driving." />
      <h1 className="sr-only">Jishnu M — the Engineer’s Universe, an explorable 3D portfolio</h1>
      <p className="sr-only" aria-live="polite">{announce}</p>

      {/* Top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
        <a href="/" className={`${hud} pointer-events-auto`}>
          <Icon name="ArrowRight" className="h-4 w-4 rotate-180" />
          <span className="hidden sm:inline">Professional portfolio</span>
          <span className="sm:hidden">Portfolio</span>
        </a>
        <nav aria-label="World controls" className="pointer-events-auto flex flex-wrap justify-end gap-2">
          <button type="button" className={hud} onClick={startTour}>
            <Icon name="Navigation" className="h-4 w-4" /> <span className="hidden md:inline">Guided tour</span><span className="sr-only md:hidden">Guided tour</span>
          </button>
          <button type="button" className={hud} onClick={() => setMenu('map')} aria-keyshortcuts="M">
            <Icon name="Map" className="h-4 w-4" /> <span className="hidden md:inline">Map</span><span className="sr-only md:hidden">Map and fast travel</span>
          </button>
          <button type="button" className={hud} onClick={() => setSound((s) => !s)} aria-pressed={sound} aria-label={sound ? 'Mute sound' : 'Turn sound on'}>
            <Icon name={sound ? 'Volume2' : 'VolumeX'} className="h-4 w-4" />
          </button>
          <button type="button" className={`${hud} hidden sm:inline-flex`} onClick={fullscreen} aria-label="Toggle fullscreen">
            <Icon name="Maximize" className="h-4 w-4" />
          </button>
          <button type="button" className={hud} onClick={() => setMenu('pause')} aria-label="Pause and settings" aria-keyshortcuts="Escape">
            <Icon name="Settings" className="h-4 w-4" />
          </button>
        </nav>
      </div>

      {/* Minimap + discovery */}
      <div className="absolute top-[4.25rem] right-3 flex flex-col items-end gap-1.5 sm:top-[4.75rem] sm:right-4">
        <button type="button" onClick={() => setMenu('map')} aria-label="Open the map" className="rounded-full border border-white/15 shadow-xl">
          <canvas ref={minimapRef} width={320} height={320} className="block h-28 w-28 rounded-full sm:h-40 sm:w-40" />
        </button>
        <p className="rounded-full bg-[#1b1528]/80 px-2.5 py-1 font-mono text-[0.6875rem] text-fg-muted">
          Discovered {visited.length}/{districts.length}
        </p>
      </div>

      {/* Opening card */}
      {intro && (
        <section aria-labelledby="world-intro" className="absolute inset-x-3 bottom-24 max-w-md rounded-2xl border border-white/10 bg-[#1b1528]/85 p-5 backdrop-blur sm:bottom-8 sm:left-6 sm:p-6">
          <p className="font-mono text-[0.6875rem] tracking-[0.14em] text-fg-muted uppercase">AI/ML Engineer • Software Developer • Technology Builder</p>
          <h2 id="world-intro" className="mt-2 text-4xl font-semibold tracking-tight text-fg">JISHNU M<span className="text-accent">.</span></h2>
          <p className="mt-2 text-base text-fg">Building intelligent systems. Engineering meaningful solutions.</p>
          <p className="mt-3 text-sm text-fg-muted">
            {touch ? 'Drag the joystick to drive. Tap a district’s prompt to enter it.' : 'Drive with WASD or the arrow keys, Space to brake, E to enter a district. Drag to look around.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => { setIntro(false); worldRef.current?.skipIntro(); canvasRef.current?.focus(); }} className="min-h-11 rounded-full bg-accent px-5 text-sm font-semibold text-ink">
              Start exploring
            </button>
            <button type="button" onClick={startTour} className="min-h-11 rounded-full border border-white/20 px-4 text-sm text-fg">Take the guided tour</button>
            <a href="/" className="inline-flex min-h-11 items-center rounded-full px-3 text-sm text-fg-muted underline underline-offset-4">View professional portfolio</a>
          </div>
        </section>
      )}

      {/* Interaction prompt */}
      {near && !panel && !menu && !intro && (
        <div className={`absolute inset-x-0 flex justify-center px-4 ${touch ? 'bottom-48' : 'bottom-28 sm:bottom-10'}`}>
          <button type="button" onClick={() => openPanel(near)} className="inline-flex min-h-12 items-center gap-3 rounded-full border border-accent/60 bg-[#1b1528]/90 px-5 text-sm text-fg shadow-xl backdrop-blur">
            {!touch && <kbd className="rounded border border-white/25 px-1.5 font-mono text-xs">E</kbd>}
            Enter {districtById[near].name}
          </button>
        </div>
      )}

      {toast && (
        <p role="status" className="absolute top-20 left-1/2 -translate-x-1/2 rounded-full border border-accent/40 bg-[#1b1528]/90 px-4 py-2 text-sm text-fg shadow-xl">
          <Icon name="Award" className="mr-1.5 inline h-4 w-4 text-accent" />
          {toast}
        </p>
      )}

      {touch && !panel && !menu && <Joystick onChange={(x, y) => worldRef.current?.setTouch(x, y)} />}

      {menu === 'map' && <MapMenu visited={visited} near={near} onTravel={travel} onClose={() => setMenu(null)} />}
      {menu === 'pause' && (
        <PauseMenu
          quality={quality}
          setQuality={setQuality}
          sound={sound}
          setSound={setSound}
          onReset={() => { travel('arrival'); }}
          onFullscreen={fullscreen}
          onClose={() => setMenu(null)}
          touch={touch}
        />
      )}

      {panel && (
        <DistrictPanel
          id={panel}
          world={worldRef.current}
          tour={tourCtl}
          onClose={() => { setPanel(null); setTour(null); }}
          onTravel={travel}
          onCaseStudy={setCaseStudy}
        />
      )}
      {caseStudy && (
        <Suspense fallback={null}>
          <CaseStudyModal project={project} onClose={() => setCaseStudy(null)} />
        </Suspense>
      )}
      {/* On phones the launcher would cover panels; hide only the button so `yuri:ask` from a panel still opens the chat. */}
      <YuriChat className={touch && (panel || menu) ? '[&>button]:hidden' : ''} />
    </div>
  );
}

// ---------------------------------------------------------------- menus
function Dialog({ title, onClose, children }) {
  const ref = useFocusTrap(true);
  useEscapeKey(true, onClose);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/60" onClick={onClose} aria-hidden="true" />
      <section ref={ref} role="dialog" aria-modal="true" aria-labelledby="menu-title" tabIndex={-1} className="relative max-h-[88svh] w-full max-w-lg overflow-y-auto rounded-2xl border border-hair-strong bg-panel p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="menu-title" className="text-lg font-semibold text-fg">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-hair-strong text-fg-muted hover:text-fg">
            <Icon name="X" className="h-4 w-4" />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

function MapMenu({ visited, near, onTravel, onClose }) {
  return (
    <Dialog title="Map & fast travel" onClose={onClose}>
      <ul className="space-y-1.5">
        {districts.map((d) => (
          <li key={d.id}>
            <button type="button" onClick={() => onTravel(d.id)} className="flex min-h-12 w-full items-center gap-3 rounded-lg border border-hair bg-ink/40 px-3 text-left hover:border-accent/50">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold text-ink" style={{ background: d.color }}>{d.letter}</span>
              <span className="flex-1">
                <span className="block text-sm text-fg">{d.name}{d.id === near && <span className="ml-2 text-xs text-accent">you are here</span>}</span>
                <span className="block text-xs text-fg-dim">{d.subtitle}</span>
              </span>
              {visited.includes(d.id) && <Icon name="Check" className="h-4 w-4 text-accent" title="Visited" />}
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}

function PauseMenu({ quality, setQuality, sound, setSound, onReset, onFullscreen, onClose, touch }) {
  const opt = (on) => `min-h-10 flex-1 rounded-lg border px-2 text-sm ${on ? 'border-accent/60 bg-accent/15 text-accent' : 'border-hair-strong text-fg-muted'}`;
  return (
    <Dialog title="Paused" onClose={onClose}>
      <button type="button" onClick={onClose} className="mb-5 min-h-12 w-full rounded-lg bg-accent text-sm font-semibold text-ink">Resume</button>
      <fieldset className="mb-4">
        <legend className="mono-label mb-2">Graphics quality</legend>
        <div className="flex gap-1.5">
          {['auto', 'low', 'medium', 'high'].map((q) => (
            <button key={q} type="button" aria-pressed={quality === q} onClick={() => setQuality(q)} className={opt(quality === q)}>{q[0].toUpperCase() + q.slice(1)}</button>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-fg-dim">Auto lowers resolution when the frame rate drops, and raises it again when there is headroom.</p>
      </fieldset>
      <div className="mb-5 grid grid-cols-2 gap-2">
        <button type="button" aria-pressed={sound} onClick={() => setSound(!sound)} className={opt(sound)}>Sound {sound ? 'on' : 'off'}</button>
        <button type="button" onClick={onFullscreen} className={opt(false)}>Fullscreen</button>
        <button type="button" onClick={onReset} className={opt(false)}>Reset rover to plaza</button>
        <a href="/" className={`${opt(false)} inline-flex items-center justify-center`}>Exit to portfolio</a>
      </div>
      <h3 className="mono-label mb-2">Controls</h3>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        {(touch
          ? [['Joystick', 'Drive and steer'], ['Prompt', 'Enter a district'], ['Drag', 'Look around'], ['Map', 'Fast travel anywhere']]
          : [['W A S D / arrows', 'Drive and steer'], ['Space', 'Brake'], ['E / Enter', 'Enter nearby district'], ['M', 'Map & fast travel'], ['R', 'Reset to plaza'], ['Esc / P', 'Pause'], ['Drag · wheel', 'Orbit · zoom camera'], ['Click a building', 'Travel there'], ['Gamepad', 'Stick steers, triggers drive, A brakes, Y enters']]
        ).map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="font-mono text-xs text-accent">{k}</dt>
            <dd className="text-fg-muted">{v}</dd>
          </div>
        ))}
      </dl>
    </Dialog>
  );
}

function Fallback({ reason }) {
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <p className="mono-label text-accent">3D world unavailable</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-fg">Everything in the world is also on the portfolio.</h1>
      <p className="mt-4 text-fg-muted">
        {reason ?? 'This browser or device has WebGL turned off or unsupported, so the 3D world can’t run here.'} Nothing is lost — every district is a section or case study of the regular site:
      </p>
      <ul className="mt-6 space-y-2">
        {projects.map((p) => (
          <li key={p.id}>
            <a href={`/projects/${p.id}`} className="flex min-h-12 items-center justify-between rounded-lg border border-hair bg-panel/50 px-4 text-fg hover:border-accent/50">
              {p.name} <Icon name="ArrowRight" className="h-4 w-4 text-accent" />
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href="/" className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-ink">Open the professional portfolio</a>
        <a href={profile.resumePath} download className="inline-flex min-h-11 items-center rounded-full border border-hair-strong px-5 text-sm text-fg">Download résumé</a>
      </div>
    </main>
  );
}
