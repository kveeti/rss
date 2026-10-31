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
make dbdev
```

Open http://127.0.0.1:3000. Frontend and backend changes reload automatically. Ctrl-C stops both; PostgreSQL keeps running until `make dbstop`.

`make dbstart` initializes PostgreSQL on first use and starts it only if needed. Each checkout keeps its database, socket, and database log in `.dev/postgres/`. PostgreSQL uses no TCP port. The old `.pg` database is untouched.

To run another checkout at the same time, choose a different frontend port. The backend uses the next port:

```bash
make dbdev PORT=3100
```

To use an existing database instead, including PostgreSQL in Docker:

```bash
make dev DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5555/postgres
```

Make also loads `.env`; command-line values take precedence. `make dev` never starts PostgreSQL. `make db` opens `psql` using `DATABASE_URL`.

Nix only provides tools. Without Nix, install GNU Make, Rust, Node.js, pnpm, and cargo-watch, then install frontend dependencies and run the same Make commands. Local database targets also need PostgreSQL tools; migration targets need sqlx-cli.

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
