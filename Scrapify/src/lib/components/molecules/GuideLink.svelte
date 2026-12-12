<script lang="ts">
	import { resolve } from '$app/paths';
	import { BookOpenIcon } from '@lucide/svelte';
	import { cn } from '@/components/ui/utils';

	type GuideChapter = 'mask' | 'part-group-settings' | 'qad-identity';

	const TOPICS: Record<GuideChapter, string> = {
		mask: 'DMC mask',
		'part-group-settings': 'part group settings',
		'qad-identity': 'QAD identity'
	};

	let { chapter, class: className }: { chapter: GuideChapter; class?: string } = $props();
</script>

<!-- Opens the admin guide chapter in a new tab, so a half-filled form stays as it is. -->
<a
	href="{resolve('/admin/guide')}#{chapter}"
	target="_blank"
	rel="noopener"
	aria-label="Open guide: {TOPICS[chapter]}"
	title="Open guide: {TOPICS[chapter]}"
	class={cn('inline-flex text-muted-foreground hover:text-foreground', className)}
>
	<BookOpenIcon class="size-5" />
</a>
