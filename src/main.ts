import { createProgress } from './core/progress';
import { startRouter } from './core/router';
import { notFound, pages } from './pages';

const app = document.querySelector<HTMLElement>('#app')!;
startRouter(app, pages, notFound, { progress: createProgress() });
