import {
  computeOfferSummary,
  getAuthUserFromRequest,
  getCatalogRate,
  jsonRes,
  normalizePhone,
  safeText,
  sbRest
} from './_lib/supabase.js';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return jsonRes({ error: 'Invalid request body' }, 400);
    }

    const name = safeText(body.name || 'Customer', 80) || 'Customer';
    const phone = normalizePhone(body.phone);
    const location = safeText(body.location || '', 160);
    const shapeName = safeText(body.shapeName || '', 80);
    const colorMix = safeText(body.colorMix || '', 60);
    const notes = safeText(body.notes || '', 300);
    const leadType = ['rate_lock', 'estimate', 'callback'].includes(body.leadType)
      ? body.leadType
      : 'rate_lock';

    if (phone.length < 10) {
      return jsonRes({ error: 'Kripya sahi 10-digit mobile number daalein.' }, 400);
    }

    const rawQty = Number(body.qty);
    const qty = Number.isFinite(rawQty) && rawQty >= 1 && rawQty <= 100000 ? Math.floor(rawQty) : null;
    const rate = shapeName ? getCatalogRate(shapeName) : null;
    const offer = qty && rate
      ? computeOfferSummary(rate, qty, {
          referralCode: body.referralCode || '',
          first15Offer: Boolean(body.first15Offer)
        })
      : null;
    const estimatedTotal = offer ? offer.total : null;
    const offerNote = offer
      ? [
          offer.freeBlocks > 0 ? `+${offer.freeBlocks} FREE blocks` : null,
          offer.discountAmount > 0 ? `-₹${offer.discountAmount} discount` : null,
          offer.offerCode ? `Referral: ${offer.offerCode}` : null,
          offer.first15Offer ? 'First 15 Booking Offer' : null
        ].filter(Boolean).join(' · ')
      : '';
    const mergedNotes = safeText([notes, offerNote].filter(Boolean).join(' | '), 320);
    const authUser = await getAuthUserFromRequest(request);

    const rows = await sbRest('leads', {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        user_id: authUser?.id || null,
        lead_type: leadType,
        name,
        phone,
        location: location || null,
        shape_name: shapeName || null,
        qty,
        rate,
        estimated_total: estimatedTotal,
        color_mix: colorMix || null,
        notes: mergedNotes || null,
        status: 'new'
      }
    });

    const created = rows?.[0];
    console.log('New lead saved:', leadType, created?.id);
    return jsonRes({
      ok: true,
      id: created?.id || null,
      estimatedTotal,
      freeBlocks: offer?.freeBlocks || 0,
      discountAmount: offer?.discountAmount || 0
    }, 201);
  } catch (err) {
    console.error('api/leads POST error:', err);
    return jsonRes({ error: 'Request save nahi ho paya. Thodi der baad try karein.' }, 500);
  }
}
