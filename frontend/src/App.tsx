import { useCallback, useEffect, useState } from 'react';
import {
  getModels,
  loadSession,
  saveSession,
  type Model,
  type Session,
} from './api';
import { order } from './lib';
import Admin from './pages/Admin';
import Auth from './pages/Auth';
import Check from './pages/Check';
import HistoryPage from './pages/HistoryPage';
import Home from './pages/Home';
import PriceList from './pages/PriceList';
import Users from './pages/Users';

const links = [
  ['', 'Beranda'],
  ['cek', 'Cek Harga'],
  ['harga', 'Daftar Harga'],
  ['riwayat', 'Riwayat'],
];

const current = () => window.location.hash.replace(/^#\/?/, '');

export default function App() {
  const [page, setPage] = useState(current);
  const [session, setSession] = useState(loadSession);
  const [models, setModels] = useState<Model[]>([]);
  const [menu, setMenu] = useState(false);
  const user = session?.user ?? null;

  const reload = useCallback(() => {
    getModels()
      .then((m) => setModels(m.sort((a, b) => order(a.name) - order(b.name))))
      .catch(() => setModels([]));
  }, []);

  useEffect(reload, [reload]);
  useEffect(() => {
    const change = () => {
      setPage(current());
      setMenu(false);
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  const signIn = (next: Session | null) => {
    saveSession(next);
    setSession(next);
    window.location.hash = '#/';
  };

  const nav = user?.role === 'admin' ? [...links, ['admin', 'Admin'], ['pengguna', 'Pengguna']] : links;

  return (
    <>
      <nav>
        <a className="brand" href="#/">
          iGoCheck
        </a>
        <button className="menu" onClick={() => setMenu(!menu)}>
          Menu
        </button>
        <div className={menu ? 'links open' : 'links'}>
          {nav.map(([path, label]) => (
            <a
              key={path}
              href={`#/${path}`}
              className={page === path ? 'active' : ''}
            >
              {label}
            </a>
          ))}
          {user ? (
            <button onClick={() => signIn(null)}>Keluar ({user.name})</button>
          ) : (
            <>
              <a href="#/masuk">Masuk</a>
              <a className="button" href="#/daftar">
                Daftar
              </a>
            </>
          )}
        </div>
      </nav>
      <main>
        {page === 'cek' ? (
          <Check user={user} />
        ) : page === 'harga' ? (
          <PriceList models={models} />
        ) : page === 'riwayat' ? (
          <HistoryPage key={user?.email ?? ''} user={user} />
        ) : page === 'masuk' || page === 'daftar' ? (
          <Auth key={page} mode={page} onDone={signIn} />
        ) : page === 'admin' && user?.role === 'admin' ? (
          <Admin models={models} reload={reload} />
        ) : page === 'pengguna' && user?.role === 'admin' ? (
          <Users />
        ) : (
          <Home models={models} />
        )}
      </main>
      <footer>iGoCheck - Project PWBL TI24A. Harga hanya perkiraan.</footer>
    </>
  );
}
