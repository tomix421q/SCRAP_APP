<script lang="ts">
	import { deserialize, enhance } from '$app/forms';
	import OperatorLogin from '@/components/molecules/OperatorLogin.svelte';
	import OperatorHistory from './OperatorHistory.svelte';
	import type { ScanInitPayload, ScrapManager } from './ScrapManager.svelte';
	import { quantityScrapLabelPrefix } from '@/utils/quantityScrap';
	import { playBeep } from '@/utils/frontHelp';
	import ResultInfo from '@/components/molecules/ResultInfo.svelte';
	import * as Dialog from '@/components/ui/dialog';
	import {
		AlignVerticalJustifyEnd,
		DrillIcon,
		RefreshCw,
		RotateCcw,
		SendHorizontalIcon,
		WrenchIcon
	} from '@lucide/svelte';
	import { operatorCardId } from '@/stores/stores';
	import { onMount, tick, untrack } from 'svelte';
	import Input from '@/components/ui/input/input.svelte';
	import Button from '@/components/ui/button/button.svelte';
	import type { PageProps } from '../$types';
	import { useI18n } from '$lib/i18n/i18n.svelte';

	const i18n = useI18n();

	let {
		scrapManager,
		form,
		barcodeValue = $bindable(),
		selectedQuantityScrapLabelId = $bindable(),
		status = $bindable(),
		resetAll
	}: {
		scrapManager: ScrapManager;
		form: PageProps['form'];
		barcodeValue: string;
		selectedQuantityScrapLabelId: number | null;
		status: 'idle' | 'success' | 'error';
		resetAll: () => void;
	} = $props();

	//
	// Vars
	let isMounted = $state(false);
	let isScanning = $state(false);
	let inputEl = $state<HTMLInputElement | null>(null);
	let isQuantityLineDialogOpen = $state(false);
	type QuantityScrapLabel = PageProps['data']['quantityScrapLabels'][number];
	// Labels the logged-in operator may use; `null` while loading (or without a card).
	let allowedQuantityLabels = $state<QuantityScrapLabel[] | null>(null);
	let quantityLabelsError = $state(false);
	let labelsRequestId = 0;
	const isLoadingQuantityLabels = $derived(Boolean($operatorCardId) && !allowedQuantityLabels);
	// The server sends the result message already translated, so it stays in the language of the
	// request. Remember the language each result arrived in (untracked: only a new result updates it)
	// and hide the message once the operator switches to another language.
	const resultLocale = $derived.by(() => {
		void form;
		return untrack(() => i18n.locale);
	});
	const visibleResult = $derived(resultLocale === i18n.locale ? form : null);

	//
	// Funcs
	function isScanSuccessData(value: unknown): value is { data: ScanInitPayload } {
		if (typeof value !== 'object' || value === null || !('data' in value)) return false;
		const payload = value.data;
		if (
			typeof payload !== 'object' ||
			payload === null ||
			!('label' in payload) ||
			!('match' in payload)
		) {
			return false;
		}
		const match = payload.match;
		return (
			typeof payload.label === 'string' &&
			typeof match === 'object' &&
			match !== null &&
			'groups' in match &&
			Array.isArray(match.groups)
		);
	}

	function selectQuantityScrapLabel(label: QuantityScrapLabel) {
		if (!$operatorCardId || isScanning) return;
		selectedQuantityScrapLabelId = label.id;
		isQuantityLineDialogOpen = false;
		barcodeValue = label.code;
		scrapManager.init({ label: label.code, match: label }, label.code);
		scrapManager.setMode('qntScrap');
		status = 'success';
		playBeep('ok');
	}

	function startQuantityScrap() {
		if (!$operatorCardId || isScanning) return;
		isQuantityLineDialogOpen = true;
	}

	function isQuantityLabels(value: unknown): value is { labels: QuantityScrapLabel[] } {
		return (
			typeof value === 'object' &&
			value !== null &&
			'labels' in value &&
			Array.isArray(value.labels)
		);
	}

	async function loadAllowedQuantityLabels(cardId: string) {
		const currentRequest = ++labelsRequestId;
		// Drop the previous operator's list right away so it can never be shown for the new card.
		allowedQuantityLabels = null;
		quantityLabelsError = false;
		if (!cardId) return;

		let labels: QuantityScrapLabel[] = [];
		let failed = false;
		try {
			const body = new FormData();
			body.set('operator', cardId);
			const response = await fetch('/scandmclabel?/allowedQuantityScrapLabels', {
				method: 'POST',
				headers: { 'x-sveltekit-action': 'true' },
				body
			});
			const result = deserialize(await response.text());
			if (result.type === 'success' && isQuantityLabels(result.data)) {
				labels = result.data.labels;
			} else {
				failed = true;
			}
		} catch {
			failed = true;
		}
		if (currentRequest !== labelsRequestId) return;
		// Fail closed: on error show nothing (saving is guarded on the server anyway).
		allowedQuantityLabels = labels;
		quantityLabelsError = failed;
	}

	async function refocus() {
		await tick();
		inputEl?.focus({ preventScroll: true });
	}

	//
	// Effects
	$effect(() => {
		void loadAllowedQuantityLabels($operatorCardId);
	});
	$effect(() => {
		if (status === 'idle' && barcodeValue === '') {
			window.scrollTo({ top: 0, behavior: 'smooth' });
			void refocus();
		}
	});
	$effect(() => {
		if (scrapManager.mode) {
			const target = document.getElementById('scrap');
			if (target) {
				target.scrollIntoView({ block: 'start', behavior: 'smooth' });
			}
		}
	});

	onMount(() => {
		isMounted = true;
		if (status === 'idle' && !scrapManager.mode) {
			refocus();
		}
	});
</script>

<div id="scan" class="flex gap-3 flex-wrap justify-center max-w-full">
	<!--  -->
	<!-- SCANNER CARD && OPERATOR-->
	<article
		class="formNormalize pb-8 animate-in max-w-full md:max-w-3xl lg:min-w-3xl slide-in-to-left-50 ease-in duration-500 transition-all h-min"
	>
		<!-- <section class="flex items-center gap-3 mb-1 mt-4">
			<h2 class="text-3xl mx-auto font-extrabold">Scan label</h2>
		</section> -->

		<form
			method="POST"
			action="?/scanDmc"
			class=""
			use:enhance={({ formData }) => {
				formData.set('operator', $operatorCardId);
				isScanning = true;
				status = 'idle';
				return async ({ result, update }) => {
					isScanning = false;
					if (result.type === 'success' && isScanSuccessData(result.data)) {
						status = 'success';
						scrapManager.init(result.data.data, barcodeValue);
						if (result.data.data.match.code.startsWith(quantityScrapLabelPrefix)) {
							selectedQuantityScrapLabelId = result.data.data.match.id;
							scrapManager.setMode('qntScrap');
						} else {
							selectedQuantityScrapLabelId = null;
						}
						playBeep('ok');
					} else {
						status = 'error';
						playBeep('error');
						inputEl?.select();
					}

					await update({ reset: false });
					await refocus();
				};
			}}
		>
			<div class="flex flex-col gap-4">
				<section class="relative flex flex-col gap-8">
					<div class=" relative">
						<ResultInfo data={visibleResult} successTimeoutMs={30_000} />
						{#if isScanning}
							<RefreshCw class="mx-auto size-6 text-primary animate-spin" />
						{/if}
						{#if !$operatorCardId && isMounted}
							<p class="text-destructive font-semibold text-center p-1 rounded-lg bg-black">
								{i18n.t('scan.loginRequired')}
							</p>
						{/if}
					</div>
					<div class="relative">
						<Input
							bind:ref={inputEl}
							name="barcode"
							bind:value={barcodeValue}
							disabled={isScanning}
							placeholder={i18n.t('scan.placeholder')}
							autocomplete="off"
							autocorrect="off"
							autocapitalize="off"
							spellcheck={false}
							class="inputNormalize transition-all text-2xl! text-center text-warning font-extrabold! max-w-lg mx-auto"
						/>
						<Button
							type="button"
							class="absolute -top-2 right-4"
							variant="destructive"
							size="icon"
							title={i18n.t('scan.repeat')}
							aria-label={i18n.t('scan.repeat')}
							onclick={resetAll}
							disabled={!barcodeValue}
							><RotateCcw
								class="size-6 {!barcodeValue ? 'animate-move duration-500' : ''}"
							/></Button
						>
						<Button
							type="submit"
							class="absolute -top-2 right-17"
							variant="default"
							size="icon"><SendHorizontalIcon class="size-6" /></Button
						>
					</div>
				</section>
				<!-- Btns -->
				<section class="flex flex-col gap-3 items-start mx-auto max-w-full">
					<!-- Main btns first row -->
					<div class="flex flex-wrap justify-center gap-2 md:gap-4 *:text-lg *:font-bold">
						<Button
							size="lg"
							class="bg-chart-warning! text-background! hover:bg-chart-warning/90! {scrapManager.mode === 'rebuild'
								? 'ring-2 ring-foreground'
								: ''}"
							onclick={() => {
								scrapManager.setMode('rebuild');
							}}
							disabled={!scrapManager.scanData ||
								!$operatorCardId ||
								scrapManager.mode === 'qntScrap' ||
								Boolean(scrapManager.existingRebuild)}
							><DrillIcon class="size-6" /> Re-Build</Button
						>
						<Button
							size="lg"
							class="bg-destructive! text-destructive-foreground! hover:bg-destructive/90! {scrapManager.mode === 'scrap'
								? 'ring-2 ring-foreground'
								: ''}"
							onclick={() => {
								scrapManager.setMode('scrap');
							}}
							disabled={!scrapManager.scanData ||
								!$operatorCardId ||
								scrapManager.mode === 'qntScrap'}><WrenchIcon class="size-6 " /> Scrap</Button
						>
						<!-- Quantity scrap second row -->
						<Button
							size="lg"
							class="bg-chart-2! text-foreground! hover:bg-chart-2/90! {scrapManager.mode === 'qntScrap'
								? 'ring-2 ring-foreground'
								: ''} text-lg"
							onclick={startQuantityScrap}
							disabled={!$operatorCardId || isScanning || isLoadingQuantityLabels}
							><AlignVerticalJustifyEnd class="size-6 " />Quantity scrap</Button
						>
					</div>
				</section>
			</div>
		</form>
	</article>

	<!-- Login operator -->
	<div class="flex max-md:order-first max-md:w-full">
		<OperatorLogin>
			{#snippet actions()}
				<OperatorHistory />
			{/snippet}
		</OperatorLogin>
	</div>
</div>

<Dialog.Root bind:open={isQuantityLineDialogOpen}>
	<Dialog.Content class="cardNormalize bg-chart-1/5">
		<Dialog.Header>
			<Dialog.Title>{i18n.t('scan.quantityDialog.title')}</Dialog.Title>
			<Dialog.Description>{i18n.t('scan.quantityDialog.description')}</Dialog.Description>
		</Dialog.Header>
		<div class="grid grid-cols-2 gap-3">
			{#if quantityLabelsError}
				<p class="col-span-2 text-center text-destructive">
					{i18n.t('scan.quantityDialog.loadError')}
				</p>
			{:else if !allowedQuantityLabels || allowedQuantityLabels.length === 0}
				<p class="col-span-2 text-center text-muted-foreground">
					{#if isLoadingQuantityLabels}{i18n.t('scan.quantityDialog.loading')}{:else}{i18n.t(
							'scan.quantityDialog.none'
						)}{/if}
				</p>
			{:else}
				<article class="mb-4">
					{#each allowedQuantityLabels as label (label.id)}
						<Button type="button" size="lg" onclick={() => selectQuantityScrapLabel(label)}>
							{label.code.slice(quantityScrapLabelPrefix.length)}
							{#if label.vProject}
								<span class="ml-1 text-xs opacity-70">({label.vProject})</span>
							{/if}
						</Button>
					{/each}
				</article>
			{/if}
		</div>
		<Dialog.Footer>
			<Dialog.Close>
				<Button type="button" variant="destructive" class="rounded-lg"
					>{i18n.t('scan.quantityDialog.cancel')}</Button
				>
			</Dialog.Close>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
