import { Button } from '@heroui/react';
import Brand from '../components/Brand.jsx';

// Shown when loading fails. The login is kept, so trying again needs no password.
export default function RetryPage({ error, onRetry, onLogout }) {
  return (
    <main className="retry">
      <Brand />
      <p role="alert">Could not load your library. Check your connection.</p>
      <p className="retry__detail">{error}</p>
      <Button size="lg" onPress={onRetry}>Try again</Button>
      {onLogout && <Button variant="ghost" onPress={onLogout}>Log out</Button>}
    </main>
  );
}
