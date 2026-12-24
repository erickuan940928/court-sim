import './ui/style.css';
import { devPage } from './ui/route.ts';
import { showHome } from './ui/home.ts';

const app = document.querySelector<HTMLElement>('#app')!;

async function start() {
  if (devPage(location.search, location.hash) === 'cast') {
    const { showCast } = await import('./ui/dev-cast.ts');
    showCast(app);
  } else {
    showHome(app);
  }
}

// 兩頁互換時整頁重來，不必處理 3D 資源的清理
addEventListener('hashchange', () => location.reload());
void start();
