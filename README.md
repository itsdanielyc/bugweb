<img src="public/icon.svg" width="64" height="64" alt="">

# bugweb

A parody company website from around 2001 that is broken on purpose. Find the
bugs; many of them really happened.

It only pretends to be broken. Nothing you type leaves your browser, and there
is always a real way out.

## Run it

Needs Node 24.

```
npm install
npm run dev
```

## Check it

```
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
```

`npm run test:e2e` builds the site and serves it on port 4173. Set `PORT` to run
a second copy at the same time.

## Where things go

- `src/core`: the list of bugs, saved progress, and the page router. Knows
  nothing about particular pages or bugs.
- `src/bugs`: one file per bug. `placeholder.ts` is the example to copy. Bugs
  don't know which page they are on.
- `src/pages`: the pages, which place the bugs.
