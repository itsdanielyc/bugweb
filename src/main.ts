import { createProgress } from './core/progress';
import { startRouter } from './core/router';
import { notFound, pages } from './pages';
import { createFinale } from './ui/finale';
import { makeHelper } from './ui/helper';
import { createRewards } from './ui/rewards';
import './ui/styles.css';

const app = document.querySelector<HTMLElement>('#app')!;
const progress = createProgress();
const finale = createFinale(progress, app, () => router.leave());
createRewards(progress, () => finale.start(false));
const helper = makeHelper(
  'I am Professor Hoot, Head of Watching. If you need assistance, I am here. Everything is running correctly.',
  progress,
);
if (!helper.dismissed()) document.body.append(helper.node);

const router = startRouter(app, pages, notFound, { progress, say: helper.say });
