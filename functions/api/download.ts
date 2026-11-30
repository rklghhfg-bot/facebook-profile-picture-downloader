import { handleDownload } from '../../lib/facebook.ts';

export async function onRequestGet(context: { request: Request }) {
  const url = new URL(context.request.url);
  const rawUrl = url.searchParams.get('url') || '';
  const filename = url.searchParams.get('filename') || 'facebook-image';
  return handleDownload(rawUrl, filename);
}
