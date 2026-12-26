import { Button } from '@heroui/react';
import { CloudUpload, Library, LogOut, Users } from 'lucide-react';
import Brand from './Brand.jsx';
import PlayerBar from './PlayerBar.jsx';

const LINKS = [
  { label: 'Library', href: '#/', Icon: Library, pages: ['', 'track', 'edit', 'bulk'] },
  { label: 'Artists', href: '#/artists', Icon: Users, pages: ['artists', 'artist'] },
  { label: 'Upload', href: '#/upload', Icon: CloudUpload, pages: ['upload'] },
];

// Phones: top bar, content, player, bottom tabs. Wider screens: the sidebar holds the top bar and the links.
export default function AppLayout({ route, onLogout, children }) {
  return (
    <div className="layout">
      <div className="layout__sidebar">
        <header className="topbar">
          <Brand />
          <Button isIconOnly variant="ghost" aria-label="Log out" onPress={onLogout}><LogOut className="icon" /></Button>
        </header>
        <nav className="nav" aria-label="Main">
          {LINKS.map(({ label, href, Icon, pages }) => (
            <a key={label} href={href} className="nav__link" aria-current={pages.includes(route.page) ? 'page' : undefined}>
              <Icon className="icon" />
              <span className="nav__label">{label}</span>
            </a>
          ))}
        </nav>
      </div>
      <main className="layout__main">{children}</main>
      <PlayerBar route={route} />
    </div>
  );
}
