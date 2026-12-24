import './ui/style.css';
import { devPage } from './ui/route.ts';
import { showHome } from './ui/home.ts';

const app = document.querySelector<HTMLElement>('#app')!;

let leave = () => {};

async function start() {
  leave();
  leave = () => {};
  if (devPage(location.search, location.hash) === 'cast') {
    const { showCast } = await import('./ui/dev-cast.ts');
    leave = showCast(app);
  } else {
    showHome(app);
  }
}

addEventListener('hashchange', () => void start());
void start();
