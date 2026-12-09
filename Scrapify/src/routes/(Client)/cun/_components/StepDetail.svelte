<script lang="ts">
	import Button from '@/components/ui/button/button.svelte';
	import { groupDetails } from '@/cun/groupDetails';
	import { useI18n } from '$lib/i18n/i18n.svelte';
	import type { CunNokDraft } from './CunNokDraft.svelte';

	const i18n = useI18n();

	let { draft }: { draft: CunNokDraft } = $props();

	const details = $derived(draft.group ? groupDetails(draft.group) : []);
</script>

<div class="grid grid-cols-2 gap-3 md:grid-cols-3">
	{#each details as detail (detail.key)}
		<Button
			type="button"
			variant="outline"
			class="h-24 whitespace-normal text-center text-lg"
			disabled={draft.isAdded(detail.key)}
			onclick={() => draft.selectDetail(detail.key)}>{detail.name[i18n.locale]}</Button
		>
	{/each}
</div>
