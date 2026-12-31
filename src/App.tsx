import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Download,
  Heart,
  Monitor,
  Moon,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import {
  COLOR_SWATCH_FILTERS,
  COLLECTIONS,
  FLAGSHIP_MASTERS,
  PROCEDURAL_EDITIONS,
  WALLPAPER_LIBRARY,
  type AppearanceFilter,
  type AspectKey,
  type CollectionId,
  type OrientationFilter,
  type WallpaperItem,
} from './data/wallpapers';
import {
  PROCEDURAL_ENGINES,
  renderProceduralToBlob,
  type ProceduralConfig,
  type ProceduralStyle,
} from './core/proceduralEngine';
import { triggerBlobDownload } from './core/fitEngine';
import { DEFAULT_MY_SCREENS } from './data/devices';
import { ProceduralThumb } from './components/ProceduralThumb';
import { WallpaperDetail } from './components/WallpaperDetail';
import { ProceduralStudio } from './components/ProceduralStudio';
import { MyScreensModal } from './components/MyScreensModal';
import { CustomAdapterModal } from './components/CustomAdapterModal';
import { AuthModal, type AuthUser } from './components/AuthModal';

const FAV_KEY = 'matte-favorites-v1';
const SCREENS_KEY = 'matte-my-screens-v1';
const PAGE_SIZE = 48;

type NavTab =
  | 'explore'
  | 'masters'
  | 'nature'
  | 'space'
  | 'architecture'
  | 'abstract'
  | 'minimal'
  | 'amoled'
  | 'saved';

type SortMode = 'curated' | 'desktop' | 'mobile' | 'ultrawide' | 'tablet' | 'amoled';

const ASPECT_LABELS: Record<AspectKey, string> = {
  desktop: '16:9',
  mobile: '9:16',
  ultrawide: '21:9',
  tablet: '4:3',
};

function loadList(key: string, fallback: string[]): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || 'null');
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function useColumnCount(): number {
  const calc = () => {
    if (typeof window === 'undefined') return 4;
    const w = window.innerWidth;
    if (w >= 1280) return 4;
    if (w >= 920) return 3;
    if (w >= 580) return 2;
    return 1;
  };
  const [cols, setCols] = useState<number>(calc);
  useEffect(() => {
    const onResize = () => setCols(calc());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return cols;
}

function estHeight(item: WallpaperItem): number {
  switch (item.aspectKey) {
    case 'mobile': return 1.72;
    case 'ultrawide': return 0.44;
    case 'tablet': return 0.78;
    default: return 0.6;
  }
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'obsidian'>('light');
  const [navTab, setNavTab] = useState<NavTab>('explore');
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState<CollectionId>('all');
  const [engineFilter, setEngineFilter] = useState<ProceduralStyle | 'all'>('all');
  const [colorFilter, setColorFilter] = useState('all');
  const [aspectFilter, setAspectFilter] = useState<OrientationFilter>('all');
  const [appearance, setAppearance] = useState<AppearanceFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('curated');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showTop, setShowTop] = useState(false);

  const [favorites, setFavorites] = useState<string[]>(() => loadList(FAV_KEY, []));
  const [myScreensIds, setMyScreensIds] = useState<string[]>(() =>
    loadList(SCREENS_KEY, DEFAULT_MY_SCREENS)
  );

  const [activeId, setActiveId] = useState<string | null>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioInitial, setStudioInitial] = useState<ProceduralConfig | null>(null);
  const [screensOpen, setScreensOpen] = useState(false);
  const [adapterOpen, setAdapterOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authReason, setAuthReason] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [archiveStats, setArchiveStats] = useState<{ registeredUsers: number; totalDownloads: number } | null>(null);
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [quickToast, setQuickToast] = useState<string | null>(null);
  const hydrationDoneRef = useRef(false);

  const searchRef = useRef<HTMLInputElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const cols = useColumnCount();

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      theme === 'light' ? 'gallery-light' : 'obsidian'
    );
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(favorites)); } catch {}
  }, [favorites]);

  useEffect(() => {
    try { localStorage.setItem(SCREENS_KEY, JSON.stringify(myScreensIds)); } catch {}
  }, [myScreensIds]);

  // Hydrate email magic-link session & handle redirect callback (?auth=success|invalid)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authFlag = params.get('auth');
    if (authFlag) {
      params.delete('auth');
      const clean = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', clean);
      if (authFlag === 'success') {
        setQuickToast('Signed in — syncing your archive');
        setTimeout(() => setQuickToast(null), 2800);
      } else if (authFlag === 'invalid') {
        setQuickToast('That magic link expired or was already used');
        setTimeout(() => setQuickToast(null), 3200);
        setAuthOpen(true);
      }
    }

    let cancelled = false;
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.stats) setArchiveStats(data.stats);
        if (!data?.authenticated || !data.user) return;
        const user: AuthUser = data.user;
        setAuthUser(user);
        setFavorites((prev) => {
          const merged = Array.from(new Set([...(user.favorites || []), ...prev]));
          return merged;
        });
        if (Array.isArray(user.myScreens) && user.myScreens.length > 0) {
          setMyScreensIds((prev) => Array.from(new Set([...user.myScreens, ...prev])));
        }
        setSyncState('synced');
        hydrationDoneRef.current = true;
      })
      .catch(() => {});

    fetch('/api/stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => {
        if (!cancelled && s && typeof s.registeredUsers === 'number') setArchiveStats(s);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced cloud sync whenever favorites or myScreens change while signed in
  useEffect(() => {
    if (!authUser || !hydrationDoneRef.current) return;
    setSyncState('syncing');
    const timer = setTimeout(() => {
      fetch('/api/user/library', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ favorites, myScreens: myScreensIds }),
      })
        .then((r) => setSyncState(r.ok ? 'synced' : 'error'))
        .catch(() => setSyncState('error'));
    }, 380);
    return () => clearTimeout(timer);
  }, [authUser, favorites, myScreensIds]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthUser(null);
    setAuthReason(null);
    setSyncState('idle');
    hydrationDoneRef.current = false;
    setQuickToast('Signed out');
    setTimeout(() => setQuickToast(null), 2000);
  };

  // Allows browsing, previewing, saving & studio editing anonymously — gates only downloads for user tracking!
  const requireDownloadAuth = (itemId: string, kind: string, dims: string): boolean => {
    if (!authUser) {
      setAuthReason('Everything stays free to browse and preview. Sign in with a one-time email link to unlock downloads.');
      setAuthOpen(true);
      return false;
    }
    fetch('/api/metrics/download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId, kind, dims }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        setAuthUser((prev) => (prev ? { ...prev, downloadCount: d.userDownloads } : prev));
        setArchiveStats({ registeredUsers: d.registeredUsers, totalDownloads: d.totalDownloads });
      })
      .catch(() => {});
    return true;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape' && filtersOpen) {
        setFiltersOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filtersOpen]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 520);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!filtersOpen) return;
    const onClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setFiltersOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [filtersOpen]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [navTab, query, collection, engineFilter, colorFilter, aspectFilter, appearance, sortMode]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const resetFilters = () => {
    setNavTab('explore');
    setCollection('all');
    setEngineFilter('all');
    setColorFilter('all');
    setAspectFilter('all');
    setAppearance('all');
    setSortMode('curated');
    setQuery('');
  };

  const activeFilterCount =
    (colorFilter !== 'all' ? 1 : 0) +
    (aspectFilter !== 'all' ? 1 : 0) +
    (appearance !== 'all' ? 1 : 0) +
    (engineFilter !== 'all' ? 1 : 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = WALLPAPER_LIBRARY.filter((w) => {
      if (navTab === 'masters' && !w.isMaster) return false;
      if (navTab === 'amoled' && !w.isAmoled) return false;
      if (navTab === 'saved' && !favorites.includes(w.id)) return false;
      if (
        navTab === 'nature' ||
        navTab === 'space' ||
        navTab === 'architecture' ||
        navTab === 'abstract' ||
        navTab === 'minimal'
      ) {
        if (w.field !== navTab) return false;
      }

      if (collection === 'masters' && !w.isMaster) return false;
      else if (collection !== 'all' && collection !== 'masters' && w.collection !== collection) return false;

      if (engineFilter !== 'all') {
        if (!w.proceduralConfig || w.proceduralConfig.style !== engineFilter) return false;
      }

      if (aspectFilter !== 'all' && w.aspectKey !== aspectFilter) return false;
      if (appearance === 'dark' && w.appearance !== 'dark') return false;
      if (appearance === 'light' && w.appearance !== 'light') return false;
      if (appearance === 'amoled' && !w.isAmoled) return false;
      if (colorFilter !== 'all' && !w.colorFamily.includes(colorFilter)) return false;

      if (q) {
        const hay = `${w.title} ${w.field} ${w.collectionLabel} ${w.creator} ${w.aspectKey} ${w.description} ${w.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === 'desktop' || sortMode === 'mobile' || sortMode === 'ultrawide' || sortMode === 'tablet') {
      list = [...list].sort(
        (a, b) => (a.aspectKey === sortMode ? -1 : 1) - (b.aspectKey === sortMode ? -1 : 1)
      );
    } else if (sortMode === 'amoled') {
      list = [...list].sort((a, b) => (b.isAmoled ? 1 : 0) - (a.isAmoled ? 1 : 0));
    }

    return list;
  }, [navTab, query, collection, engineFilter, colorFilter, aspectFilter, appearance, sortMode, favorites]);

  const displayed = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  // Smooth infinite scroll across all 1,612 wallpapers
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || visibleCount >= filtered.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((c) => Math.min(filtered.length, c + PAGE_SIZE));
        }
      },
      { rootMargin: '640px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [visibleCount, filtered.length]);

  const columns = useMemo(() => {
    const colItems: WallpaperItem[][] = Array.from({ length: cols }, () => []);
    const heights = new Array(cols).fill(0);
    if (cols >= 2) heights[0] = 0.72;
    for (const item of displayed) {
      let minIdx = 0;
      for (let i = 1; i < cols; i++) {
        if (heights[i] < heights[minIdx]) minIdx = i;
      }
      colItems[minIdx].push(item);
      heights[minIdx] += estHeight(item) + 0.08;
    }
    return colItems;
  }, [displayed, cols]);

  const activeItem: WallpaperItem | null = useMemo(() => {
    if (!activeId) return null;
    return filtered.find((w) => w.id === activeId) ?? WALLPAPER_LIBRARY.find((w) => w.id === activeId) ?? null;
  }, [activeId, filtered]);

  const handleSurprise = () => {
    const pool = filtered.length > 0 ? filtered : WALLPAPER_LIBRARY;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) setActiveId(pick.id);
  };

  const handleQuickDownload = async (item: WallpaperItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!requireDownloadAuth(item.id, 'quick', `${item.nativeWidth}x${item.nativeHeight}`)) return;
    try {
      if (item.proceduralConfig) {
        setQuickToast(`Rendering ${item.nativeWidth}×${item.nativeHeight}…`);
        const blob = await renderProceduralToBlob(
          item.proceduralConfig,
          item.nativeWidth,
          item.nativeHeight,
          'image/png'
        );
        triggerBlobDownload(blob, `matte-${item.id}-${item.nativeWidth}x${item.nativeHeight}.png`);
        setQuickToast(`Saved ${item.title} (${item.nativeWidth}×${item.nativeHeight})`);
      } else {
        const res = await fetch(item.src);
        const blob = await res.blob();
        const ext = item.src.toLowerCase().endsWith('.png') ? 'png' : 'jpg';
        triggerBlobDownload(blob, `matte-${item.id}-${item.nativeWidth}x${item.nativeHeight}.${ext}`);
        setQuickToast(`Saved ${item.title} (${item.nativeWidth}×${item.nativeHeight})`);
      }
    } finally {
      setTimeout(() => setQuickToast(null), 2200);
    }
  };

  const openStudio = (cfg?: ProceduralConfig) => {
    setStudioInitial(cfg ?? null);
    setStudioOpen(true);
  };

  const renderTile = (item: WallpaperItem) => {
    const fav = favorites.includes(item.id);
    const ratioLabel = ASPECT_LABELS[item.aspectKey];
    const badgeLabel = item.isMaster
      ? item.isAmoled
        ? 'AMOLED Master'
        : 'Master'
      : item.isAmoled
        ? `${ratioLabel} AMOLED`
        : `${ratioLabel} Native`;

    return (
      <article key={item.id} className="mt-tile group">
        <button
          type="button"
          onClick={() => setActiveId(item.id)}
          className="block w-full text-left cursor-pointer"
          aria-label={`Inspect ${item.title}`}
        >
          {item.proceduralConfig ? (
            <ProceduralThumb
              config={item.proceduralConfig}
              aspectKey={item.aspectKey}
              alt={item.title}
              bgHint={item.dominantColors[0]}
            />
          ) : (
            <div
              className="relative w-full overflow-hidden"
              style={{
                aspectRatio: `${item.nativeWidth} / ${item.nativeHeight}`,
                background: item.dominantColors[0],
              }}
            >
              <img
                src={item.src}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover block"
              />
            </div>
          )}
        </button>

        {/* Quiet Corner Color Anchor at Rest */}
        <div
          className="pointer-events-none absolute bottom-2.5 left-2.5 flex items-center gap-1.5 transition-opacity duration-200 group-hover:opacity-0"
          title={item.title}
        >
          <span
            className="w-4 h-4 rounded-full border border-white/65 shadow-sm shrink-0"
            style={{
              background: `linear-gradient(135deg, ${item.dominantColors[1] ?? item.dominantColors[0]}, ${item.dominantColors[2] ?? item.dominantColors[0]})`,
            }}
          />
          {item.isMaster ? (
            <span className="h-[18px] px-2 rounded-full bg-black/55 backdrop-blur-md text-[9.5px] font-medium text-white inline-flex items-center">
              Master
            </span>
          ) : item.aspectKey === 'ultrawide' ? (
            <span className="h-[18px] px-1.5 rounded-full bg-black/48 backdrop-blur-md font-mono-spec text-[9px] text-white/95 inline-flex items-center">
              21:9
            </span>
          ) : null}
        </div>

        {/* Hover Overlay — Metadata + Instant Save & Download */}
        <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-2.5">
          <div className="flex items-start justify-between gap-2">
            <span className="pointer-events-auto h-6 px-2.5 rounded-full bg-black/62 backdrop-blur-md text-[10px] font-medium text-white inline-flex items-center tracking-[0.01em]">
              {badgeLabel}
            </span>
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); toggleFavorite(item.id); }}
                aria-label={fav ? 'Unsave wallpaper' : 'Save wallpaper'}
                className="w-7 h-7 rounded-full bg-black/62 backdrop-blur-md text-white flex items-center justify-center cursor-pointer hover:bg-black/82 transition-colors"
              >
                <Heart className="w-3.5 h-3.5" fill={fav ? '#ffffff' : 'none'} />
              </button>
              <button
                type="button"
                onClick={(e) => handleQuickDownload(item, e)}
                aria-label={`Download ${item.title}`}
                className="w-7 h-7 rounded-full bg-black/62 backdrop-blur-md text-white flex items-center justify-center cursor-pointer hover:bg-black/82 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div
            className="-mx-2.5 -mb-2.5 px-3 pt-8 pb-2.5 flex items-end justify-between gap-2"
            style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.74), rgba(0,0,0,0))' }}
          >
            <div className="min-w-0 text-white">
              <div className="text-[12.5px] font-medium leading-tight truncate">{item.title}</div>
              <div className="font-mono-spec text-[9.5px] text-white/75 mt-0.5 capitalize">
                {item.field} · {item.nativeWidth}×{item.nativeHeight}
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Ultra-slim Single-Row Top Bar with Field Navigation */}
      <header
        className="sticky top-0 z-30 h-[52px] border-b backdrop-blur-xl"
        style={{ background: 'var(--mt-bg-glass)', borderColor: 'var(--mt-line)' }}
      >
        <div className="w-full h-full px-4 md:px-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-5 min-w-0">
            <button
              type="button"
              onClick={resetFilters}
              className="flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <span
                className="w-5 h-5 rounded-[6px] flex items-center justify-center shrink-0"
                style={{ background: 'var(--mt-ink)' }}
              >
                <span className="w-2 h-2 rounded-[2px]" style={{ background: 'var(--mt-bg)' }} />
              </span>
              <span className="text-[14px] font-semibold tracking-[-0.02em]">
                Matte<span className="font-normal ml-0.5" style={{ color: 'var(--mt-ink-muted)' }}>Archive</span>
              </span>
            </button>

            <nav className="hidden lg:flex items-center gap-3.5 text-[12.5px] overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'explore', label: 'Explore' },
                  { id: 'masters', label: 'Flagships' },
                  { id: 'nature', label: 'Nature' },
                  { id: 'space', label: 'Space' },
                  { id: 'architecture', label: 'Arch' },
                  { id: 'abstract', label: 'Abstract' },
                  { id: 'minimal', label: 'Minimal' },
                  { id: 'amoled', label: 'AMOLED' },
                  { id: 'saved', label: favorites.length ? `Saved (${favorites.length})` : 'Saved' },
                ] as Array<{ id: NavTab; label: string }>
              ).map((tab) => {
                const active = navTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setNavTab(tab.id)}
                    className="cursor-pointer transition-colors whitespace-nowrap"
                    style={{
                      color: active ? 'var(--mt-ink)' : 'var(--mt-ink-soft)',
                      fontWeight: active ? 500 : 400,
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center relative w-[184px] md:w-[228px]">
              <Search className="w-3.5 h-3.5 absolute left-3 pointer-events-none" style={{ color: 'var(--mt-ink-muted)' }} />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 1,612…"
                className="w-full h-8 pl-8 pr-14 rounded-full border text-[12px] outline-none transition-colors focus:border-[var(--mt-line-strong)]"
                style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-surface)', color: 'var(--mt-ink)' }}
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 w-4 h-4 rounded-full flex items-center justify-center cursor-pointer"
                  style={{ color: 'var(--mt-ink-muted)' }}
                  aria-label="Clear search"
                >
                  <X className="w-3 h-3" />
                </button>
              ) : (
                <span
                  className="absolute right-2.5 font-mono-spec text-[9px] px-1.5 py-0.5 rounded border pointer-events-none"
                  style={{ borderColor: 'var(--mt-line)', color: 'var(--mt-ink-muted)' }}
                >
                  Ctrl K
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setScreensOpen(true)}
              title={`My Screens (${myScreensIds.length})`}
              className="h-8 px-2.5 rounded-full border inline-flex items-center gap-1.5 text-[12px] cursor-pointer hover:border-[var(--mt-line-strong)]"
              style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-surface)' }}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">{myScreensIds.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setAdapterOpen(true)}
              title="Adapt your own photo privately"
              className="h-8 w-8 rounded-full border flex items-center justify-center cursor-pointer hover:border-[var(--mt-line-strong)]"
              style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-surface)' }}
              aria-label="Adapt custom photo"
            >
              <Upload className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'obsidian' : 'light'))}
              title={theme === 'light' ? 'Switch to Obsidian OLED mode' : 'Switch to Vibrant Light mode'}
              className="h-8 w-8 rounded-full border flex items-center justify-center cursor-pointer hover:border-[var(--mt-line-strong)]"
              style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-surface)' }}
              aria-label="Toggle light or dark gallery"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthReason(null);
                setAuthOpen(true);
              }}
              title={authUser ? `Signed in as ${authUser.email}` : 'Sign in with email magic link'}
              className={
                authUser
                  ? 'h-8 w-8 rounded-full border flex items-center justify-center text-[11.5px] font-semibold uppercase cursor-pointer hover:border-[var(--mt-line-strong)]'
                  : 'h-8 px-3 rounded-full border inline-flex items-center text-[12px] font-medium cursor-pointer hover:border-[var(--mt-line-strong)] whitespace-nowrap'
              }
              style={{
                borderColor: authUser ? 'var(--mt-ink)' : 'var(--mt-line)',
                background: authUser ? 'var(--mt-ink)' : 'var(--mt-surface)',
                color: authUser ? 'var(--mt-bg)' : 'var(--mt-ink)',
              }}
              aria-label={authUser ? `Account ${authUser.email}` : 'Sign in'}
            >
              {authUser ? authUser.email.slice(0, 1) : 'Sign in'}
            </button>

            <button
              type="button"
              onClick={() => openStudio()}
              className="h-8 px-3.5 rounded-full inline-flex items-center gap-1.5 text-[12.5px] font-medium cursor-pointer hover:opacity-90"
              style={{ background: 'var(--mt-primary-btn)', color: 'var(--mt-primary-ink)' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">4K Studio</span>
            </button>
          </div>
        </div>
      </header>

      {/* Slim Single-Line Category + Engine Pill Strip with Feathered Right Fade */}
      <div className="w-full px-4 md:px-5 pt-3 pb-2.5 flex items-center justify-between gap-3">
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0 py-0.5 pr-8"
          style={{
            WebkitMaskImage: 'linear-gradient(to right, #000 0%, #000 calc(100% - 36px), transparent 100%)',
            maskImage: 'linear-gradient(to right, #000 0%, #000 calc(100% - 36px), transparent 100%)',
          }}
        >
          {COLLECTIONS.map((c) => {
            const active = collection === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCollection(c.id)}
                className="h-[30px] px-3.5 rounded-full text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors shrink-0"
                style={{
                  background: active ? 'var(--mt-primary-btn)' : 'var(--mt-surface)',
                  color: active ? 'var(--mt-primary-ink)' : 'var(--mt-ink-soft)',
                  border: active ? '1px solid transparent' : '1px solid var(--mt-line)',
                }}
              >
                {c.label}
              </button>
            );
          })}
          <span className="w-px h-4 mx-1 shrink-0" style={{ background: 'var(--mt-line-strong)' }} />
          {PROCEDURAL_ENGINES.map((eng) => {
            const active = engineFilter === eng.id;
            return (
              <button
                key={eng.id}
                type="button"
                onClick={() => setEngineFilter((prev) => (prev === eng.id ? 'all' : eng.id))}
                className="h-[30px] px-3 rounded-full text-[12px] whitespace-nowrap cursor-pointer transition-colors shrink-0"
                style={{
                  background: active ? 'var(--mt-ink)' : 'transparent',
                  color: active ? 'var(--mt-bg)' : 'var(--mt-ink-soft)',
                  border: active ? '1px solid transparent' : '1px solid var(--mt-line)',
                }}
              >
                {eng.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0 relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className="h-[30px] px-3 rounded-full border inline-flex items-center gap-1.5 text-[12px] cursor-pointer hover:border-[var(--mt-line-strong)]"
            style={{
              borderColor: activeFilterCount ? 'var(--mt-ink)' : 'var(--mt-line)',
              background: 'var(--mt-surface)',
              color: 'var(--mt-ink)',
            }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Filter</span>
            {activeFilterCount > 0 && (
              <span
                className="w-4 h-4 rounded-full text-[10px] font-mono-spec flex items-center justify-center"
                style={{ background: 'var(--mt-ink)', color: 'var(--mt-bg)' }}
              >
                {activeFilterCount}
              </span>
            )}
          </button>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label="Sort wallpapers"
            className="h-[30px] pl-3 pr-3 rounded-full border text-[12px] cursor-pointer outline-none"
            style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-surface)', color: 'var(--mt-ink)' }}
          >
            <option value="curated">Curated</option>
            <option value="desktop">16:9 first</option>
            <option value="mobile">9:16 first</option>
            <option value="ultrawide">21:9 first</option>
            <option value="tablet">4:3 first</option>
            <option value="amoled">AMOLED first</option>
          </select>

          {filtersOpen && (
            <div
              className="absolute right-0 top-[38px] z-40 w-[316px] rounded-2xl border p-4 shadow-2xl space-y-4"
              style={{ background: 'var(--mt-surface)', borderColor: 'var(--mt-line-strong)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-semibold">Refine gallery</span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[11px] underline cursor-pointer"
                  style={{ color: 'var(--mt-ink-soft)' }}
                >
                  Reset all
                </button>
              </div>

              <div className="space-y-1.5">
                <span className="font-mono-spec text-[10px] uppercase tracking-[0.06em]" style={{ color: 'var(--mt-ink-muted)' }}>
                  Aspect Ratio &amp; Screen
                </span>
                <div className="grid grid-cols-5 gap-1">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'desktop', label: '16:9' },
                      { id: 'mobile', label: '9:16' },
                      { id: 'ultrawide', label: '21:9' },
                      { id: 'tablet', label: '4:3' },
                    ] as Array<{ id: OrientationFilter; label: string }>
                  ).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setAspectFilter(o.id)}
                      className="h-7 rounded-lg border font-mono-spec text-[10.5px] cursor-pointer"
                      style={{
                        borderColor: aspectFilter === o.id ? 'var(--mt-ink)' : 'var(--mt-line)',
                        background: aspectFilter === o.id ? 'var(--mt-ink)' : 'transparent',
                        color: aspectFilter === o.id ? 'var(--mt-bg)' : 'var(--mt-ink-soft)',
                      }}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="font-mono-spec text-[10px] uppercase tracking-[0.06em]" style={{ color: 'var(--mt-ink-muted)' }}>
                  Tone &amp; Display
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['all', 'light', 'dark', 'amoled'] as AppearanceFilter[]).map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => setAppearance(a)}
                      className="h-7 rounded-lg border text-[11px] capitalize cursor-pointer"
                      style={{
                        borderColor: appearance === a ? 'var(--mt-ink)' : 'var(--mt-line)',
                        background: appearance === a ? 'var(--mt-ink)' : 'transparent',
                        color: appearance === a ? 'var(--mt-bg)' : 'var(--mt-ink-soft)',
                      }}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="font-mono-spec text-[10px] uppercase tracking-[0.06em]" style={{ color: 'var(--mt-ink-muted)' }}>
                  Color Harmony
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {COLOR_SWATCH_FILTERS.map((sw) => {
                    const active = colorFilter === sw.id;
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        title={sw.label}
                        onClick={() => setColorFilter(sw.id)}
                        className="w-6 h-6 rounded-full cursor-pointer transition-transform"
                        style={{
                          background: sw.hex,
                          border: active ? '2px solid var(--mt-ink)' : '1px solid rgba(128,128,128,0.35)',
                          transform: active ? 'scale(1.16)' : 'scale(1)',
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Dense Edge-to-Edge Masonry Gallery */}
      <main className="flex-1 w-full px-4 md:px-5 pt-1 pb-24">
        {filtered.length === 0 ? (
          <div
            className="mt-6 border border-dashed rounded-2xl p-16 text-center max-w-xl mx-auto"
            style={{ borderColor: 'var(--mt-line-strong)', background: 'var(--mt-surface)' }}
          >
            <p className="text-[20px] font-medium tracking-[-0.02em]">No wallpapers match these filters.</p>
            <p className="text-[13px] mt-1.5" style={{ color: 'var(--mt-ink-soft)' }}>
              Clear a filter or open the 4K Studio to craft a fresh native edition.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={resetFilters}
                className="h-9 px-4 rounded-full text-[12.5px] font-medium cursor-pointer"
                style={{ background: 'var(--mt-ink)', color: 'var(--mt-bg)' }}
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={() => openStudio()}
                className="h-9 px-4 rounded-full border text-[12.5px] font-medium cursor-pointer"
                style={{ borderColor: 'var(--mt-line-strong)' }}
              >
                Open 4K Studio
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              className="grid gap-3.5 items-start"
              style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            >
              {columns.map((items, colIdx) => (
                <div key={colIdx} className="flex flex-col gap-3.5 min-w-0">
                  {colIdx === 0 && (
                    <section className="px-1 pt-5 pb-4 flex flex-col justify-center">
                      <h1 className="text-[24px] font-medium leading-[1.18] tracking-[-0.028em]">
                        Curated <span className="font-serif-exhibit italic text-[31px] font-normal tracking-normal">light</span> for every screen
                      </h1>
                      <p className="text-[12.5px] leading-[1.52] mt-2" style={{ color: 'var(--mt-ink-soft)' }}>
                        {WALLPAPER_LIBRARY.length.toLocaleString()} wallpapers — {FLAGSHIP_MASTERS.length} masters &amp; {PROCEDURAL_EDITIONS.length.toLocaleString()} true-native editions across 20 engines &amp; 4 aspect ratios.
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-4">
                        <button
                          type="button"
                          onClick={handleSurprise}
                          className="h-9 px-3.5 rounded-[10px] border inline-flex items-center gap-1.5 text-[12.5px] font-medium cursor-pointer hover:border-[var(--mt-line-strong)]"
                          style={{ borderColor: 'var(--mt-line-strong)', background: 'var(--mt-surface)', color: 'var(--mt-ink)' }}
                        >
                          <Shuffle className="w-3.5 h-3.5" />
                          Surprise me
                        </button>
                        <button
                          type="button"
                          onClick={() => openStudio()}
                          className="h-9 px-3.5 rounded-[10px] inline-flex items-center gap-1.5 text-[12.5px] font-medium cursor-pointer hover:opacity-90"
                          style={{ background: 'var(--mt-primary-btn)', color: 'var(--mt-primary-ink)' }}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Create 4K Edition
                        </button>
                      </div>
                      <div className="mt-3.5 font-mono-spec text-[10.5px] flex items-center gap-2" style={{ color: 'var(--mt-ink-muted)' }}>
                        <span>{displayed.length} / {filtered.length.toLocaleString()} loaded</span>
                        {activeFilterCount > 0 && (
                          <button type="button" onClick={resetFilters} className="underline cursor-pointer">
                            clear filters
                          </button>
                        )}
                      </div>
                    </section>
                  )}

                  {items.map(renderTile)}
                </div>
              ))}
            </div>

            {/* Infinite Scroll Sentinel + Manual Load More Fallback */}
            {visibleCount < filtered.length && (
              <div ref={sentinelRef} className="mt-10 flex flex-col items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => Math.min(filtered.length, c + PAGE_SIZE))}
                  className="h-10 px-6 rounded-full border text-[13px] font-medium cursor-pointer hover:border-[var(--mt-line-strong)]"
                  style={{ borderColor: 'var(--mt-line-strong)', background: 'var(--mt-surface)' }}
                >
                  Load {Math.min(PAGE_SIZE, filtered.length - visibleCount)} more wallpapers
                </button>
                <span className="font-mono-spec text-[10.5px]" style={{ color: 'var(--mt-ink-muted)' }}>
                  {displayed.length.toLocaleString()} of {filtered.length.toLocaleString()} · Scroll gently to load more
                </span>
              </div>
            )}
          </>
        )}
      </main>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-14 z-20" style={{ background: 'var(--mt-bg-fade)' }} />

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="fixed bottom-5 left-5 z-30 w-10 h-10 rounded-full border shadow-lg flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
          style={{ background: 'var(--mt-surface)', borderColor: 'var(--mt-line-strong)', color: 'var(--mt-ink)' }}
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {quickToast && (
        <div
          className="fixed bottom-5 right-5 z-40 px-4 py-2 rounded-full border shadow-lg font-mono-spec text-[11px]"
          style={{ background: 'var(--mt-ink)', color: 'var(--mt-bg)', borderColor: 'transparent' }}
        >
          {quickToast}
        </div>
      )}

      <footer
        className="w-full px-4 md:px-5 py-6 border-t flex flex-wrap items-center justify-between gap-3 text-[12px]"
        style={{ borderColor: 'var(--mt-line)', color: 'var(--mt-ink-muted)' }}
      >
        <span>Matte Archive — Curated wallpapers across Nature, Space, Architecture, Abstract, Minimal &amp; Photography.</span>
        <span className="font-mono-spec text-[10.5px]">
          {FLAGSHIP_MASTERS.length} masters + {PROCEDURAL_EDITIONS.length.toLocaleString()} native editions ({WALLPAPER_LIBRARY.length.toLocaleString()} total)
          {archiveStats && archiveStats.registeredUsers > 0
            ? ` · ${archiveStats.registeredUsers.toLocaleString()} users · ${archiveStats.totalDownloads.toLocaleString()} downloads`
            : ''}
        </span>
      </footer>

      {activeItem && (
        <WallpaperDetail
          item={activeItem}
          isFavorite={favorites.includes(activeItem.id)}
          myScreensIds={myScreensIds}
          onToggleFavorite={() => toggleFavorite(activeItem.id)}
          onSelectRelated={(id) => setActiveId(id)}
          onClose={() => setActiveId(null)}
          onPrev={() => {
            const list = filtered.length ? filtered : WALLPAPER_LIBRARY;
            const i = list.findIndex((w) => w.id === activeItem.id);
            setActiveId(list[(i - 1 + list.length) % list.length].id);
          }}
          onNext={() => {
            const list = filtered.length ? filtered : WALLPAPER_LIBRARY;
            const i = list.findIndex((w) => w.id === activeItem.id);
            setActiveId(list[(i + 1) % list.length].id);
          }}
          onOpenStudio={(cfg) => openStudio(cfg)}
          onRequireDownloadAuth={requireDownloadAuth}
        />
      )}

      {studioOpen && (
        <ProceduralStudio
          initialConfig={studioInitial}
          onRequireDownloadAuth={requireDownloadAuth}
          onClose={() => {
            setStudioOpen(false);
            setStudioInitial(null);
          }}
        />
      )}

      <MyScreensModal
        open={screensOpen}
        selectedIds={myScreensIds}
        onChangeSelected={setMyScreensIds}
        onRequireDownloadAuth={requireDownloadAuth}
        onClose={() => setScreensOpen(false)}
      />

      <CustomAdapterModal
        open={adapterOpen}
        onRequireDownloadAuth={requireDownloadAuth}
        onClose={() => setAdapterOpen(false)}
      />

      <AuthModal
        open={authOpen}
        user={authUser}
        savedCount={favorites.length}
        screensCount={myScreensIds.length}
        downloadCount={authUser?.downloadCount ?? 0}
        stats={archiveStats}
        reason={authReason}
        syncState={syncState}
        onClose={() => {
          setAuthOpen(false);
          setAuthReason(null);
        }}
        onLogout={handleLogout}
      />
    </div>
  );
};

export default App;
