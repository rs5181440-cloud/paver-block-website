/* =========================================================
   ABHI TILE AND BLOCKS — Marketplace Engine v3 (Supabase Live)
   • Real Supabase Orders + Live Tracking + Driver Phone GPS (/api/*)
   • Real Rate-Lock & Estimate Leads Inbox (Owner PIN Protected)
   • Real Supabase Auth (Email OTP + Google OAuth) + Demo Mobile Fallback
   • Real Interactive Dark Map Live Tracker (Leaflet + ArcGIS Dark Gray)
   ========================================================= */

(function () {
  const WHATSAPP = '919204621153';
  const STORAGE_USER = 'abhi_demo_user_v1';
  const STORAGE_ORDERS = 'abhi_demo_orders_v2';
  const STORAGE_TRACK_KEYS = 'abhi_track_keys_v1';
  const STORAGE_OWNER_PIN = 'abhi_owner_pin_session';

  // Verified Asarganj / PIN 813201 (Village Pipra area, Bihar) real coordinates
  const PLANT_COORD = [25.1471, 86.6887];
  const ROUTE_COORDS = [
    [25.1471, 86.6887], // Abhi Plant · Village Pipra, 813201
    [25.1528, 86.6868],
    [25.1586, 86.6844],
    [25.1642, 86.6820],
    [25.1704, 86.6798],
    [25.1759, 86.6786]  // Nearby Delivery Site (Asarganj, 813201)
  ];

  const STAGES = [
    { key: 'confirmed', label: 'Order Confirmed',   sub: 'Stock reserved at Abhi plant',      eta: '42 min', dist: '4.8 km away', progress: 0.04 },
    { key: 'loading',   label: 'Loading at Plant',  sub: 'Blocks stacked onto trolley',       eta: '28 min', dist: '4.8 km away', progress: 0.14 },
    { key: 'transit',   label: 'Out for Delivery',  sub: 'Vehicle heading to your site',      eta: '14 min', dist: '2.1 km away', progress: 0.58 },
    { key: 'delivered', label: 'Delivered at Site', sub: 'Unloading complete',                eta: 'Arrived', dist: 'At location', progress: 1.00 }
  ];

  const DEFAULT_ORDERS = [
    {
      id: 'ATB-1042',
      createdAt: 'Today, 07:42 AM',
      shapeName: '3D Hex Cube',
      tier: 'DESIGNER',
      rate: 30,
      qty: 600,
      total: 18000,
      colorMix: '3-Color Mix',
      speed: 'express',
      slotText: 'Deliver Now (Same-Day)',
      address: 'Pipra, Karharia, Sultanganj (813201)',
      pincode: '813201',
      access: 'Tractor / Pickup',
      payment: '20% Advance + Balance on Unloading',
      customerName: 'Demo Order',
      customerPhone: '******1153',
      driverName: 'Ramesh Yadav',
      vehicle: 'Tractor Trolley · BR-08-4821',
      stageIndex: 2,
      truckProgress: 0.58,
      timestamps: ['07:42 AM', '07:55 AM', '08:08 AM', 'Pending'],
      isDemo: true
    }
  ];

  const $ = (id) => document.getElementById(id);

  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Runtime backend state (loaded from /api/config when hosted on Vercel)
  let apiEnabled = false;
  let supabaseClient = null;
  let sbSession = null;
  let ownerPin = sessionStorage.getItem(STORAGE_OWNER_PIN) || '';
  let ownerOrdersCache = [];
  let ownerLeadsCache = [];
  let liveOrdersCache = {}; // { 'ATB-xxxx': orderObj }
  let activeTrackPhone4 = '';
  let pollTimer = null;
  let gpsWatchId = null;
  let lastGpsSentAt = 0;

  function loadTrackKeys() {
    try { return JSON.parse(localStorage.getItem(STORAGE_TRACK_KEYS) || '{}') || {}; } catch { return {}; }
  }
  function saveTrackKey(code, phone4) {
    if (!code) return;
    const keys = loadTrackKeys();
    keys[String(code).toUpperCase().replace(/^#/, '')] = String(phone4 || '').slice(-4);
    localStorage.setItem(STORAGE_TRACK_KEYS, JSON.stringify(keys));
  }

  function loadDemoUser() {
    try { return JSON.parse(localStorage.getItem(STORAGE_USER) || 'null'); } catch { return null; }
  }
  function saveDemoUser(u) {
    if (u) localStorage.setItem(STORAGE_USER, JSON.stringify(u));
    else localStorage.removeItem(STORAGE_USER);
    renderAuthUI();
  }
  function getActiveUser() {
    if (sbSession?.user) {
      const u = sbSession.user;
      const meta = u.user_metadata || {};
      const email = u.email || '';
      return {
        name: meta.full_name || meta.name || email.split('@')[0] || 'Customer',
        email,
        phone: u.phone || '',
        method: u.app_metadata?.provider === 'google' ? 'google' : 'email',
        isLive: true
      };
    }
    return loadDemoUser();
  }

  function loadOrders() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_ORDERS) || 'null');
      if (Array.isArray(raw) && raw.length) return raw;
    } catch {}
    localStorage.setItem(STORAGE_ORDERS, JSON.stringify(DEFAULT_ORDERS));
    return JSON.parse(JSON.stringify(DEFAULT_ORDERS));
  }
  function saveOrders(list) {
    localStorage.setItem(STORAGE_ORDERS, JSON.stringify(list));
  }
  function upsertLocalOrder(order) {
    if (!order || !order.id) return;
    liveOrdersCache[order.id] = order;
    const list = loadOrders();
    const idx = list.findIndex((o) => o.id === order.id);
    if (idx >= 0) list[idx] = order;
    else list.unshift(order);
    saveOrders(list);
  }
  function getOrderById(id) {
    return liveOrdersCache[id] || loadOrders().find((o) => o.id === id) || loadOrders()[0];
  }

  function getNowTime() {
    return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  function getCalcSnapshot() {
    if (typeof window.getAbhiOfferSnapshot === 'function') {
      return window.getAbhiOfferSnapshot();
    }
    const name = ($('sumName')?.textContent || 'I-Shape Paver').trim();
    const rateNum = parseInt(($('sumRate')?.textContent || '25').replace(/[^0-9]/g, ''), 10) || 25;
    const qtyNum = parseInt(($('sumQty')?.textContent || '500').replace(/[^0-9]/g, ''), 10) || 500;
    const color = ($('sumColor')?.textContent || 'Red + Grey').trim();
    const tier = ($('sumTier')?.textContent || 'SIMPLE').trim();
    const img = $('sumImg')?.getAttribute('src') || 'assets/images/shape-ishape.jpg';
    const custName = ($('custName')?.value || '').trim();
    const custPhone = ($('custPhone')?.value || '').replace(/\D/g, '').slice(-10);
    const custLoc = ($('custLocation')?.value || '').trim();
    return {
      shapeName: name,
      rate: rateNum,
      qty: qtyNum,
      freeBlocks: qtyNum >= 500 ? Math.floor(qtyNum * 0.1) : 0,
      totalDelivered: qtyNum + (qtyNum >= 500 ? Math.floor(qtyNum * 0.1) : 0),
      discountAmount: 0,
      referralCode: '',
      first15Offer: false,
      subtotal: rateNum * qtyNum,
      total: rateNum * qtyNum,
      colorMix: color,
      tier,
      img,
      custName,
      custPhone,
      custLoc
    };
  }

  function openOverlay(el) {
    if (!el) return;
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeOverlay(el) {
    if (!el) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.glass-overlay.open, .modal-backdrop.open, .zone-viewer.open')) {
      document.body.style.overflow = '';
    }
  }

  async function apiFetch(path, { method = 'GET', body, headers = {} } = {}) {
    const hdrs = { ...headers };
    if (body !== undefined) hdrs['Content-Type'] = 'application/json';
    if (sbSession?.access_token && !hdrs.Authorization) {
      hdrs.Authorization = `Bearer ${sbSession.access_token}`;
    }
    const res = await fetch(path, {
      method,
      headers: hdrs,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  // Initialize Supabase via /api/config (zero secrets in browser!)
  async function initBackend() {
    try {
      const cfg = await apiFetch('/api/config');
      if (cfg && cfg.enabled && cfg.supabaseUrl && cfg.supabasePublishableKey) {
        apiEnabled = true;
        if (window.supabase && typeof window.supabase.createClient === 'function') {
          supabaseClient = window.supabase.createClient(cfg.supabaseUrl, cfg.supabasePublishableKey, {
            auth: {
              persistSession: true,
              autoRefreshToken: true,
              detectSessionInUrl: true
            }
          });
          const { data } = await supabaseClient.auth.getSession();
          sbSession = data?.session || null;
          renderAuthUI();
          supabaseClient.auth.onAuthStateChange((_evt, session) => {
            sbSession = session || null;
            renderAuthUI();
            if (sbSession && loginModal?.classList.contains('open')) {
              openLoginModal();
            }
          });
        }
        // Refresh seeded demo order from Supabase
        try {
          const d = await apiFetch('/api/orders?demo=1');
          if (d?.order) upsertLocalOrder(d.order);
        } catch {}
      }
    } catch {
      // Graceful fallback to local demo mode when running offline or on static-only host
      apiEnabled = false;
    }
    updateAuthNote();
  }

  // =========================================================
  // 1. APPLE-GLASS LOGIN (Live Email OTP + Google OAuth + Demo Mobile)
  // =========================================================
  const loginModal = $('loginModal');
  const authNavBtn = $('authNavBtn');
  const authStepMain = $('authStepMain');
  const authStepOtp = $('authStepOtp');
  const authStepProfile = $('authStepProfile');
  let authTab = 'email';
  let pendingPhone = '';
  let pendingEmail = '';
  let pendingOtpMode = 'mobile'; // 'email' | 'mobile'

  function updateAuthNote() {
    const note = $('authModeNote');
    if (!note) return;
    if (apiEnabled && supabaseClient) {
      note.textContent = 'Live Supabase Auth connected: Email OTP works live. Phone SMS OTP needs Twilio/Msg91 (demo OTP: 123456). Google OAuth works once enabled in Supabase Dashboard.';
    } else {
      note.textContent = 'Local Preview Mode: Deploy on Vercel to activate live Supabase Email OTP, Orders & GPS.';
    }
  }

  function renderAuthUI() {
    const user = getActiveUser();
    if (!authNavBtn) return;
    if (user) {
      const initial = (user.name || user.phone || user.email || 'U').trim().charAt(0).toUpperCase();
      authNavBtn.innerHTML = `<span class="nav-avatar">${escHtml(initial)}</span><span class="nav-auth-lbl">${escHtml((user.name || 'Account').split(' ')[0])}</span>`;
      authNavBtn.classList.add('signed-in');
    } else {
      authNavBtn.innerHTML = `<span class="nav-auth-lbl" data-en="Sign In" data-hi="लॉगिन">Sign In</span>`;
      authNavBtn.classList.remove('signed-in');
    }
  }

  function showAuthStep(step) {
    authStepMain?.classList.toggle('hidden', step !== 'main');
    authStepOtp?.classList.toggle('hidden', step !== 'otp');
    authStepProfile?.classList.toggle('hidden', step !== 'profile');
  }

  document.querySelectorAll('.auth-mode-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      authTab = btn.dataset.authTab || 'email';
      document.querySelectorAll('.auth-mode-tab').forEach((b) => b.classList.toggle('active', b === btn));
      $('authEmailBox')?.classList.toggle('hidden', authTab !== 'email');
      $('authPhoneBox')?.classList.toggle('hidden', authTab !== 'mobile');
    });
  });

  async function renderProfileOrders() {
    const box = $('profOrdersList');
    if (!box) return;
    let orders = loadOrders();
    if (apiEnabled && sbSession?.access_token) {
      box.innerHTML = '<small style="color:var(--text-muted)">Loading live orders...</small>';
      try {
        const res = await apiFetch('/api/orders?mine=1');
        if (Array.isArray(res.orders) && res.orders.length) {
          res.orders.forEach(upsertLocalOrder);
          orders = res.orders;
        }
      } catch {}
    }
    box.innerHTML = orders.slice(0, 6).map((o) => `
      <button type="button" class="prof-order-item" data-track-id="${escHtml(o.id)}">
        <div>
          <strong>#${escHtml(o.id)} · ${escHtml(o.shapeName)}</strong>
          <small>${Number(o.qty || 0).toLocaleString('en-IN')} pcs · ₹${Number(o.total || 0).toLocaleString('en-IN')}</small>
        </div>
        <span class="mini-status-pill">${escHtml(STAGES[o.stageIndex]?.label || 'Confirmed')} →</span>
      </button>
    `).join('');
    box.querySelectorAll('[data-track-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeOverlay(loginModal);
        openTracker(btn.dataset.trackId);
      });
    });
  }

  function openLoginModal() {
    const user = getActiveUser();
    if (user) {
      $('profName').textContent = user.name || 'Customer';
      $('profMeta').textContent = user.method === 'mobile'
        ? `+91 ${user.phone} · Mobile Demo`
        : `${user.email || ''} · ${user.method === 'google' ? 'Google' : (user.method === 'apple' ? 'Apple ID' : 'Supabase Live')}`;
      $('profAvatar').textContent = (user.name || user.email || 'U').charAt(0).toUpperCase();
      renderProfileOrders();
      showAuthStep('profile');
    } else {
      showAuthStep('main');
    }
    openOverlay(loginModal);
  }

  authNavBtn?.addEventListener('click', openLoginModal);
  $('closeLoginModal')?.addEventListener('click', () => closeOverlay(loginModal));
  loginModal?.addEventListener('click', (e) => { if (e.target === loginModal) closeOverlay(loginModal); });

  // Live Supabase Email OTP / Magic Link
  $('sendEmailOtpBtn')?.addEventListener('click', async () => {
    const inp = $('loginEmailInput');
    const errEl = $('loginEmailError');
    const email = (inp?.value || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      errEl.textContent = 'Kripya sahi email address daalein.';
      inp?.focus();
      return;
    }
    if (!supabaseClient) {
      errEl.textContent = 'Live Email OTP sirf Vercel site par active hai. Tab tak Mobile (Demo) use karein.';
      return;
    }
    errEl.textContent = '';
    const btn = $('sendEmailOtpBtn');
    btn.disabled = true;
    btn.textContent = 'Sending OTP...';
    try {
      const { error } = await supabaseClient.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin }
      });
      if (error) throw error;
      pendingEmail = email;
      pendingOtpMode = 'email';
      $('otpHeading').textContent = 'Check Your Email.';
      $('otpSubText').innerHTML = `6-digit code ya magic link bheja gaya: <strong>${escHtml(email)}</strong>`;
      $('emailOtpInputWrap')?.classList.remove('hidden');
      $('mobileOtpRow')?.classList.add('hidden');
      $('demoOtpHintRow')?.classList.add('hidden');
      $('otpError').textContent = '';
      showAuthStep('otp');
      $('emailOtpCode')?.focus();
    } catch (err) {
      errEl.textContent = err?.message || 'Email OTP bhejne mein error aaya.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Send Live Email OTP / Link →';
    }
  });

  // Demo Mobile OTP flow
  $('sendOtpBtn')?.addEventListener('click', () => {
    const inp = $('loginPhoneInput');
    const digits = (inp?.value || '').replace(/\D/g, '');
    if (digits.length < 10) {
      inp?.focus();
      $('loginError').textContent = 'Kripya 10-digit mobile number daalein.';
      return;
    }
    $('loginError').textContent = '';
    pendingPhone = digits.slice(-10);
    pendingOtpMode = 'mobile';
    $('otpHeading').textContent = 'Enter Demo OTP.';
    $('otpSubText').innerHTML = `Demo login for <strong>+91 ${escHtml(pendingPhone)}</strong>`;
    $('emailOtpInputWrap')?.classList.add('hidden');
    $('mobileOtpRow')?.classList.remove('hidden');
    $('demoOtpHintRow')?.classList.remove('hidden');
    $('otpError').textContent = '';
    showAuthStep('otp');
    document.querySelector('.otp-box')?.focus();
  });

  const otpBoxes = document.querySelectorAll('.otp-box');
  otpBoxes.forEach((box, idx) => {
    box.addEventListener('input', () => {
      box.value = box.value.replace(/\D/g, '').slice(0, 1);
      if (box.value && idx < otpBoxes.length - 1) otpBoxes[idx + 1].focus();
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !box.value && idx > 0) otpBoxes[idx - 1].focus();
    });
  });

  $('fillDemoOtpBtn')?.addEventListener('click', () => {
    '123456'.split('').forEach((d, i) => { if (otpBoxes[i]) otpBoxes[i].value = d; });
  });

  $('verifyOtpBtn')?.addEventListener('click', async () => {
    const errEl = $('otpError');
    if (pendingOtpMode === 'email' && supabaseClient) {
      const token = ($('emailOtpCode')?.value || '').replace(/\s/g, '');
      if (token.length < 6) {
        errEl.textContent = 'Email mein aaya 6-digit code daalein (ya email link click karein).';
        return;
      }
      errEl.textContent = '';
      const btn = $('verifyOtpBtn');
      btn.disabled = true;
      btn.textContent = 'Verifying...';
      try {
        const { data, error } = await supabaseClient.auth.verifyOtp({
          email: pendingEmail,
          token,
          type: 'email'
        });
        if (error) throw error;
        sbSession = data?.session || sbSession;
        renderAuthUI();
        openLoginModal();
      } catch (err) {
        errEl.textContent = err?.message || 'OTP invalid ya expire ho gaya hai.';
      } finally {
        btn.disabled = false;
        btn.textContent = 'Verify & Sign In';
      }
      return;
    }

    const code = Array.from(otpBoxes).map((b) => b.value).join('');
    if (code.length < 6) {
      errEl.textContent = '6-digit demo OTP (123456) daalein.';
      return;
    }
    errEl.textContent = '';
    saveDemoUser({ name: 'Abhi Buyer', phone: pendingPhone, method: 'mobile' });
    openLoginModal();
  });

  $('backToAuthMain')?.addEventListener('click', () => showAuthStep('main'));

  $('googleLoginBtn')?.addEventListener('click', async () => {
    const errEl = $('loginEmailError');
    if (supabaseClient) {
      try {
        const { error } = await supabaseClient.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: window.location.origin }
        });
        if (error) throw error;
        return;
      } catch (err) {
        if (errEl) {
          authTab = 'email';
          $('authEmailBox')?.classList.remove('hidden');
          $('authPhoneBox')?.classList.add('hidden');
          errEl.textContent = 'Google Sign-In ke liye Supabase Dashboard → Auth → Providers → Google enable karein (tab tak Email OTP live use karein).';
        }
        return;
      }
    }
    saveDemoUser({ name: 'Aarav Sharma', email: 'aarav.demo@gmail.com', method: 'google' });
    openLoginModal();
  });

  $('appleLoginBtn')?.addEventListener('click', () => {
    const errEl = $('loginEmailError');
    if (apiEnabled && errEl) {
      authTab = 'email';
      $('authEmailBox')?.classList.remove('hidden');
      $('authPhoneBox')?.classList.add('hidden');
      errEl.textContent = 'Apple Sign-In ke liye paid Apple Developer account setup lagta hai. Email OTP live use karein.';
      return;
    }
    saveDemoUser({ name: 'Vikram Singh', email: 'vikram.demo@icloud.com', method: 'apple' });
    openLoginModal();
  });

  $('logoutBtn')?.addEventListener('click', async () => {
    if (supabaseClient && sbSession) {
      try { await supabaseClient.auth.signOut(); } catch {}
      sbSession = null;
    }
    saveDemoUser(null);
    showAuthStep('main');
  });

  // =========================================================
  // 2. RATE-LOCK / ESTIMATE LEADS (Live Supabase /api/leads)
  // =========================================================
  const rateLockToggleBtn = $('rateLockToggleBtn');
  const rateLockForm = $('rateLockForm');

  rateLockToggleBtn?.addEventListener('click', () => {
    rateLockForm?.classList.toggle('hidden');
    if (!rateLockForm?.classList.contains('hidden')) {
      const user = getActiveUser();
      if ($('rlName') && !$('rlName').value) $('rlName').value = ($('custName')?.value || user?.name || '').trim();
      if ($('rlPhone') && !$('rlPhone').value) $('rlPhone').value = (($('custPhone')?.value || user?.phone || '').replace(/\D/g, '').slice(-10));
      $('rlPhone')?.focus();
    }
  });

  rateLockForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const snap = getCalcSnapshot();
    const msgEl = $('rlMsg');
    const name = ($('rlName')?.value || snap.custName || 'Customer').trim();
    const phone = ($('rlPhone')?.value || '').replace(/\D/g, '').slice(-10);
    if (phone.length < 10) {
      msgEl.classList.remove('rl-msg-ok');
      msgEl.textContent = 'Kripya sahi 10-digit mobile number daalein.';
      return;
    }
    const btn = $('rlSubmitBtn');
    btn.disabled = true;
    btn.textContent = 'Saving...';
    msgEl.textContent = '';

    try {
      if (apiEnabled) {
        await apiFetch('/api/leads', {
          method: 'POST',
          body: {
            leadType: 'rate_lock',
            name,
            phone,
            location: snap.custLoc || '813201',
            shapeName: snap.shapeName,
            qty: snap.qty,
            colorMix: snap.colorMix,
            referralCode: snap.referralCode || '',
            first15Offer: Boolean(snap.first15Offer),
            notes: `Locked from calculator: ₹${snap.rate}/pc`
          }
        });
        msgEl.classList.add('rl-msg-ok');
        msgEl.textContent = `Rate locked (${snap.shapeName} · ${snap.qty.toLocaleString('en-IN')} pcs)! Hum jaldi call/WhatsApp karenge.`;
      } else {
        msgEl.classList.add('rl-msg-ok');
        msgEl.textContent = 'Demo mode: live Vercel site par ye lead Supabase mein save hota hai.';
      }
      btn.textContent = 'Saved ✓';
      setTimeout(() => {
        btn.disabled = false;
        btn.textContent = 'Save Rate Lock';
      }, 3000);
    } catch (err) {
      msgEl.classList.remove('rl-msg-ok');
      msgEl.textContent = err?.message || 'Save nahi ho paya. WhatsApp 9204621153 par bhejein.';
      btn.disabled = false;
      btn.textContent = 'Save Rate Lock';
    }
  });

  // =========================================================
  // 3. DELIVER NOW / SCHEDULE CHECKOUT DRAWER (Live Supabase /api/orders)
  // =========================================================
  const deliverDrawer = $('deliverDrawer');
  let deliverSpeed = 'express';
  let siteAccess = 'Tractor / Pickup';
  let payMode = 'COD / UPI on Unloading';

  function syncDeliverSummary() {
    const snap = getCalcSnapshot();
    $('delPreviewImg').src = snap.img;
    $('delShapeName').textContent = snap.shapeName;
    const bonusTxt = snap.freeBlocks > 0 ? ` (+${snap.freeBlocks} FREE)` : '';
    const discTxt = snap.discountAmount > 0 ? ` · −₹${snap.discountAmount}` : '';
    $('delQtyRate').textContent = `${snap.qty.toLocaleString('en-IN')} pcs × ₹${snap.rate}${bonusTxt}${discTxt}`;
    $('delColor').textContent = snap.colorMix;
    $('delTotal').textContent = `₹${snap.total.toLocaleString('en-IN')}`;
    const user = getActiveUser();
    if ($('delName') && !$('delName').value) $('delName').value = snap.custName || user?.name || '';
    if ($('delPhone') && !$('delPhone').value) $('delPhone').value = snap.custPhone || user?.phone || '';
    if ($('delAddress') && !$('delAddress').value && snap.custLoc) $('delAddress').value = snap.custLoc;
  }

  let holdSec = 599;
  let holdInt = null;
  function startSlotHold() {
    if (holdInt) clearInterval(holdInt);
    holdSec = 599;
    const el = $('slotHoldTimer');
    const tick = () => {
      if (!el) return;
      const m = String(Math.floor(holdSec / 60)).padStart(2, '0');
      const s = String(holdSec % 60).padStart(2, '0');
      el.textContent = `${m}:${s}`;
      if (holdSec > 0) holdSec--;
    };
    tick();
    holdInt = setInterval(tick, 1000);
  }

  function openDeliverDrawer() {
    syncDeliverSummary();
    startSlotHold();
    openOverlay(deliverDrawer);
  }
  window.openDeliverDrawer = openDeliverDrawer;

  // Daily 5:00 PM same-day dispatch countdown in Hero urgency chip
  (function initDispatchCountdown() {
    const txtEl = $('dispatchUrgencyText');
    if (!txtEl) return;
    function update() {
      const now = new Date();
      const cutoff = new Date(now);
      cutoff.setHours(17, 0, 0, 0);
      const diff = cutoff - now;
      if (diff > 0) {
        const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
        const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
        const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
        txtEl.innerHTML = `Same-day dispatch closes in <strong>${h}:${m}:${s}</strong>`;
      } else {
        txtEl.innerHTML = `Next dispatch: <strong>Tomorrow 7:00 AM</strong> · Book slot now`;
      }
    }
    update();
    setInterval(update, 1000);
  })();

  document.querySelectorAll('[data-open-deliver]').forEach((btn) => btn.addEventListener('click', openDeliverDrawer));
  $('closeDeliverDrawer')?.addEventListener('click', () => closeOverlay(deliverDrawer));
  deliverDrawer?.addEventListener('click', (e) => { if (e.target === deliverDrawer) closeOverlay(deliverDrawer); });

  document.querySelectorAll('.del-speed-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.del-speed-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      deliverSpeed = card.dataset.speed;
      $('scheduleFields')?.classList.toggle('hidden', deliverSpeed !== 'schedule');
    });
  });
  document.querySelectorAll('.access-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.access-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      siteAccess = chip.dataset.access;
    });
  });
  document.querySelectorAll('.pay-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.pay-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      payMode = chip.dataset.pay;
    });
  });

  const dateInp = $('delDate');
  if (dateInp) dateInp.value = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  $('placeOrderForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const snap = getCalcSnapshot();
    const name = ($('delName')?.value || 'Customer').trim();
    const phoneDigits = ($('delPhone')?.value || '').replace(/\D/g, '').slice(-10);
    const addr = ($('delAddress')?.value || '').trim();
    const pin = ($('delPincode')?.value || '813201').trim();
    const errEl = $('delError');
    if (!addr || phoneDigits.length < 10) {
      errEl.textContent = 'Kripya sahi 10-digit mobile number aur delivery address/gali daalein.';
      return;
    }
    errEl.textContent = '';

    const slotText = deliverSpeed === 'express'
      ? 'Deliver Now (Same-Day / Express)'
      : `${$('delDate')?.value || 'Tomorrow'} · ${$('delSlot')?.value || 'Morning (8–11 AM)'}`;

    const submitBtn = $('placeOrderForm').querySelector('button[type="submit"]');
    const oldBtnText = submitBtn?.textContent;
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Booking Order...'; }

    try {
      let order;
      if (apiEnabled) {
        const res = await apiFetch('/api/orders', {
          method: 'POST',
          body: {
            customerName: name,
            customerPhone: phoneDigits,
            address: addr,
            pincode: pin,
            shapeName: snap.shapeName,
            qty: snap.qty,
            colorMix: snap.colorMix,
            referralCode: snap.referralCode || '',
            first15Offer: Boolean(snap.first15Offer),
            speed: deliverSpeed,
            slotText,
            access: siteAccess,
            payment: payMode
          }
        });
        order = res.order;
        saveTrackKey(order.id, phoneDigits.slice(-4));
        activeTrackPhone4 = phoneDigits.slice(-4);
      } else {
        order = {
          id: `ATB-${Math.floor(1050 + Math.random() * 8900)}`,
          createdAt: `Today, ${getNowTime()}`,
          shapeName: snap.shapeName,
          tier: snap.tier,
          rate: snap.rate,
          qty: snap.qty,
          freeBlocks: snap.freeBlocks || 0,
          discountAmount: snap.discountAmount || 0,
          offerCode: snap.referralCode || null,
          totalDelivered: snap.totalDelivered || snap.qty,
          total: snap.total,
          colorMix: snap.colorMix,
          speed: deliverSpeed,
          slotText,
          address: addr,
          pincode: pin || '813201',
          access: siteAccess,
          payment: payMode,
          customerName: name,
          customerPhone: phoneDigits,
          driverName: 'Ramesh Yadav',
          vehicle: 'Tractor Trolley · BR-08-4821',
          stageIndex: 0,
          truckProgress: 0.04,
          timestamps: [getNowTime(), 'Pending', 'Pending', 'Pending'],
          isDemo: false
        };
      }

      upsertLocalOrder(order);
      closeOverlay(deliverDrawer);
      openTracker(order.id, true);
    } catch (err) {
      errEl.textContent = err?.message || 'Order save nahi ho paya. Dobara try karein ya WhatsApp 9204621153 par bhejein.';
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = oldBtnText; }
    }
  });

  // =========================================================
  // 4. REAL LEAFLET DARK-MAP LIVE TRACKING + OWNER PIN CONSOLE
  // =========================================================
  const trackModal = $('trackModal');
  let activeOrderId = 'ATB-1042';
  let map = null;
  let completedLine = null;
  let haloLine = null;
  let vehicleMarker = null;
  let simRaf = null;
  let simActive = false;

  function haversine(a, b) {
    const R = 6371;
    const dLat = (b[0] - a[0]) * Math.PI / 180;
    const dLng = (b[1] - a[1]) * Math.PI / 180;
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  }

  const segLens = [];
  let totalRouteKm = 0;
  for (let i = 0; i < ROUTE_COORDS.length - 1; i++) {
    const d = haversine(ROUTE_COORDS[i], ROUTE_COORDS[i + 1]);
    segLens.push(d);
    totalRouteKm += d;
  }

  function sampleRoute(t) {
    const clamped = Math.max(0, Math.min(1, t));
    const targetDist = totalRouteKm * clamped;
    let acc = 0;
    const partial = [ROUTE_COORDS[0]];
    for (let i = 0; i < segLens.length; i++) {
      if (acc + segLens[i] >= targetDist) {
        const f = segLens[i] > 0 ? (targetDist - acc) / segLens[i] : 0;
        const a = ROUTE_COORDS[i];
        const b = ROUTE_COORDS[i + 1];
        const lat = a[0] + (b[0] - a[0]) * f;
        const lng = a[1] + (b[1] - a[1]) * f;
        const bearing = Math.atan2(b[1] - a[1], b[0] - a[0]) * (180 / Math.PI);
        partial.push([lat, lng]);
        return { point: [lat, lng], partial, bearing };
      }
      acc += segLens[i];
      partial.push(ROUTE_COORDS[i + 1]);
    }
    return { point: ROUTE_COORDS[ROUTE_COORDS.length - 1], partial: ROUTE_COORDS.slice(), bearing: 45 };
  }

  function initLeafletMap() {
    if (map || !window.L || !$('liveLeafletMap')) return;

    map = L.map('liveLeafletMap', {
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: true,
      fadeAnimation: true,
      zoomAnimation: true
    });

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16
    }).addTo(map);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16,
      opacity: 0.85
    }).addTo(map);

    L.polyline(ROUTE_COORDS, {
      color: '#162B49',
      weight: 3,
      opacity: 0.35,
      dashArray: '6, 9',
      lineCap: 'round'
    }).addTo(map);

    haloLine = L.polyline([ROUTE_COORDS[0]], {
      color: '#C86446',
      weight: 14,
      opacity: 0.22,
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(map);

    completedLine = L.polyline([ROUTE_COORDS[0]], {
      color: '#C86446',
      weight: 4,
      opacity: 0.98,
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(map);

    const plantIcon = L.divIcon({
      className: 'map-beacon-wrap',
      html: `<div class="beacon-plant"><span></span></div><div class="beacon-lbl">PIPRA · SULTANGANJ</div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
    L.marker(ROUTE_COORDS[0], { icon: plantIcon, interactive: false }).addTo(map);

    const destIcon = L.divIcon({
      className: 'map-beacon-wrap',
      html: `<div class="beacon-dest"><span></span><i></i></div><div class="beacon-lbl dest" id="leafletDestLbl">SITE</div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 13]
    });
    L.marker(ROUTE_COORDS[ROUTE_COORDS.length - 1], { icon: destIcon, interactive: false }).addTo(map);

    const puckIcon = L.divIcon({
      className: 'map-puck-wrap',
      html: `<div class="nav-puck" id="navPuckInner"><div class="nav-puck-ring"></div><div class="nav-puck-core"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 2L20 20L12 16L4 20L12 2Z"/></svg></div></div>`,
      iconSize: [38, 38],
      iconAnchor: [19, 19]
    });
    vehicleMarker = L.marker(ROUTE_COORDS[0], { icon: puckIcon, zIndexOffset: 500 }).addTo(map);

    fitRouteBounds();
  }

  function fitRouteBounds() {
    if (!map) return;
    const order = getOrderById(activeOrderId);
    const pts = ROUTE_COORDS.slice();
    if (order && Number.isFinite(order.driverLat) && Number.isFinite(order.driverLng)) {
      pts.push([order.driverLat, order.driverLng]);
    }
    map.fitBounds(L.latLngBounds(pts), { padding: [58, 58], maxZoom: 15, animate: true });
  }

  function positionVehicleAt(t, realLat = null, realLng = null) {
    if (!map || !vehicleMarker) return;
    if (Number.isFinite(realLat) && Number.isFinite(realLng) && !simActive) {
      vehicleMarker.setLatLng([realLat, realLng]);
      completedLine.setLatLngs([ROUTE_COORDS[0], [realLat, realLng]]);
      haloLine.setLatLngs([ROUTE_COORDS[0], [realLat, realLng]]);
      const distKm = haversine([realLat, realLng], ROUTE_COORDS[ROUTE_COORDS.length - 1]);
      const distEl = $('trkDistLabel');
      if (distEl) distEl.textContent = distKm < 0.15 ? 'Near site' : `${distKm.toFixed(1)} km (Live GPS)`;
      return;
    }
    const sample = sampleRoute(t);
    vehicleMarker.setLatLng(sample.point);
    completedLine.setLatLngs(sample.partial);
    haloLine.setLatLngs(sample.partial);
    const puck = document.getElementById('navPuckInner');
    if (puck) {
      const svg = puck.querySelector('svg');
      if (svg) svg.style.transform = `rotate(${sample.bearing.toFixed(1)}deg)`;
    }
    const kmLeft = Math.max(0, totalRouteKm * (1 - t));
    const etaMin = Math.max(1, Math.round(kmLeft * 6.5));
    const distEl = $('trkDistLabel');
    if (distEl) distEl.textContent = t >= 0.99 ? 'At location' : `${kmLeft.toFixed(1)} km away`;
    const etaEl = $('trkEtaBig');
    if (etaEl && simActive) etaEl.textContent = t >= 0.99 ? 'Arrived' : `${etaMin} min`;
  }

  function updateOrderMutLocal(id, updater) {
    const list = loadOrders();
    const idx = list.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    updater(list[idx]);
    saveOrders(list);
    liveOrdersCache[id] = list[idx];
    return list[idx];
  }

  function renderTracker(justPlaced = false) {
    const list = loadOrders();
    const order = getOrderById(activeOrderId) || list[0];
    if (!order) return;
    activeOrderId = order.id;

    const sel = $('trackOrderSelect');
    if (sel) {
      const merged = ownerPin && ownerOrdersCache.length ? ownerOrdersCache : list;
      sel.innerHTML = merged.map((o) => `<option value="${escHtml(o.id)}" ${o.id === order.id ? 'selected' : ''}>#${escHtml(o.id)} — ${escHtml(o.shapeName)} (${Number(o.qty || 0)} pcs)</option>`).join('');
    }

    const st = STAGES[order.stageIndex] || STAGES[0];
    $('trkId').textContent = `#${order.id}`;
    $('trkStatusBadge').textContent = st.label;
    $('trkStatusBadge').className = `trk-badge stage-${order.stageIndex}`;
    $('trkEtaBig').textContent = order.stageIndex === 3 ? 'Arrived' : st.eta;
    $('trkEtaSub').textContent = order.stageIndex === 3
      ? 'Blocks delivered safely at your site'
      : `${order.slotText} · ${order.address}`;
    $('trkBarFill').style.width = `${Math.max(6, Math.round(Number(order.truckProgress || 0.04) * 100))}%`;
    $('trkJustPlaced').classList.toggle('hidden', !justPlaced);

    const freeTxt = Number(order.freeBlocks || 0) > 0 ? ` (+${Number(order.freeBlocks)} FREE)` : '';
    const discTxt = Number(order.discountAmount || 0) > 0 ? ` · −₹${Number(order.discountAmount)} OFF` : '';
    $('trkItemLine').textContent = `${order.shapeName} (${order.colorMix})`;
    $('trkAmountLine').textContent = `${Number(order.qty || 0).toLocaleString('en-IN')} pcs${freeTxt} · ₹${Number(order.total || 0).toLocaleString('en-IN')}${discTxt}`;
    $('trkDriverName').textContent = order.driverName || 'Ramesh Yadav';
    $('trkVehicle').textContent = order.vehicle || 'Tractor Trolley · BR-08-4821';

    const destLbl = $('leafletDestLbl');
    if (destLbl) destLbl.textContent = String(order.address || 'SITE').slice(0, 16).toUpperCase();

    const waText = [
      `Namaste ABHI TILE & BLOCKS!`,
      `Mera Deliver Now order confirm karein:`,
      `• Order ID: #${order.id}`,
      `• Block: ${order.shapeName} (${order.colorMix})`,
      `• Qty: ${Number(order.qty || 0).toLocaleString('en-IN')} pcs × ₹${order.rate}${freeTxt}`,
      Number(order.discountAmount || 0) > 0 ? `• Offer Discount: −₹${Number(order.discountAmount)} ${order.offerCode ? `(Code: ${order.offerCode})` : '(First 15 Offer)'}` : null,
      `• Final Total: ₹${Number(order.total || 0).toLocaleString('en-IN')}`,
      `• Delivery: ${order.slotText}`,
      `• Address: ${order.address} (PIN: ${order.pincode})`,
      `• Site Access: ${order.access}`,
      `• Payment: ${order.payment}`,
      `• Customer: ${order.customerName} (${order.customerPhone})`
    ].filter(Boolean).join('\n');
    $('trkWaSendBtn').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText)}`;
    $('trkDriverWa').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Order #${order.id} delivery update chahiye.`)}`;

    $('trkTimeline').innerHTML = STAGES.map((s, i) => {
      const cls = i < order.stageIndex ? 'done' : (i === order.stageIndex ? 'active' : 'pending');
      return `
        <div class="tl-step ${cls}">
          <span class="tl-dot"></span>
          <div class="tl-content">
            <strong>${escHtml(s.label)}</strong>
            <small>${escHtml(s.sub)}</small>
          </div>
          <span class="tl-time">${escHtml(order.timestamps?.[i] || (i <= order.stageIndex ? 'Live' : '—'))}</span>
        </div>
      `;
    }).join('');

    document.querySelectorAll('.owner-stage-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.stage) === order.stageIndex);
    });

    positionVehicleAt(Number(order.truckProgress || 0.04), order.driverLat, order.driverLng);
  }

  async function refreshTrackedOrder() {
    if (!apiEnabled || !activeOrderId || simActive) return;
    const savedKeys = loadTrackKeys();
    const phone4 = activeTrackPhone4 || savedKeys[activeOrderId] || '';
    try {
      const qs = new URLSearchParams({ code: activeOrderId });
      if (phone4) qs.set('phone', phone4);
      const data = await apiFetch(`/api/orders?${qs.toString()}`);
      if (data?.order) {
        upsertLocalOrder(data.order);
        renderTracker(false);
      }
    } catch {}
  }

  function stopPolling() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  }
  function startPolling() {
    stopPolling();
    if (!apiEnabled) return;
    refreshTrackedOrder();
    pollTimer = setInterval(refreshTrackedOrder, 5000);
  }

  function openTracker(orderId, justPlaced = false) {
    if (orderId) activeOrderId = String(orderId).toUpperCase().replace(/^#/, '');
    else activeOrderId = loadOrders()[0]?.id || 'ATB-1042';
    openOverlay(trackModal);
    initLeafletMap();
    renderTracker(justPlaced);
    syncOwnerPanelUI();
    startPolling();
    const sidePane = $('trackerSidePane');
    if (sidePane) sidePane.scrollTop = 0;
    setTimeout(() => {
      if (map) {
        map.invalidateSize();
        fitRouteBounds();
      }
    }, 260);
  }
  window.openTracker = openTracker;

  document.querySelectorAll('[data-open-track]').forEach((btn) => btn.addEventListener('click', () => openTracker()));
  $('closeTrackModal')?.addEventListener('click', () => { stopSim(); stopPolling(); stopDriverGps(); closeOverlay(trackModal); });
  trackModal?.addEventListener('click', (e) => { if (e.target === trackModal) { stopSim(); stopPolling(); stopDriverGps(); closeOverlay(trackModal); } });
  $('recenterMapBtn')?.addEventListener('click', fitRouteBounds);

  // Customer Order ID Lookup Form
  $('trkLookupForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msgEl = $('trkLookupMsg');
    const code = ($('trkSearchCode')?.value || '').trim().toUpperCase().replace(/^#/, '');
    const phone4 = ($('trkSearchPhone4')?.value || '').replace(/\D/g, '').slice(-4);
    if (!code) {
      msgEl.textContent = 'Order ID daalein (e.g. ATB-1042).';
      return;
    }
    msgEl.textContent = '';
    if (!apiEnabled) {
      activeOrderId = code;
      renderTracker(false);
      return;
    }
    try {
      const qs = new URLSearchParams({ code });
      if (phone4) qs.set('phone', phone4);
      const res = await apiFetch(`/api/orders?${qs.toString()}`);
      if (res?.order) {
        activeOrderId = res.order.id;
        activeTrackPhone4 = phone4;
        if (phone4) saveTrackKey(res.order.id, phone4);
        upsertLocalOrder(res.order);
        renderTracker(false);
        fitRouteBounds();
        msgEl.textContent = '';
      }
    } catch (err) {
      msgEl.textContent = err?.message || 'Order nahi mila.';
    }
  });

  $('trackOrderSelect')?.addEventListener('change', (e) => {
    activeOrderId = e.target.value;
    activeTrackPhone4 = loadTrackKeys()[activeOrderId] || '';
    stopSim();
    renderTracker(false);
    fitRouteBounds();
    refreshTrackedOrder();
  });

  document.querySelectorAll('.trk-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.trk-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const mode = tab.dataset.mode;
      $('trkCustomerPane')?.classList.toggle('hidden', mode !== 'customer');
      $('trkOwnerPane')?.classList.toggle('hidden', mode !== 'owner');
      if (mode === 'owner') syncOwnerPanelUI();
    });
  });

  // ---------------- Owner / Driver Live PIN Console ----------------
  async function fetchOwnerData() {
    if (!ownerPin || !apiEnabled) return false;
    const data = await apiFetch('/api/owner', {
      method: 'POST',
      headers: { 'x-owner-pin': ownerPin },
      body: { action: 'list' }
    });
    ownerOrdersCache = data.orders || [];
    ownerLeadsCache = data.leads || [];
    ownerOrdersCache.forEach(upsertLocalOrder);
    renderOwnerLists();
    renderTracker(false);
    return true;
  }

  function renderOwnerLists() {
    const sel = $('ownerOrderSelect');
    if (sel) {
      const list = ownerOrdersCache.length ? ownerOrdersCache : loadOrders();
      sel.innerHTML = list.map((o) => `<option value="${escHtml(o.id)}" ${o.id === activeOrderId ? 'selected' : ''}>#${escHtml(o.id)} · ${escHtml(o.customerName)} (${Number(o.qty || 0)} pcs)</option>`).join('');
    }
    const countEl = $('ownerLeadsCount');
    if (countEl) countEl.textContent = String(ownerLeadsCache.length);
    const box = $('ownerLeadsList');
    if (!box) return;
    if (!ownerLeadsCache.length) {
      box.innerHTML = '<small style="color:var(--text-muted)">Abhi koi Rate-Lock lead nahi aayi hai.</small>';
      return;
    }
    box.innerHTML = ownerLeadsCache.slice(0, 20).map((l) => {
      const wa = `https://wa.me/91${encodeURIComponent(String(l.phone || '').slice(-10))}?text=${encodeURIComponent(`Namaste ${l.name || ''}, Abhi Tile and Blocks se call back (${l.shapeName || 'Paver Block'}).`)}`;
      return `
        <div class="lead-card">
          <div class="lead-card-top">
            <strong>${escHtml(l.name)} · ${escHtml(l.phone)}</strong>
            <span class="lead-status-pill ${escHtml(l.status)}">${escHtml(l.status)}</span>
          </div>
          <small>${escHtml(l.shapeName || 'General')} · ${l.qty ? `${Number(l.qty).toLocaleString('en-IN')} pcs` : ''} ${l.estimatedTotal ? `· ₹${Number(l.estimatedTotal).toLocaleString('en-IN')}` : ''} · ${escHtml(l.location || '813201')}</small>
          <div class="lead-actions">
            <a href="tel:+91${escHtml(String(l.phone || '').slice(-10))}">Call</a>
            <a href="${wa}" target="_blank" rel="noopener" class="wa">WhatsApp</a>
            ${l.status === 'new' ? `<button type="button" data-lead-done="${escHtml(l.id)}">Mark Contacted</button>` : ''}
          </div>
        </div>
      `;
    }).join('');
    box.querySelectorAll('[data-lead-done]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await apiFetch('/api/owner', {
            method: 'POST',
            headers: { 'x-owner-pin': ownerPin },
            body: { action: 'update_lead_status', leadId: btn.dataset.leadDone, status: 'contacted' }
          });
          fetchOwnerData();
        } catch {}
      });
    });
  }

  function syncOwnerPanelUI() {
    const gate = $('ownerPinGate');
    const controls = $('ownerControls');
    if (!apiEnabled) {
      gate?.classList.add('hidden');
      controls?.classList.remove('hidden');
      renderOwnerLists();
      return;
    }
    if (ownerPin) {
      gate?.classList.add('hidden');
      controls?.classList.remove('hidden');
      fetchOwnerData().catch(() => {
        ownerPin = '';
        sessionStorage.removeItem(STORAGE_OWNER_PIN);
        gate?.classList.remove('hidden');
        controls?.classList.add('hidden');
      });
    } else {
      gate?.classList.remove('hidden');
      controls?.classList.add('hidden');
    }
  }

  $('ownerPinForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = $('ownerPinErr');
    const val = ($('ownerPinInput')?.value || '').trim();
    if (!val) { errEl.textContent = 'Owner PIN daalein.'; return; }
    errEl.textContent = '';
    ownerPin = val;
    try {
      await fetchOwnerData();
      sessionStorage.setItem(STORAGE_OWNER_PIN, ownerPin);
      $('ownerPinInput').value = '';
      syncOwnerPanelUI();
    } catch (err) {
      ownerPin = '';
      sessionStorage.removeItem(STORAGE_OWNER_PIN);
      errEl.textContent = err?.status === 401 ? 'Galat PIN. Dobara check karein.' : 'Owner panel load nahi ho paya.';
    }
  });

  $('ownerLockBtn')?.addEventListener('click', () => {
    ownerPin = '';
    sessionStorage.removeItem(STORAGE_OWNER_PIN);
    stopDriverGps();
    syncOwnerPanelUI();
  });

  $('ownerRefreshBtn')?.addEventListener('click', () => { fetchOwnerData().catch(() => {}); });

  $('ownerOrderSelect')?.addEventListener('change', (e) => {
    activeOrderId = e.target.value;
    renderTracker(false);
    fitRouteBounds();
  });

  document.querySelectorAll('.owner-stage-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      stopSim();
      const stIdx = Number(btn.dataset.stage);
      const st = STAGES[stIdx];
      if (apiEnabled && ownerPin) {
        try {
          const res = await apiFetch('/api/owner', {
            method: 'POST',
            headers: { 'x-owner-pin': ownerPin },
            body: { action: 'update_stage', orderCode: activeOrderId, stageIndex: stIdx }
          });
          if (res?.order) {
            upsertLocalOrder(res.order);
            const idx = ownerOrdersCache.findIndex((o) => o.id === res.order.id);
            if (idx >= 0) ownerOrdersCache[idx] = res.order;
            renderTracker(false);
            return;
          }
        } catch (err) {
          alert(err?.message || 'Stage update fail hua.');
          return;
        }
      }
      updateOrderMutLocal(activeOrderId, (o) => {
        o.stageIndex = stIdx;
        o.truckProgress = st.progress;
        if (!Array.isArray(o.timestamps)) o.timestamps = ['—', '—', '—', '—'];
        for (let i = 0; i <= stIdx; i++) {
          if (!o.timestamps[i] || o.timestamps[i] === 'Pending' || o.timestamps[i] === '—') o.timestamps[i] = getNowTime();
        }
      });
      renderTracker(false);
    });
  });

  // Live Driver Phone GPS (continuous watchPosition -> Supabase)
  function stopDriverGps() {
    if (gpsWatchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(gpsWatchId);
      gpsWatchId = null;
    }
    const btn = $('driverRealGpsBtn');
    if (btn) btn.textContent = 'Start Live GPS Sharing';
  }

  $('driverRealGpsBtn')?.addEventListener('click', () => {
    const out = $('driverGpsOut');
    const btn = $('driverRealGpsBtn');
    if (gpsWatchId !== null) {
      stopDriverGps();
      if (out) out.textContent = 'Live GPS sharing band kar di gayi.';
      return;
    }
    if (!navigator.geolocation) {
      out.textContent = 'Is browser mein GPS supported nahi hai.';
      return;
    }
    out.textContent = 'GPS location li ja rahi hai...';
    btn.textContent = 'Stop Live GPS Sharing';
    gpsWatchId = navigator.geolocation.watchPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        if (map) map.flyTo([lat, lng], 15, { duration: 1.0 });
        const now = Date.now();
        if (apiEnabled && ownerPin && now - lastGpsSentAt >= 4500) {
          lastGpsSentAt = now;
          try {
            const res = await apiFetch('/api/owner', {
              method: 'POST',
              headers: { 'x-owner-pin': ownerPin },
              body: { action: 'update_gps', orderCode: activeOrderId, lat, lng }
            });
            if (res?.order) {
              upsertLocalOrder(res.order);
              renderTracker(false);
            }
            out.textContent = `Live GPS Broadcasting (#${activeOrderId}): ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
          } catch {
            out.textContent = `GPS mila (${lat.toFixed(4)}, ${lng.toFixed(4)}) par sync fail hua.`;
          }
        } else if (!apiEnabled) {
          out.textContent = `Local GPS Preview: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        }
      },
      () => {
        stopDriverGps();
        out.textContent = 'GPS permission denied ya unavailable. Simulate Live GPS try karein.';
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
  });

  // Silky 60fps Live GPS Simulation via requestAnimationFrame
  function stopSim() {
    simActive = false;
    if (simRaf) { cancelAnimationFrame(simRaf); simRaf = null; }
    const btn = $('simGpsBtn');
    if (btn) btn.querySelector('span').textContent = 'Simulate Live GPS';
  }

  $('simGpsBtn')?.addEventListener('click', () => {
    if (simActive) { stopSim(); return; }
    simActive = true;
    const btn = $('simGpsBtn');
    if (btn) btn.querySelector('span').textContent = 'Pause Simulation';

    const order = getOrderById(activeOrderId);
    const startProg = (order && Number(order.truckProgress) < 0.96) ? Math.max(0.08, Number(order.truckProgress)) : 0.08;
    const startTime = performance.now();
    const durationMs = 11000 * (1 - startProg);

    function step(now) {
      if (!simActive) return;
      const frac = Math.min(1, (now - startTime) / Math.max(1200, durationMs));
      const p = startProg + (1 - startProg) * frac;
      positionVehicleAt(p);
      $('trkBarFill').style.width = `${Math.round(p * 100)}%`;

      if (frac >= 1) {
        stopSim();
        const b = $('simGpsBtn');
        if (b) b.querySelector('span').textContent = 'Replay Live GPS';
        positionVehicleAt(1);
        return;
      }
      simRaf = requestAnimationFrame(step);
    }
    simRaf = requestAnimationFrame(step);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeOverlay(loginModal);
      closeOverlay(deliverDrawer);
      stopSim();
      stopPolling();
      stopDriverGps();
      closeOverlay(trackModal);
    }
  });

  // ---------------- Embedded Plant Mini-Map (Village Pipra, Sultanganj, 813201) ----------------
  function initPlantMiniMap() {
    const el = document.getElementById('plantMiniMap');
    if (!el || !window.L) return;
    const pmap = L.map(el, {
      center: PLANT_COORD,
      zoom: 12,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false
    });
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16
    }).addTo(pmap);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16,
      opacity: 0.88
    }).addTo(pmap);
    L.circle(PLANT_COORD, {
      radius: 4500,
      color: '#C86446',
      weight: 2,
      opacity: 0.65,
      fillColor: '#C86446',
      fillOpacity: 0.1
    }).addTo(pmap);
    L.marker(PLANT_COORD, {
      icon: L.divIcon({
        className: 'map-beacon-wrap',
        html: `<div class="beacon-plant"><span></span></div><div class="beacon-lbl">ABHI PLANT · PIPRA</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      })
    }).addTo(pmap);
  }

  $('copyAddrBtn')?.addEventListener('click', async () => {
    const btn = $('copyAddrBtn');
    const addr = 'ABHI TILE & BLOCKS, Village Pipra, Post Karharia, P.S. Bath, Sultanganj, Bhagalpur, Bihar - 813201 | Phone/WhatsApp: 9204621153';
    try {
      await navigator.clipboard.writeText(addr);
      if (btn) { btn.textContent = 'Address Copied'; setTimeout(() => { btn.textContent = 'Copy Full Address'; }, 2000); }
    } catch {}
  });

  renderAuthUI();
  initBackend();
  setTimeout(initPlantMiniMap, 200);
})();
