# Contributing

Use Node.js 24 and install dependencies from the lockfile.

```sh
nvm use
npm ci
```

Get a Maps JS API key at [Developer Dashboard](https://developer.tech.yandex.ru/).
Set `APIKEY` and `REFERRER` in your local `.env` file. Use a referrer allowed
for your key, such as `http://ymaps3.localhost/`.

```sh
npm start
npm run lint
npm run build
npm test
npm pack --dry-run
```

The shared webpack configuration requires `APIKEY` to build. The integration
test uses both values to load the Maps JS API, mount the spinner on a map and
compare the DOM snapshot.

## GitHub Actions

The `build` job runs on pull requests targeting `main` and pushes to `main`.
It installs dependencies, lints, builds, runs the integration test and inspects
the npm package. Configure `APIKEY` and `REFERRER` as repository secrets. Fork
pull requests do not receive these secrets.

The release workflow uses [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/).
Configure GitHub Actions as the trusted publisher for `@yandex/ymaps3-spinner`
using the organization `yandex`, repository `ymaps3-spinner` and workflow
filename `release.yml`. Leave the environment field empty.

## Release a version

Run `npm run bump` from a clean, up-to-date `main` in
`yandex/ymaps3-spinner`. It increments the patch version, commits the npm
manifests and pushes `main` and the new version tag atomically.

Release tags match `package.json` without a `v` prefix. When running the
workflow manually, select that tag. The workflow checks that the tagged commit
belongs to the history of `main`, runs the checks and publishes to `latest`
for a stable version or `next` for a prerelease.
