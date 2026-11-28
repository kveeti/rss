Simple feed of RSS/Atom feeds +
- Text search over entry titles and URLs
- Supports comments link when given, e.g. on Hackernews
- OPML import/export
- [More screenshots](#more-screenshots)

<table>
  <tr>
    <td><img src="https://github.com/kveeti/rss/raw/main/.readme_assets/unread-light.webp" alt="Light theme unread page showing unread Hackernews and Lobste.rs posts" width="460"></td>
    <td><img src="https://github.com/kveeti/rss/raw/main/.readme_assets/unread-dark.webp" alt="Dark theme unread page showing unread Hackernews and Lobste.rs posts" width="460"></td>
  </tr>
</table>

### Running locally

```bash
nix develop
pnpm --dir frontend install --frozen-lockfile
make dev
```

`make dev` starts the frontend, backend and PostgreSQL. Postgres is set up on first use at ./.dev/postgres. It keeps running until `make dbstop`

The frontend uses port 12000 and the backend 12001 by default. To go custom, set them manually:

```bash
make dev PORT=12100 BACKEND_PORT=12101
```

To use an existing database instead, set DATABASE_URL:

```bash
make dev DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5555/postgres
```

`make db` opens `psql` using `DATABASE_URL`.

- `make check` runs formatting checks, tests, and lints
- `make fmt` formats the code

### Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | required | PostgreSQL connection URL |
| `HOST` | required | Listen address with port, e.g. `127.0.0.1:8000` |
| `FRONTEND_DIR` | unset | Built frontend to serve |

### More screenshots

<table>
  <tr><th align="left">Feeds page</th></tr>
  <tr><td><img src="https://github.com/kveeti/rss/raw/main/.readme_assets/feeds.webp" alt="Feeds page showing Hackernews and Lobste.rs as added feeds" width="460"></td></tr>
</table>

<table>
  <tr><th align="left">Entries page with search</th></tr>
  <tr><td><img src="https://github.com/kveeti/rss/raw/main/.readme_assets/entries.webp" alt="Entries page showing the search input, filters and results" width="460"></td></tr>
</table>

<table>
  <tr><th align="left">New feed page</th></tr>
  <tr><td><img src="https://github.com/kveeti/rss/raw/main/.readme_assets/new-feed.webp" alt="New feed page showing the feed form" width="460"></td></tr>
</table>
