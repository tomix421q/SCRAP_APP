import { building, dev } from '$app/environment';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { auth } from '$lib/auth/auth';
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALES } from '$lib/i18n/locales';
import { parseLocale } from '$lib/utils/i18n';

export async function handle({ event, resolve }) {
	if (dev && event.url.pathname === '/.well-known/appspecific/com.chrome.devtools.json') {
		return new Response(undefined, { status: 404 });
	}
	const locale = parseLocale(event.cookies.get(LOCALE_COOKIE), LOCALES, DEFAULT_LOCALE);
	event.locals.locale = locale;

	// Only Assembly scan is translated, so only it gets a localized <html lang>.
	const isAssemblyScan = event.url.pathname.startsWith('/scandmclabel');
	const resolveWithLang: typeof resolve = (requestEvent, opts) =>
		resolve(requestEvent, {
			...opts,
			transformPageChunk: async (input) => {
				const html = opts?.transformPageChunk ? await opts.transformPageChunk(input) : input.html;
				return isAssemblyScan
					? (html?.replace('<html lang="en"', `<html lang="${locale}"`) ?? html)
					: html;
			}
		});
	const response = await svelteKitHandler({ event, resolve: resolveWithLang, auth, building });

	// response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
	// response.headers.set('Pragma', 'no-cache');
	// response.headers.set('Expires', '0');
	return response;
}
