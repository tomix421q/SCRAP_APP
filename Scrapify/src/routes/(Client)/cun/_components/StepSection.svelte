<script lang="ts">
	import { CUN_SECTIONS } from '@/cun/catalog';
	import { useI18n } from '$lib/i18n/i18n.svelte';
	import type { CunNokDraft } from './CunNokDraft.svelte';

	const i18n = useI18n();

	let { draft }: { draft: CunNokDraft } = $props();
</script>

<!-- Part photo with the L / M / R areas laid over it, positioned by percent of the part width.
	The photo takes only the height left under the page header, so the operator never has to scroll. -->
<!-- The width cap sits on the wrapper, not the photo, so the areas never reach past the photo. -->
<div class="relative mx-auto w-fit max-w-[min(100%,48rem)]">
	<img
		src="/cun/cun-dielec-foto.png"
		alt=""
		class="block h-auto max-h-[max(14rem,calc(100dvh-32rem))] w-auto max-w-full rounded-lg"
		draggable="false"
	/>
	{#each CUN_SECTIONS as { key, color, from, to } (key)}
		<button
			type="button"
			class="absolute inset-y-0 flex items-end justify-center pb-[6%]"
			style="left: {from}%; width: {to -
				from}%; background-color: color-mix(in srgb, {color} 20%, transparent); border: 3px solid {color};"
			aria-label={i18n.t('cun.sectionN', { section: key })}
			onclick={() => draft.selectSection(key)}
		>
			<!-- Solid badge so the letter stays readable; it sits in the empty lower part of the photo,
				so it does not hide the part itself. -->
			<span
				class="flex aspect-square w-[min(5rem,80%)] items-center justify-center rounded-full bg-background/85 text-4xl font-extrabold text-foreground"
				style="box-shadow: 0 0 0 3px {color};"
			>
				{key}
			</span>
		</button>
	{/each}
</div>
