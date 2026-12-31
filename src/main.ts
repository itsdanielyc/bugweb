import { createProgress } from './core/progress';
import { startRouter } from './core/router';
import { notFound, pages } from './pages';
import { makeHelper } from './ui/helper';
import './ui/styles.css';

const app = document.querySelector<HTMLElement>('#app')!;
const helper = makeHelper(
  'I am Professor Hoot, Head of Watching. If you need assistance, I am here. Everything is running correctly.',
);
document.body.append(helper.node);

startRouter(app, pages, notFound, { progress: createProgress(), say: helper.say });
