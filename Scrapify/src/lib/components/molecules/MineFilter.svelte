<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	/** "All | Mine" segmented switch; the state lives in the URL (`?mine=1`) and the server filters. */
	const options = [
		{ label: 'All', mine: false },
		{ label: 'Mine', mine: true }
	];

	let isMine = $derived(page.url.searchParams.get('mine') === '1');

	function select(mine: boolean) {
		if (mine === isMine) return;
		const url = new URL(page.url);
		if (mine) url.searchParams.set('mine', '1');
		else url.searchParams.delete('mine');
		url.searchParams.delete('page');
		goto(url.toString(), { keepFocus: true, noScroll: true });
	}
</script>

<div
	class="flex h-8 overflow-hidden rounded-md border border-border/40! text-xs"
	role="group"
	aria-label="Owner filter"
>
	{#each options as option (option.label)}
		<button
			type="button"
			aria-pressed={isMine === option.mine}
			class="px-2.5 transition-colors {isMine === option.mine
				? 'bg-primary/15 text-primary'
				: 'text-muted-foreground hover:text-foreground'}"
			onclick={() => select(option.mine)}
		>
			{option.label}
		</button>
	{/each}
</div>
