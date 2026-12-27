/* =========================================================
   ABHI TILE AND BLOCKS — Interactive Paver Showcase Engine
   WhatsApp: +91 92046 21153 · Rates: ₹25 Simple / ₹28–30 Designer
   ========================================================= */

const WHATSAPP_NUMBER = '919204621153';

const PAVER_DATA = [
  {
    id: 'ishape',
    index: '01',
    name: 'I-Shape',
    subtitle: 'Classic Dumble Interlock',
    tier: 'simple',
    tierLabel: 'SIMPLE',
    rate: 25,
    thickness: '60mm / 80mm',
    bestFor: 'Gali, Road & Heavy Parking',
    finish: 'Matte Chamfered Edge',
    strength: 'High Load Interlock',
    tagline: 'Gaon aur colony ki gali ke liye India ka sabse popular I-Shape (Dumble) block. Heavy gaadi par bhi nahi khisakta.',
    taglineHi: 'गाँव और कॉलोनी की गली के लिए सबसे पॉपुलर I-Shape (डंबल) ब्लॉक। भारी गाड़ी पर भी नहीं खिसकता।',
    shapeImg: 'assets/images/shape-ishape.jpg',
    laidImg: 'assets/images/design-ishape.jpg',
    colors: ['Concrete Grey', 'Terracotta Red', 'Yellow'],
    approxPcsSqft: 1.8
  },
  {
    id: 'zigzag',
    index: '02',
    name: 'Zig-Zag',
    subtitle: 'Unipaver Heavy Interlock',
    tier: 'simple',
    tierLabel: 'SIMPLE',
    rate: 25,
    thickness: '60mm / 80mm',
    bestFor: 'Colony Road, Street & Driveway',
    finish: 'Beveled Wave Interlock',
    strength: '360° Heavy Lock',
    tagline: 'Colony sadak aur gali ka no. 1 Unipaver Zig-Zag design — grey body par terracotta aur sand striping ke saath.',
    taglineHi: 'कॉलोनी सड़क और गली का नंबर 1 यूनिपेवर ज़िग-ज़ैग डिज़ाइन — मज़बूत इंटरलॉक और साफ़ बॉर्डर के साथ।',
    shapeImg: 'assets/images/shape-zigzag.jpg',
    laidImg: 'assets/images/laid-zigzag-diamond.jpg',
    colors: ['Concrete Grey', 'Terracotta Red', 'Sand'],
    approxPcsSqft: 1.6
  },
  {
    id: 'cosmic',
    index: '03',
    name: 'Cosmic',
    subtitle: '3-Lobe Trihex Interlock',
    tier: 'designer',
    tierLabel: 'DESIGNER',
    rate: 28,
    thickness: '60mm',
    bestFor: 'Home Gate, Patio & Porch',
    finish: 'Curved Bevel Finish',
    strength: 'Tight 3-Way Lock',
    tagline: 'Exact 3-lobe curved triangular Cosmic shape — charcoal grey aur golden yellow mix mein super popular Indian design.',
    taglineHi: 'असली 3-लोब कर्व्ड कॉस्मिक शेप — चारकोल ग्रे और गोल्डन येलो कॉम्बो में सबसे पॉपुलर डिज़ाइन।',
    shapeImg: 'assets/images/shape-cosmic.jpg',
    laidImg: 'assets/images/design-cosmic.jpg',
    colors: ['Charcoal Grey', 'Mustard Yellow', 'Terracotta'],
    approxPcsSqft: 1.6
  },
  {
    id: 'hexagon',
    index: '04',
    name: 'Hexagon',
    subtitle: 'Flat Chamfered Terrazzo Hex',
    tier: 'designer',
    tierLabel: 'DESIGNER',
    rate: 30,
    thickness: '60mm',
    bestFor: 'Side Walkway, Garden & Gate',
    finish: 'Flat Shotblast Bevel',
    strength: 'Clean Daily Lock',
    tagline: 'Saaf 6-sided flat Hexagon design — terracotta red aur speckled grey ke classic combo mein modern ghar ke liye best.',
    taglineHi: 'साफ़ 6-कोने वाला फ्लैट हेक्सागन डिज़ाइन — टेराकोटा रेड और ग्रे कॉम्बो में आधुनिक घर के लिए बेस्ट।',
    shapeImg: 'assets/images/shape-flat-hex.jpg',
    laidImg: 'assets/images/design-hexagon.jpg',
    colors: ['Terracotta Red', 'Speckled Grey'],
    approxPcsSqft: 1.5
  },
  {
    id: 'trihex3d',
    index: '05',
    name: '3D Hex Cube',
    subtitle: '120° L-Chevron Optical 3D Block',
    tier: 'designer',
    tierLabel: 'DESIGNER',
    rate: 30,
    thickness: '60mm / 80mm',
    bestFor: 'Luxury Villa & Car Porch',
    finish: 'Sharp 3D Optical Face',
    strength: 'Heavy Porch Ready',
    tagline: 'Exact 120° L-shaped chevron blocks — teen rang (black, grey/cream, red) milkar viral 3D cube illusion banate hain.',
    taglineHi: 'असली 120° L-शेप शेवरॉन ब्लॉक — तीन रंग मिलकर वायरल 3D क्यूब लुक बनाते हैं।',
    shapeImg: 'assets/images/shape-lchevron-cube.jpg',
    laidImg: 'assets/images/design-trihex-3d.jpg',
    colors: ['Charcoal Black', 'Light Grey / Cream', 'Terracotta Red'],
    approxPcsSqft: 1.5
  },
  {
    id: 'grass',
    index: '06',
    name: 'Grass Paver',
    subtitle: 'Honeycomb Eco Grid Block',
    tier: 'designer',
    tierLabel: 'DESIGNER',
    rate: 30,
    thickness: '80mm',
    bestFor: 'Green Parking & Garden Driveway',
    finish: 'Permeable Concrete Lattice',
    strength: 'Car & SUV Ready',
    tagline: 'Paver ki mazbooti aur asli hari ghaas ek saath — baarish ka paani zameen mein sokhta hai, kichad nahi banta.',
    taglineHi: 'पेवर की मज़बूती और असली हरी घास एक साथ — बारिश का पानी ज़मीन में जाता है, कीचड़ नहीं बनता।',
    shapeImg: 'assets/images/shape-grass.jpg',
    laidImg: 'assets/images/laid-grass-driveway.jpg',
    colors: ['Concrete Grey + Natural Turf'],
    approxPcsSqft: 0.7
  }
];

const LAID_LOOKS = [
  {
    id: 'cosmic-look',
    tab: 'Cosmic (Tri-Lobe)',
    tag: 'POPULAR 01 · DESIGNER',
    title: 'Cosmic Tri-Lobe Courtyard',
    desc: 'Exact 3-lobe curved triangular interlock — charcoal-slate aur mustard yellow mein sabse clean aur modern look.',
    rate: '₹28 / pc',
    shapeId: 'cosmic',
    img: 'assets/images/design-cosmic.jpg',
    patternName: 'Cosmic 3-Lobe Interlock',
    specs: [
      '3-way tight locking — corners nahi toot-te',
      'Homes, gates aur patio mein no. 1 trending',
      'Yellow + Grey ya Red + White mandala option'
    ],
    swatches: [
      { name: 'Charcoal Grey', hex: '#4C5058' },
      { name: 'Mustard Yellow', hex: '#DFB054' }
    ]
  },
  {
    id: 'trihex3d-look',
    tab: '3D Tri-Hex Porch',
    tag: 'POPULAR 02 · VIRAL 3D',
    title: '3D Tri-Hex Optical Porch',
    desc: 'Viral 3D floating-cube illusion — steel blue-grey aur warm cream combination jo car porch ko standout banata hai.',
    rate: '₹30 / pc',
    shapeId: 'trihex3d',
    img: 'assets/images/design-trihex-3d.jpg',
    patternName: 'Tri-Hex 3D Optical Layout',
    specs: [
      'Bina extra kharch ke pure 3D optical depth',
      'Villa porch, bungalow gate aur showroom favorite',
      'Beveled edges se sharp natural lighting contrast'
    ],
    swatches: [
      { name: 'Steel Blue-Grey', hex: '#6F7F8E' },
      { name: 'Cream Ivory', hex: '#D8CEB6' }
    ]
  },
  {
    id: 'ishape-look',
    tab: 'I-Shape (Dumble)',
    tag: 'POPULAR 03 · HEAVY ROAD',
    title: 'I-Shape Striped Parking',
    desc: 'India ka sabse trusted interlocking Dumble block — grey body par crisp terracotta accent bands ke saath.',
    rate: '₹25 / pc',
    shapeId: 'ishape',
    img: 'assets/images/design-ishape.jpg',
    patternName: 'Running Dumble Band',
    specs: [
      'Tractor, truck aur heavy SUV load ready',
      'Gali, society road aur parking ka best budget choice',
      'Simple ₹25/pc rate mein high durability'
    ],
    swatches: [
      { name: 'Concrete Grey', hex: '#8F918E' },
      { name: 'Terracotta Band', hex: '#B46050' }
    ]
  },
  {
    id: 'zigzag-look',
    tab: 'Zig-Zag Diamond',
    tag: 'POPULAR 04 · COLONY LANE',
    title: 'Zig-Zag Diamond Driveway',
    desc: 'Terracotta-red Zig-Zag interlock floor ke beech yellow, black aur grey ka diamond medallion centerpiece design.',
    rate: '₹25 / pc',
    shapeId: 'zigzag',
    img: 'assets/images/laid-zigzag-diamond.jpg',
    patternName: 'Unipaver Wave Lock',
    specs: [
      'Gali aur colony road mein sabse zyada lagne wala',
      'Strong side-to-side wave lock, zero shifting',
      'Longitudinal border stripe se neat finishing'
    ],
    swatches: [
      { name: 'Terracotta', hex: '#A94F38' },
      { name: 'Sand', hex: '#C7B493' },
      { name: 'Charcoal', hex: '#4B4F57' }
    ]
  },
  {
    id: 'hexagon-look',
    tab: 'Flat Hexagon Walk',
    tag: 'POPULAR 05 · CLASSIC HEX',
    title: 'Flat Hexagon Walkway',
    desc: 'Clean 6-sided chamfered terrazzo hexagons — terracotta red aur speckled granite-grey alternate layout.',
    rate: '₹30 / pc',
    shapeId: 'hexagon',
    img: 'assets/images/design-hexagon.jpg',
    patternName: 'Alternate Hex Mosaic',
    specs: [
      'House side passage, garden aur gate entrance best',
      'Flat chamfered face — chalne mein smooth & safe',
      'Speckled grey + red timeless color pair'
    ],
    swatches: [
      { name: 'Terracotta Red', hex: '#B16454' },
      { name: 'Speckled Grey', hex: '#8B8F92' }
    ]
  },
  {
    id: 'grass-look',
    tab: 'Eco Grass Paver',
    tag: 'POPULAR 06 · GREEN ECO',
    title: 'Honeycomb Green Driveway',
    desc: 'Concrete strength aur lush green lawn ka combination — rainwater seedha zameen mein sokhta hai.',
    rate: '₹30 / pc',
    shapeId: 'grass',
    img: 'assets/images/laid-grass-driveway.jpg',
    patternName: 'Permeable Hex Lattice',
    specs: [
      'Garmi mein aangan ko thanda rakhta hai',
      'SUV aur heavy car ke liye 80mm solid frame',
      'Baarish mein zero kichad, natural drainage'
    ],
    swatches: [
      { name: 'Concrete Grey', hex: '#7D8085' },
      { name: 'Natural Turf', hex: '#4B833C' }
    ]
  }
];

const ZONES = [
  {
    kicker: 'ZONE 01 · MAIN GALI / ROAD',
    title: 'Main Gali & Colony Road',
    desc: 'Muddy aur kichad waali gali ko permanent interlocking road mein badlo. Heavy traffic ready, baarish mein saaf.',
    img: 'assets/images/hero-after-paved.jpg',
    shapeId: 'cosmic',
    cta: '₹25–28/pc · Calculate'
  },
  {
    kicker: 'ZONE 02 · LUXURY DRIVEWAY',
    title: 'Herringbone Driveway',
    desc: 'Strong 45° herringbone lock jo car ke tyres ke load ko har disha mein baant deta hai — border strip ke saath.',
    img: 'assets/images/laid-herringbone-driveway.jpg',
    shapeId: 'ishape',
    cta: '₹25/pc · Calculate'
  },
  {
    kicker: 'ZONE 03 · CAR PORCH & COURTYARD',
    title: '3D Hexagon Courtyard',
    desc: 'Charcoal, sand aur terracotta ka 3D optical cube floor jo aapke ghar ke porch ko sabse khaas banata hai.',
    img: 'assets/images/laid-hexagon-courtyard.jpg',
    shapeId: 'hexagon',
    cta: '₹30/pc · Calculate'
  },
  {
    kicker: 'ZONE 04 · GREEN PARKING & GARDEN',
    title: 'Honeycomb Grass Parking',
    desc: 'Parking bhi ho aur hariyali bhi! Permeable honeycomb blocks jinke beech asli green grass ugti hai.',
    img: 'assets/images/laid-grass-driveway.jpg',
    shapeId: 'grass',
    cta: '₹30/pc · Calculate'
  }
];

// State
let currentLang = 'en';
let selectedShapeId = 'ishape';
let calcMode = 'pieces';
let selectedColor = 'Terracotta Red + Concrete Grey';
let activeZoneIndex = 0;
let modalShape = null;

// ---------------- 1. LANGUAGE TOGGLE ----------------
function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.querySelectorAll('.lang-pill').forEach(p => {
    p.classList.toggle('active', p.dataset.lang === lang);
  });
  document.querySelectorAll('[data-en][data-hi]').forEach(el => {
    const val = el.dataset[lang];
    if (val) el.innerHTML = val;
  });
  renderShowroom(document.querySelector('.filter-tab.active')?.dataset.filter || 'all');
  updateSummary();
}

document.getElementById('langToggle').addEventListener('click', () => {
  setLanguage(currentLang === 'en' ? 'hi' : 'en');
});
document.getElementById('mobileLangToggle')?.addEventListener('click', () => {
  setLanguage(currentLang === 'en' ? 'hi' : 'en');
  document.getElementById('mobileMenu')?.classList.remove('open');
});

// ---------------- 2. NAV SCROLL + MOBILE MENU ----------------
const siteNav = document.getElementById('siteNav');
window.addEventListener('scroll', () => {
  siteNav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');
menuToggle.addEventListener('click', () => mobileMenu.classList.toggle('open'));
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));

// ---------------- 3. HERO AUTOMATIC CINEMATIC TRANSFORMATION ----------------
const compareStage = document.getElementById('compareStage');
const compareBeforeWrap = document.getElementById('compareBeforeWrap');
const compareDivider = document.getElementById('compareDivider');
const snapBtns = document.querySelectorAll('.snap-btn[data-snap]');
const autoPlayToggle = document.getElementById('autoPlayToggle');
const autoPlayLabel = document.getElementById('autoPlayLabel');
const autoProgressFill = document.getElementById('autoProgressFill');
const sparkCanvas = document.getElementById('sweepSparks');
const sctx = sparkCanvas ? sparkCanvas.getContext('2d') : null;

let sliderPos = 88;
let dragging = false;
let autoPlaying = true;
let autoCycleStart = performance.now();
const sparks = [];

function resizeSparks() {
  if (!sparkCanvas) return;
  const r = compareStage.getBoundingClientRect();
  sparkCanvas.width = Math.max(1, Math.floor(r.width));
  sparkCanvas.height = Math.max(1, Math.floor(r.height));
}
window.addEventListener('resize', resizeSparks);
resizeSparks();

function spawnSparksAt(pct) {
  if (!sctx || !sparkCanvas.width) return;
  const x = (pct / 100) * sparkCanvas.width;
  for (let i = 0; i < 3; i++) {
    sparks.push({
      x: x + (Math.random() - 0.5) * 8,
      y: Math.random() * sparkCanvas.height,
      vx: (Math.random() - 0.35) * 1.4,
      vy: -0.6 - Math.random() * 1.6,
      r: 1.2 + Math.random() * 2.2,
      life: 1,
      decay: 0.025 + Math.random() * 0.025
    });
  }
}

function drawSparks() {
  if (!sctx || !sparkCanvas.width) return;
  sctx.clearRect(0, 0, sparkCanvas.width, sparkCanvas.height);
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;
    if (p.life <= 0) {
      sparks.splice(i, 1);
      continue;
    }
    sctx.fillStyle = `rgba(255, 198, 138, ${p.life * 0.85})`;
    sctx.beginPath();
    sctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    sctx.fill();
  }
}

function setAutoPlaying(on) {
  autoPlaying = on;
  if (autoPlayToggle) autoPlayToggle.classList.toggle('active', on);
  if (autoPlayLabel) autoPlayLabel.textContent = on ? (currentLang === 'hi' ? 'ऑटो चालू' : 'Auto On') : (currentLang === 'hi' ? 'ऑटो बंद' : 'Auto Play');
  compareStage.classList.toggle('auto-sweeping', on);
  if (on) autoCycleStart = performance.now();
  else if (autoProgressFill) autoProgressFill.style.width = '0%';
}

function setSlider(pct) {
  sliderPos = Math.max(0, Math.min(100, pct));
  compareBeforeWrap.style.clipPath = `inset(0 ${100 - sliderPos}% 0 0)`;
  compareDivider.style.transform = `translate3d(${sliderPos.toFixed(3)}%, 0, 0)`;
  compareDivider.setAttribute('aria-valuenow', Math.round(sliderPos));
  snapBtns.forEach(btn => {
    const target = Number(btn.dataset.snap);
    btn.classList.toggle('active', !autoPlaying && Math.abs(target - sliderPos) < 4);
  });
}

function pointerToPercent(clientX) {
  const rect = compareStage.getBoundingClientRect();
  return ((clientX - rect.left) / rect.width) * 100;
}

compareStage.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.hero-bottom-hud')) return;
  dragging = true;
  setAutoPlaying(false);
  compareStage.classList.add('dragging');
  compareStage.setPointerCapture(e.pointerId);
  setSlider(pointerToPercent(e.clientX));
});

compareStage.addEventListener('pointermove', (e) => {
  if (dragging) {
    setSlider(pointerToPercent(e.clientX));
  }
});

compareStage.addEventListener('pointerleave', () => {
  compareStage.style.transform = '';
});

['pointerup', 'pointercancel'].forEach(ev => {
  compareStage.addEventListener(ev, () => {
    dragging = false;
    compareStage.classList.remove('dragging');
  });
});

compareDivider.addEventListener('keydown', (e) => {
  setAutoPlaying(false);
  if (e.key === 'ArrowLeft') setSlider(sliderPos - 5);
  if (e.key === 'ArrowRight') setSlider(sliderPos + 5);
});

if (autoPlayToggle) {
  autoPlayToggle.addEventListener('click', () => setAutoPlaying(!autoPlaying));
}

snapBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    setAutoPlaying(false);
    animateSliderTo(Number(btn.dataset.snap));
  });
});

function animateSliderTo(target, duration = 560) {
  const start = sliderPos;
  const startTime = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    setSlider(start + (target - start) * eased);
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Trending Automatic Cinematic Transformation Loop (7.6s cycle)
// 0.0-1.1s: hold muddy "BEFORE" -> 1.1-3.9s: laser sweep left->right to "AFTER"
// 3.9-6.0s: hold designer paved road -> 6.0-7.6s: smooth return sweep
let lastSparkX = -1;
function autoTransformLoop(now) {
  requestAnimationFrame(autoTransformLoop);
  if (window.scrollY > window.innerHeight * 1.1) return; // pause all hero work when offscreen
  if (autoPlaying && !dragging) {
    const cycle = 8200;
    const t = (now - autoCycleStart) % cycle;
    const progressPct = (t / cycle) * 100;
    if (autoProgressFill) autoProgressFill.style.width = `${progressPct.toFixed(1)}%`;

    const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

    if (t < 1200) {
      if (Math.abs(sliderPos - 94) > 0.2) setSlider(94);
    } else if (t < 4200) {
      const k = easeInOut((t - 1200) / 3000);
      const pos = 94 - k * 90;
      setSlider(pos);
      if (Math.abs(pos - lastSparkX) > 2.2) {
        spawnSparksAt(pos);
        lastSparkX = pos;
      }
    } else if (t < 6400) {
      if (Math.abs(sliderPos - 4) > 0.2) setSlider(4);
    } else {
      const k = easeInOut((t - 6400) / 1800);
      setSlider(4 + k * 90);
    }
  }
  if (sparks.length) drawSparks();
}
compareStage.classList.add('auto-sweeping');
requestAnimationFrame(autoTransformLoop);

// ---------------- 4. SPLIT-SCREEN PAVER SHOWROOM ----------------
const showroomStack = document.getElementById('showroomStack');

function renderShowroom(filter = 'all') {
  const items = filter === 'all' ? PAVER_DATA : PAVER_DATA.filter(p => p.tier === filter);
  showroomStack.innerHTML = items.map(p => `
    <article class="shape-card reveal visible" data-id="${p.id}">
      <div class="shape-info">
        <div>
          <div class="shape-top-row">
            <span class="shape-index">SHAPE ${p.index}</span>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              <span class="demand-tag ${p.tier === 'designer' ? 'hot' : ''}">${p.tier === 'designer' ? 'Most Booked' : 'Fast Dispatch'}</span>
              <span class="tier-pill ${p.tier === 'designer' ? 'tier-pill-accent' : ''}">${p.tierLabel}</span>
            </div>
          </div>
          <h3 class="shape-name">${p.name}</h3>
          <p class="shape-tagline">${currentLang === 'hi' ? p.taglineHi : p.tagline}</p>
        </div>

        <div class="shape-spec-row">
          <div class="spec-cell">
            <span>${currentLang === 'hi' ? 'मोटाई' : 'Thickness'}</span>
            <strong>${p.thickness}</strong>
          </div>
          <div class="spec-cell">
            <span>${currentLang === 'hi' ? 'सबसे बेस्ट' : 'Best For'}</span>
            <strong>${p.bestFor.split(',')[0]}</strong>
          </div>
          <div class="spec-cell">
            <span>${currentLang === 'hi' ? 'फिनिश' : 'Finish'}</span>
            <strong>${p.finish.split(' ')[0]}</strong>
          </div>
        </div>

        <div class="shape-footer">
          <div class="shape-price">
            <span class="p-val">₹${p.rate}</span>
            <span class="p-unit">/ ${currentLang === 'hi' ? 'पीस' : 'piece'}</span>
          </div>
          <div class="shape-btns">
            <button type="button" class="btn-pill btn-pill-ghost open-modal-btn" data-id="${p.id}">
              ${currentLang === 'hi' ? 'स्पॉटलाइट देखें' : 'Preview & Laid Look'}
            </button>
            <button type="button" class="btn-pill btn-pill-accent select-calc-btn" data-id="${p.id}">
              ${currentLang === 'hi' ? 'हिसाब जोड़ें' : 'Calculate'}
            </button>
          </div>
        </div>
      </div>

      <div class="shape-media open-modal-btn" data-id="${p.id}">
        <img src="${p.shapeImg}" alt="${p.name} ${p.subtitle} concrete paver block" loading="lazy" />
        <span class="shape-media-badge">${currentLang === 'hi' ? 'क्लिक करके बिछा लुक देखें ↗' : 'Tap to see laid look ↗'}</span>
      </div>
    </article>
  `).join('');

  showroomStack.querySelectorAll('.open-modal-btn').forEach(btn => {
    btn.addEventListener('click', () => openShapeModal(btn.dataset.id));
  });
  showroomStack.querySelectorAll('.select-calc-btn').forEach(btn => {
    btn.addEventListener('click', () => jumpToCalculator(btn.dataset.id));
  });
  bindTiltCards();
}

document.querySelectorAll('.filter-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    renderShowroom(tab.dataset.filter);
  });
});

// ---------------- 5. SPOTLIGHT MODAL (V2 Pedestal) ----------------
const shapeModal = document.getElementById('shapeModal');
const modalImg = document.getElementById('modalImg');
const mviewBtns = document.querySelectorAll('.mview-btn');

function openShapeModal(id) {
  const item = PAVER_DATA.find(p => p.id === id);
  if (!item) return;
  modalShape = item;

  document.getElementById('modalTier').textContent = item.tierLabel;
  document.getElementById('modalTier').className = `tier-pill ${item.tier === 'designer' ? 'tier-pill-accent' : ''}`;
  document.getElementById('modalTitle').textContent = item.name;
  document.getElementById('modalPrice').textContent = `₹${item.rate} / piece`;
  document.getElementById('modalDesc').textContent = currentLang === 'hi' ? item.taglineHi : item.tagline;
  document.getElementById('modalSpecs').innerHTML = `
    <div><span>Type</span><strong>${item.subtitle}</strong></div>
    <div><span>Thickness</span><strong>${item.thickness}</strong></div>
    <div><span>Best For</span><strong>${item.bestFor}</strong></div>
    <div><span>Colors</span><strong>${item.colors.join(', ')}</strong></div>
  `;

  modalImg.src = item.shapeImg;
  modalImg.alt = `${item.name} paver block`;
  mviewBtns.forEach(b => b.classList.toggle('active', b.dataset.view === 'shape'));

  const waMsg = `Namaste Abhi Tile and Blocks! Mujhe *${item.name} (${item.tierLabel}, ₹${item.rate}/pc)* paver block ke baare mein jaankari aur stock photo chahiye.`;
  document.getElementById('modalWaBtn').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`;

  shapeModal.classList.add('open');
  shapeModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeShapeModal() {
  shapeModal.classList.remove('open');
  shapeModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.getElementById('closeShapeModal').addEventListener('click', closeShapeModal);
shapeModal.addEventListener('click', (e) => { if (e.target === shapeModal) closeShapeModal(); });
mviewBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    if (!modalShape) return;
    mviewBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    modalImg.src = btn.dataset.view === 'laid' ? modalShape.laidImg : modalShape.shapeImg;
  });
});
document.getElementById('modalSelectCalc').addEventListener('click', () => {
  if (!modalShape) return;
  closeShapeModal();
  jumpToCalculator(modalShape.id);
});

// ---------------- 6. TOP-DOWN SITE EXPLORER (V3 Style) ----------------
const zoneViewer = document.getElementById('zoneViewer');

function openZoneViewer(idx) {
  activeZoneIndex = (idx + ZONES.length) % ZONES.length;
  const z = ZONES[activeZoneIndex];
  document.getElementById('zoneViewerImg').src = z.img;
  document.getElementById('zoneViewerImg').alt = z.title;
  document.getElementById('zoneViewerKicker').textContent = z.kicker;
  document.getElementById('zoneViewerTitle').textContent = z.title;
  document.getElementById('zoneViewerDesc').textContent = z.desc;
  document.getElementById('zvCalcBtn').textContent = z.cta;
  zoneViewer.classList.add('open');
  zoneViewer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeZoneViewer() {
  zoneViewer.classList.remove('open');
  zoneViewer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.querySelectorAll('[data-zone]').forEach(btn => {
  btn.addEventListener('click', () => openZoneViewer(Number(btn.dataset.zone)));
});
document.getElementById('closeZoneViewer').addEventListener('click', closeZoneViewer);
document.getElementById('zvBackMap').addEventListener('click', closeZoneViewer);
document.getElementById('zvNextBtn').addEventListener('click', () => openZoneViewer(activeZoneIndex + 1));
document.getElementById('zvCalcBtn').addEventListener('click', () => {
  const shapeId = ZONES[activeZoneIndex].shapeId;
  closeZoneViewer();
  jumpToCalculator(shapeId);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeShapeModal();
    closeZoneViewer();
  }
});

// ---------------- 7. LAID LOOKS & PATTERN GALLERY ----------------
const lookTabs = document.getElementById('lookTabs');
const lookPhotoBox = document.getElementById('lookPhotoBox');
let currentLook = LAID_LOOKS[0];

function renderLookTabs() {
  lookTabs.innerHTML = LAID_LOOKS.map((l, i) => `
    <button type="button" class="look-tab ${i === 0 ? 'active' : ''}" data-look="${l.id}">${l.tab}</button>
  `).join('');
  lookTabs.querySelectorAll('.look-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      lookTabs.querySelectorAll('.look-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectLook(btn.dataset.look);
    });
  });
}

function selectLook(id) {
  const look = LAID_LOOKS.find(l => l.id === id);
  if (!look) return;
  currentLook = look;
  const img = document.getElementById('lookMainImg');
  img.style.opacity = '0.3';
  setTimeout(() => {
    img.src = look.img;
    img.alt = look.title;
    img.style.opacity = '1';
  }, 150);
  document.getElementById('lookTag').textContent = look.tag;
  document.getElementById('lookTitle').textContent = look.title;
  document.getElementById('lookDesc').textContent = look.desc;
  document.getElementById('lookRate').textContent = look.rate;
  document.getElementById('patternName').textContent = look.patternName;
  const thumbGrid = LAID_LOOKS.map(item => `
    <button type="button" class="mini-look-thumb ${item.id === look.id ? 'active' : ''}" data-pick-look="${item.id}" title="${item.tab}">
      <img src="${item.img}" alt="${item.title}" />
      <span>${item.tab}</span>
    </button>
  `).join('');
  document.getElementById('patternSvgBox').innerHTML = `<div class="mini-look-grid">${thumbGrid}</div>`;
  document.querySelectorAll('[data-pick-look]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.pickLook;
      lookTabs.querySelectorAll('.look-tab').forEach(b => b.classList.toggle('active', b.dataset.look === targetId));
      selectLook(targetId);
    });
  });
  document.getElementById('patternSpecs').innerHTML = look.specs.map(s => `<li>${s}</li>`).join('');
  document.getElementById('lookSwatches').innerHTML = look.swatches.map(sw => `
    <span class="swatch-item"><i class="swatch-dot" style="background:${sw.hex}"></i>${sw.name}</span>
  `).join('');
}

document.querySelectorAll('.light-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.light-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    lookPhotoBox.classList.remove('mood-golden', 'mood-day', 'mood-wet');
    lookPhotoBox.classList.add(`mood-${btn.dataset.mood}`);
  });
});

document.getElementById('lookUseInCalc').addEventListener('click', () => {
  jumpToCalculator(currentLook.shapeId);
});

// ---------------- 8. INTERACTIVE CALCULATOR + WHATSAPP ----------------
const calcShapePicker = document.getElementById('calcShapePicker');
const piecesInput = document.getElementById('piecesInput');
const piecesRange = document.getElementById('piecesRange');
const areaLength = document.getElementById('areaLength');
const areaWidth = document.getElementById('areaWidth');
const pcsPerSqft = document.getElementById('pcsPerSqft');
const wasteToggle = document.getElementById('wasteToggle');
const custName = document.getElementById('custName');
const custPhone = document.getElementById('custPhone');
const custLocation = document.getElementById('custLocation');
const referralCode = document.getElementById('referralCode');
const first15OfferCheck = document.getElementById('first15OfferCheck');

function renderShapePicker() {
  calcShapePicker.innerHTML = PAVER_DATA.map(p => `
    <button type="button" class="pick-card ${p.id === selectedShapeId ? 'active' : ''}" data-id="${p.id}">
      <img src="${p.shapeImg}" alt="${p.name}" />
      <strong>${p.name}</strong>
      <small>₹${p.rate} / pc</small>
    </button>
  `).join('');

  calcShapePicker.querySelectorAll('.pick-card').forEach(card => {
    card.addEventListener('click', () => {
      selectedShapeId = card.dataset.id;
      const item = PAVER_DATA.find(p => p.id === selectedShapeId);
      if (item) pcsPerSqft.value = item.approxPcsSqft;
      renderShapePicker();
      updateSummary();
    });
  });
}

function getComputedQuantity() {
  if (calcMode === 'pieces') {
    const raw = parseInt(piecesInput.value, 10);
    if (!Number.isFinite(raw) || raw < 500) return 500;
    return Math.min(50000, raw);
  }
  const len = Math.max(0, parseFloat(areaLength.value) || 0);
  const wid = Math.max(0, parseFloat(areaWidth.value) || 0);
  const density = Math.max(0.1, parseFloat(pcsPerSqft.value) || 1.5);
  const area = len * wid;
  let qty = area * density;
  if (wasteToggle.checked) qty *= 1.1;
  qty = Math.ceil(qty);
  const areaHint = document.getElementById('areaHint');
  if (areaHint) {
    areaHint.textContent = `${Math.round(area)} sq.ft. area · approx ${qty.toLocaleString('en-IN')} pcs ${wasteToggle.checked ? '(+10% wastage included)' : ''} — final count WhatsApp par confirm hoga.`;
  }
  return Math.max(1, qty);
}

function getOfferSnapshot() {
  const item = PAVER_DATA.find(p => p.id === selectedShapeId) || PAVER_DATA[0];
  const qty = getComputedQuantity();
  const eligible = qty >= 500;
  const freeBlocks = eligible ? Math.floor(qty * 0.1) : 0;
  const cleanCode = (referralCode?.value || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const first15Offer = Boolean(first15OfferCheck?.checked);
  const discountAmount = eligible && (first15Offer || Boolean(cleanCode)) ? 500 : 0;
  const subtotal = qty * item.rate;
  const total = Math.max(0, subtotal - discountAmount);
  const totalDelivered = qty + freeBlocks;
  return {
    item,
    shapeName: item.name.toLowerCase().includes('paver') ? item.name : `${item.name} Paver`,
    tier: item.tierLabel,
    rate: item.rate,
    img: item.shapeImg,
    qty,
    eligible,
    freeBlocks,
    totalDelivered,
    referralCode: cleanCode,
    first15Offer,
    discountAmount,
    subtotal,
    total,
    colorMix: selectedColor,
    custName: (custName?.value || '').trim(),
    custPhone: (custPhone?.value || '').replace(/\D/g, '').slice(-10),
    custLoc: (custLocation?.value || '').trim()
  };
}
window.getAbhiOfferSnapshot = getOfferSnapshot;

function buildOrderMessage() {
  const s = getOfferSnapshot();
  const offerLabel = s.discountAmount > 0
    ? (s.referralCode ? `₹500 OFF (VIP Code: ${s.referralCode})` : '₹500 OFF (First 15 Booking Offer)')
    : (s.eligible ? 'Not applied' : 'Min. 500 blocks needed');

  const lines = [
    'Namaste ABHI TILE & BLOCKS! 🙏',
    'Mujhe Plant Opening Offer ke saath Paver Blocks lock karne hain:',
    '',
    `• Customer Name: ${s.custName || '—'}`,
    s.custPhone ? `• Mobile: ${s.custPhone}` : null,
    `• Village / Address: ${s.custLoc || '—'}`,
    `• Selected Design: ${s.shapeName} (${s.tier} · ₹${s.rate}/pc)`,
    `• Color Mix: ${s.colorMix}`,
    `• Block Quantity: ${s.qty.toLocaleString('en-IN')} pcs`,
    calcMode === 'area' ? `• Area: ${areaLength.value}ft × ${areaWidth.value}ft (${wasteToggle.checked ? '+10% wastage' : 'no wastage'})` : null,
    `• Free Extra Blocks Earned (10%): ${s.freeBlocks.toLocaleString('en-IN')} pcs BILKUL FREE`,
    `• Total Blocks Delivered: ${s.totalDelivered.toLocaleString('en-IN')} pcs`,
    `• Referral Code: ${s.referralCode || 'None'}`,
    `• Offer Discount: ${offerLabel}`,
    `• Subtotal: ₹${s.subtotal.toLocaleString('en-IN')}`,
    `• Final Estimated Price: ₹${s.total.toLocaleString('en-IN')}`,
    '',
    'Kripya mera slot & VIP Cashback Card confirm kar dein. (9204621153)'
  ].filter(Boolean);
  return lines.join('\n');
}

function updateSummary() {
  const s = getOfferSnapshot();

  document.getElementById('sumImg').src = s.img;
  document.getElementById('sumTier').textContent = s.tier;
  document.getElementById('sumName').textContent = s.shapeName;
  document.getElementById('sumRate').textContent = `₹${s.rate} / pc`;
  document.getElementById('sumQty').textContent = `${s.qty.toLocaleString('en-IN')} pcs`;
  document.getElementById('sumColor').textContent = s.colorMix.split(' ')[0] + (s.colorMix.includes('+') ? ' Mix' : '');

  const freeBonusBar = document.getElementById('freeBonusBar');
  const freeBonusText = document.getElementById('freeBonusText');
  const freeBonusPill = document.getElementById('freeBonusPill');
  if (freeBonusBar && freeBonusText && freeBonusPill) {
    if (s.eligible) {
      freeBonusBar.classList.remove('locked');
      freeBonusText.innerHTML = `🎁 ${s.qty.toLocaleString('en-IN')} Blocks par <strong>${s.freeBlocks.toLocaleString('en-IN')} Extra Blocks BILKUL FREE!</strong> (Total ${s.totalDelivered.toLocaleString('en-IN')} pcs milega)`;
      freeBonusPill.textContent = `+${s.freeBlocks} FREE`;
    } else {
      const need = 500 - s.qty;
      freeBonusBar.classList.add('locked');
      freeBonusText.innerHTML = `Sirf <strong>${need.toLocaleString('en-IN')} pcs</strong> aur jodkar <strong>50 Free Blocks + ₹500 Chhoot</strong> unlock karein!`;
      freeBonusPill.textContent = 'MIN 500';
    }
  }

  const offerHint = document.getElementById('offerStatusHint');
  if (offerHint) {
    if (!s.eligible) {
      offerHint.classList.add('muted');
      offerHint.textContent = 'ℹ️ ₹500 chhoot aur 10% free blocks ke liye minimum 500 blocks chahiye.';
    } else if (s.discountAmount > 0) {
      offerHint.classList.remove('muted');
      offerHint.textContent = s.referralCode
        ? `✅ VIP Code "${s.referralCode}" applied — ₹500 Instant Chhoot + ${s.freeBlocks} FREE Blocks!`
        : `✅ First 15 Booking Offer applied — ₹500 Instant Chhoot + ${s.freeBlocks} FREE Blocks + VIP Card!`;
    } else {
      offerHint.classList.add('muted');
      offerHint.textContent = 'Offer checkbox tick karein ya referral code (e.g., PIPRA101) daalein ₹500 chhoot ke liye.';
    }
  }

  const sumFree = document.getElementById('sumFree');
  const sumDelivered = document.getElementById('sumDelivered');
  const sumSubtotal = document.getElementById('sumSubtotal');
  const sumDiscountRow = document.getElementById('sumDiscountRow');
  const sumDiscountLabel = document.getElementById('sumDiscountLabel');
  const sumDiscount = document.getElementById('sumDiscount');

  if (sumFree) sumFree.textContent = s.freeBlocks > 0 ? `+${s.freeBlocks.toLocaleString('en-IN')} pcs FREE` : '0 pcs';
  if (sumDelivered) sumDelivered.textContent = `${s.totalDelivered.toLocaleString('en-IN')} pcs`;
  if (sumSubtotal) sumSubtotal.textContent = `₹${s.subtotal.toLocaleString('en-IN')}`;
  if (sumDiscountRow && sumDiscount && sumDiscountLabel) {
    sumDiscountRow.style.display = s.discountAmount > 0 ? '' : 'none';
    sumDiscountLabel.textContent = s.referralCode ? `VIP Code (${s.referralCode})` : 'First 15 Booking Chhoot';
    sumDiscount.textContent = `−₹${s.discountAmount.toLocaleString('en-IN')}`;
  }

  const totalEl = document.getElementById('sumTotal');
  if (window.rollTotal) window.rollTotal(totalEl, s.total);
  else totalEl.textContent = `₹${s.total.toLocaleString('en-IN')}`;

  const bulkNudge = document.getElementById('bulkNudge');
  if (bulkNudge) {
    if (s.qty >= 1500) {
      bulkNudge.classList.add('unlocked');
      bulkNudge.textContent = `🎉 Mega Bonus Unlocked: ${s.freeBlocks.toLocaleString('en-IN')} Blocks BILKUL FREE + priority trolley dispatch!`;
    } else {
      bulkNudge.classList.remove('unlocked');
      bulkNudge.textContent = `${(1500 - s.qty).toLocaleString('en-IN')} pcs aur jodkar 150+ FREE Bonus Blocks (1,500+ order) unlock karein!`;
    }
  }

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildOrderMessage())}`;
  document.getElementById('waOrderBtn').href = waHref;
  const elderWa = document.getElementById('elderWaBtn');
  if (elderWa) elderWa.href = waHref;
}

function jumpToCalculator(shapeId) {
  selectedShapeId = shapeId;
  const item = PAVER_DATA.find(p => p.id === shapeId);
  if (item) pcsPerSqft.value = item.approxPcsSqft;
  renderShapePicker();
  updateSummary();
  document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
}
window.jumpToCalculator = jumpToCalculator;

const openCalcDrawerBtn = document.getElementById('openCalcDrawer');
if (openCalcDrawerBtn) {
  openCalcDrawerBtn.addEventListener('click', () => {
    document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
  });
}

document.querySelectorAll('.calc-preset-btn').forEach(btn => {
  btn.addEventListener('click', () => jumpToCalculator(btn.dataset.shapeId));
});

// Mode switch
document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    calcMode = btn.dataset.mode;
    document.getElementById('modePiecesPanel').classList.toggle('hidden', calcMode !== 'pieces');
    document.getElementById('modeAreaPanel').classList.toggle('hidden', calcMode !== 'area');
    updateSummary();
  });
});

// Qty controls (Minimum 500 blocks, default 500)
piecesInput.addEventListener('input', () => {
  const val = parseInt(piecesInput.value, 10) || 500;
  piecesRange.value = Math.min(5000, Math.max(500, val));
  updateSummary();
});
piecesInput.addEventListener('blur', () => {
  const val = Math.max(500, parseInt(piecesInput.value, 10) || 500);
  piecesInput.value = val;
  piecesRange.value = Math.min(5000, val);
  updateSummary();
});
piecesRange.addEventListener('input', () => {
  piecesInput.value = piecesRange.value;
  updateSummary();
});
document.getElementById('qtyMinus').addEventListener('click', () => {
  piecesInput.value = Math.max(500, (parseInt(piecesInput.value, 10) || 500) - 50);
  piecesRange.value = Math.min(5000, Math.max(500, Number(piecesInput.value)));
  updateSummary();
});
document.getElementById('qtyPlus').addEventListener('click', () => {
  piecesInput.value = Math.max(500, (parseInt(piecesInput.value, 10) || 500) + 50);
  piecesRange.value = Math.min(5000, Number(piecesInput.value));
  updateSummary();
});
document.querySelectorAll('.quick-qty button').forEach(b => {
  b.addEventListener('click', () => {
    piecesInput.value = b.dataset.qty;
    piecesRange.value = Math.min(5000, Math.max(500, Number(b.dataset.qty)));
    updateSummary();
  });
});

[areaLength, areaWidth, pcsPerSqft, wasteToggle, custName, custPhone, custLocation, referralCode, first15OfferCheck]
  .filter(Boolean)
  .forEach(el => {
    el.addEventListener('input', updateSummary);
    el.addEventListener('change', updateSummary);
  });

document.querySelectorAll('.color-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.color-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    selectedColor = chip.dataset.color;
    updateSummary();
  });
});

document.getElementById('copyEstimateBtn').addEventListener('click', async () => {
  const toast = document.getElementById('copyToast');
  try {
    await navigator.clipboard.writeText(buildOrderMessage());
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
  } catch {
    toast.textContent = 'Copy manually from WhatsApp message';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }
});

// ---------------- 9. SCROLL REVEAL OBSERVER ----------------
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.02, rootMargin: '0px 0px -8% 0px' });

document.querySelectorAll('.section-head, .price-card, .calc-form-card, .calc-summary-card, .aerial-map, .look-viewer').forEach(el => {
  el.classList.add('reveal');
  io.observe(el);
});

// Hide floating WhatsApp pill on very top hero strip and footer so it never overlaps text
const waFab = document.querySelector('.wa-fab');
const footerEl = document.querySelector('.site-footer');
if (waFab && footerEl) {
  let footerVisible = false;
  const syncFab = () => {
    waFab.classList.toggle('fab-hidden', footerVisible || window.scrollY < 140);
  };
  const fabObserver = new IntersectionObserver((entries) => {
    footerVisible = entries[0].isIntersecting;
    syncFab();
  }, { threshold: 0.1 });
  fabObserver.observe(footerEl);
  window.addEventListener('scroll', syncFab, { passive: true });
  syncFab();
}

// ---------------- 10. 3D PERSPECTIVE TILT ON CARDS ----------------
function bindTiltCards() {
  if (window.innerWidth < 900) return;
  document.querySelectorAll('.shape-card, .price-card').forEach(card => {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = '1';
    card.classList.add('tilt-card');
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const rx = (0.5 - y) * 5;
      const ry = (x - 0.5) * 6;
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
      card.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

// ---------------- 11. SCROLL PROGRESS, TOP CHROME HEIGHT & HERO PARALLAX ----------------
(function initDesignerMotion() {
  const topChrome = document.getElementById('topChrome');
  const syncChromeHeight = () => {
    if (!topChrome) return;
    document.documentElement.style.setProperty('--chrome-h', `${Math.ceil(topChrome.getBoundingClientRect().height)}px`);
  };
  if (topChrome) {
    syncChromeHeight();
    if (window.ResizeObserver) new ResizeObserver(syncChromeHeight).observe(topChrome);
    window.addEventListener('resize', syncChromeHeight, { passive: true });
  }

  const progressBar = document.getElementById('scrollProgress');
  const heroWord = document.querySelector('.hero-bg-word');

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrollTop = window.scrollY;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressBar) {
        progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollTop / docH))})`;
      }
      if (heroWord && scrollTop < window.innerHeight) {
        heroWord.style.transform = `translateX(-50%) translateY(${scrollTop * 0.22}px)`;
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// ---------------- INIT ----------------
document.getElementById('year').textContent = new Date().getFullYear();
renderShowroom('all');
renderLookTabs();
selectLook(LAID_LOOKS[0].id);
renderShapePicker();
setSlider(94);
updateSummary();
bindTiltCards();
