import crypto from 'node:crypto';
import {
  computeOfferSummary,
  formatPaymentWithOffer,
  getAuthUserFromRequest,
  getCatalogRate,
  jsonRes,
  mapOrderForClient,
  normalizePhone,
  safeText,
  sbRest
} from './_lib/supabase.js';

function nowIstTime() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata'
  });
}

function generateOrderCode() {
  const num = crypto.randomInt(1100, 9999);
  return `ATB-${num}`;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const mine = searchParams.get('mine') === '1';
    const demo = searchParams.get('demo') === '1';
    const rawCode = safeText(searchParams.get('code') || '', 24).toUpperCase().replace(/^#/, '');
    const rawPhone = normalizePhone(searchParams.get('phone') || '');
    const authUser = await getAuthUserFromRequest(request);

    if (demo) {
      const rows = await sbRest('orders?order_code=eq.ATB-1042&limit=1');
      if (!rows?.length) return jsonRes({ error: 'Demo order not found' }, 404);
      return jsonRes({ order: mapOrderForClient(rows[0], { includeFullPhone: false }) });
    }

    if (mine) {
      if (!authUser) return jsonRes({ error: 'Sign in required' }, 401);
      const rows = await sbRest(
        `orders?user_id=eq.${encodeURIComponent(authUser.id)}&order=created_at.desc&limit=25`
      );
      return jsonRes({
        orders: (rows || []).map((r) => mapOrderForClient(r, { includeFullPhone: true }))
      });
    }

    if (!rawCode || !/^ATB-\d{3,6}$/.test(rawCode)) {
      return jsonRes({ error: 'Valid Order ID (e.g. ATB-1042) daalein.' }, 400);
    }

    const rows = await sbRest(`orders?order_code=eq.${encodeURIComponent(rawCode)}&limit=1`);
    if (!rows?.length) {
      return jsonRes({ error: `Order #${rawCode} nahi mila. Order ID check karein.` }, 404);
    }
    const row = rows[0];
    const isOwnerOfOrder = Boolean(authUser && row.user_id && row.user_id === authUser.id);
    const last4 = normalizePhone(row.customer_phone).slice(-4);
    const phoneMatch = rawPhone.length >= 4 && rawPhone.slice(-4) === last4;

    if (!row.is_demo && !isOwnerOfOrder && !phoneMatch) {
      return jsonRes(
        { error: 'Is order ko track karne ke liye customer phone ke last 4 digits daalein.' },
        403
      );
    }

    return jsonRes({
      order: mapOrderForClient(row, { includeFullPhone: isOwnerOfOrder })
    });
  } catch (err) {
    console.error('api/orders GET error:', err);
    return jsonRes({ error: 'Order load nahi ho paya. Thodi der baad try karein.' }, 500);
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return jsonRes({ error: 'Invalid request body' }, 400);
    }

    const customerName = safeText(body.customerName || 'Customer', 80) || 'Customer';
    const customerPhone = normalizePhone(body.customerPhone);
    const address = safeText(body.address, 240);
    const pincode = safeText(body.pincode || '813201', 10).replace(/\D/g, '').slice(0, 6) || '813201';
    const shapeName = safeText(body.shapeName || 'I-Shape Paver', 80);
    const colorMix = safeText(body.colorMix || 'Red + Grey', 60);
    const speed = body.speed === 'schedule' ? 'schedule' : 'express';
    const slotText = safeText(
      body.slotText || (speed === 'express' ? 'Deliver Now (Same-Day)' : 'Scheduled Delivery'),
      120
    );
    const accessType = safeText(body.access || 'Tractor / Pickup', 60);
    const paymentNote = safeText(body.payment || 'COD / UPI on Unloading', 80);
    const qty = Math.floor(Number(body.qty));

    if (customerPhone.length < 10) {
      return jsonRes({ error: 'Kripya sahi 10-digit mobile number daalein.' }, 400);
    }
    if (address.length < 3) {
      return jsonRes({ error: 'Kripya delivery address / gali / landmark daalein.' }, 400);
    }
    if (!Number.isFinite(qty) || qty < 1 || qty > 50000) {
      return jsonRes({ error: 'Quantity 1 se 50,000 pcs ke beech honi chahiye.' }, 400);
    }

    const rate = getCatalogRate(shapeName);
    const tier = rate >= 28 ? 'DESIGNER' : 'SIMPLE';
    const referralCode = safeText(body.referralCode || '', 32);
    const first15Offer = Boolean(body.first15Offer);
    const offer = computeOfferSummary(rate, qty, { referralCode, first15Offer });
    const total = offer.total;
    const paymentWithOffer = formatPaymentWithOffer(paymentNote, offer);
    const authUser = await getAuthUserFromRequest(request);
    const t0 = nowIstTime();

    let created = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateOrderCode();
      try {
        const rows = await sbRest('orders', {
          method: 'POST',
          prefer: 'return=representation',
          body: {
            order_code: code,
            user_id: authUser?.id || null,
            user_email: authUser?.email || null,
            customer_name: customerName,
            customer_phone: customerPhone,
            shape_name: shapeName,
            tier,
            rate,
            qty,
            total,
            color_mix: colorMix,
            speed,
            slot_text: slotText,
            address,
            pincode,
            access_type: accessType,
            payment_note: paymentWithOffer,
            stage_index: 0,
            truck_progress: 0.04,
            timestamps: [t0, 'Pending', 'Pending', 'Pending'],
            is_demo: false
          }
        });
        created = rows?.[0] || null;
        break;
      } catch (err) {
        if (err.status === 409 && attempt < 4) continue;
        throw err;
      }
    }

    if (!created) {
      return jsonRes({ error: 'Order code generate nahi ho paya. Dobara try karein.' }, 500);
    }

    console.log('New order created:', created.order_code, qty, total);
    return jsonRes(
      { order: mapOrderForClient(created, { includeFullPhone: true }) },
      201
    );
  } catch (err) {
    console.error('api/orders POST error:', err);
    return jsonRes({ error: 'Order save nahi ho paya. WhatsApp 9204621153 par contact karein.' }, 500);
  }
}
