PORT ?= 12000
BACKEND_PORT ?= 12001
PGDATA := $(CURDIR)/.dev/postgres

export DATABASE_URL ?= postgres://postgres@localhost/postgres?host=$(PGDATA)
export HOST = 127.0.0.1:$(BACKEND_PORT)
export DEV_BACKEND_URL = http://$(HOST)
export SQLX_OFFLINE = true

.PHONY: frontdev backdev dev dbstart dbstop frontbuild backbuild build frontpreview backpreview preview check fmt dbreset dbnewmigration db
MAKEFLAGS += -j

frontdev:
	@cd frontend && pnpm run dev --host 127.0.0.1 --port $(PORT) --strictPort
backdev: dbstart
	@cd backend && cargo watch -x run
dev: frontdev backdev

dbstart:
	@mkdir -p "$(PGDATA)"
	@test -f "$(PGDATA)/PG_VERSION" || initdb -D "$(PGDATA)" -U postgres --auth=trust --no-locale --encoding=UTF8
	@pg_ctl -D "$(PGDATA)" status >/dev/null 2>&1 || \
		pg_ctl -D "$(PGDATA)" -l "$(PGDATA)/postgres.log" -o "-h '' -k '$(PGDATA)'" -w start

dbstop:
	@pg_ctl -D "$(PGDATA)" stop

frontbuild:
	@cd frontend && pnpm run build
backbuild:
	@cd backend && cargo build --release
build: backbuild frontbuild

frontpreview:
	@cd frontend && pnpm run build && pnpm run preview --host 127.0.0.1 --port $(PORT) --strictPort
backpreview: dbstart
	@cd backend && cargo run --release
preview: backpreview frontpreview

check: dbstart
	@cd backend && cargo fmt --check
	@cd backend && cargo test
	@cd backend && cargo clippy -- -D warnings
	@cd frontend && pnpm exec prettier --check src && pnpm run lint && pnpm run typecheck

fmt:
	@cd backend && cargo fmt
	@cd frontend && pnpm exec prettier --write src

dbreset:
	@cargo sqlx db reset --force --source ./backend/src/db/pg/migrations

dbnewmigration:
	@cargo sqlx migrate add --source ./backend/src/db/pg/migrations

db:
	@psql "$(DATABASE_URL)"
