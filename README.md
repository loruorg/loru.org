# loru.org

[loru.org](https://loru.org) draws the work on every [loru](https://github.com/loruorg) project as one river. Each project is a stream, and the stream is wide in the weeks with many commits. A second view shows the stars.

A GitHub Action reads the repositories every day, saves the numbers in [`src/activity.json`](src/activity.json) and [`src/stars.json`](src/stars.json), and deploys the site.

## Add a project

Make the repository public and set its description and website on GitHub. The next daily run adds it. To see it at once, start the Deploy workflow by hand.

A repository with no website, or with loru.org as its website, does not appear.

## Run it

You need Node 24 and pnpm.

```sh
pnpm install
pnpm dev
```

`pnpm run update` gets new numbers. It needs the [GitHub CLI](https://cli.github.com), signed in.

## Licence

[MIT](LICENSE)
