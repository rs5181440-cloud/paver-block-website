import {
  jsonRes,
  mapOrderForClient,
  safeText,
  sbRest,
  verifyOwnerPin
} from './_lib/supabase.js';

const STAGE_PROGRESS = [0.04, 0.14, 0.58, 1.0];

function nowIstTime() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata'
  });
}

export async function POST(request) {
  try {
    if (!verifyOwnerPin(request)) {
      return jsonRes({ error: 'Invalid Owner PIN.' }, 401);
    }

    const body = await request.json().catch(() => ({}));
    const action = safeText(body.action || 'list', 40);

    if (action === 'verify') {
      return jsonRes({ ok: true });
    }

    if (action === 'list') {
      const [orders, leads] = await Promise.all([
        sbRest('orders?order=created_at.desc&limit=50'),
        sbRest('leads?order=created_at.desc&limit=50')
      ]);
      return jsonRes({
        orders: (orders || []).map((r) => mapOrderForClient(r, { includeFullPhone: true })),
        leads: (leads || []).map((l) => ({
          id: l.id,
          leadType: l.lead_type,
          name: l.name,
          phone: l.phone,
          location: l.location,
          shapeName: l.shape_name,
          qty: l.qty,
          rate: l.rate,
          estimatedTotal: l.estimated_total,
          colorMix: l.color_mix,
          notes: l.notes,
          status: l.status,
          createdAt: l.created_at
        }))
      });
    }

    if (action === 'update_stage') {
      const code = safeText(body.orderCode || '', 24).toUpperCase().replace(/^#/, '');
      const stageIndex = Number(body.stageIndex);
      if (!code || !Number.isInteger(stageIndex) || stageIndex < 0 || stageIndex > 3) {
        return jsonRes({ error: 'Invalid orderCode or stageIndex.' }, 400);
      }
      const existing = await sbRest(`orders?order_code=eq.${encodeURIComponent(code)}&limit=1`);
      if (!existing?.length) return jsonRes({ error: 'Order not found.' }, 404);

      const currentTs = Array.isArray(existing[0].timestamps)
        ? [...existing[0].timestamps]
        : ['Pending', 'Pending', 'Pending', 'Pending'];
      const stamp = nowIstTime();
      for (let i = 0; i <= stageIndex; i++) {
        if (!currentTs[i] || currentTs[i] === 'Pending' || currentTs[i] === '—') {
          currentTs[i] = stamp;
        }
      }

      const rows = await sbRest(`orders?order_code=eq.${encodeURIComponent(code)}`, {
        method: 'PATCH',
        prefer: 'return=representation',
        body: {
          stage_index: stageIndex,
          truck_progress: STAGE_PROGRESS[stageIndex],
          timestamps: currentTs
        }
      });
      console.log('Owner updated stage:', code, stageIndex);
      return jsonRes({ order: mapOrderForClient(rows[0], { includeFullPhone: true }) });
    }

    if (action === 'update_gps') {
      const code = safeText(body.orderCode || '', 24).toUpperCase().replace(/^#/, '');
      const lat = Number(body.lat);
      const lng = Number(body.lng);
      if (!code || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
        return jsonRes({ error: 'Invalid GPS coordinates.' }, 400);
      }
      const existing = await sbRest(`orders?order_code=eq.${encodeURIComponent(code)}&limit=1`);
      if (!existing?.length) return jsonRes({ error: 'Order not found.' }, 404);

      const currentTs = Array.isArray(existing[0].timestamps)
        ? [...existing[0].timestamps]
        : ['Pending', 'Pending', 'Pending', 'Pending'];
      const nextStage = existing[0].stage_index < 2 ? 2 : existing[0].stage_index;
      const stamp = nowIstTime();
      for (let i = 0; i <= nextStage; i++) {
        if (!currentTs[i] || currentTs[i] === 'Pending' || currentTs[i] === '—') {
          currentTs[i] = stamp;
        }
      }

      const rows = await sbRest(`orders?order_code=eq.${encodeURIComponent(code)}`, {
        method: 'PATCH',
        prefer: 'return=representation',
        body: {
          driver_lat: lat,
          driver_lng: lng,
          gps_updated_at: new Date().toISOString(),
          stage_index: nextStage,
          truck_progress: nextStage === 2 ? Math.max(0.25, Number(existing[0].truck_progress || 0.25)) : existing[0].truck_progress,
          timestamps: currentTs
        }
      });
      console.log('Owner updated GPS:', code, lat.toFixed(5), lng.toFixed(5));
      return jsonRes({ order: mapOrderForClient(rows[0], { includeFullPhone: true }) });
    }

    if (action === 'update_lead_status') {
      const leadId = safeText(body.leadId || '', 64);
      const status = safeText(body.status || '', 20);
      if (!leadId || !['new', 'contacted', 'converted', 'closed'].includes(status)) {
        return jsonRes({ error: 'Invalid lead update.' }, 400);
      }
      const rows = await sbRest(`leads?id=eq.${encodeURIComponent(leadId)}`, {
        method: 'PATCH',
        prefer: 'return=representation',
        body: { status }
      });
      if (!rows?.length) return jsonRes({ error: 'Lead not found.' }, 404);
      return jsonRes({ ok: true, id: rows[0].id, status: rows[0].status });
    }

    return jsonRes({ error: 'Unknown action.' }, 400);
  } catch (err) {
    console.error('api/owner POST error:', err);
    return jsonRes({ error: 'Owner action failed.' }, 500);
  }
}
