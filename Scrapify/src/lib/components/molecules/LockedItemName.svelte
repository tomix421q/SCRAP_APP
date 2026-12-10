<script lang="ts">
	import { Lock } from '@lucide/svelte';
	import { isEffectivelyLocked, type ItemOwnership } from '@/utils/adminAccess';

	/** Item name with a lock icon in front while the item is effectively locked. */
	let { item, name }: { item: ItemOwnership; name: string } = $props();
</script>

<span class="flex items-center gap-1">
	{#if isEffectivelyLocked(item)}
		<Lock class="size-4 shrink-0 text-muted-foreground" />
	{/if}
	<span class="truncate">{name}</span>
</span>
