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
	<!-- NAV -->
	<nav class="p-1 mb-6 flex items-center justify-between">
		<!-- Logo -->
		<section>
			<div class="flex items-center">
				<a href="/" class="flex items-center group">
					<!-- <img src={logo} alt="Scrapify icon" class="w-32 bg-white rounded-2xl p-1" /> -->
					<span
						class="uppercase font-bold tracking-widest ring-2 ring-primary px-1 text-lg hover:ring-chart-1 transition-all duration-300 py-2"
						><span class="text-chart-1">S</span>crapify</span
					>
				</a>
				<div class="flex flex-col gap-0.5 text-muted-foreground">
					<p class="mb-auto leading-3 mx-2 text-xs">
						Version {__APP_VERSION__}
						<span class="max-sm:hidden">·</span>
						<Changelog now={getActuallTime} triggerClass="max-sm:hidden" />
						{#if lastUpdate}
							<span class="max-sm:hidden">·</span>
							<span
								class="max-sm:hidden {isRecentBuild ? 'text-chart-1' : ''}"
								title="Čas posledného buildu aplikácie">Last update: {lastUpdate}</span
							>
						{/if}
					</p>
					<span class="mb-auto leading-3 mx-2 text-xs">{user?.role}</span>
					<span class="mb-auto leading-3 mx-2 text-xs">{userIdCardFromLc}</span>
				</div>
			</div>
		</section>
		<!-- Menu -->
		<div class="flex gap-2">
			<!-- Menu desktop -->
			<section class="hidden lg:flex gap-6 items-center">
				{#each navUrls as url}
					{@const isActive = page.url.pathname === url.url}

					<Button
						href={url.url}
						size="sm"
						variant="link"
						class="relative flex font-normal tracking-wide text-white {isActive
							? ' bg-primary'
							: ''}"
					>
						<!-- <url.icon class="size-6" /> -->
						<p class="lg:text-lg">{url.title}</p>
						{#if url.badge}
							<span
								class="pointer-events-none absolute -top-2 -right-2 rounded-sm bg-chart-warning px-1.5 text-[9px] leading-3.5 font-semibold uppercase text-background"
								>{url.badge}</span
							>
						{/if}
					</Button>
				{/each}
			</section>
			<!--  -->
			<!-- Leangue -->
			<!--  -->
			<User user={data} />
			<!-- Menu mobile -->
			<section class="flex lg:hidden items-center">
				<MobileMenu />
			</section>
		</div>
	</nav>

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
