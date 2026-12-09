<script lang="ts">
	import Button from '@/components/ui/button/button.svelte';
	import { useI18n } from '$lib/i18n/i18n.svelte';
	import type { CunCavity, CunNokDraft } from './CunNokDraft.svelte';

	const i18n = useI18n();

	let { draft }: { draft: CunNokDraft } = $props();

	// Dots as printed on the underside of the part.
	const cavities: { cavity: CunCavity; dots: string }[] = [
		{ cavity: 1, dots: '●' },
		{ cavity: 2, dots: '●●' }
	];
</script>

<div class="grid grid-cols-2 gap-3">
	{#each cavities as { cavity, dots } (cavity)}
		<Button
			type="button"
			variant="outline"
			class="h-32 text-6xl tracking-[0.3em]"
			aria-label={i18n.t('cun.cavityN', { n: cavity })}
			onclick={() => draft.selectCavity(cavity)}>{dots}</Button
		>
	{/each}
</div>
