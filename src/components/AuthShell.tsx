'use client';

import React from 'react';
import { Plus_Jakarta_Sans } from 'next/font/google';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-auth',
});

function WaypointMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <path fill="#4285F4" d="M16.51 8H8.98v3h4.27c-.18 1-.74 1.48-1.6 1.95l2.37 1.83c1.55-1.42 2.49-3.56 2.49-5.78 0-.57-.08-1.05-.18-1.54L16.51 8z" />
      <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.37-1.83c-.72.47-1.63.77-2.93.77-2.25 0-4.16-1.52-4.84-3.57l-2.44 1.89C3.24 15.09 5.88 17 8.98 17z" />
      <path fill="#FBBC05" d="M4.14 10.43c-.18-.54-.28-1.11-.28-1.7 0-.59.1-1.16.28-1.7L1.7 5.14C.97 6.55.55 8.16.55 9.87c0 1.71.42 3.32 1.15 4.73l2.44-1.89z" />
      <path fill="#EA4335" d="M8.98 3.58c1.32 0 2.29.5 3.05 1.21l2.19-2.19C12.94 1.05 11.14 0 8.98 0 5.88 0 3.24 1.91 1.7 4.68l2.44 1.89c.68-2.05 2.59-3.57 4.84-3.57z" />
    </svg>
  );
}

interface AuthShellProps {
  title: string;
  subtitle: string;
  panelHeadline: React.ReactNode;
  panelSubcopy: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  onGoogle: () => void;
  googleLoading?: boolean;
}

export function AuthShell({
  title,
  subtitle,
  panelHeadline,
  panelSubcopy,
  children,
  footer,
  onGoogle,
  googleLoading,
}: AuthShellProps) {
  return (
    <div className={`auth-page ${jakarta.variable}`}>
      <aside className="auth-brand" aria-label="Waypoint">
        <div className="auth-brand-bg" />
        <div className="auth-brand-glow auth-brand-glow-a" />
        <div className="auth-brand-glow auth-brand-glow-b" />
        <div className="auth-brand-grid" />

        <div className="auth-brand-inner">
          <div className="auth-brand-logo">
            <span className="auth-brand-mark">
              <WaypointMark size={26} />
            </span>
            <span className="auth-brand-name">Waypoint</span>
          </div>

          <h1 className="auth-brand-headline">{panelHeadline}</h1>
          <p className="auth-brand-copy">{panelSubcopy}</p>

          <div className="auth-preview" aria-hidden>
            <div className="auth-preview-bar">
              <span />
              <span />
              <span />
            </div>
            <div className="auth-preview-cols">
              <div className="auth-preview-col">
                <div className="auth-preview-label">To Do</div>
                <div className="auth-preview-card" />
                <div className="auth-preview-card short" />
              </div>
              <div className="auth-preview-col">
                <div className="auth-preview-label">In Progress</div>
                <div className="auth-preview-card accent" />
                <div className="auth-preview-card" />
              </div>
              <div className="auth-preview-col">
                <div className="auth-preview-label">Done</div>
                <div className="auth-preview-card short" />
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-main-inner">
          <div className="auth-mobile-brand">
            <span className="auth-brand-mark compact">
              <WaypointMark size={20} />
            </span>
            <span className="auth-brand-name">Waypoint</span>
          </div>

          <div className="auth-card">
            <header className="auth-card-header">
              <h2>{title}</h2>
              <p>{subtitle}</p>
            </header>

            <button
              type="button"
              onClick={onGoogle}
              disabled={googleLoading}
              className="auth-google"
            >
              <GoogleIcon />
              Continue with Google
            </button>

            <div className="auth-divider" role="separator">
              <span>or continue with email</span>
            </div>

            {children}
          </div>

          <div className="auth-footer">{footer}</div>
        </div>
      </main>
    </div>
  );
}
