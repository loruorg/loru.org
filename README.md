# loru.org

[loru.org](https://loru.org) shows every commit to a [loru](https://github.com/loruorg) project as one dot in a flower. Point at a project and its dots gather in the middle.

A GitHub Action reads the repositories every day, saves the numbers in [`src/activity.json`](src/activity.json) and deploys the site.

## Add a project

Make the repository public and set its description and website on GitHub. The next daily run adds it. To see it at once, start the Deploy workflow by hand.

The website must be a domain, such as `https://mcpd.sh`. A repository that links to a page of that domain, such as a plugin, counts as a part of the project.

## Run it

You need Node 24 and pnpm.

```sh
pnpm install
pnpm dev
```

`pnpm run update` gets new numbers. It needs the [GitHub CLI](https://cli.github.com), signed in.

## Licence

[MIT](LICENSE)
