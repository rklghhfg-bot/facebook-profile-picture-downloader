import { handleFetchPage } from '../../lib/facebook.ts';

export async function onRequestPost(context: { request: Request }) {
  let body: any = {};
  try {
    body = await context.request.json();
  } catch {
    body = {};
  }
  const result = await handleFetchPage(body?.url);
  return Response.json(result.body, { status: result.status });
}
