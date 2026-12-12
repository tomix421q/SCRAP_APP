<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Stable anchor of the chapter, e.g. `mask`; forms and colleagues link to `/admin/guide#mask`. */
		id: string;
		number: number;
		title: string;
		children: Snippet;
	}

	let { id, number, title, children }: Props = $props();
</script>

<section {id} aria-labelledby="{id}-title" class="flex scroll-mt-6 flex-col gap-5">
	<div class="flex flex-col gap-1.5">
		<span class="text-sm font-semibold tracking-widest text-primary tabular-nums">
			{String(number).padStart(2, '0')}
		</span>
		<h2 id="{id}-title" class="text-2xl font-bold lg:text-3xl">{title}</h2>
	</div>
	{@render children()}
</section>
