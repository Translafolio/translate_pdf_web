<p>
  <img src="public/favicon.svg" alt="Translate PDF" width="96">
</p>

# Translate PDF Web

Translate PDF Web is the browser client of [Translate PDF API](https://github.com/Translafolio/translate_pdf_api). It uploads PDFs, translates them page by page with the models you choose, and shows the original and the translation side by side while the run reports its progress. It is a React single-page app: it has no server of its own and keeps no data, everything is stored by the API.

- Upload PDFs, organise them in folders, and translate all pages or only the ones you pick, with live progress for every step.
- Read the original, the translation or both in the viewer, with thumbnails, zoom, a page navigator and a history of every run.
- Edit the translated text of a page, and download the original or the translated PDF.
- Extract text with OCR, turn images into a PDF, and merge, split or compress PDFs.
- Add your own model credentials, choose the model of each step, and see the tokens each run used.
- Sign up and sign in with an account of your own, and sign out of every device at once.

## Requirements

- [Bun](https://bun.sh) 1.5, the version in [`.bun-version`](.bun-version)
- A running [Translate PDF API](https://github.com/Translafolio/translate_pdf_api), which is where accounts, files and translations live
- Docker, only to run the published image

## Run

From the repository root, install the dependencies and start the dev server:

```shell
bun install
bun run dev
```

The page opens on <http://localhost:5173>. The API sends no CORS headers, so the browser has to reach it on the same origin: the dev server forwards `/v1` to `http://127.0.0.1:8000`, where the API listens by default. To use another API, set `VITE_API_PROXY_TARGET` in the shell or in a `.env.local` file, which is never committed:

```shell
VITE_API_PROXY_TARGET=http://192.168.1.20:8000 bun run dev
```

## Run with Docker Compose

Every merge into `main` publishes `ghcr.io/translafolio/translate_pdf_web:latest`, and every merge into `develop` publishes a beta tag (`develop`, or `X.Y.Z-beta.N`). The image serves the built page on port 3000 and nothing else, so it needs a reverse proxy in front of it that sends `/v1` to the API and everything else to the page. This sample puts [Caddy](https://caddyserver.com) there:

```yaml
services:
  web:
    image: ghcr.io/translafolio/translate_pdf_web:latest
    restart: unless-stopped

  proxy:
    image: caddy:2-alpine
    restart: unless-stopped
    depends_on:
      - web
    ports:
      - "8080:80"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
```

```caddyfile
:80 {
	header Content-Security-Policy "frame-ancestors 'none'"

	# The API is the `api` service of translate_pdf_api's Compose file.
	handle /v1/* {
		reverse_proxy api:8000 {
			# Live run progress is a stream of events.
			flush_interval -1
		}
	}

	handle {
		reverse_proxy web:3000
	}
}
```

Add the two services to the Compose file of the API, so that `api` is found by name, then start everything:

```shell
docker compose up -d
```

Open <http://localhost:8080>. Pin a version instead of `latest` to control when you upgrade, such as `ghcr.io/translafolio/translate_pdf_web:<version>`, with a version from the [releases](https://github.com/Translafolio/translate_pdf_web/releases).

- The API sets its session cookies for HTTPS only (`SECURE_COOKIES=true`). Give Caddy a domain name instead of `:80` and it gets a certificate by itself, or set `SECURE_COOKIES=false` in the API to try it over plain HTTP on your own machine.
- The built page already carries a Content Security Policy. Only a header can forbid being framed, which is the `frame-ancestors` line above.

To build the image yourself instead, run `docker compose up -d --build` in this repository. That serves the page alone on port 8080 (`CLIENT_PORT`) and still needs the proxy.

## Checks

These four run after every change, and in CI on every pull request:

```shell
bun run doctor    # React Doctor: React diagnostics
bun run lint      # Oxlint
bun run coverage  # Vitest, fails below 100%
bun run build     # tsc -b and Vite
```

`bun run check` runs the four in that order.

## Tests

[Vitest](https://vitest.dev) with Testing Library, and 100% of statements, branches, functions and lines over every file in `src/`. The tests mirror `src/` under `tests/`, one test file per source file: `src/pages/tools/hooks/useToolRun.ts` is tested by `tests/pages/tools/hooks/useToolRun.test.ts`. A test covers only its own file, its children are replaced by stubs and the API is faked at the boundary. The shared helpers are in `tests/support/`.

```shell
bun run test                      # all tests
bun run test:watch                # watch mode
bun run coverage                  # all tests, with the coverage report
bunx vitest run tests/pages/run   # one folder
```

[AGENTS.md](AGENTS.md) has the rules in full.

## Types of the API

`src/shared/models/api.gen.ts` is generated from the API's OpenAPI file. With `translate_pdf_api` checked out next to this repository, regenerate it after the API changes:

```shell
bun run gen:api
```

## Contributing

`main` is released code and `develop` is where work meets. Work happens on a branch cut from `develop`, named `feature/*` (raises the minor version) or `fix/*`, `chore/*` and so on (raise the patch), and goes back through a pull request into `develop`, then `develop` into `main`. Commits are one per feature, with a short message such as `feat:`, `fix:` or `test:`. [docs/github-setup.md](docs/github-setup.md) describes the workflows, the image tags, the rulesets and the Actions policy. The plan and design system of the app are in [PLAN.md](PLAN.md).
