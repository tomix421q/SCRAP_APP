import { describe, expect, it, vi } from 'vitest';

const applyAction = vi.fn(async () => {});
vi.mock('$app/forms', () => ({ applyAction }));
const toastSuccess = vi.fn();
vi.mock('svelte-sonner', () => ({ toast: { success: toastSuccess } }));

const { dialogSubmit } = await import('../src/routes/(Admin)/admin/users/_components/dialogSubmit');

type Result =
	| { type: 'success'; status: number; data?: Record<string, unknown> }
	| { type: 'failure'; status: number; data?: Record<string, unknown> }
	| { type: 'error'; status?: number; error: unknown }
	| { type: 'redirect'; status: number; location: string };

/** Runs the enhance handler for one action result and records what the dialog saw. */
async function submitWith(result: Result) {
	const pending: boolean[] = [];
	const failed = vi.fn();
	const succeeded = vi.fn();
	const update = vi.fn(async () => {});
	const submit = dialogSubmit({ pending: (value) => pending.push(value), failed, succeeded });
	// Only the parts of the SvelteKit enhance input this handler reads.
	const callback = (submit as unknown as () => (input: object) => Promise<void>)();
	await callback({ result, update });
	return { pending, failed, succeeded, update };
}

describe('dialogSubmit', () => {
	it('keeps a failure in the dialog and does not update the page form', async () => {
		const body = { success: false, message: 'Please select role.', error: true };
		const run = await submitWith({ type: 'failure', status: 400, data: body });
		expect(run.failed).toHaveBeenCalledWith(body);
		expect(run.update).not.toHaveBeenCalled();
		expect(run.succeeded).not.toHaveBeenCalled();
		expect(run.pending).toEqual([true, false]);
	});

	it('closes the dialog on success, shows a toast and updates the page', async () => {
		const run = await submitWith({
			type: 'success',
			status: 200,
			data: { success: true, message: 'User Jana has been updated.' }
		});
		expect(run.succeeded).toHaveBeenCalledOnce();
		expect(toastSuccess).toHaveBeenCalledWith('User Jana has been updated.');
		expect(run.update).toHaveBeenCalledOnce();
		expect(run.failed).not.toHaveBeenCalled();
		expect(run.pending).toEqual([true, false]);
	});

	it('shows a generic message for an unexpected error', async () => {
		const run = await submitWith({ type: 'error', status: 500, error: new Error('boom') });
		expect(run.failed).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
		expect(run.pending).toEqual([true, false]);
	});

	it('follows a redirect', async () => {
		const result = { type: 'redirect' as const, status: 303, location: '/login' };
		await submitWith(result);
		expect(applyAction).toHaveBeenCalledWith(result);
	});
});
