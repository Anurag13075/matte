import React, { useState } from 'react';
import { ArrowRight, Check, ExternalLink, LogOut, Mail, RefreshCw, Sparkles, X } from 'lucide-react';
import { FLAGSHIP_MASTERS } from '../data/wallpapers';

export interface AuthUser {
  email: string;
  createdAt: number;
  favorites: string[];
  myScreens: string[];
  downloadCount?: number;
}

interface AuthModalProps {
  open: boolean;
  user: AuthUser | null;
  savedCount: number;
  screensCount: number;
  downloadCount: number;
  stats: { registeredUsers: number; totalDownloads: number } | null;
  reason?: string | null;
  syncState: 'idle' | 'syncing' | 'synced' | 'error';
  onClose: () => void;
  onLogout: () => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  user,
  savedCount,
  screensCount,
  downloadCount,
  stats,
  reason,
  syncState,
  onClose,
  onLogout,
}) => {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentInfo, setSentInfo] = useState<{
    email: string;
    mode: string;
    devMagicLink?: string;
  } | null>(null);

  if (!open) return null;

  const heroWp = FLAGSHIP_MASTERS.find((w) => w.id === 'moon-post-office') ?? FLAGSHIP_MASTERS[0];
  const insetWp = FLAGSHIP_MASTERS.find((w) => w.id === 'salt-cathedral') ?? FLAGSHIP_MASTERS[1];
  const accentWp = FLAGSHIP_MASTERS.find((w) => w.id === 'obsidian-bloom') ?? FLAGSHIP_MASTERS[2];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const resp = await fetch('/api/auth/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setError(data.error || 'Could not send sign-in link.');
        return;
      }
      setSentInfo({
        email: data.email || trimmed,
        mode: data.mode || 'email',
        devMagicLink: data.devMagicLink,
      });
    } catch {
      setError('Could not reach auth server. Run npm start inside matte/.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6"
      style={{ background: 'rgba(6, 6, 8, 0.56)', backdropFilter: 'blur(14px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[780px] rounded-[22px] overflow-hidden border grid grid-cols-1 md:grid-cols-12 relative"
        style={{
          background: 'var(--mt-surface)',
          borderColor: 'var(--mt-line-strong)',
          boxShadow: '0 32px 90px rgba(0,0,0,0.34)',
        }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={user ? 'Account' : 'Sign in with magic link'}
      >
        {/* Left Exhibition Panel — Real Curated Masters (matches MATTE's gallery soul!) */}
        <div
          className="hidden md:flex md:col-span-5 relative overflow-hidden flex-col justify-between p-5 min-h-[456px]"
          style={{ background: '#09090c' }}
        >
          <img
            src={heroWp.src}
            alt={heroWp.title}
            className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(6,6,10,0.5) 0%, rgba(6,6,10,0.12) 45%, rgba(6,6,10,0.84) 100%)',
            }}
          />

          {/* Top subtle wordmark stamp */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <span className="w-4 h-4 rounded-[5px] bg-white flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-[1px] bg-black" />
              </span>
              <span className="font-mono-spec text-[10px] tracking-[0.14em] uppercase text-white/90">
                Matte Archive
              </span>
            </div>
            <span className="font-mono-spec text-[9.5px] px-2 py-0.5 rounded-full bg-white/14 backdrop-blur-md text-white/90 border border-white/15">
              1,612
            </span>
          </div>

          {/* Bottom art diptych + poetic caption */}
          <div className="relative z-10 space-y-3.5">
            <div className="flex items-end gap-2">
              <div className="w-[74px] h-[46px] rounded-[8px] overflow-hidden border border-white/25 shadow-lg shrink-0">
                <img src={insetWp.src} alt={insetWp.title} className="w-full h-full object-cover" />
              </div>
              <div className="w-[74px] h-[46px] rounded-[8px] overflow-hidden border border-white/25 shadow-lg shrink-0">
                <img src={accentWp.src} alt={accentWp.title} className="w-full h-full object-cover" />
              </div>
            </div>
            <div>
              <p className="font-serif-exhibit italic text-[24px] leading-[1.08] text-white">
                Keep the light you love.
              </p>
              <p className="text-[11.5px] leading-[1.45] text-white/72 mt-1.5">
                Sync Saved artworks, color harmonies, and fitted My Screens across every display you own.
              </p>
            </div>
            <div className="flex items-center gap-1.5 pt-0.5">
              {heroWp.dominantColors.map((hex) => (
                <span
                  key={hex}
                  className="w-3 h-3 rounded-full border border-white/35"
                  style={{ background: hex }}
                />
              ))}
              <span className="font-mono-spec text-[9.5px] text-white/55 ml-1">
                {heroWp.title}
              </span>
            </div>
          </div>
        </div>

        {/* Right Form Panel — Ultra-clean Editorial Restraint */}
        <div className="md:col-span-7 p-7 md:p-9 flex flex-col justify-between relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="absolute top-5 right-5 w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer transition-colors hover:border-[var(--mt-line-strong)]"
            style={{ borderColor: 'var(--mt-line)', color: 'var(--mt-ink-soft)' }}
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {user ? (
            /* Signed-in Account View */
            <div className="my-auto space-y-6 py-2">
              <div className="space-y-2">
                <span className="font-mono-spec text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--mt-ink-muted)' }}>
                  Personal Archive
                </span>
                <div className="flex items-center gap-3">
                  <span
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[15px] font-semibold uppercase shrink-0"
                    style={{ background: 'var(--mt-ink)', color: 'var(--mt-bg)' }}
                  >
                    {user.email.slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-serif-exhibit text-[32px] leading-none tracking-[-0.01em] truncate">
                      Welcome back
                    </h2>
                    <p className="text-[12.5px] mt-1 truncate" style={{ color: 'var(--mt-ink-soft)' }}>
                      {user.email}
                    </p>
                  </div>
                </div>
              </div>

              <div
                className="grid grid-cols-3 border-y py-4 gap-4"
                style={{ borderColor: 'var(--mt-line)' }}
              >
                <div>
                  <div className="font-serif-exhibit text-[36px] leading-none">{downloadCount}</div>
                  <div className="font-mono-spec text-[9.5px] uppercase tracking-[0.06em] mt-1" style={{ color: 'var(--mt-ink-muted)' }}>
                    Downloads
                  </div>
                </div>
                <div>
                  <div className="font-serif-exhibit text-[36px] leading-none">{savedCount}</div>
                  <div className="font-mono-spec text-[9.5px] uppercase tracking-[0.06em] mt-1" style={{ color: 'var(--mt-ink-muted)' }}>
                    Saved
                  </div>
                </div>
                <div>
                  <div className="font-serif-exhibit text-[36px] leading-none">{screensCount}</div>
                  <div className="font-mono-spec text-[9.5px] uppercase tracking-[0.06em] mt-1" style={{ color: 'var(--mt-ink-muted)' }}>
                    Screens
                  </div>
                </div>
              </div>
              {stats && (
                <div className="font-mono-spec text-[10px]" style={{ color: 'var(--mt-ink-muted)' }}>
                  Archive totals · {stats.registeredUsers.toLocaleString()} signed-in users · {stats.totalDownloads.toLocaleString()} downloads
                </div>
              )}

              <div
                className="font-mono-spec text-[10.5px] flex items-center gap-1.5"
                style={{
                  color:
                    syncState === 'error'
                      ? 'var(--mt-warn)'
                      : syncState === 'synced'
                        ? 'var(--mt-ok)'
                        : 'var(--mt-ink-muted)',
                }}
              >
                {syncState === 'syncing' ? (
                  <><RefreshCw className="w-3 h-3 animate-spin" /> Syncing archive…</>
                ) : syncState === 'synced' ? (
                  <><Check className="w-3.5 h-3.5" /> Synced across sessions via verified link</>
                ) : syncState === 'error' ? (
                  <span>Sync temporarily unavailable</span>
                ) : (
                  <span>Authenticated via magic link</span>
                )}
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-10 rounded-full text-[12.5px] font-medium cursor-pointer transition-opacity hover:opacity-90"
                  style={{ background: 'var(--mt-ink)', color: 'var(--mt-bg)' }}
                >
                  Return to gallery
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onLogout();
                    onClose();
                  }}
                  className="h-10 px-4 rounded-full border inline-flex items-center gap-1.5 text-[12.5px] cursor-pointer hover:border-[var(--mt-line-strong)]"
                  style={{ borderColor: 'var(--mt-line-strong)', color: 'var(--mt-ink-soft)' }}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          ) : sentInfo ? (
            /* Magic Link Sent State */
            <div className="my-auto space-y-5 py-2">
              <div className="space-y-2">
                <div
                  className="w-9 h-9 rounded-full border flex items-center justify-center"
                  style={{ borderColor: 'var(--mt-line-strong)', background: 'var(--mt-bg)' }}
                >
                  <Mail className="w-4 h-4" />
                </div>
                <h2 className="font-serif-exhibit text-[36px] leading-[1.02] pt-1">
                  Check your <span className="italic">inbox.</span>
                </h2>
                <p className="text-[13px] leading-[1.55]" style={{ color: 'var(--mt-ink-soft)' }}>
                  A single-use link was issued for{' '}
                  <strong style={{ color: 'var(--mt-ink)' }}>{sentInfo.email}</strong>. Expires in 15 minutes.
                </p>
              </div>

              {sentInfo.devMagicLink && (
                <div
                  className="rounded-2xl border p-4 space-y-3"
                  style={{ borderColor: 'var(--mt-line-strong)', background: 'var(--mt-bg)' }}
                >
                  <div className="flex items-center gap-1.5 font-mono-spec text-[9.5px] uppercase tracking-[0.06em]" style={{ color: 'var(--mt-warn)' }}>
                    <Sparkles className="w-3 h-3" />
                    Local preview · Configure RESEND_API_KEY for inbox delivery
                  </div>
                  <a
                    href={sentInfo.devMagicLink}
                    className="w-full h-10 rounded-full inline-flex items-center justify-center gap-2 text-[12.5px] font-medium no-underline transition-opacity hover:opacity-90"
                    style={{ background: 'var(--mt-primary-btn)', color: 'var(--mt-primary-ink)' }}
                  >
                    Open magic link to sign in
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <p className="font-mono-spec text-[9.5px] break-all leading-relaxed" style={{ color: 'var(--mt-ink-muted)' }}>
                    {sentInfo.devMagicLink}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--mt-line)' }}>
                <button
                  type="button"
                  onClick={() => { setSentInfo(null); setError(null); }}
                  className="text-[12px] underline cursor-pointer"
                  style={{ color: 'var(--mt-ink-soft)' }}
                >
                  Use a different email
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="h-8 px-4 rounded-full border text-[12px] font-medium cursor-pointer"
                  style={{ borderColor: 'var(--mt-line-strong)' }}
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            /* Editorial Magic-Link Entry Form */
            <form onSubmit={handleSubmit} className="my-auto space-y-6 py-2">
              <div className="space-y-2.5">
                <span
                  className="font-mono-spec text-[10px] uppercase tracking-[0.12em] block"
                  style={{ color: 'var(--mt-ink-muted)' }}
                >
                  Passwordless Access
                </span>
                <h2 className="font-serif-exhibit text-[38px] md:text-[42px] leading-[0.98] tracking-[-0.01em]">
                  {reason ? (
                    <>Sign in to <span className="italic">download.</span></>
                  ) : (
                    <>Enter your <span className="italic">archive.</span></>
                  )}
                </h2>
                <p className="text-[13px] leading-[1.55] max-w-[34ch]" style={{ color: 'var(--mt-ink-soft)' }}>
                  {reason || "We'll email you a single-use magic link. No passwords, no tracking, instant sync."}
                </p>
              </div>

              <div className="space-y-3">
                <label className="block space-y-1.5">
                  <span
                    className="font-mono-spec text-[9.5px] uppercase tracking-[0.1em]"
                    style={{ color: 'var(--mt-ink-muted)' }}
                  >
                    Email address
                  </span>
                  <input
                    type="email"
                    required
                    autoFocus
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="you@studio.com"
                    className="w-full h-11 px-4 rounded-xl border text-[13.5px] outline-none transition-colors focus:border-[var(--mt-ink)]"
                    style={{
                      borderColor: 'var(--mt-line-strong)',
                      background: 'var(--mt-bg)',
                      color: 'var(--mt-ink)',
                    }}
                  />
                </label>

                {error && (
                  <p className="text-[12px]" style={{ color: 'var(--mt-warn)' }}>
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full h-11 rounded-full inline-flex items-center justify-center gap-2 text-[13px] font-medium cursor-pointer disabled:opacity-60 transition-opacity hover:opacity-90"
                  style={{ background: 'var(--mt-ink)', color: 'var(--mt-bg)' }}
                >
                  {busy ? 'Issuing magic link…' : 'Continue with email'}
                  {!busy && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div
                className="pt-4 border-t flex items-center justify-between text-[11px]"
                style={{ borderColor: 'var(--mt-line)', color: 'var(--mt-ink-muted)' }}
              >
                <span>Browse &amp; preview free · Sign in to download</span>
                <span className="font-mono-spec text-[9.5px]">SHA-256 · 15m TTL</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
