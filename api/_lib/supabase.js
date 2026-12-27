import crypto from 'node:crypto';

export function getSupabaseEnv() {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ''
  ).replace(/\/+$/, '');
  const publishableKey =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    '';
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    '';
  return { url, publishableKey, serviceKey };
}

export function jsonRes(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store, max-age=0' }
  });
}

export function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
}

export function maskPhone(phone) {
  const d = normalizePhone(phone);
  if (d.length < 4) return '******';
  return `******${d.slice(-4)}`;
}

export function safeText(val, maxLen = 200) {
  return String(val ?? '').trim().slice(0, maxLen);
}

export function getCatalogRate(shapeName) {
  const s = String(shapeName || '').toLowerCase();
  if (s.includes('i-shape') || s.includes('ishape') || s.includes('dumble')) return 25;
  if (s.includes('zig')) return 25;
  if (s.includes('cosmic')) return 28;
  if (s.includes('grass')) return 30;
  if (s.includes('3d') || s.includes('trihex') || s.includes('cube')) return 30;
  if (s.includes('hex')) return 30;
  return 25;
}

export async function sbRest(path, { method = 'GET', body, prefer, useService = true } = {}) {
  const { url, publishableKey, serviceKey } = getSupabaseEnv();
  const key = useService ? serviceKey : publishableKey;
  if (!url || !key) {
    throw new Error('Supabase server environment variables are not configured.');
  }
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: 'application/json'
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (prefer) headers['Prefer'] = prefer;

  const res = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const text = await res.text();
  let parsed = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { raw: text };
    }
  }
  if (!res.ok) {
    const errMsg = parsed?.message || parsed?.error || `Supabase HTTP ${res.status}`;
    const err = new Error(errMsg);
    err.status = res.status;
    err.details = parsed;
    throw err;
  }
  return parsed;
}

export async function getAuthUserFromRequest(request) {
  const auth = request.headers.get('authorization') || '';
  if (!auth.toLowerCase().startsWith('bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;

  const { url, publishableKey } = getSupabaseEnv();
  if (!url || !publishableKey) return null;
  try {
    const res = await fetch(`${url}/auth/v1/user`, {
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${token}`
      }
    });
    if (!res.ok) return null;
    const user = await res.json();
    return user && user.id ? user : null;
  } catch (err) {
    console.error('Auth user lookup failed:', err?.message);
    return null;
  }
}

export function verifyOwnerPin(request) {
  const expected = process.env.OWNER_ADMIN_PIN || '';
  const provided = (request.headers.get('x-owner-pin') || '').trim();
  if (!expected || !provided) return false;
  const h1 = crypto.createHash('sha256').update(expected).digest();
  const h2 = crypto.createHash('sha256').update(provided).digest();
  return crypto.timingSafeEqual(h1, h2);
}

export function computeOfferSummary(rate, qty, { referralCode = '', first15Offer = false } = {}) {
  const safeRate = Math.max(0, Number(rate) || 0);
  const safeQty = Math.max(0, Math.floor(Number(qty) || 0));
  const cleanCode = safeText(referralCode, 32).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const eligible = safeQty >= 500;
  const freeBlocks = eligible ? Math.floor(safeQty * 0.1) : 0;
  const appliedFirst15 = eligible && Boolean(first15Offer);
  const appliedReferral = eligible && Boolean(cleanCode);
  const discountAmount = (appliedFirst15 || appliedReferral) ? 500 : 0;
  const subtotal = safeRate * safeQty;
  const total = Math.max(0, subtotal - discountAmount);
  return {
    eligible,
    freeBlocks,
    totalDelivered: safeQty + freeBlocks,
    offerCode: cleanCode || null,
    first15Offer: appliedFirst15,
    discountAmount,
    subtotal,
    total
  };
}

export function formatPaymentWithOffer(basePayment, offer) {
  const base = safeText(basePayment || 'COD / UPI on Unloading', 80);
  if (!offer || (offer.freeBlocks <= 0 && offer.discountAmount <= 0 && !offer.offerCode)) {
    return base;
  }
  const tags = [];
  if (offer.freeBlocks > 0) tags.push(`+${offer.freeBlocks} FREE`);
  if (offer.discountAmount > 0) tags.push(`-₹${offer.discountAmount}`);
  if (offer.offerCode) tags.push(`CODE:${offer.offerCode}`);
  else if (offer.first15Offer) tags.push('FIRST15');
  return safeText(`${base} | ${tags.join(' ')}`, 160);
}

function parseOfferFromPaymentNote(note) {
  const raw = String(note || '');
  const parts = raw.split(' | ');
  const base = parts[0] || raw;
  const meta = parts.slice(1).join(' | ');
  const freeMatch = meta.match(/\+(\d+)\s*FREE/i);
  const discMatch = meta.match(/-₹(\d+)/i);
  const codeMatch = meta.match(/CODE:([A-Z0-9_-]+)/i);
  return {
    payment: base.trim() || 'COD / UPI on Unloading',
    freeBlocks: freeMatch ? parseInt(freeMatch[1], 10) : 0,
    discountAmount: discMatch ? parseInt(discMatch[1], 10) : 0,
    offerCode: codeMatch ? codeMatch[1].toUpperCase() : null,
    first15Offer: /FIRST15/i.test(meta)
  };
}

export function mapOrderForClient(row, { includeFullPhone = false } = {}) {
  const parsedOffer = parseOfferFromPaymentNote(row.payment_note);
  const freeBlocks = Number.isFinite(row.free_blocks) ? row.free_blocks : parsedOffer.freeBlocks;
  const discountAmount = Number.isFinite(row.discount_amount) ? row.discount_amount : parsedOffer.discountAmount;
  const offerCode = row.offer_code || parsedOffer.offerCode || null;
  const first15Offer = Boolean(row.first15_offer ?? parsedOffer.first15Offer);
  const qty = Number(row.qty || 0);
  return {
    id: row.order_code,
    createdAt: row.created_at,
    shapeName: row.shape_name,
    tier: row.tier,
    rate: row.rate,
    qty,
    freeBlocks,
    totalDelivered: qty + freeBlocks,
    discountAmount,
    offerCode,
    first15Offer,
    subtotal: Number(row.rate || 0) * qty,
    total: row.total,
    colorMix: row.color_mix,
    speed: row.speed,
    slotText: row.slot_text,
    address: row.address,
    pincode: row.pincode,
    access: row.access_type,
    payment: parsedOffer.payment,
    customerName: row.customer_name,
    customerPhone: includeFullPhone ? row.customer_phone : maskPhone(row.customer_phone),
    driverName: row.driver_name,
    vehicle: row.vehicle,
    stageIndex: Number(row.stage_index ?? 0),
    truckProgress: Number(row.truck_progress ?? 0.04),
    driverLat: row.driver_lat,
    driverLng: row.driver_lng,
    gpsUpdatedAt: row.gps_updated_at,
    timestamps: Array.isArray(row.timestamps) ? row.timestamps : ['Pending', 'Pending', 'Pending', 'Pending'],
    isDemo: Boolean(row.is_demo)
  };
}
