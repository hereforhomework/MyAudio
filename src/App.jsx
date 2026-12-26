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
import RetryPage from './pages/RetryPage.jsx';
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
  // Null until the saved login has been checked.
  const [authed, setAuthed] = useState(null);
  // Why loading failed, and how many times "Try again" was pressed.
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState({ query: '', tag: '', sort: 'newest' });
  // Ids of the audio ticked in the library, or null when not selecting.
  const [selected, setSelected] = useState(null);
  const route = useHashRoute();

  useEffect(() => {
    if (authed) return;
    (async () => {
      const c = config || await getJson('config.json');
      if (!config) {
        if (c.supabase?.url) connect(c);
        setConfig(c);
      }
      setAuthed(Boolean(c.supabase?.url) && await isLoggedIn());
    })().catch((e) => setError(e.message));
  }, [attempt]);

  useEffect(() => {
    if (!authed) return;
    listTracks().then(setTracks).catch(async (e) => {
      // Only a login that has really ended goes back to the password screen.
      if (await isLoggedIn().catch(() => true)) setError(e.message);
      else setAuthed(false);
    });
  }, [authed, attempt]);

  const logout = () => {
    stop();
    signOut();
    setTracks(null);
    setSelected(null);
    setError('');
    setAuthed(false);
  };

  const retry = () => {
    if (config?.supabase?.url) connect(config);
    setError('');
    setAttempt((n) => n + 1);
  };

  if (error) return <RetryPage error={error} onRetry={retry} onLogout={config?.supabase?.url ? logout : null} />;
  const spinner = <div className="loading"><Spinner aria-label="Loading" /></div>;
  if (authed === null) return spinner;
  if (!authed) return <LoginPage config={config} onLogin={() => setAuthed(true)} />;

  const replaceTracks = (saved) => setTracks((all) => all.map((t) => saved.find((s) => s.id === t.id) || t));

  const renderPage = () => {
    if (!tracks) return spinner;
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
