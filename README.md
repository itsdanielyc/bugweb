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

Things worth knowing when you try it by hand:

- Progress is in the browser's local storage. To jump to the finale, set
  `bugweb.found` to a JSON list of nine ids from `src/core/catalog.ts`, reload,
  and find the tenth. "Start again" on the home page clears it.
- Reward cards appear about a second after a bug is found.
- On a narrow screen Professor Hoot starts closed. Tap him to read his remark.

| Bug | Where | How to set it off |
|---|---|---|
| scanner-demo | Home | Watch the live demo |
| popups | Home | Press a × on the special offer |
| helper | Everywhere | Dismiss Professor Hoot |
| megastore | Shop | Sort by price |
| runaway-order | Shop | Buy 1, then STOP |
| wrong-maths | Shop | Calculate total |
| phantom-birthday | Sign up | Join with a date that never existed, such as 31 June |
| waiting-room | Sign up | Wait a few seconds after joining |
| melting-map | Contact | Get directions |
| placeholder | About us | Publish final text |

## Where things go

- `src/core`: the list of bugs, the real incidents behind them, saved progress,
  and the page router. Knows nothing about particular pages or bugs.
- `src/bugs`: one file per bug, with its styles and test beside it.
  `placeholder.ts` is the simplest example to copy. Bugs don't know which page
  they are on.
- `src/pages`: the pages, which place the bugs.
- `src/ui`: the shared look, reward cards, Professor Hoot, and the finale.

To add a bug: give it an id in `catalog.ts`, a fact with a checked source in
`facts.ts` if it really happened, and a file in `src/bugs`, then place it on a
page. The site says "ten" in a few places, so search for that too.
