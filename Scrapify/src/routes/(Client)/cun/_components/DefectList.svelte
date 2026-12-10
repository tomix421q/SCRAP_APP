<script lang="ts">
	import { X } from '@lucide/svelte';
	import Button from '@/components/ui/button/button.svelte';
	import { defectLabel } from '@/cun/catalog';
	import { useI18n } from '$lib/i18n/i18n.svelte';
	import type { CunNokDraft } from './CunNokDraft.svelte';

	const i18n = useI18n();

	let { draft }: { draft: CunNokDraft } = $props();
</script>

<section class="flex flex-col gap-2">
	<h2 class="text-sm font-bold uppercase tracking-widest text-muted-foreground">
		{i18n.t('cun.defects')}
	</h2>
	<ul class="flex flex-col gap-2">
		{#each draft.defects as defect, index (`${defect.section}:${defect.defectKey}`)}
			<li class="flex items-center gap-3 rounded-lg bg-card p-1 pl-4">
				<span class="text-2xl font-extrabold text-primary">{defect.section}</span>
				<span class="grow text-lg leading-tight font-semibold"
					>{defectLabel(defect.defectKey, i18n.locale)}</span
				>
				<Button
					type="button"
					variant="ghost"
					class="size-12 shrink-0 text-destructive"
					title={i18n.t('cun.removeDefect')}
					aria-label={i18n.t('cun.removeDefect')}
					onclick={() => draft.removeDefect(index)}><X class="size-7" /></Button
				>
			</li>
		{/each}
	</ul>
</section>
