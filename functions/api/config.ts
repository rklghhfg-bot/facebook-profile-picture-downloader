import { SYSTEM_CONFIG } from '../../lib/facebook.ts';

export async function onRequestGet() {
  return Response.json(SYSTEM_CONFIG);
}
