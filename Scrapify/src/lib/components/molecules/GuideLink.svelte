<script lang="ts">
	import { resolve } from '$app/paths';
	import { BookOpenIcon } from '@lucide/svelte';
	import { cn } from '@/components/ui/utils';
	import type { GuideChapterId } from '$lib/i18n/guide/guideLocale';

	type LinkedChapter = Extract<GuideChapterId, 'mask' | 'part-group-settings' | 'qad-identity'>;

	const TOPICS: Record<LinkedChapter, string> = {
		mask: 'DMC mask',
		'part-group-settings': 'part group settings',
		'qad-identity': 'QAD identity'
	};

	let { chapter, class: className }: { chapter: LinkedChapter; class?: string } = $props();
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
