<script lang="ts">
	import { tick } from 'svelte';
	import Input from '@/components/ui/input/input.svelte';
	import { operatorCardId } from '@/stores/stores';
	import { playBeep } from '@/utils/frontHelp';
	import { useI18n } from '$lib/i18n/i18n.svelte';
	import type { CunNokDraft } from './CunNokDraft.svelte';

	const i18n = useI18n();

	let { draft }: { draft: CunNokDraft } = $props();

	let value = $state('');
	let isUnknown = $state(false);
	let inputEl = $state<HTMLInputElement | null>(null);

	const isLoggedIn = $derived(Boolean($operatorCardId));

	function submit(event: SubmitEvent) {
		event.preventDefault();
		const scan = value.trim();
		value = '';
		if (!scan || !isLoggedIn) return;
		// An unknown label leaves a part in progress untouched.
		isUnknown = !draft.start(scan, $operatorCardId);
		playBeep(isUnknown ? 'error' : 'ok');
	}

	/** The scanner types into the page: any key outside an input goes to the scan input. */
	function captureScan(event: KeyboardEvent) {
		const target = event.target;
		if (!isLoggedIn || !inputEl) return;
		if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		if (event.key === 'Enter') event.preventDefault();
		if (event.key.length === 1 || event.key === 'Enter') inputEl.focus({ preventScroll: true });
	}

	// Focus after login and whenever the draft returns to a new step (e.g. after saving).
	$effect(() => {
		void draft.step;
		if (!isLoggedIn) return;
		void tick().then(() => inputEl?.focus({ preventScroll: true }));
	});
</script>

<svelte:window onkeydown={captureScan} />

<form
	onsubmit={submit}
	class="formNormalize min-w-0 flex-1 justify-center gap-y-2! max-md:w-full md:min-w-xl"
>
	<Input
		bind:ref={inputEl}
		bind:value
		name="scan"
		disabled={!isLoggedIn}
		inputmode="none"
		placeholder={i18n.t('scan.placeholder')}
		autocomplete="off"
		autocorrect="off"
		autocapitalize="off"
		spellcheck={false}
		oninput={() => (isUnknown = false)}
		class="inputNormalize text-2xl! text-center text-warning font-extrabold! max-w-lg mx-auto"
	/>
	{#if !isLoggedIn}
		<p class="text-center font-semibold text-destructive">{i18n.t('scan.loginRequired')}</p>
	{:else if isUnknown}
		<p class="text-center text-xl font-bold text-destructive" role="alert">
			{i18n.t('cun.unknownLabel')}
		</p>
	{/if}
</form>
