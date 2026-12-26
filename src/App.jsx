import { useEffect, useState } from 'react';
import { Spinner } from '@heroui/react';
import AppLayout from './components/AppLayout.jsx';
import EmptyState from './components/EmptyState.jsx';
import { useHashRoute } from './hooks/useHashRoute.js';
import { connect, isLoggedIn, listTracks, logout as signOut } from './lib/library.js';
import { stop } from './lib/player.js';
import ArtistPage from './pages/ArtistPage.jsx';
import ArtistsPage from './pages/ArtistsPage.jsx';
import BulkEditPage from './pages/BulkEditPage.jsx';
import EditPage from './pages/EditPage.jsx';
import LibraryPage from './pages/LibraryPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import TrackPage from './pages/TrackPage.jsx';
import UploadPage from './pages/UploadPage.jsx';

const getJson = async (url) => {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
  return res.json();
};

export default function App() {
  const [config, setConfig] = useState(null);
  const [tracks, setTracks] = useState(null);
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState({ query: '', tag: '', sort: 'newest' });
  // Ids of the audio ticked in the library, or null when not selecting.
  const [selected, setSelected] = useState(null);
  const route = useHashRoute();

  useEffect(() => {
    getJson('config.json').then(async (c) => {
      if (c.supabase?.url) connect(c);
      setConfig(c);
      if (c.supabase?.url) setAuthed(await isLoggedIn());
    }).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (authed) listTracks().then(setTracks).catch((e) => { setError(e.message); setAuthed(false); });
  }, [authed]);

  if (!authed) return <LoginPage config={config} error={error} onLogin={() => { setError(''); setAuthed(true); }} />;

  const logout = () => {
    stop();
    signOut();
    setTracks(null);
    setSelected(null);
    setAuthed(false);
  };

  const replaceTracks = (saved) => setTracks((all) => all.map((t) => saved.find((s) => s.id === t.id) || t));

  const renderPage = () => {
    if (!tracks) return <div className="loading"><Spinner aria-label="Loading" /></div>;
    const { page, id } = route;
    if (page === 'artists') return <ArtistsPage tracks={tracks} />;
    if (page === 'artist') return <ArtistPage tracks={tracks} name={id} />;
    if (page === 'upload') {
      return <UploadPage tracks={tracks} onUploaded={(t) => setTracks((all) => [t, ...all])} />;
    }
    if (page === 'track' || page === 'edit') {
      const track = tracks.find((t) => t.id === id);
      if (!track) return <EmptyState>Audio not found.</EmptyState>;
      if (page === 'track') return <TrackPage key={id} track={track} />;
      return <EditPage key={id} tracks={tracks} track={track}
        onSaved={(saved) => replaceTracks([saved])} />;
    }
    if (page === 'bulk') {
      return <BulkEditPage tracks={tracks} ids={selected || []} onSaved={replaceTracks} onDone={() => setSelected(null)} />;
    }
    return <LibraryPage tracks={tracks} filter={filter} setFilter={setFilter} selected={selected} setSelected={setSelected} />;
  };

  return <AppLayout route={route} onLogout={logout}>{renderPage()}</AppLayout>;
}
