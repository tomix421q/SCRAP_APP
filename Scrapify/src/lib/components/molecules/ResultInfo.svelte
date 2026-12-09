<script lang="ts">
	import { X } from '@lucide/svelte';
	import Button from '../ui/button/button.svelte';
	import { slide } from 'svelte/transition';

	type FormError = boolean | string | Record<string, any | string[]>;

	export interface ResultInfoData {
		success: boolean;
		message: string;
		error?: FormError;
		/** Shown on a successful result that still needs the operator's attention. */
		warning?: string;
	}

	let {
		data,
		successTimeoutMs
	}: {
		data: ResultInfoData | undefined | null;
		/** Hides a plain success message after this many ms. Warnings and errors stay until the next result. */
		successTimeoutMs?: number;
	} = $props();

	const clearResult = () => {
		data = null;
	};

	$effect(() => {
		if (!successTimeoutMs || !data?.success || data.warning) return;
		const timer = setTimeout(clearResult, successTimeoutMs);
		return () => clearTimeout(timer);
	});
</script>

{#if data}
	<section class="w-full mx-auto flex relative" transition:slide>
		{#if data?.success && data.warning}
			<div
				class="w-full p-4 mb-1 bg-warning/20 backdrop-blur-2xl text-warning rounded-lg space-y-1"
			>
				<p>{data.message}</p>
				<p class="font-semibold">{data.warning}</p>
			</div>
		{:else if data?.success}
			<div
				class="w-full p-4 mb-1 flex items-center gap-3 bg-chart-success/20 backdrop-blur-2xl text-chart-success rounded-lg"
			>
				<span class="text-2xl leading-none shrink-0" aria-hidden="true">🚀</span>
				<p>{data.message}</p>
			</div>
		{:else}
			<div
				class="w-full p-4 bg-destructive/20 backdrop-blur-2xl text-destructive rounded-lg space-y-2"
			>
				<p class="font-semibold">{data?.message}</p>

				{#if data?.error}
					{#if typeof data.error === 'string'}
						<p class="text-muted-foreground">{data.error}</p>
					{/if}

					{#if typeof data.error === 'object' && Object.keys(data.error).length > 0}
						<ul class="list-disc list-inside space-y-1 text-sm text-muted-foreground">
							{#each Object.entries(data.error) as [field, messages]}
								<li>
									<span class="capitalize font-medium">{field}:</span>
									{Array.isArray(messages) ? messages.join(', ') : messages}
								</li>
							{/each}
						</ul>
					{/if}
				{/if}
			</div>
		{/if}
		<div class="absolute -right-2 -top-2 z-50">
			<Button
				variant="ghost"
				size="icon"
				title="Close"
				class="text-destructive rounded-full  hover:bg-secondary transition-all ease-in"
				onclick={() => {
					clearResult();
				}}><X class=" size-4!" /></Button
			>
		</div>
	</section>
{/if}
