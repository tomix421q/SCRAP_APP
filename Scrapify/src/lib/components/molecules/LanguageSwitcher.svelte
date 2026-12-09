<script lang="ts">
	import { LOCALES, type Locale } from '$lib/i18n/locales';
	import { useI18n } from '$lib/i18n/i18n.svelte';
	import skFlag from '$lib/assets/flags/sk.svg';
	import enFlag from '$lib/assets/flags/en.svg';
	import neFlag from '$lib/assets/flags/ne.svg';
	import ukFlag from '$lib/assets/flags/uk.svg';

	// Typed per Locale, so a language added to LOCALES without a flag fails `npm run check`.
	// `round` crops the rectangular flag into a circle; the Nepal flag is not a rectangle, so it is shown whole.
	const flags: Record<Locale, { src: string; position: string; round: boolean }> = {
		// SK emblem sits left of center, so the round crop is shifted left to keep it fully visible.
		sk: { src: skFlag, position: '30% center', round: true },
		en: { src: enFlag, position: 'center', round: true },
		ne: { src: neFlag, position: 'center', round: false },
		uk: { src: ukFlag, position: 'center', round: true }
	};

	const i18n = useI18n();
</script>

<!-- One borderless bar; the active segment is a soft filled pill, inactive flags are dimmed. -->
<div
	class="relative inline-flex shrink-0 gap-0.5 rounded-xl bg-muted/30 p-0.5"
	role="group"
	aria-label="Language"
>
	{#each LOCALES as code (code)}
		{@const isActive = i18n.locale === code}
		<button
			type="button"
			onclick={() => i18n.setLocale(code)}
			aria-pressed={isActive}
			aria-label={code.toUpperCase()}
			class="group flex size-10 items-center justify-center rounded-lg transition-colors
				{isActive ? 'bg-primary/15 ring-1 ring-primary/40' : 'hover:bg-muted/40'}"
		>
			<img
				src={flags[code].src}
				alt=""
				style:object-position={flags[code].position}
				class="size-6 transition-opacity
					{flags[code].round ? 'rounded-full object-cover' : 'object-contain'}
					{isActive ? 'opacity-100' : 'opacity-60 group-hover:opacity-90'}"
			/>
		</button>
	{/each}
	<!-- Whole-group badge while the language feature is being tested; delete it when signed off. -->
	<span
		class="pointer-events-none absolute -top-2 right-1 rounded-sm bg-chart-warning px-1.5 text-[9px] leading-3.5 font-semibold uppercase text-background"
		>testing</span
	>
</div>
