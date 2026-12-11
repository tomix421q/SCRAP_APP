<script lang="ts">
	import * as Dialog from '$lib/components/ui/dialog/index';
	import Button from '@/components/ui/button/button.svelte';
	import PartGroupPreviewBody from '@/components/molecules/PartGroupPreviewBody.svelte';

	/** Read-only modal of a part group; open while `groupId` is set, closing clears it. */
	let { groupId = $bindable(null) }: { groupId: number | null } = $props();
</script>

<Dialog.Root
	open={groupId !== null}
	onOpenChange={(open) => {
		if (!open) groupId = null;
	}}
>
	<Dialog.Content class="cardNormalize max-h-[92vh] overflow-y-auto sm:max-w-5xl">
		<Dialog.Title class="sr-only">Part group preview</Dialog.Title>
		<Dialog.Description class="sr-only">
			Read-only view of the part group settings.
		</Dialog.Description>
		{#if groupId !== null}
			<PartGroupPreviewBody id={groupId} />
		{/if}
		<Dialog.Footer>
			<Button type="button" variant="secondary" onclick={() => (groupId = null)}>Close</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
