<script lang="ts">
	import { CUN_SECTIONS } from '@/cun/catalog';
	import { useI18n } from '$lib/i18n/i18n.svelte';
	import type { CunNokDraft } from './CunNokDraft.svelte';

	const i18n = useI18n();

	let { draft }: { draft: CunNokDraft } = $props();
</script>

<!-- Part photo with the L / M / R areas laid over it, positioned by percent of the part width.
	The photo takes only the height left under the page header, so the operator never has to scroll. -->
<div class="relative mx-auto w-fit max-w-full">
	<img
		src="/cun/cun-dielec-foto.png"
		alt=""
		class="block h-auto max-h-[max(14rem,calc(100dvh-32rem))] w-auto max-w-[min(100%,48rem)] rounded-lg"
		draggable="false"
	/>
	{#each CUN_SECTIONS as { key, color, from, to } (key)}
		<button
			type="button"
			class="absolute inset-y-0 flex items-center justify-center text-5xl font-extrabold text-foreground"
			style="left: {from}%; width: {to -
				from}%; background-color: color-mix(in srgb, {color} 20%, transparent); border: 3px solid {color};"
			aria-label={i18n.t('cun.sectionN', { section: key })}
			onclick={() => draft.selectSection(key)}
		>
			{key}
		</button>
	{/each}
</div>
