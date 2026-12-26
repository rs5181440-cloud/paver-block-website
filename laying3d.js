/* =========================================================
   ABHI TILE AND BLOCKS — Realistic 3D Studio & Laying Engine
   ZERO Three.js · Pure CSS 3D Depth + Photorealistic Studio
   + Architectural Beveled SVG Auto-Laying Floor
   ========================================================= */

(function () {
  const stage = document.getElementById('r3dStage');
  if (!stage) return;

  const COLOR_SCHEMES = {
    tri:     { label: '3-Color Mix',     top: ['#363B44', '#CBB998', '#B65136'], side: ['#191C22', '#8B795B', '#732D1B'], hi: '#FFFFFF' },
    redgrey: { label: 'Red + Grey',      top: ['#B65136', '#8E929A', '#6D7178'], side: ['#732D1B', '#585C64', '#404349'], hi: '#FFE8D9' },
    luxury:  { label: 'Charcoal + Sand', top: ['#2A2E35', '#D2C0A0', '#4A4F59'], side: ['#13151A', '#8F7E62', '#262930'], hi: '#FFF6E8' },
    grey:    { label: 'Only Grey',       top: ['#9498A0', '#7B7F87', '#676B73'], side: ['#5C6067', '#4B4E55', '#3C3F45'], hi: '#F2F4F8' }
  };

  const SHAPES = {
    ishape: {
      name: 'I-Shape', tier: 'SIMPLE', rate: 25, thickness: '60mm / 80mm',
      spec: 'Dumble Heavy Lock', calcId: 'ishape',
      desc: 'India ka sabse popular Dumble block — gali, colony road aur heavy parking ke liye bharosemand.',
      shapeImg: 'assets/images/shape-ishape.jpg',
      laidImg: 'assets/images/design-ishape.jpg'
    },
    zigzag: {
      name: 'Zig-Zag', tier: 'SIMPLE', rate: 25, thickness: '80mm Heavy',
      spec: '360° Wave Lock', calcId: 'zigzag',
      desc: 'Unipaver wave interlock jo gaadi ke load ko har side se lock karke barabar baant deta hai.',
      shapeImg: 'assets/images/shape-zigzag.jpg',
      laidImg: 'assets/images/laid-zigzag-diamond.jpg'
    },
    cosmic: {
      name: 'Cosmic', tier: 'DESIGNER', rate: 28, thickness: '60mm',
      spec: '3-Lobe Trihex Lock', calcId: 'cosmic',
      desc: 'Exact 3-lobe curved triangular Cosmic shape — charcoal grey & mustard yellow mein super popular.',
      shapeImg: 'assets/images/shape-cosmic.jpg',
      laidImg: 'assets/images/design-cosmic.jpg'
    },
    hexagon: {
      name: 'Hexagon', tier: 'DESIGNER', rate: 30, thickness: '60mm',
      spec: 'Flat Chamfer Hex', calcId: 'hexagon',
      desc: 'Clean 6-sided flat terrazzo Hexagon — terracotta red aur speckled grey modern walkway design.',
      shapeImg: 'assets/images/shape-flat-hex.jpg',
      laidImg: 'assets/images/design-hexagon.jpg'
    },
    trihex3d: {
      name: '3D Hex Cube', tier: 'DESIGNER', rate: 30, thickness: '60mm / 80mm',
      spec: '120° L-Chevron 3D', calcId: 'trihex3d',
      desc: 'Exact 120° L-shaped chevron blocks (3 rang: grey, black, red/cream) jo milkar 3D optical cube floor banate hain.',
      shapeImg: 'assets/images/shape-lchevron-cube.jpg',
      laidImg: 'assets/images/design-trihex-3d.jpg'
    },
    grass: {
      name: 'Grass Paver', tier: 'DESIGNER', rate: 30, thickness: '80mm Eco',
      spec: 'Permeable Lattice', calcId: 'grass',
      desc: 'Perforated honeycomb concrete block jisme asli hari ghaas ugti hai — paani zameen mein sokhta hai.',
      shapeImg: 'assets/images/shape-grass.jpg',
      laidImg: 'assets/images/laid-grass-driveway.jpg'
    }
  };

  let currentShape = 'trihex3d';
  let currentScheme = 'tri';
  let viewMode = 'photo'; // 'photo' | 'laying'
  let photoSubView = 'shape'; // 'shape' | 'laid'
  let finishMood = 'studio'; // 'studio' | 'warm' | 'slate' | 'wet'
  let anglePreset = 'iso'; // 'iso' | 'edge' | 'top'

  const photoPane = document.getElementById('r3dPhotoPane');
  const layingPane = document.getElementById('r3dLayingPane');
  const photoImg = document.getElementById('r3dPhotoImg');
  const tiltRig = document.getElementById('r3dTiltRig');
  const floorPlane = document.getElementById('r3dFloorPlane');
  const floorGrid = document.getElementById('r3dFloorGrid');

  // --- Architectural SVG block generator (100% EXACT to user's reference charts!) ---
  function blockSvg(shapeId, topHex, sideHex, idx) {
    const gid = `bg_${shapeId}_${idx}`;
    if (shapeId === 'hexagon') {
      // EXACT Flat Chamfered 6-Sided Hexagon (reference chart: "Hexagon")
      const hex = 'M50,4 L94,29 L94,77 L50,102 L6,77 L6,29 Z';
      const inner = 'M50,11 L87,32 L87,74 L50,95 L13,74 L13,32 Z';
      return `
        <svg viewBox="0 0 100 114" class="tile-svg">
          <path d="${hex}" transform="translate(0,9)" fill="${sideHex}"/>
          <path d="${hex}" fill="${topHex}" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
          <path d="${inner}" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="1.1"/>
        </svg>`;
    }
    if (shapeId === 'trihex3d') {
      // EXACT 3 x 120° L-Shaped Chevron blocks (Image 5 & Image 6!) forming an optical 3D cube cluster
      const armTop = 'M50,6 L78,22 L50,38 L22,22 Z';
      const chevA = 'M50,8 L84,28 L66,38 L50,29 L34,38 L16,28 Z'; // top chevron
      const chevB = 'M15,31 L48,50 L48,88 L30,78 L30,60 L15,51 Z'; // left chevron
      const chevC = 'M85,31 L85,51 L70,60 L70,78 L52,88 L52,50 Z'; // right chevron
      return `
        <svg viewBox="0 0 100 102" class="tile-svg">
          <path d="${chevA}" transform="translate(0,6)" fill="#8B8D92"/>
          <path d="${chevB}" transform="translate(0,6)" fill="#14161B"/>
          <path d="${chevC}" transform="translate(0,6)" fill="#6C291A"/>
          <path d="${chevA}" fill="#D5D7DA" stroke="rgba(0,0,0,0.45)" stroke-width="1"/>
          <path d="${chevB}" fill="#2B2F37" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
          <path d="${chevC}" fill="#B44B34" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
        </svg>`;
    }
    if (shapeId === 'grass') {
      return `
        <svg viewBox="0 0 112 96" class="tile-svg">
          <rect x="4" y="10" width="104" height="82" rx="7" fill="${sideHex}"/>
          <rect x="4" y="4" width="104" height="80" rx="7" fill="${topHex}" stroke="rgba(255,255,255,0.24)" stroke-width="1"/>
          ${[[26,26],[56,26],[86,26],[26,60],[56,60],[86,60]].map(([cx,cy]) => `
            <polygon points="${cx},${cy-13} ${cx+12},${cy-6.5} ${cx+12},${cy+6.5} ${cx},${cy+13} ${cx-12},${cy+6.5} ${cx-12},${cy-6.5}" fill="#2F6622" stroke="rgba(0,0,0,0.45)" stroke-width="1.8"/>
            <polygon points="${cx},${cy-9} ${cx+8},${cy-4} ${cx+8},${cy+5} ${cx},${cy+10} ${cx-8},${cy+5} ${cx-8},${cy-4}" fill="#539B3C"/>
          `).join('')}
        </svg>`;
    }
    if (shapeId === 'cosmic') {
      // EXACT 3-Lobe Curved Triangular Cosmic (Images 2 & 3!)
      const p = 'M36,10 Q50,2 64,10 C67,30 74,40 90,50 Q96,64 84,76 C66,73 56,77 50,92 C44,77 34,73 16,76 Q4,64 10,50 C26,40 33,30 36,10 Z';
      const inner = 'M40,16 Q50,10 60,16 C63,33 69,43 83,52 Q88,63 78,71 C64,68 56,72 50,84 C44,72 36,68 22,71 Q12,63 17,52 C31,43 37,33 40,16 Z';
      return `
        <svg viewBox="0 0 100 104" class="tile-svg">
          <path d="${p}" transform="translate(0,8)" fill="${sideHex}"/>
          <path d="${p}" fill="${topHex}" stroke="rgba(255,255,255,0.28)" stroke-width="1.1"/>
          <path d="${inner}" fill="none" stroke="rgba(0,0,0,0.22)" stroke-width="1.3"/>
        </svg>`;
    }
    if (shapeId === 'zigzag') {
      // EXACT gentle obtuse Zig-Zag Unipaver matching User Image 1!
      const p = 'M6,20 L26,12 L50,22 L74,12 L94,20 L94,54 L74,62 L50,52 L26,62 L6,54 Z';
      return `
        <svg viewBox="0 0 100 82" class="tile-svg">
          <path d="${p}" transform="translate(0,11)" fill="${sideHex}"/>
          <path d="${p}" fill="${topHex}" stroke="rgba(255,255,255,0.28)" stroke-width="1.1"/>
          <polyline points="6,20 26,12 50,22 74,12 94,20" fill="none" stroke="rgba(255,255,255,0.44)" stroke-width="1.3"/>
        </svg>`;
    }
    // I-Shape (Dumble)
    const p = 'M16,6 H84 L88,26 L72,38 V62 L88,74 L84,94 H16 L12,74 L28,62 V38 L12,26 Z';
    return `
      <svg viewBox="0 0 100 112" class="tile-svg">
        <path d="${p}" transform="translate(0,10)" fill="${sideHex}"/>
        <path d="${p}" fill="${topHex}" stroke="rgba(255,255,255,0.26)" stroke-width="1.2"/>
        <path d="M18,9 H82" stroke="rgba(255,255,255,0.42)" stroke-width="1.4"/>
      </svg>`;
  }

  function renderLayingFloor() {
    if (!floorGrid) return;
    const sch = COLOR_SCHEMES[currentScheme];
    const tiles = [];
    const cols = currentShape === 'grass' ? 4 : 5;
    const rows = currentShape === 'grass' ? 4 : 5;
    let idx = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const palIdx = currentShape === 'checker' ? (r + c) % sch.top.length : (r * 2 + c) % sch.top.length;
        const top = sch.top[palIdx];
        const side = sch.side[palIdx];
        const offsetX = (currentShape === 'hexagon' || currentShape === 'trihex3d' || currentShape === 'zigzag' || currentShape === 'ishape') && r % 2 === 1 ? 50 : 0;
        const delay = (r + c) * 70;
        tiles.push(`
          <div class="r3d-tile" style="--delay:${delay}ms; --ox:${offsetX}%;">
            ${blockSvg(currentShape, top, side, idx++)}
          </div>
        `);
      }
    }

    floorGrid.className = `r3d-floor-grid grid-${currentShape}`;
    floorGrid.style.setProperty('--cols', cols);
    floorGrid.innerHTML = tiles.join('');
    // Trigger CSS drop-in animation cleanly
    floorGrid.classList.remove('animate');
    void floorGrid.offsetWidth;
    floorGrid.classList.add('animate');
  }

  function applyAnglePreset() {
    if (!floorPlane) return;
    floorPlane.classList.remove('angle-iso', 'angle-edge', 'angle-top');
    floorPlane.classList.add(`angle-${anglePreset}`);
    document.querySelectorAll('.r3d-angle-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.angle === anglePreset);
    });
  }

  function syncHud() {
    const s = SHAPES[currentShape];
    const nameEl = document.getElementById('r3dShapeName');
    const rateEl = document.getElementById('r3dShapeRate');
    const descEl = document.getElementById('r3dShapeDesc');
    const tierEl = document.getElementById('r3dShapeTier');
    const specEl = document.getElementById('r3dSpecTag');
    const thickEl = document.getElementById('r3dThickTag');
    const calcBtn = document.getElementById('r3dCalcBtn');
    const waBtn = document.getElementById('r3dWaBtn');

    if (nameEl) nameEl.textContent = s.name;
    if (rateEl) rateEl.textContent = `₹${s.rate} / pc`;
    if (descEl) descEl.textContent = s.desc;
    if (specEl) specEl.textContent = s.spec;
    if (thickEl) thickEl.textContent = s.thickness;
    if (tierEl) {
      tierEl.textContent = s.tier;
      tierEl.className = `tier-pill ${s.tier === 'DESIGNER' ? 'tier-pill-accent' : ''}`;
    }
    if (photoImg) {
      photoImg.style.opacity = '0.2';
      setTimeout(() => {
        photoImg.src = photoSubView === 'laid' ? s.laidImg : s.shapeImg;
        photoImg.alt = `${s.name} paver block realistic 3D view`;
        photoImg.style.opacity = '1';
      }, 110);
    }
    if (calcBtn) calcBtn.dataset.shapeId = s.calcId;
    if (waBtn) {
      const msg = `Namaste Abhi Tile and Blocks! Maine Realistic 3D Studio mein *${s.name} (₹${s.rate}/pc)* dekha (${COLOR_SCHEMES[currentScheme].label}). Rate aur stock confirm kar dein.`;
      waBtn.href = `https://wa.me/919204621153?text=${encodeURIComponent(msg)}`;
    }
  }

  function setMode(mode) {
    viewMode = mode;
    document.querySelectorAll('.s3d-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    photoPane?.classList.toggle('hidden', mode !== 'photo');
    layingPane?.classList.toggle('hidden', mode !== 'laying');
    document.getElementById('r3dPhotoBar')?.classList.toggle('hidden', mode !== 'photo');
    document.getElementById('r3dLayingBar')?.classList.toggle('hidden', mode !== 'laying');
    if (mode === 'laying') {
      applyAnglePreset();
      renderLayingFloor();
    }
  }

  // Controls
  document.querySelectorAll('.s3d-mode-btn').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  document.querySelectorAll('.s3d-shape-btn').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.s3d-shape-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      currentShape = b.dataset.shape;
      syncHud();
      if (viewMode === 'laying') renderLayingFloor();
    });
  });
  document.querySelectorAll('.s3d-color-btn').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.s3d-color-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      currentScheme = b.dataset.scheme;
      syncHud();
      if (viewMode === 'laying') renderLayingFloor();
    });
  });

  document.querySelectorAll('.r3d-sub-btn').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.r3d-sub-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      photoSubView = b.dataset.sub;
      syncHud();
    });
  });

  document.querySelectorAll('.r3d-mood-btn').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.r3d-mood-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      finishMood = b.dataset.mood;
      photoPane?.classList.remove('f-studio', 'f-warm', 'f-slate', 'f-wet');
      photoPane?.classList.add(`f-${finishMood}`);
    });
  });

  document.querySelectorAll('.r3d-angle-btn').forEach(b => {
    b.addEventListener('click', () => {
      anglePreset = b.dataset.angle;
      applyAnglePreset();
    });
  });

  document.getElementById('r3dReplayBtn')?.addEventListener('click', () => {
    setMode('laying');
  });

  document.getElementById('r3dCalcBtn')?.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.shapeId || 'hexagon';
    if (typeof window.jumpToCalculator === 'function') window.jumpToCalculator(id);
  });

  // Smooth CSS 3D mouse/touch tilt on the Photorealistic Studio Block
  if (tiltRig && photoPane) {
    photoPane.addEventListener('pointermove', (e) => {
      const r = photoPane.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      const rx = (0.5 - ny) * 14;
      const ry = (nx - 0.5) * 18;
      tiltRig.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      tiltRig.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      tiltRig.style.setProperty('--sx', `${(nx * 100).toFixed(1)}%`);
      tiltRig.style.setProperty('--sy', `${(ny * 100).toFixed(1)}%`);
      tiltRig.classList.add('tilting');
    });
    photoPane.addEventListener('pointerleave', () => {
      tiltRig.classList.remove('tilting');
      tiltRig.style.setProperty('--rx', '2deg');
      tiltRig.style.setProperty('--ry', '-4deg');
    });
  }

  // Smooth drag rotate on the 3D Laying Floor
  let dragging = false, lx = 0, ly = 0, rotX = 52, rotZ = -24;
  if (layingPane && floorPlane) {
    layingPane.addEventListener('pointerdown', (e) => {
      dragging = true; lx = e.clientX; ly = e.clientY;
      floorPlane.classList.remove('angle-iso', 'angle-edge', 'angle-top');
      layingPane.setPointerCapture(e.pointerId);
    });
    layingPane.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      rotZ -= (e.clientX - lx) * 0.35;
      rotX = Math.max(8, Math.min(76, rotX - (e.clientY - ly) * 0.32));
      lx = e.clientX; ly = e.clientY;
      floorPlane.style.transform = `perspective(1200px) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg)`;
    });
    ['pointerup', 'pointercancel'].forEach(ev => {
      layingPane.addEventListener(ev, () => { dragging = false; });
    });
  }

  syncHud();
  setMode('photo');
})();
