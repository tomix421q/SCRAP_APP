<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Button } from '@/components/ui/button';
	import { Input } from '@/components/ui/input';
	import ResultInfo, { type ResultInfoData } from './ResultInfo.svelte';
	import Label from '../ui/label/label.svelte';
	import { operatorCardId } from '@/stores/stores';
	import { toast } from 'svelte-sonner';
	import { onMount, type Snippet } from 'svelte';
	import { LogOut, UserRound } from '@lucide/svelte';
	import * as AlertDialog from '@/components/ui/alert-dialog';
	import { buttonVariants } from '@/components/ui/button';
	import LanguageSwitcher from './LanguageSwitcher.svelte';
	import { useI18n } from '$lib/i18n/i18n.svelte';

	const i18n = useI18n();

	let {
		/** Extra buttons for the logged-in card (e.g. history), rendered before logout. */
		actions,
		/** Page to open after a fresh login (not after a login restored from localStorage). */
		redirectTo = '/scandmclabel'
	}: { actions?: Snippet; redirectTo?: '/scandmclabel' | '/cun' } = $props();

	let cardId = $state('');
	let isSubmitting = $state(false);
	let infoResult = $state<ResultInfoData>();

	let verifiedOperator = $state(false);
	/** Operator name; shown only once loaded, never stored in localStorage. */
	let fullName = $state<string>();

	function readFullName(value: unknown): string | undefined {
		if (typeof value !== 'object' || value === null || !('fullName' in value)) return undefined;
		return typeof value.fullName === 'string' && value.fullName ? value.fullName : undefined;
	}

	async function loadFullName(id: string) {
		try {
			const response = await fetch('/api/operators', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ cardId: id })
			});
			if (!response.ok) return;
			// Ignore a late response after logout or a different login.
			if (id === cardId) fullName = readFullName(await response.json());
		} catch {
			// The card ID alone is enough to identify the operator.
		}
	}

	async function handleLoginOperator(event: SubmitEvent) {
		event.preventDefault();
		const form = event.target as HTMLFormElement;
		const formData = new FormData(form);
		isSubmitting = true;

		try {
			const dataToSend = Object.fromEntries(formData);
			const response = await fetch('/api/operators', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify(dataToSend)
			});

			const apiResult: ResultInfoData = await response.json();
			if (!response.ok || !apiResult.success) {
				if (!apiResult.success) {
					infoResult = apiResult;
				} else {
					infoResult = {
						success: false,
						error: response.statusText,
						message: response.status.toString()
					};
				}
			} else {
				infoResult = apiResult;
				fullName = readFullName(apiResult);
				setOperatorToLc();
				// window.location.reload();
			}
		} catch (err: any) {
			infoResult = {
				success: false,
				error: err.message || i18n.t('operator.error.unknown'),
				message: i18n.t('operator.error.internal')
			};
		} finally {
			isSubmitting = false;
			// form.reset();
		}
	}

	const logoutOperator = () => {
		localStorage.removeItem('operatorId');
		cardId = '';
		$operatorCardId = '';
		verifiedOperator = false;
		fullName = undefined;
		infoResult = undefined;
	};

	function setOperatorToLc() {
		verifiedOperator = true;
		if (verifiedOperator) {
			localStorage.setItem('operatorId', cardId);
			verifiedOperator = true;
			$operatorCardId = cardId;
			toast.success(i18n.t('operator.loginSuccess'));
			goto(resolve(redirectTo));
		}
	}

	onMount(() => {
		const storedCardId = localStorage.getItem('operatorId');
		if (storedCardId) {
			verifiedOperator = true;
			cardId = storedCardId;
			$operatorCardId = storedCardId;
			void loadFullName(storedCardId);
		}
	});

	// $inspect();
</script>

{#snippet cardHeader()}
	<header class="flex items-center gap-2 text-muted-foreground">
		<UserRound class="size-6" />
		<span class="text-sm font-bold uppercase tracking-widest">{i18n.t('operator.title')}</span>
	</header>
{/snippet}

<main class="w-fit mx-auto max-md:w-full">
	{#if verifiedOperator}
		<!-- Badge layout: logout sits in the top corner, away from the actions, and needs confirmation. -->
		<div class="formNormalize min-w-2xs! h-full! justify-between gap-y-1!">
			<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
				{@render cardHeader()}
				<LanguageSwitcher />
				<AlertDialog.Root>
					<AlertDialog.Trigger
						class={buttonVariants({
							variant: 'ghost',
							size: 'sm',
							class: '-mr-2 text-destructive hover:text-destructive'
						})}
					>
						<LogOut class="size-4" />{i18n.t('operator.logout')}
					</AlertDialog.Trigger>
					<AlertDialog.Content>
						<AlertDialog.Header>
							<AlertDialog.Title>{i18n.t('operator.logoutTitle')}</AlertDialog.Title>
							<AlertDialog.Description>
								{i18n.t('operator.logoutDescription', { cardId })}
							</AlertDialog.Description>
						</AlertDialog.Header>
						<AlertDialog.Footer>
							<AlertDialog.Cancel>{i18n.t('operator.stayLoggedIn')}</AlertDialog.Cancel>
							<AlertDialog.Action
								class={buttonVariants({ variant: 'destructive' })}
								onclick={logoutOperator}>{i18n.t('operator.logout')}</AlertDialog.Action
							>
						</AlertDialog.Footer>
					</AlertDialog.Content>
				</AlertDialog.Root>
			</div>

			<div class="flex items-end justify-between gap-x-8">
				<section class="flex flex-col gap-1">
					{#if fullName}
						<p class="mt-1 text-xl lg:text-2xl font-semibold leading-tight">{fullName}</p>
					{/if}
					<p class="text-3xl lg:text-4xl font-bold leading-none tabular-nums text-chart-success">
						{cardId}
					</p>
				</section>

				{#if actions}
					<footer class="flex items-center gap-2">
						{@render actions()}
					</footer>
				{/if}
			</div>
		</div>
	{:else}
		<form
			method="POST"
			onsubmit={handleLoginOperator}
			class="formNormalize min-w-2xs! h-full! gap-y-2!"
		>
			<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
				{@render cardHeader()}
				<LanguageSwitcher />
			</div>
			<ResultInfo data={infoResult} />

			<Label for="cardId" class="text-sm text-muted-foreground"
				>{i18n.t('operator.cardNumber')}</Label
			>
			<Input
				type="number"
				name="cardId"
				autocomplete={'off'}
				bind:value={cardId}
				placeholder={i18n.t('operator.cardPlaceholder')}
				class="inputNormalize text-3xl lg:text-4xl font-bold tabular-nums text-chart-success max-w-[220px] placeholder:text-xl"
				id="cardId"
				required
			/>

			<footer class="mt-auto flex items-center gap-2">
				<Button type="submit" variant="default" size="sm" disabled={isSubmitting}>
					{isSubmitting ? i18n.t('operator.loggingIn') : i18n.t('operator.login')}
				</Button>
			</footer>
		</form>
	{/if}
</main>
