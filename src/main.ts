import './ui/style.css';
import { devPage } from './ui/route.ts';
import { showHome } from './ui/home.ts';

const app = document.querySelector<HTMLElement>('#app')!;

let leave = () => {};

async function start() {
  leave();
  leave = () => {};
  const page = devPage(location.search, location.hash);
  if (page === 'cast') {
    const { showCast } = await import('./ui/dev-cast.ts');
    leave = showCast(app);
  } else if (page === 'court') {
    const { showCourt } = await import('./ui/dev-court.ts');
    leave = showCourt(app);
  } else {
    showHome(app);
  }
}

addEventListener('hashchange', () => void start());
void start();
