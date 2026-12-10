<script lang="ts">
	import ToNavigateBtn from '@/components/atoms/ToNavigateBtn.svelte';
	import type { PageProps } from './$types';
	import NewPartTable from '@/components/organism/Tables/NewPartTable.svelte';
	import Pagination from '@/components/molecules/Pagination.svelte';
	import Filter from '@/components/organism/Filter.svelte';

	let { data }: PageProps = $props();
	let { parts, totalPages, partsCount } = $derived(data.data);
</script>

<article class="flex gap-8">
	<ToNavigateBtn text="Back to admin panel" href="/admin" />
</article>

<main class="flex flex-col lg:flex-wrap gap-10">
	<!-- Filter -->
	<section class="w-full items-start flex max-md:flex-col gap-5 justify-between">
		<section class="flex flex-col gap-4">
			<Filter whereUse="part" />
		</section>
	</section>

	<!-- PARTS LIST -->
	<section class="">
		<NewPartTable {parts} {partsCount} headerText="Parts list" />
	</section>

	<section class="z-50">
		<Pagination {totalPages} />
	</section>
</main>
