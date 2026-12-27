import { getSupabaseEnv, jsonRes } from './_lib/supabase.js';

export async function GET() {
  try {
    const { url, publishableKey } = getSupabaseEnv();
    return jsonRes({
      enabled: Boolean(url && publishableKey),
      supabaseUrl: url || null,
      supabasePublishableKey: publishableKey || null,
      ownerPanelConfigured: Boolean(process.env.OWNER_ADMIN_PIN)
    });
  } catch (err) {
    console.error('api/config error:', err);
    return jsonRes({ enabled: false, error: 'Config unavailable' }, 500);
  }
}
