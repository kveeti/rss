create table feed_sessions (
    device_id text primary key,
    entry_id varchar(26),
    scroll_offset double precision not null default 0,
    divider_id varchar(26),
    last_active_at timestamptz not null default now()
);
