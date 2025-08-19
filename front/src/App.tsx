import React, { useEffect, useMemo, useState } from 'react';
import { HomePage } from './pages/Home';
import { GanttPage } from './pages/Gantt';
import { ResourcesPage } from './pages/Resources';
import { ImportPage } from './pages/Import';
import { SettingsPage } from './pages/Settings';
import { GlobalSettingsPage } from './pages/GlobalSettings';
import { ProjectNewPage } from './pages/ProjectNew';
import { ProjectPage } from './pages/Project';

function useHashRoute() {
  const [hash, setHash] = useState<string>(() => window.location.hash || '#/');
  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash || '#/');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  return hash.replace(/^#/, '') || '/';
}

function NavLink(props: { to: string; label: string }) {
  const current = useHashRoute();
  const isActive = current.split('?')[0] === props.to;
  return (
    <a
      href={`#${props.to}`}
      style={{
        display: 'block',
        padding: '8px 12px',
        borderRadius: 6,
        background: isActive ? 'var(--surface)' : 'transparent',
        color: isActive ? 'var(--text)' : 'var(--muted)',
        textDecoration: 'none',
        fontWeight: isActive ? 600 : 500,
      }}
    >
      {props.label}
    </a>
  );
}

function useQuery() {
  const route = useHashRoute();
  const queryString = route.split('?')[1] || '';
  const params = new URLSearchParams(queryString);
  return params;
}

export default function App() {
  const route = useHashRoute();
  const params = useQuery();
  const projectId = params.get('project');
  const projectName = projectId === 'p1' ? 'Demo Project A' : projectId === 'p2' ? 'Demo Project B' : null;

  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem('theme') as 'dark' | 'light') || 'light');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const [info, setInfo] = useState<{ title?: string; lines?: string[] } | null>(null);
  useEffect(() => {
    function onInfo(e: Event) {
      const ce = e as CustomEvent<{ title?: string; lines?: string[] } | null>;
      setInfo(ce.detail || null);
    }
    window.addEventListener('planic-info-panel', onInfo as any);
    return () => window.removeEventListener('planic-info-panel', onInfo as any);
  }, []);

  const content = useMemo(() => {
    const path = route.split('?')[0];
    // support dynamic project route: /projects/{id}
    const projectMatch = path.match(/^\/projects\/([^\/]+)$/);
    if (projectMatch) {
      return <ProjectPage projectId={projectMatch[1]} />;
    }
    switch (path) {
      case '/':
        return <HomePage />;
      case '/gantt':
        return <GanttPage projectName={projectName || 'Demo Project A'} />;
      case '/resources':
        return <ResourcesPage projectName={projectName || 'Demo Project A'} />;
      case '/import':
        return <ImportPage />;
      case '/settings':
        return <SettingsPage />;
      case '/global-settings':
        return <GlobalSettingsPage />;
      case '/project/new':
        return <ProjectNewPage />;
      default:
        return <HomePage />;
    }
  }, [projectName, route]);

  const path = route.split('?')[0];
  const isHome = path === '/';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: isHome ? '1fr' : '220px 1fr 340px', gridTemplateRows: '56px 1fr', height: '100vh', gridTemplateAreas: isHome ? "'header' 'content'" : "'header header header' 'sidebar content right'", background: 'var(--bg)', color: 'var(--text)' }}>
      <header style={{ gridArea: 'header', display: 'flex', alignItems: 'center', gap: 16, padding: '0 16px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 50 }}>
        <a href="#/" style={{ fontWeight: 700, color: 'var(--text)', textDecoration: 'none' }}>Planic</a>
        {!isHome && (
          <div style={{ display: 'flex', gap: 8 }}>
            <a href="#/" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Home</a>
            <a href="#/gantt" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Gantt</a>
            <a href="#/resources" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Resources</a>
            <a href="#/import" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Import</a>
            <a href="#/settings" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Settings</a>
          </div>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          {isHome && (
            <a aria-label="Global Settings" href="#/global-settings" style={{ color: 'var(--muted)', textDecoration: 'none' }}>⚙️</a>
          )}
          <div style={{ color: 'var(--muted)' }}>{!isHome && (projectName ? `Проект: ${projectName}` : ' ')}</div>
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', padding: '4px 8px', borderRadius: 6 }}>Theme: {theme}</button>
        </div>
      </header>

      {!isHome && (
        <aside style={{ gridArea: 'sidebar', borderRight: '1px solid var(--border)', padding: 12, position: 'relative', zIndex: 40 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>Навигация</div>
          <nav style={{ display: 'grid', gap: 4 }}>
            <NavLink to="/" label="Home" />
            <NavLink to="/gantt" label="Gantt" />
            <NavLink to="/resources" label="Resources" />
            <NavLink to="/import" label="Import" />
            <NavLink to="/settings" label="Settings" />
            <NavLink to="/global-settings" label="Global Settings" />
            <NavLink to="/project/new" label="Add Project" />
          </nav>
        </aside>
      )}

      {!isHome && (
        <section style={{ gridArea: 'right', borderLeft: '1px solid var(--border)', padding: 12, overflow: 'auto' }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Info Panel</div>
          {info ? (
            <div style={{ display: 'grid', gap: 6 }}>
              {info.title && <div style={{ fontWeight: 600 }}>{info.title}</div>}
              {info.lines?.map((l, i) => (
                <div key={i} style={{ fontSize: 14, color: 'var(--muted)' }}>{l}</div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 14, color: 'var(--muted)' }}>Контекст выбранного элемента будет отображаться здесь.</div>
          )}
        </section>
      )}

      <main style={{ gridArea: 'content', overflow: 'hidden' }}>{content}</main>
    </div>
  );
}
