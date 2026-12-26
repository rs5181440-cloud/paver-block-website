/* =========================================================
   ABHI TILE AND BLOCKS — Marketplace Engine v2
   • Apple Liquid-Glass Login (Mobile OTP / Google / Apple — Demo)
   • Deliver Now & Scheduled Checkout -> Order ID + WhatsApp
   • REAL Interactive Dark Map Live Tracker (Leaflet + CartoDB Dark)
   ========================================================= */

(function () {
  const WHATSAPP = '919204621153';
  const STORAGE_USER = 'abhi_demo_user_v1';
  const STORAGE_ORDERS = 'abhi_demo_orders_v2';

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
      shapeName: '3D Hexagon',
      tier: 'DESIGNER',
      rate: 30,
      qty: 600,
      total: 18000,
      colorMix: '3-Color Mix',
      speed: 'express',
      slotText: 'Deliver Now (Same-Day)',
      address: 'Asarganj Market, 813201',
      pincode: '813201',
      access: 'Tractor / Pickup',
      payment: '20% Advance + Balance on Unloading',
      customerName: 'Demo Order',
      customerPhone: '9204621153',
      driverName: 'Ramesh Yadav',
      vehicle: 'Tractor Trolley · BR-08-4821',
      stageIndex: 2,
      truckProgress: 0.58,
      timestamps: ['07:42 AM', '07:55 AM', '08:08 AM', 'Pending']
    }
  ];

  const $ = (id) => document.getElementById(id);

  function loadUser() {
    try { return JSON.parse(localStorage.getItem(STORAGE_USER) || 'null'); } catch { return null; }
  }
  function saveUser(u) {
    if (u) localStorage.setItem(STORAGE_USER, JSON.stringify(u));
    else localStorage.removeItem(STORAGE_USER);
    renderAuthUI();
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
  function getNowTime() {
    return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  function getCalcSnapshot() {
    const name = ($('sumName')?.textContent || 'I-Shape Paver').trim();
    const rateNum = parseInt(($('sumRate')?.textContent || '25').replace(/[^0-9]/g, ''), 10) || 25;
    const qtyNum = parseInt(($('sumQty')?.textContent || '500').replace(/[^0-9]/g, ''), 10) || 500;
    const color = ($('sumColor')?.textContent || 'Red + Grey').trim();
    const tier = ($('sumTier')?.textContent || 'SIMPLE').trim();
    const img = $('sumImg')?.getAttribute('src') || 'assets/images/shape-ishape.jpg';
    const custName = ($('custName')?.value || '').trim();
    const custLoc = ($('custLocation')?.value || '').trim();
    return { shapeName: name, rate: rateNum, qty: qtyNum, total: rateNum * qtyNum, colorMix: color, tier, img, custName, custLoc };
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

  // =========================================================
  // 1. APPLE-GLASS LOGIN
  // =========================================================
  const loginModal = $('loginModal');
  const authNavBtn = $('authNavBtn');
  const authStepMain = $('authStepMain');
  const authStepOtp = $('authStepOtp');
  const authStepProfile = $('authStepProfile');
  let pendingPhone = '';

  function renderAuthUI() {
    const user = loadUser();
    if (!authNavBtn) return;
    if (user) {
      const initial = (user.name || user.phone || 'U').trim().charAt(0).toUpperCase();
      authNavBtn.innerHTML = `<span class="nav-avatar">${initial}</span><span class="nav-auth-lbl">${(user.name || 'Account').split(' ')[0]}</span>`;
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

  function openLoginModal() {
    const user = loadUser();
    if (user) {
      $('profName').textContent = user.name || 'Customer';
      $('profMeta').textContent = user.method === 'mobile'
        ? `+91 ${user.phone} · Mobile OTP`
        : `${user.email || ''} · ${user.method === 'google' ? 'Google' : 'Apple ID'}`;
      $('profAvatar').textContent = (user.name || 'U').charAt(0).toUpperCase();
      renderProfileOrders();
      showAuthStep('profile');
    } else {
      showAuthStep('main');
    }
    openOverlay(loginModal);
  }

  function renderProfileOrders() {
    const box = $('profOrdersList');
    if (!box) return;
    const orders = loadOrders();
    box.innerHTML = orders.slice(0, 4).map(o => `
      <button type="button" class="prof-order-item" data-track-id="${o.id}">
        <div>
          <strong>#${o.id} · ${o.shapeName}</strong>
          <small>${o.qty.toLocaleString('en-IN')} pcs · ₹${o.total.toLocaleString('en-IN')}</small>
        </div>
        <span class="mini-status-pill">${STAGES[o.stageIndex]?.label || 'Confirmed'} →</span>
      </button>
    `).join('');
    box.querySelectorAll('[data-track-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeOverlay(loginModal);
        openTracker(btn.dataset.trackId);
      });
    });
  }

  authNavBtn?.addEventListener('click', openLoginModal);
  $('closeLoginModal')?.addEventListener('click', () => closeOverlay(loginModal));
  loginModal?.addEventListener('click', (e) => { if (e.target === loginModal) closeOverlay(loginModal); });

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
    $('otpSentPhone').textContent = `+91 ${pendingPhone}`;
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
  $('verifyOtpBtn')?.addEventListener('click', () => {
    const code = Array.from(otpBoxes).map(b => b.value).join('');
    if (code.length < 6) {
      $('otpError').textContent = '6-digit demo OTP (123456) daalein.';
      return;
    }
    $('otpError').textContent = '';
    saveUser({ name: 'Abhi Buyer', phone: pendingPhone, method: 'mobile' });
    openLoginModal();
  });
  $('backToAuthMain')?.addEventListener('click', () => showAuthStep('main'));
  $('googleLoginBtn')?.addEventListener('click', () => {
    saveUser({ name: 'Aarav Sharma', email: 'aarav.demo@gmail.com', method: 'google' });
    openLoginModal();
  });
  $('appleLoginBtn')?.addEventListener('click', () => {
    saveUser({ name: 'Vikram Singh', email: 'vikram.demo@icloud.com', method: 'apple' });
    openLoginModal();
  });
  $('logoutBtn')?.addEventListener('click', () => {
    saveUser(null);
    showAuthStep('main');
  });

  // =========================================================
  // 2. DELIVER NOW / SCHEDULE CHECKOUT DRAWER
  // =========================================================
  const deliverDrawer = $('deliverDrawer');
  let deliverSpeed = 'express';
  let siteAccess = 'Tractor / Pickup';
  let payMode = 'COD / UPI on Unloading';

  function syncDeliverSummary() {
    const snap = getCalcSnapshot();
    $('delPreviewImg').src = snap.img;
    $('delShapeName').textContent = snap.shapeName;
    $('delQtyRate').textContent = `${snap.qty.toLocaleString('en-IN')} pcs × ₹${snap.rate}`;
    $('delColor').textContent = snap.colorMix;
    $('delTotal').textContent = `₹${snap.total.toLocaleString('en-IN')}`;
    const user = loadUser();
    if ($('delName') && !$('delName').value) $('delName').value = snap.custName || user?.name || '';
    if ($('delPhone') && !$('delPhone').value && user?.phone) $('delPhone').value = user.phone;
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

  document.querySelectorAll('[data-open-deliver]').forEach(btn => btn.addEventListener('click', openDeliverDrawer));
  $('closeDeliverDrawer')?.addEventListener('click', () => closeOverlay(deliverDrawer));
  deliverDrawer?.addEventListener('click', (e) => { if (e.target === deliverDrawer) closeOverlay(deliverDrawer); });

  document.querySelectorAll('.del-speed-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.del-speed-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      deliverSpeed = card.dataset.speed;
      $('scheduleFields')?.classList.toggle('hidden', deliverSpeed !== 'schedule');
    });
  });
  document.querySelectorAll('.access-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.access-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      siteAccess = chip.dataset.access;
    });
  });
  document.querySelectorAll('.pay-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.pay-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      payMode = chip.dataset.pay;
    });
  });

  const dateInp = $('delDate');
  if (dateInp) dateInp.value = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  $('placeOrderForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const snap = getCalcSnapshot();
    const name = ($('delName')?.value || 'Customer').trim();
    const phone = ($('delPhone')?.value || '').trim();
    const addr = ($('delAddress')?.value || '').trim();
    const pin = ($('delPincode')?.value || '').trim();
    if (!addr || !phone) {
      $('delError').textContent = 'Kripya mobile number aur delivery address/gali daalein.';
      return;
    }
    $('delError').textContent = '';

    const orderId = `ATB-${Math.floor(1050 + Math.random() * 8900)}`;
    const slotText = deliverSpeed === 'express'
      ? 'Deliver Now (Same-Day / Express)'
      : `${$('delDate')?.value || 'Tomorrow'} · ${$('delSlot')?.value || 'Morning (8–11 AM)'}`;

    const order = {
      id: orderId,
      createdAt: `Today, ${getNowTime()}`,
      shapeName: snap.shapeName,
      tier: snap.tier,
      rate: snap.rate,
      qty: snap.qty,
      total: snap.total,
      colorMix: snap.colorMix,
      speed: deliverSpeed,
      slotText,
      address: addr,
      pincode: pin || '—',
      access: siteAccess,
      payment: payMode,
      customerName: name,
      customerPhone: phone,
      driverName: 'Ramesh Yadav',
      vehicle: 'Tractor Trolley · JH-01-4821',
      stageIndex: 0,
      truckProgress: 0.04,
      timestamps: [getNowTime(), 'Pending', 'Pending', 'Pending']
    };

    const list = loadOrders();
    list.unshift(order);
    saveOrders(list);
    closeOverlay(deliverDrawer);
    openTracker(order.id, true);
  });

  // =========================================================
  // 3. REAL LEAFLET DARK-MAP LIVE TRACKING (Uber Black Style)
  // =========================================================
  const trackModal = $('trackModal');
  let activeOrderId = 'ATB-1042';
  let map = null;
  let completedLine = null;
  let haloLine = null;
  let vehicleMarker = null;
  let simRaf = null;
  let simActive = false;

  // Compute cumulative distances along ROUTE_COORDS for silky interpolation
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

    // Clean zero-API-key ArcGIS World Dark Gray Canvas (Uber Black aesthetic, zero watermarks!)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16
    }).addTo(map);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16,
      opacity: 0.72
    }).addTo(map);

    // Subtle dashed upcoming route
    L.polyline(ROUTE_COORDS, {
      color: '#ECEAE4',
      weight: 3,
      opacity: 0.25,
      dashArray: '6, 9',
      lineCap: 'round'
    }).addTo(map);

    // Ambient orange glow halo behind active route
    haloLine = L.polyline([ROUTE_COORDS[0]], {
      color: '#FF7034',
      weight: 14,
      opacity: 0.22,
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(map);

    // Razor-sharp active orange completed route
    completedLine = L.polyline([ROUTE_COORDS[0]], {
      color: '#FF7A3D',
      weight: 4,
      opacity: 0.98,
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(map);

    // Origin beacon: Abhi Plant
    const plantIcon = L.divIcon({
      className: 'map-beacon-wrap',
      html: `<div class="beacon-plant"><span></span></div><div class="beacon-lbl">PIPRA · 813201</div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
    L.marker(ROUTE_COORDS[0], { icon: plantIcon, interactive: false }).addTo(map);

    // Destination beacon: Customer Site
    const destIcon = L.divIcon({
      className: 'map-beacon-wrap',
      html: `<div class="beacon-dest"><span></span><i></i></div><div class="beacon-lbl dest" id="leafletDestLbl">SITE</div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 13]
    });
    L.marker(ROUTE_COORDS[ROUTE_COORDS.length - 1], { icon: destIcon, interactive: false }).addTo(map);

    // Minimalist Apple Find-My / Uber Black precision puck (NO cartoon truck!)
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
    map.fitBounds(L.latLngBounds(ROUTE_COORDS), { padding: [58, 58], maxZoom: 15, animate: true });
  }

  function positionVehicleAt(t) {
    const sample = sampleRoute(t);
    if (!map || !vehicleMarker) return;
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

  function updateOrderMut(id, updater) {
    const list = loadOrders();
    const idx = list.findIndex(o => o.id === id);
    if (idx === -1) return null;
    updater(list[idx]);
    saveOrders(list);
    return list[idx];
  }

  function renderTracker(justPlaced = false) {
    const list = loadOrders();
    const order = list.find(o => o.id === activeOrderId) || list[0];
    if (!order) return;
    activeOrderId = order.id;

    const sel = $('trackOrderSelect');
    if (sel) {
      sel.innerHTML = list.map(o => `<option value="${o.id}" ${o.id === order.id ? 'selected' : ''}>#${o.id} — ${o.shapeName} (${o.qty} pcs)</option>`).join('');
    }

    const st = STAGES[order.stageIndex] || STAGES[0];
    $('trkId').textContent = `#${order.id}`;
    $('trkStatusBadge').textContent = st.label;
    $('trkStatusBadge').className = `trk-badge stage-${order.stageIndex}`;
    $('trkEtaBig').textContent = order.stageIndex === 3 ? 'Arrived' : st.eta;
    $('trkEtaSub').textContent = order.stageIndex === 3
      ? 'Blocks delivered safely at your site'
      : `${order.slotText} · ${order.address}`;
    $('trkBarFill').style.width = `${Math.max(6, Math.round(order.truckProgress * 100))}%`;
    $('trkJustPlaced').classList.toggle('hidden', !justPlaced);

    $('trkItemLine').textContent = `${order.shapeName} (${order.colorMix})`;
    $('trkAmountLine').textContent = `${order.qty.toLocaleString('en-IN')} pcs · ₹${order.total.toLocaleString('en-IN')}`;
    $('trkDriverName').textContent = order.driverName;
    $('trkVehicle').textContent = order.vehicle;

    const destLbl = $('leafletDestLbl');
    if (destLbl) destLbl.textContent = (order.address || 'SITE').slice(0, 16).toUpperCase();

    const waText = [
      `Namaste Abhi Tile and Blocks!`,
      `Mera Deliver Now order confirm karein:`,
      `• Order ID: #${order.id}`,
      `• Block: ${order.shapeName} (${order.colorMix})`,
      `• Qty: ${order.qty.toLocaleString('en-IN')} pcs × ₹${order.rate} = ₹${order.total.toLocaleString('en-IN')}`,
      `• Delivery: ${order.slotText}`,
      `• Address: ${order.address} (PIN: ${order.pincode})`,
      `• Site Access: ${order.access}`,
      `• Payment: ${order.payment}`,
      `• Customer: ${order.customerName} (${order.customerPhone})`
    ].join('\n');
    $('trkWaSendBtn').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText)}`;
    $('trkDriverWa').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Order #${order.id} delivery update chahiye.`)}`;

    $('trkTimeline').innerHTML = STAGES.map((s, i) => {
      const cls = i < order.stageIndex ? 'done' : (i === order.stageIndex ? 'active' : 'pending');
      return `
        <div class="tl-step ${cls}">
          <span class="tl-dot"></span>
          <div class="tl-content">
            <strong>${s.label}</strong>
            <small>${s.sub}</small>
          </div>
          <span class="tl-time">${order.timestamps?.[i] || (i <= order.stageIndex ? 'Live' : '—')}</span>
        </div>
      `;
    }).join('');

    document.querySelectorAll('.owner-stage-btn').forEach(b => {
      b.classList.toggle('active', Number(b.dataset.stage) === order.stageIndex);
    });

    positionVehicleAt(order.truckProgress);
  }

  function openTracker(orderId, justPlaced = false) {
    if (orderId) activeOrderId = orderId;
    else activeOrderId = loadOrders()[0]?.id || 'ATB-1042';
    openOverlay(trackModal);
    initLeafletMap();
    renderTracker(justPlaced);
    // Reset side scroll to top cleanly & ensure Leaflet fills container crisply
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

  document.querySelectorAll('[data-open-track]').forEach(btn => btn.addEventListener('click', () => openTracker()));
  $('closeTrackModal')?.addEventListener('click', () => { stopSim(); closeOverlay(trackModal); });
  trackModal?.addEventListener('click', (e) => { if (e.target === trackModal) { stopSim(); closeOverlay(trackModal); } });
  $('recenterMapBtn')?.addEventListener('click', fitRouteBounds);

  $('trackOrderSelect')?.addEventListener('change', (e) => {
    activeOrderId = e.target.value;
    stopSim();
    renderTracker(false);
    fitRouteBounds();
  });

  document.querySelectorAll('.trk-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.trk-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const mode = tab.dataset.mode;
      $('trkCustomerPane')?.classList.toggle('hidden', mode !== 'customer');
      $('trkOwnerPane')?.classList.toggle('hidden', mode !== 'owner');
    });
  });

  document.querySelectorAll('.owner-stage-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      stopSim();
      const stIdx = Number(btn.dataset.stage);
      const st = STAGES[stIdx];
      updateOrderMut(activeOrderId, (o) => {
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

    const order = loadOrders().find(o => o.id === activeOrderId);
    let startProg = (order && order.truckProgress < 0.96) ? Math.max(0.08, order.truckProgress) : 0.08;
    updateOrderMut(activeOrderId, (o) => {
      o.stageIndex = 2;
      o.truckProgress = startProg;
      if (Array.isArray(o.timestamps) && startProg <= 0.1) o.timestamps[3] = 'Pending';
    });
    renderTracker(false);

    const startTime = performance.now();
    const durationMs = 11000 * (1 - startProg);

    function step(now) {
      if (!simActive) return;
      const frac = Math.min(1, (now - startTime) / Math.max(1200, durationMs));
      const p = startProg + (1 - startProg) * frac;
      positionVehicleAt(p);
      $('trkBarFill').style.width = `${Math.round(p * 100)}%`;

      if (frac >= 1) {
        updateOrderMut(activeOrderId, (o) => {
          o.stageIndex = 3;
          o.truckProgress = 1;
          o.timestamps[3] = getNowTime();
        });
        stopSim();
        const b = $('simGpsBtn');
        if (b) b.querySelector('span').textContent = 'Replay Live GPS';
        renderTracker(false);
        return;
      }
      simRaf = requestAnimationFrame(step);
    }
    simRaf = requestAnimationFrame(step);
  });

  $('driverRealGpsBtn')?.addEventListener('click', () => {
    const out = $('driverGpsOut');
    if (!navigator.geolocation) {
      out.textContent = 'Is browser mein GPS supported nahi hai.';
      return;
    }
    out.textContent = 'GPS location li ja rahi hai...';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        out.textContent = `Live GPS Connected: ${lat.toFixed(5)}, ${lng.toFixed(5)} (Map centered on your real position!)`;
        if (map) map.flyTo([lat, lng], 15, { duration: 1.2 });
      },
      () => {
        out.textContent = 'GPS permission denied ya unavailable. Simulate Live GPS try karein.';
      },
      { timeout: 6000 }
    );
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeOverlay(loginModal);
      closeOverlay(deliverDrawer);
      stopSim();
      closeOverlay(trackModal);
    }
  });

  // ---------------- Embedded Plant Mini-Map (Village Pipra, 813201) ----------------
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
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16
    }).addTo(pmap);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16,
      opacity: 0.78
    }).addTo(pmap);
    L.circle(PLANT_COORD, {
      radius: 4500,
      color: '#FF7034',
      weight: 1.5,
      opacity: 0.5,
      fillColor: '#FF7034',
      fillOpacity: 0.08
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
    const addr = 'Abhi Tile and Blocks, Village Pipra, Asarganj Area, PIN 813201, Bihar | Phone/WhatsApp: +91 92046 21153';
    try {
      await navigator.clipboard.writeText(addr);
      if (btn) { btn.textContent = 'Address Copied'; setTimeout(() => { btn.textContent = 'Copy Full Address'; }, 2000); }
    } catch {}
  });

  renderAuthUI();
  setTimeout(initPlantMiniMap, 200);
})();
