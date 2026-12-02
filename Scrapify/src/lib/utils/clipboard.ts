/**
 * Copies `text` to the clipboard. Returns `false` when copying is not possible.
 *
 * `navigator.clipboard` exists only in secure contexts (HTTPS or localhost); on a plain-HTTP
 * intranet host it is undefined, so this falls back to a hidden textarea + `execCommand('copy')`.
 */
export async function copyText(text: string): Promise<boolean> {
	if (navigator.clipboard?.writeText) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			// Permission denied or similar: try the fallback below.
		}
	}

	const textarea = document.createElement('textarea');
	textarea.value = text;
	textarea.setAttribute('readonly', '');
	textarea.style.position = 'fixed';
	textarea.style.opacity = '0';
	document.body.appendChild(textarea);
	textarea.select();
	try {
		// Deprecated, but the only option outside secure contexts.
		return document.execCommand('copy');
	} catch {
		return false;
	} finally {
		textarea.remove();
	}
}
