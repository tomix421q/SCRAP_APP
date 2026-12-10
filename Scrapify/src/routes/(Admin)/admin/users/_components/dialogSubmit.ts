import { applyAction } from '$app/forms';
import type { SubmitFunction } from '@sveltejs/kit';
import { toast } from 'svelte-sonner';
import type { ResultInfoData } from '@/components/molecules/ResultInfo.svelte';

/**
 * `use:enhance` handler for a form inside a dialog. A failure stays in the dialog (and off the
 * page); a success closes the dialog, shows a toast and reloads the page data.
 */
export function dialogSubmit(handlers: {
	pending: (isPending: boolean) => void;
	failed: (result: ResultInfoData) => void;
	succeeded: () => void;
}): SubmitFunction {
	const unexpected: ResultInfoData = {
		success: false,
		message: 'Something went wrong. Please try again.',
		error: true
	};
	return () => {
		handlers.pending(true);
		return async ({ result, update }) => {
			try {
				if (result.type === 'failure') {
					// Every users action fails with a ResultInfo-shaped body.
					handlers.failed((result.data as ResultInfoData | undefined) ?? unexpected);
				} else if (result.type === 'error') {
					handlers.failed(unexpected);
				} else if (result.type === 'success') {
					handlers.succeeded();
					toast.success(String(result.data?.message ?? 'Saved.'));
					await update();
				} else {
					await applyAction(result);
				}
			} finally {
				handlers.pending(false);
			}
		};
	};
}
