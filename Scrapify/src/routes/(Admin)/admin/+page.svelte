<script lang="ts">
	import Button from '@/components/ui/button/button.svelte';
	import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
	import Card from '@/components/ui/card/card.svelte';
	import type { PageProps } from './$types';
	import { ChartColumnBigIcon, Hash, Puzzle } from '@lucide/svelte';
	import ScrapCodeTranslationsCheck from '@/components/molecules/ScrapCodeTranslationsCheck.svelte';
	import Logger, { type ActivityLogsWithRelations } from '@/components/organism/Logger.svelte';

	let { data }: PageProps = $props();
	let { totalUsers, totalScrapCode, totalParts, totalOperators, totalLogs, totalPagesLogs } =
		$derived(data);

	// $inspect(data.totalUsers);
</script>

<main>
	<Card
		class="text-2xl mb-8 lg:text-6xl uppercase font-bold text-primary tracking-wide cardNormalize min-w-full bg-transparent"
	>
		<CardHeader class="flex flex-row items-center justify-between gap-4">
			<CardTitle>Admin Dashboard</CardTitle>
			<div class="text-base font-normal normal-case tracking-normal">
				<ScrapCodeTranslationsCheck />
			</div>
		</CardHeader>
	</Card>

	<div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-6">
		<!-- Create zone -->
		<Card class="cardNormalize min-w-full bg-transparent">
			<CardHeader>
				<CardTitle
					class="text-2xl font-bold tracking-widest bg-gradient-to-r from-chart-1 to-chart-3 bg-clip-text text-transparent"
					>Create zone</CardTitle
				>
				<CardDescription>Create zone</CardDescription>
			</CardHeader>

			<CardContent class="grid grid-cols-2 gap-4 text-3xl">
				<div class="flex flex-col gap-4">
					<Button href="/admin/label-part" variant="default" size="lg" class=""
						>Label multi part</Button
					>
					<Button href="/admin/partgroups" variant="default" size="lg" class="">Parts group</Button>
					<Button href="/admin/newscrapcode" variant="secondary" size="lg">Scrap code</Button>

					<Button href="/admin/newpart" variant="secondary" size="lg">Part view</Button>
				</div>
				<div class="mx-auto space-y-4">
					<section class="mx-auto flex items-center">
						<Hash class="size-10 md:size-22 text-primary/50" />
						<div class="flex flex-col items-center w-full">
							<span class="text-lg lg:text-2xl">Scrap codes</span>
							<span class="text-primary font-bold text-4xl">{totalScrapCode}</span>
						</div>
					</section>
					<section class="mx-auto flex items-center">
						<Puzzle class="size-10 md:size-22 text-primary/50" />
						<div class="flex flex-col items-center w-full">
							<span class="text-lg lg:text-2xl">Parts</span>
							<span class="text-primary font-bold text-4xl">{totalParts}</span>
						</div>
					</section>
				</div>
			</CardContent>
		</Card>

		<!-- User zone -->
		<Card class="cardNormalize min-w-full! bg-transparent">
			<CardHeader>
				<CardTitle
					class="text-2xl font-bold tracking-widest bg-gradient-to-r from-chart-1 to-chart-3 bg-clip-text text-transparent"
					>User zone</CardTitle
				>
				<CardDescription>Info about user roles and register operator card ID</CardDescription>
			</CardHeader>

			<CardContent class="grid grid-cols-2 gap-4 text-3xl">
				<div class="flex flex-col gap-4">
					<Button size="lg" href="/admin/users">Users</Button>
					<Button size="lg" href="/admin/operatorregister">Register operator</Button>
				</div>
				<div class="mx-auto space-y-2">
					<section class="mx-auto flex items-center">
						<ChartColumnBigIcon class="size-10 lg:size-22 text-primary/50" />
						<div class="flex flex-col items-center w-full">
							<span class="text-lg lg:text-2xl">Users</span>
							<span class="text-primary font-bold text-4xl">{totalUsers}</span>
						</div>
					</section>
					<section class="mx-auto flex items-center">
						<ChartColumnBigIcon class="size-10 lg:size-22 text-primary/50" />
						<div class="flex flex-col items-center w-full">
							<span class="text-lg lg:text-2xl">Operators</span>
							<span class="text-primary font-bold text-4xl">{totalOperators}</span>
						</div>
					</section>
				</div>
			</CardContent>
		</Card>

		<!-- Log zone -->
		<Card class="cardNormalize lg:col-span-3 lg:min-w-4xl bg-transparent">
			<div class="flex justify-between">
				<CardHeader class="lg:w-xs">
					<CardTitle
						class="text-2xl font-bold tracking-widest bg-gradient-to-r from-chart-1 to-chart-3 bg-clip-text text-transparent"
					>
						Activity
					</CardTitle>

					<CardDescription>User activity logger</CardDescription>
				</CardHeader>
				<article class="mr-8">
					<p class="lg:text-xl font-semibold text-muted flex flex-col text-center">
						<span>Total Logs</span> <span class="text-primary text-2xl">{totalLogs}</span>
					</p>
				</article>
			</div>

			<CardContent class="flex flex-col gap-4 ">
				{#await data.getLogsPromise}
					<span>Loading logs...</span>
				{:then logs}
					<Logger data={logs as ActivityLogsWithRelations[]} totalPages={totalPagesLogs} />
				{/await}
			</CardContent>
		</Card>
	</div>
</main>
