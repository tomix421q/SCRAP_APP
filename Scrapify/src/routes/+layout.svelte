<script lang="ts">
	import './../styles/shadCn.css';
	import './../styles/app.css';
	import favicon from '$lib/assets/ico.png';
	import { navUrls } from '@/utils/navConst';
	import Button from '@/components/ui/button/button.svelte';
	import { page } from '$app/state';
	import User from '@/components/organism/User.svelte';
	import bgDesktop from '@/../lib/assets/bg1.jpg';
	import type { LayoutData } from './$types';
	import { Bug, Code, Dock } from '@lucide/svelte';
	import Separator from '@/components/ui/separator/separator.svelte';
	import { getUserIdCardFromLc } from '@/utils/index';
	import { afterNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import MobileMenu from '@/components/molecules/MobileMenu.svelte';
	import { Toaster } from '@/components/ui/sonner';
	import Changelog from '@/components/molecules/Changelog.svelte';
	import { autoReloadOnUpdate } from '@/utils/appUpdate.svelte';

	// let navigatee = $derived(navigating.complete);
	let { children, data }: { children: any; data: LayoutData } = $props();
	let currentPath = $state('');
	let userIdCardFromLc = $state<string | null>(null);
	const { user } = $derived(data);
	let getActuallTime = $state<Date>(new Date());
	// Build info is computed only in the browser (after mount) so it uses the viewer's local
	// time, not the server's zone. It follows the minute timer, so the highlight expires on its own.
	let isMounted = $state(false);
	const builtAt = new Date(__APP_BUILD_TIME__);
	const recentBuildMs = 24 * 60 * 60 * 1000;
	const lastUpdate = $derived(isMounted ? formatBuildTime(builtAt, getActuallTime) : '');
	const isRecentBuild = $derived(getActuallTime.getTime() - builtAt.getTime() < recentBuildMs);
	// Scan page uses the full screen width so 4-column card grids have more room
	const isFullWidthPage = $derived(page.url.pathname.startsWith('/scandmclabel'));
	const isDashboard = $derived(page.url.pathname === '/');

	/** Build time as "HH:mm" when it was today, otherwise "dd.MM. HH:mm". */
	function formatBuildTime(builtAt: Date, now: Date): string {
		const time = builtAt.toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' });
		if (builtAt.toDateString() === now.toDateString()) return time;
		const date = builtAt.toLocaleDateString('sk-SK', { day: '2-digit', month: '2-digit' });
		return `${date} ${time}`;
	}

	// Pick up a new deploy without operators having to refresh.
	autoReloadOnUpdate();

	onMount(() => {
		if (user?.cardId) {
			localStorage.setItem('operatorId', user.cardId.toString());
		}
		userIdCardFromLc = getUserIdCardFromLc();
		isMounted = true;

		const intervalId = setInterval(() => {
			getActuallTime = new Date();
		}, 60000);
		return () => clearInterval(intervalId);
	});

	afterNavigate(() => {
		// currentPath = window.location.pathname;
		if (page.url) {
			currentPath = page.url.pathname;
		} else {
			currentPath = '/';
		}
	});

	$effect(() => {
		if (getActuallTime.getHours() === 14 && getActuallTime.getMinutes() === 0) {
			localStorage.removeItem('operatorId');
		}
		if (getActuallTime.getHours() === 22 && getActuallTime.getMinutes() === 0) {
			localStorage.removeItem('operatorId');
		}
		if (getActuallTime.getHours() === 6 && getActuallTime.getMinutes() === 0) {
			localStorage.removeItem('operatorId');
		}
	});

	// $inspect(actPage);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Scrapify</title>
</svelte:head>

<section>
	<!-- <div class="fixed inset-0 bg-black/70 -z-40"></div> -->
	<img
		src={bgDesktop}
		alt="Landing page wallpaper"
		class="fixed inset-0 h-full w-full object-cover -z-50 max-lg:hidden animate-move"
	/>

	<!--  -->
	<!-- HEADER -->
	<header class="mb-6">
		<!-- Utility bar: app version and build status -->
		<div
			class="flex h-8.5 items-center gap-2.5 bg-linear-to-b from-background/60 via-background/40 to-transparent px-3 text-[13px] leading-none font-medium text-foreground/80 lg:px-6"
		>
			<span>v{__APP_VERSION__}</span>
			<span aria-hidden="true" class="text-muted">·</span>
			<Changelog now={getActuallTime} triggerClass="px-0! py-0! leading-none" />
			{#if lastUpdate}
				<span aria-hidden="true" class="text-muted max-sm:hidden">·</span>
				<span
					class="flex items-center gap-1.5 max-sm:hidden"
					title="Čas posledného buildu aplikácie"
				>
					<span
						aria-hidden="true"
						class="size-1.75 rounded-full {isRecentBuild ? 'bg-chart-1' : 'bg-muted'}"
					></span>
					Updated {lastUpdate}
				</span>
			{/if}
		</div>

		<!-- Main bar: brand left, navigation and account right -->
		<nav class="flex h-13 items-stretch justify-between border-b border-border/60! px-3 lg:px-6">
			<a
				href="/"
				class="flex items-center rounded-lg text-base font-bold tracking-[0.08em] uppercase focus-visible:outline-2 focus-visible:outline-chart-1"
				><span class="text-chart-1">S</span>crapify</a
			>

			<div class="flex items-stretch gap-6">
				<!-- Menu desktop -->
				<section
					class="hidden items-stretch gap-1 font-sans text-[15px] font-medium tracking-tight lg:flex"
				>
					{#each navUrls as url (url.url)}
						{@const isActive = page.url.pathname === url.url}
						<a
							href={url.url}
							aria-current={isActive ? 'page' : undefined}
							class="relative flex items-center rounded-lg px-3 transition-colors duration-150 ease-out hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-chart-1 motion-reduce:transition-none {isActive
								? 'text-foreground'
								: 'text-muted-foreground'}"
						>
							{url.title}
							{#if url.badge}
								<span
									class="pointer-events-none absolute top-0.5 -right-3 rounded-full border border-chart-warning/40! bg-background px-1.5 text-[10px] leading-3.5 font-medium text-chart-warning capitalize"
									>{url.badge}</span
								>
							{/if}
							{#if isActive}
								<span
									aria-hidden="true"
									class="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-chart-1"
								></span>
							{/if}
						</a>
					{/each}
				</section>
				<div class="flex items-center">
					<User user={data} operatorCardId={userIdCardFromLc} />
				</div>
				<!-- Menu mobile -->
				<section class="flex lg:hidden items-center">
					<MobileMenu />
				</section>
			</div>
		</nav>
	</header>

	<!-- ALL CONTENT RENDER -->
	<main
		class="{isFullWidthPage
			? 'max-w-none'
			: isDashboard
				? 'max-w-[1920px]'
				: 'max-w-[1750px]'} mx-auto px-2 md:px-3 lg:px-4 min-h-screen"
	>
		<Toaster />
		{@render children?.()}
	</main>

	<!-- FOOTER -->
	{#if currentPath !== '/login' && currentPath !== '/register'}
		<footer class="min-h-[150px] p-4 mt-64">
			<Separator class="bg-primary/30" />
			<div class="flex flex-col justify-center items-center max-w-[1200px] mx-auto">
				<Button
					variant="link"
					href="https://github.com/tomix421q/SCRAP_APP/tree/main/Scrapify"
					target="_blank"><Code />Project Github</Button
				>
				<Button variant="link"
					><a href="mailto:tomas.zilka@yanfeng.com" class="flex items-center gap-x-2"
						><Bug />Send bug</a
					></Button
				>

				<div class="mt-4">
					{#each navUrls as url}
						<Button variant="link" href={url.url}>{url.title}</Button>
					{/each}
				</div>
			</div>
		</footer>
	{/if}
</section>
