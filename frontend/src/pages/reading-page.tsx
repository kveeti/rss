import { useInfiniteQuery } from "@tanstack/solid-query";
import { For, Show, createEffect, createSignal, onCleanup, onMount } from "solid-js";

import { Entry } from "../components/entry";
import { DefaultNavLinks, Nav, NavWrap, Page } from "../layout";
import { api } from "../lib/api";
import { fetchEntries } from "./entries-page.data";

type Session = {
	entry_id: string | null;
	scroll_offset: number;
	divider_id: string | null;
	last_active_at: string;
};

export default function ReadingPage() {
	let deviceId = localStorage.getItem("reading-device-id");
	if (!deviceId) {
		deviceId = crypto.randomUUID();
		localStorage.setItem("reading-device-id", deviceId);
	}
	const sessionPath = `/v1/feed-session/${deviceId}`;
	const [session, setSession] = createSignal<Session | null>(null);
	const [isReady, setIsReady] = createSignal(false);
	const [isRestored, setIsRestored] = createSignal(false);
	const [sessionError, setSessionError] = createSignal(false);
	const [seen, setSeen] = createSignal(new Set<string>());
	const elements = new Map<string, HTMLLIElement>();
	let sentinel: HTMLDivElement | undefined;
	let lastHidden = 0;
	let saveTimer: ReturnType<typeof setTimeout> | undefined;
	let pending = new Set<string>();

	const query = useInfiniteQuery(() => ({
		queryKey: ["reading"],
		initialPageParam: "",
		queryFn: ({ pageParam }) => fetchEntries({ right: pageParam || undefined }),
		getNextPageParam: (page) => page.next_id || undefined,
	}));
	const entries = () => query.data?.pages.flatMap((page) => page.entries) ?? [];

	async function save() {
		const current = session();
		if (!current || !isRestored()) return;
		const anchor = [...elements.entries()].find(
			([, element]) => element.getBoundingClientRect().bottom > 0
		);
		const next = {
			...current,
			entry_id: anchor?.[0] ?? current.entry_id,
			scroll_offset: anchor?.[1].getBoundingClientRect().top ?? current.scroll_offset,
			last_active_at: new Date().toISOString(),
		};
		setSession(next);
		await api({ path: sessionPath, method: "PUT", body: next });
	}

	async function flushSeen() {
		if (!pending.size) return;
		const ids = [...pending];
		pending = new Set();
		try {
			await api({ path: "/v1/entries/seen", method: "POST", body: { entry_ids: ids } });
		} catch {
			ids.forEach((id) => pending.add(id));
		}
	}

	function onScroll() {
		if (!isRestored()) return;
		const passed: string[] = [];
		for (const [id, element] of elements) {
			if (element.getBoundingClientRect().bottom < 0 && !seen().has(id)) passed.push(id);
		}
		if (passed.length) {
			setSeen((previous) => new Set([...previous, ...passed]));
			passed.forEach((id) => pending.add(id));
		}
		clearTimeout(saveTimer);
		saveTimer = setTimeout(() => {
			void save();
			void flushSeen();
		}, 500);
	}

	onMount(async () => {
		try {
			const saved = await api<Session | null>({ path: sessionPath, method: "GET" });
			const current = saved ?? {
				entry_id: null,
				scroll_offset: 0,
				divider_id: null,
				last_active_at: new Date().toISOString(),
			};
			if (saved && Date.now() - Date.parse(saved.last_active_at) >= 30 * 60 * 1000)
				current.divider_id = saved.entry_id;
			setSession(current);
			setIsReady(true);
		} catch (error) {
			console.error("Failed to load reading position", error);
			setSessionError(true);
		}
	});

	createEffect(() => {
		if (!isReady() || isRestored() || !query.data) return;
		const anchor = session()?.entry_id;
		if (anchor && !entries().some((entry) => entry.id === anchor) && query.hasNextPage) {
			if (!query.isFetchingNextPage) void query.fetchNextPage();
			return;
		}
		requestAnimationFrame(() => {
			const element = anchor ? elements.get(anchor) : undefined;
			if (element)
				window.scrollBy(
					0,
					element.getBoundingClientRect().top - (session()?.scroll_offset ?? 0)
				);
			setIsRestored(true);
		});
	});

	createEffect(() => {
		if (!sentinel || !isRestored() || query.isFetchingNextPage) return;
		const observer = new IntersectionObserver(
			(items) => {
				if (items[0]?.isIntersecting && query.hasNextPage && !query.isFetchingNextPage)
					void query.fetchNextPage();
			},
			{ rootMargin: "400px" }
		);
		observer.observe(sentinel);
		onCleanup(() => observer.disconnect());
	});

	onMount(() => {
		const visibility = () => {
			if (document.hidden) {
				lastHidden = Date.now();
				void save();
				void flushSeen();
			} else if (lastHidden && Date.now() - lastHidden >= 30 * 60 * 1000) {
				setSession((current) =>
					current ? { ...current, divider_id: current.entry_id } : current
				);
			}
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		document.addEventListener("visibilitychange", visibility);
		onCleanup(() => {
			clearTimeout(saveTimer);
			void save();
			void flushSeen();
			window.removeEventListener("scroll", onScroll);
			document.removeEventListener("visibilitychange", visibility);
		});
	});

	return (
		<>
			<NavWrap>
				<Nav>
					<DefaultNavLinks />
				</Nav>
			</NavWrap>
			<Page>
				<main class="mx-auto max-w-160 px-3">
					<Show when={query.isError}>
						<p>Error loading entries</p>
					</Show>
					<Show
						when={isReady()}
						fallback={
							<p>
								{sessionError() ? "Error loading reading position" : "Loading..."}
							</p>
						}
					>
						<ul class="divide-gray-a3 -mx-3 divide-y">
							<For each={entries()}>
								{(entry) => (
									<>
										<Show when={session()?.divider_id === entry.id}>
											<li class="text-gray-11 border-t-2 border-blue-400 py-3 text-center text-sm">
												You’re caught up
											</li>
										</Show>
										<Entry.Root
											entry={entry}
											ref={(element) => elements.set(entry.id, element)}
											class={
												seen().has(entry.id) || entry.seen_at
													? "opacity-50"
													: ""
											}
										>
											<div class="flex gap-3">
												<Entry.Icon />
												<Entry.Content>
													<Entry.Title />
													<Entry.Meta>
														<Entry.Date />
														<Entry.Comments />
														<Entry.ReadToggle />
													</Entry.Meta>
												</Entry.Content>
											</div>
										</Entry.Root>
									</>
								)}
							</For>
						</ul>
						<div ref={sentinel} class="h-4" />
						<Show when={query.isFetchingNextPage}>
							<p>Loading...</p>
						</Show>
					</Show>
				</main>
			</Page>
		</>
	);
}
