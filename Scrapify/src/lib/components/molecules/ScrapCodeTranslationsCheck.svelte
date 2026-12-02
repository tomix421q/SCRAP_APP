<script lang="ts">
	import { enhance } from '$app/forms';
	import * as Dialog from '$lib/components/ui/dialog/index';
	import Button from '$lib/components/ui/button/button.svelte';
	import { ClipboardCheckIcon, CopyIcon } from '@lucide/svelte';
	import { copyText } from '$lib/utils/clipboard';

	type TranslationsCheck = { report: string; missingCount: number; checkedCodes: number };

	/** Form action that returns `{ translationsCheck }` (read-only). */
	let { action = '?/checkScrapCodeTranslations' }: { action?: string } = $props();

	let isChecking = $state(false);
	let isOpen = $state(false);
	let result = $state<TranslationsCheck | null>(null);
	let errorMessage = $state('');
	let copyState = $state<'idle' | 'copied' | 'failed'>('idle');

	async function copyReport() {
		if (!result) return;
		copyState = (await copyText(result.report)) ? 'copied' : 'failed';
		setTimeout(() => (copyState = 'idle'), 2000);
	}
</script>

<form
	method="POST"
	{action}
	use:enhance={() => {
		isChecking = true;
		errorMessage = '';
		// Own result handling (no `update`), so the page's `form` result of other actions stays untouched.
		return async ({ result: actionResult }) => {
			isChecking = false;
			if (actionResult.type === 'success' && actionResult.data?.translationsCheck) {
				result = actionResult.data.translationsCheck as TranslationsCheck;
			} else {
				result = null;
				errorMessage = 'Could not check translations. Please try again.';
			}
			copyState = 'idle';
			isOpen = true;
		};
	}}
>
	<Button type="submit" variant="outline" disabled={isChecking}>
		<ClipboardCheckIcon class="size-4" />
		{isChecking ? 'Checking…' : 'Check translation'}
	</Button>
</form>

<Dialog.Root bind:open={isOpen}>
	<Dialog.Content class="cardNormalize max-h-[85vh] flex flex-col sm:max-w-3xl">
		<Dialog.Header>
			<Dialog.Title class="text-primary">Scrap code translations</Dialog.Title>
			<Dialog.Description>
				Scrap codes used in part groups without a description in some language. SK/EN come from
				the view: send those to whoever maintains it. NE/UK live in
				<code>src/lib/i18n/scrapCodeDescriptions.json</code>.
			</Dialog.Description>
		</Dialog.Header>

		{#if errorMessage}
			<p class="text-sm text-destructive">{errorMessage}</p>
		{:else if result}
			<pre
				class="overflow-y-auto whitespace-pre-wrap text-xs border border-border rounded-md p-3 bg-background {result.missingCount ===
				0
					? 'text-chart-1'
					: ''}">{result.report}</pre>
			{#if result.missingCount > 0}
				<Button variant="outline" onclick={copyReport} class="self-start">
					<CopyIcon class="size-4" />
					{copyState === 'copied'
						? 'Copied'
						: copyState === 'failed'
							? 'Copy failed, select the text manually'
							: 'Copy list'}
				</Button>
			{/if}
		{/if}
	</Dialog.Content>
</Dialog.Root>
