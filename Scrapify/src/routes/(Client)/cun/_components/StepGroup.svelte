<script lang="ts">
	import Button from '@/components/ui/button/button.svelte';
	import { CUN_DEFECT_GROUPS } from '@/cun/catalog';
	import { useI18n } from '$lib/i18n/i18n.svelte';
	import type { CunNokDraft } from './CunNokDraft.svelte';

	const i18n = useI18n();

	let { draft }: { draft: CunNokDraft } = $props();
</script>

<div class="grid grid-cols-2 gap-3 md:grid-cols-5">
	{#each CUN_DEFECT_GROUPS as group (group.key)}
		<Button
			type="button"
			variant="outline"
			class="h-auto min-h-24 whitespace-normal py-3 text-center text-lg"
			disabled={draft.isGroupExhausted(group.key)}
			onclick={() => draft.selectGroup(group.key)}>{group.name[i18n.locale]}</Button
		>
	{/each}
</div>
