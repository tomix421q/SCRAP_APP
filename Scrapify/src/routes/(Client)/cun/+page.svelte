<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { ArrowLeft, Plus, Save } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import Button from '@/components/ui/button/button.svelte';
	import OperatorLogin from '@/components/molecules/OperatorLogin.svelte';
	import ResultInfo, { type ResultInfoData } from '@/components/molecules/ResultInfo.svelte';
	import { operatorCardId } from '@/stores/stores';
	import { playBeep } from '@/utils/frontHelp';
	import { useI18n } from '$lib/i18n/i18n.svelte';
	import type { MessageKey } from '$lib/i18n/dictionaries';
	import { CunNokDraft, type CunStep } from './_components/CunNokDraft.svelte';
	import ScanInput from './_components/ScanInput.svelte';
	import DefectList from './_components/DefectList.svelte';
	import StepCavity from './_components/StepCavity.svelte';
	import StepSection from './_components/StepSection.svelte';
	import StepGroup from './_components/StepGroup.svelte';
	import StepDetail from './_components/StepDetail.svelte';

	const i18n = useI18n();
	const draft = new CunNokDraft();

	const stepTitles: Partial<Record<CunStep, MessageKey>> = {
		cavity: 'cun.step.cavity',
		section: 'cun.step.section',
		group: 'cun.step.group',
		detail: 'cun.step.detail',
		// Asked as a question about this part, so "add" is not mistaken for scanning a new part.
		summary: 'cun.step.summary'
	};

	let isSaving = $state(false);
	// The server sends the message already translated, so keep the language it arrived in and hide it
	// after a switch; it also belongs to one part and disappears with the next scan.
	let saveFailure = $state<{ result: ResultInfoData; locale: string; draftId: number } | null>(
		null
	);
	const visibleFailure = $derived(
		saveFailure?.locale === i18n.locale && saveFailure.draftId === draft.id
			? saveFailure.result
			: null
	);
	const titleKey = $derived(stepTitles[draft.step]);
	const isSummary = $derived(draft.step === 'summary');
	// After a logout the part stays hidden, so the next operator cannot save it under their card.
	const isOwnDraft = $derived(draft.part !== null && draft.operator === $operatorCardId);

	function readFailure(data: unknown): ResultInfoData {
		if (
			typeof data === 'object' &&
			data !== null &&
			'message' in data &&
			typeof data.message === 'string'
		) {
			return {
				success: false,
				message: data.message,
				error: 'error' in data ? (data.error as ResultInfoData['error']) : undefined
			};
		}
		return { success: false, message: i18n.t('cun.saveFailed') };
	}

	const submitSave: SubmitFunction = ({ formData }) => {
		formData.set('scan', draft.scan);
		formData.set('operator', draft.operator);
		formData.set('cavity', String(draft.cavity ?? ''));
		formData.set('defects', draft.defectsJson);
		isSaving = true;
		saveFailure = null;
		// The operator may scan the next part before the response arrives; that part must stay.
		const draftId = draft.id;

		return async ({ result }) => {
			isSaving = false;
			const isCurrentDraft = draft.id === draftId;
			if (result.type === 'success') {
				if (isCurrentDraft) draft.reset();
				toast.success(i18n.t('cun.saved'));
				playBeep('ok');
				return;
			}
			const failure = readFailure(result.type === 'failure' ? result.data : null);
			if (isCurrentDraft) {
				saveFailure = { result: failure, locale: i18n.locale, draftId };
			} else {
				toast.error(failure.message);
			}
			playBeep('error');
		};
	};
</script>

<main class="mx-auto flex w-full max-w-6xl flex-col items-center gap-3">
	<!-- Scan and operator side by side, as in Assembly scan; the operator goes first on small screens. -->
	<div class="flex w-full flex-wrap justify-center gap-3">
		<ScanInput {draft} />
		<div class="flex max-md:order-first max-md:w-full">
			<OperatorLogin redirectTo="/cun" />
		</div>
	</div>

	{#if isOwnDraft && draft.part}
		<section class="formNormalize w-full gap-y-4!">
			<header class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
				<p class="text-2xl font-extrabold tabular-nums">{draft.part.partNumber}</p>
				<p class="text-lg text-muted-foreground">
					{i18n.t('cun.project')}:
					<span class="font-bold text-foreground">{draft.part.project}</span>
					· {i18n.t('cun.material')}:
					<span class="font-bold text-foreground">{draft.part.material}</span>
					{#if draft.cavity}
						· {i18n.t('cun.cavityN', { n: draft.cavity })}
					{/if}
				</p>
			</header>

			<!-- While picking a defect, the added defects sit beside the step on wide screens, so the page
				does not grow with every defect (above it on narrow screens). On the summary step there is
				room, so they go under the buttons. -->
			<div class="flex flex-col gap-4 {isSummary ? '' : 'lg:flex-row lg:items-start'}">
				<div class="flex min-w-0 grow flex-col gap-4">
					{#if titleKey}
						<h2 class="text-center text-2xl font-bold">{i18n.t(titleKey)}</h2>
					{/if}

					{#if draft.step === 'cavity'}
						<StepCavity {draft} />
					{:else if draft.step === 'section'}
						<StepSection {draft} />
					{:else if draft.step === 'group'}
						<StepGroup {draft} />
					{:else if draft.step === 'detail'}
						<StepDetail {draft} />
					{:else if draft.step === 'summary'}
						<form
							method="POST"
							action="?/save"
							use:enhance={submitSave}
							class="grid grid-cols-2 gap-3"
						>
							<Button
								type="button"
								variant="outline"
								class="h-20 text-xl"
								disabled={isSaving}
								onclick={() => draft.nextDefect()}
								><Plus class="size-7" />{i18n.t('cun.nextDefect')}</Button
							>
							<Button type="submit" class="h-20 text-xl" disabled={isSaving}
								><Save class="size-7" />{i18n.t('cun.save')}</Button
							>
						</form>
					{/if}

					<ResultInfo data={visibleFailure} />

					{#if draft.step !== 'summary'}
						<Button
							type="button"
							variant="ghost"
							class="h-16 self-start px-6 text-lg"
							onclick={() => draft.back()}><ArrowLeft class="size-6" />{i18n.t('cun.back')}</Button
						>
					{/if}
				</div>

				{#if draft.defects.length > 0}
					<div class={isSummary ? '' : 'max-lg:order-first lg:w-80 lg:shrink-0'}>
						<DefectList {draft} />
					</div>
				{/if}
			</div>
		</section>
	{/if}

	<a
		href={resolve('/cun/report')}
		class="mt-4 text-sm text-muted-foreground underline underline-offset-4"
	>
		{i18n.t('cun.report.link')}
	</a>
</main>
