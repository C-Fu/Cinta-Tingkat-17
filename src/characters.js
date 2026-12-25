import * as THREE from 'three';

function capsuleLimb(length, radiusTop, radiusBottom, mat, radialSegments = 16) {
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, radialSegments);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = -length / 2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Procedural soft chiffon weave + diagonal fold texture for Farah's dusty-pink hijab.
 */
function createHijabFabricTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c89698';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle woven chiffon grain
  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,240,240,0.035)' : 'rgba(95,60,64,0.035)';
    ctx.fillRect(0, y, 256, 1);
  }
  for (let x = 0; x < 256; x += 2) {
    ctx.fillStyle = x % 4 === 0 ? 'rgba(255,240,240,0.025)' : 'rgba(95,60,64,0.025)';
    ctx.fillRect(x, 0, 1, 256);
  }

  // Soft diagonal drape fold shadows
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0.0, 'rgba(255,235,235,0.08)');
  grad.addColorStop(0.28, 'rgba(90,56,60,0.10)');
  grad.addColorStop(0.55, 'rgba(255,238,238,0.09)');
  grad.addColorStop(0.80, 'rgba(88,52,58,0.11)');
  grad.addColorStop(1.0, 'rgba(255,235,235,0.06)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural cream blouse cotton texture with subtle center button placket.
 */
function createBlouseTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#efe7da';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 64; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,252,246,0.08)' : 'rgba(165,148,124,0.045)';
    ctx.fillRect(i * 4, 0, 1, 256);
  }

  // Subtle vertical button placket seam & pearl buttons
  ctx.fillStyle = 'rgba(145,128,108,0.16)';
  ctx.fillRect(126, 0, 4, 256);
  for (let by = 42; by < 236; by += 42) {
    ctx.fillStyle = '#f8f3eb';
    ctx.beginPath();
    ctx.arc(128, by, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(130,115,96,0.35)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural navy tailored trousers twill texture.
 */
function createNavyTwillTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#253147';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let i = -128; i < 256; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Hero sculpted rig for FARAH (Nur Farah Nadia, 30yo) matching source_documents/Farah.png:
 *  - Soft chiffon dusty-pink hijab with dark inner underscarf, U-draped front folds & pointed back drape
 *  - Sculpted tapered cream blouse with rolled 3/4 sleeves & subtle pearl buttons
 *  - High-waisted tailored navy trousers, dark-strap wristwatch, white low-top sneakers
 *  - Expressive almond eyes with catchlights, curved brows, soft blush & animated rounded lips
 */
function buildFarahHeroRig() {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: '#dca985',
    roughness: 0.56,
    metalness: 0.02,
  });
  const hijabTex = createHijabFabricTexture();
  const hijabMat = new THREE.MeshPhysicalMaterial({
    map: hijabTex,
    color: '#d4a2a4',
    roughness: 0.86,
    metalness: 0.0,
    sheen: 0.42,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color('#f7dcdc'),
  });
  const hijabFoldMat = new THREE.MeshPhysicalMaterial({
    map: hijabTex,
    color: '#bf8c8e',
    roughness: 0.90,
    sheen: 0.32,
    sheenColor: new THREE.Color('#efd0d0'),
  });
  const innerCapMat = new THREE.MeshStandardMaterial({
    color: '#1e1c1f',
    roughness: 0.92,
  });
  const blouseMat = new THREE.MeshPhysicalMaterial({
    map: createBlouseTexture(),
    color: '#f4ede2',
    roughness: 0.82,
    sheen: 0.25,
    sheenColor: new THREE.Color('#fffaf0'),
  });
  const trouserMat = new THREE.MeshStandardMaterial({
    map: createNavyTwillTexture(),
    roughness: 0.84,
    metalness: 0.04,
  });
  const waistBandMat = new THREE.MeshStandardMaterial({
    color: '#1b2436',
    roughness: 0.72,
  });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#f4f3ef', roughness: 0.55 });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#e2dfd8', roughness: 0.78 });
  const browMat = new THREE.MeshStandardMaterial({ color: '#2b201c', roughness: 0.75 });
  const lashMat = new THREE.MeshStandardMaterial({ color: '#1b1412', roughness: 0.5 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfdfcf9, roughness: 0.16 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.14 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x110b08, roughness: 0.1 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lipMat = new THREE.MeshStandardMaterial({ color: '#ba6c6a', roughness: 0.44 });
  const blushMat = new THREE.MeshBasicMaterial({
    color: '#e08d8c',
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
  });

  // ── HIPS & HIGH-WAISTED NAVY TROUSERS ──
  const hips = new THREE.Group();
  hips.position.y = 0.92;
  root.add(hips);

  const hipPoints = [
    new THREE.Vector2(0.0, -0.09),
    new THREE.Vector2(0.132, -0.08),
    new THREE.Vector2(0.152, -0.01),
    new THREE.Vector2(0.145, 0.06),
    new THREE.Vector2(0.122, 0.105),
    new THREE.Vector2(0.0, 0.105),
  ];
  const pelvisGeo = new THREE.LatheGeometry(hipPoints, 26);
  pelvisGeo.scale(1.06, 1.0, 0.74);
  const pelvis = new THREE.Mesh(pelvisGeo, trouserMat);
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  hips.add(pelvis);

  // Subtle high-waist tailored belt band
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.018, 10, 26), waistBandMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.08, 0.74, 1.0);
  belt.position.y = 0.098;
  hips.add(belt);

  // Legs (smooth tailored navy trousers + sculpted white sneakers)
  const buildLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.086, -0.06, 0);
    hips.add(hip);

    const thigh = capsuleLimb(0.41, 0.074, 0.058, trouserMat, 18);
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.41;
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), trouserMat);
    knee.add(kneeCap);

    const calf = capsuleLimb(0.39, 0.056, 0.044, trouserMat, 18);
    knee.add(calf);

    // Subtle ankle hem cuff
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.009, 8, 18), waistBandMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.375;
    knee.add(cuff);

    // Small warm ankle strip
    const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.030, 0.04, 12), skinMat);
    ankle.position.y = -0.395;
    knee.add(ankle);

    // Sculpted white low-top sneaker
    const shoeG = new THREE.Group();
    shoeG.position.set(0, -0.425, 0.035);
    knee.add(shoeG);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.024, 0.195), soleMat);
    sole.position.set(0, -0.015, 0.015);
    sole.castShadow = true;
    shoeG.add(sole);

    const upperGeo = new THREE.SphereGeometry(0.046, 14, 10);
    upperGeo.scale(0.92, 0.72, 2.05);
    const upper = new THREE.Mesh(upperGeo, shoeMat);
    upper.position.set(0, 0.012, 0.012);
    upper.castShadow = true;
    shoeG.add(upper);

    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.022, 0.075), soleMat);
    tongue.position.set(0, 0.034, 0.015);
    tongue.rotation.x = 0.25;
    shoeG.add(tongue);

    return { hip, knee };
  };
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // ── SPINE & TAILORED CREAM BLOUSE ──
  const spine = new THREE.Group();
  spine.position.y = 0.09;
  hips.add(spine);

  const torsoH = 0.43;
  // Smooth organic blouse silhouette (waisted bottom -> subtle bust -> soft shoulders)
  const torsoProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.116, 0.0),
    new THREE.Vector2(0.106, 0.11),
    new THREE.Vector2(0.128, 0.24),
    new THREE.Vector2(0.144, 0.34),
    new THREE.Vector2(0.132, 0.40),
    new THREE.Vector2(0.072, 0.432),
    new THREE.Vector2(0.0, 0.432),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 28);
  torsoGeo.scale(1.12, 1.0, 0.72);
  const torso = new THREE.Mesh(torsoGeo, blouseMat);
  torso.castShadow = true;
  torso.receiveShadow = true;
  spine.add(torso);

  // Softly sloped shoulder bridge blended into torso
  const shoulderGeo = new THREE.SphereGeometry(0.132, 20, 14);
  shoulderGeo.scale(1.36, 0.48, 0.68);
  const shoulders = new THREE.Mesh(shoulderGeo, blouseMat);
  shoulders.position.set(0, 0.365, 0);
  shoulders.castShadow = true;
  spine.add(shoulders);

  // ── ARMS (Rolled 3/4 cream sleeves, warm forearms, left-wrist dark watch!) ──
  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.168, 0.365, 0);
    spine.add(shoulder);

    const sCap = new THREE.Mesh(new THREE.SphereGeometry(0.054, 16, 12), blouseMat);
    sCap.scale.set(0.95, 0.92, 0.92);
    sCap.castShadow = true;
    shoulder.add(sCap);

    // Relaxed cream blouse upper sleeve
    const upperSleeve = capsuleLimb(0.25, 0.050, 0.044, blouseMat, 16);
    shoulder.add(upperSleeve);

    const elbow = new THREE.Group();
    elbow.position.y = -0.25;
    shoulder.add(elbow);

    // Rolled 3/4 sleeve cuff right below elbow (exact match to Farah.png!)
    const cuffMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 0.052, 16), blouseMat);
    cuffMesh.position.y = -0.01;
    cuffMesh.castShadow = true;
    elbow.add(cuffMesh);
    const cuffRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.009, 8, 18), blouseMat);
    cuffRing.rotation.x = Math.PI / 2;
    cuffRing.position.y = -0.036;
    elbow.add(cuffRing);

    // Slender warm forearm
    const fore = capsuleLimb(0.23, 0.031, 0.025, skinMat, 14);
    fore.position.y = -0.025;
    elbow.add(fore);

    // Signature slim dark-strap wristwatch flush around left forearm (zero floating gap!)
    if (side === -1) {
      const strap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0272, 0.0268, 0.016, 18),
        new THREE.MeshStandardMaterial({ color: '#2b2422', roughness: 0.45 })
      );
      strap.position.set(0, -0.205, 0);
      elbow.add(strap);
      const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.010, 0.010, 0.005, 14),
        new THREE.MeshStandardMaterial({ color: '#d4b483', roughness: 0.22, metalness: 0.88 })
      );
      dial.rotation.x = Math.PI / 2;
      dial.position.set(0, -0.205, 0.027);
      elbow.add(dial);
    }

    // Sculpted palm + tapered thumb
    const hand = new THREE.Group();
    hand.position.y = -0.268;
    elbow.add(hand);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.031, 14, 10), skinMat);
    palm.scale.set(0.76, 1.25, 0.56);
    palm.castShadow = true;
    hand.add(palm);
    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), skinMat);
    thumb.scale.set(0.7, 1.5, 0.7);
    thumb.position.set(side * -0.020, 0.008, 0.012);
    thumb.rotation.z = side * 0.45;
    hand.add(thumb);

    return { shoulder, elbow, hand };
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // ── NECK & SCULPTED HEAD ──
  const neck = new THREE.Group();
  neck.position.y = torsoH - 0.01;
  spine.add(neck);

  // Layered hijab neck wrap (smooth tapered cylinder, zero harsh steps)
  const neckWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.118, 0.135, 24), hijabFoldMat);
  neckWrap.scale.set(1.0, 1.0, 0.90);
  neckWrap.position.set(0, 0.055, -0.012);
  neck.add(neckWrap);

  const neckRingTop = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.018, 12, 26), hijabMat);
  neckRingTop.rotation.x = Math.PI / 2;
  neckRingTop.scale.set(1.02, 0.92, 1.0);
  neckRingTop.position.set(0, 0.072, -0.008);
  neck.add(neckRingTop);

  const head = new THREE.Group();
  head.position.y = 0.172;
  neck.add(head);

  // Oval sculpted Malay face (tapered softly at chin)
  const headPoints = [
    new THREE.Vector2(0.0, -0.114),
    new THREE.Vector2(0.044, -0.104),
    new THREE.Vector2(0.082, -0.068),
    new THREE.Vector2(0.102, -0.012),
    new THREE.Vector2(0.104, 0.042),
    new THREE.Vector2(0.084, 0.095),
    new THREE.Vector2(0.042, 0.120),
    new THREE.Vector2(0.0, 0.124),
  ];
  const faceGeo = new THREE.LatheGeometry(headPoints, 28);
  faceGeo.scale(0.95, 1.0, 0.94);
  const faceMesh = new THREE.Mesh(faceGeo, skinMat);
  faceMesh.castShadow = true;
  head.add(faceMesh);

  // Soft sculpted nose bridge & tip
  const noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.012, 0.036, 10), skinMat);
  noseBridge.position.set(0, 0.006, 0.094);
  noseBridge.rotation.x = -0.22;
  head.add(noseBridge);
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), skinMat);
  noseTip.scale.set(1.15, 0.78, 0.9);
  noseTip.position.set(0, -0.012, 0.102);
  head.add(noseTip);

  // Subtle rosy cheek blush
  [-1, 1].forEach((side) => {
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.022, 14), blushMat);
    blush.position.set(side * 0.050, -0.014, 0.082);
    blush.rotation.y = side * 0.55;
    head.add(blush);
  });

  // ── ALMOND EYES WITH LASHES & CATCHLIGHTS ──
  const buildEye = (side) => {
    const eg = new THREE.Group();
    eg.position.set(side * 0.037, 0.022, 0.085);
    eg.rotation.y = side * 0.24;
    head.add(eg);

    const white = new THREE.Mesh(new THREE.SphereGeometry(0.0185, 16, 12), eyeWhiteMat);
    white.scale.set(1.22, 0.72, 0.48);
    eg.add(white);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.010, 14, 10), irisMat);
    iris.scale.set(1.0, 1.0, 0.55);
    iris.position.set(0, 0, 0.008);
    eg.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 10, 8), pupilMat);
    pupil.position.set(0, 0, 0.0125);
    eg.add(pupil);

    // Bright catchlight spark (instantly gives lifelike warmth!)
    const catchDot = new THREE.Mesh(new THREE.SphereGeometry(0.0028, 8, 8), catchMat);
    catchDot.position.set(0.0036, 0.0036, 0.0145);
    eg.add(catchDot);

    // Soft curved upper eyelash line
    const lash = new THREE.Mesh(
      new THREE.TorusGeometry(0.020, 0.0026, 6, 16, Math.PI * 0.86),
      lashMat
    );
    lash.position.set(0, 0.002, 0.005);
    lash.rotation.z = Math.PI * 0.07;
    lash.scale.set(1.12, 0.68, 1.0);
    eg.add(lash);

    // Collapsed smooth eyelid for blinking
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.020, 14, 10), skinMat);
    lid.scale.set(1.25, 0.01, 0.58);
    lid.position.set(0, 0.012, 0.007);
    eg.add(lid);

    return { group: eg, iris, lid };
  };
  const leftEye = buildEye(-1);
  const rightEye = buildEye(1);

  // Softly arched natural eyebrows
  const buildBrow = (side) => {
    const brow = new THREE.Mesh(
      new THREE.TorusGeometry(0.026, 0.0036, 6, 16, Math.PI * 0.68),
      browMat
    );
    brow.position.set(side * 0.038, 0.036, 0.088);
    brow.rotation.z = Math.PI * 0.16 + (side === -1 ? 0.06 : -0.06);
    brow.rotation.y = side * 0.22;
    brow.scale.set(1.0, 0.65, 1.0);
    head.add(brow);
    return brow;
  };
  const leftBrow = buildBrow(-1);
  const rightBrow = buildBrow(1);

  // Soft sculpted lips (perfectly centered & symmetrical!)
  const mouth = new THREE.Group();
  mouth.position.set(0, -0.050, 0.091);
  head.add(mouth);

  const upperLipGeo = new THREE.SphereGeometry(0.018, 16, 10);
  upperLipGeo.scale(1.22, 0.26, 0.55);
  const upperLip = new THREE.Mesh(upperLipGeo, lipMat);
  upperLip.position.set(0, 0.0032, 0);
  mouth.add(upperLip);

  const lowerLipGeo = new THREE.SphereGeometry(0.017, 16, 10);
  lowerLipGeo.scale(1.16, 0.34, 0.58);
  const lowerLip = new THREE.Mesh(lowerLipGeo, lipMat);
  lowerLip.position.set(0, -0.0032, 0);
  mouth.add(lowerLip);

  // Subtle dark mouth cavity inside lips when speaking / shocked
  const cavity = new THREE.Mesh(
    new THREE.SphereGeometry(0.012, 12, 8),
    new THREE.MeshBasicMaterial({ color: '#421d1d' })
  );
  cavity.scale.set(1.05, 0.01, 0.35);
  cavity.position.set(0, 0, -0.002);
  mouth.add(cavity);

  // ── SCULPTED DUSTY-PINK HIJAB (Matching Farah.png 360° & Closeup!) ──
  // Subtle dark inner underscarf right at the top forehead hairline (NEVER covers brows!)
  const innerCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.101, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.24),
    innerCapMat
  );
  innerCap.position.set(0, 0.036, 0.002);
  innerCap.rotation.x = 0.08;
  innerCap.scale.set(0.95, 1.0, 0.94);
  head.add(innerCap);

  // Outer flowing dusty-pink chiffon hood wrapping neatly behind cheeks
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.126, 28, 22), hijabMat);
  hood.scale.set(1.02, 1.13, 0.95);
  hood.position.set(0, 0.014, -0.044);
  hood.castShadow = true;
  head.add(hood);

  // Smooth folded outer rim framing the oval face cleanly
  const faceRim = new THREE.Mesh(new THREE.TorusGeometry(0.106, 0.018, 12, 28), hijabMat);
  faceRim.position.set(0, 0.012, 0.028);
  faceRim.scale.set(0.94, 1.10, 0.92);
  head.add(faceRim);

  // Solid soft shawl backing right behind the layered U-folds (no gaps!)
  const chestBacking = new THREE.Mesh(new THREE.SphereGeometry(0.116, 22, 16), hijabMat);
  chestBacking.scale.set(0.96, 1.02, 0.30);
  chestBacking.position.set(0, torsoH - 0.068, 0.088);
  chestBacking.castShadow = true;
  spine.add(chestBacking);

  // Layered U-curve front chest drape flowing smoothly from beneath the neck wrap
  const drapeCurves = [
    { y: torsoH - 0.008, z: 0.098, r: 0.092, tube: 0.025, sx: 1.04, sy: 0.70, mat: hijabMat },
    { y: torsoH - 0.032, z: 0.110, r: 0.102, tube: 0.023, sx: 1.02, sy: 0.92, mat: hijabFoldMat },
    { y: torsoH - 0.056, z: 0.106, r: 0.092, tube: 0.019, sx: 0.95, sy: 1.08, mat: hijabMat },
  ];
  for (const d of drapeCurves) {
    const fold = new THREE.Mesh(
      new THREE.TorusGeometry(d.r, d.tube, 12, 26, Math.PI),
      d.mat
    );
    fold.position.set(0, d.y, d.z);
    fold.rotation.z = Math.PI;
    fold.rotation.x = -0.26; // tilts bottom FORWARD cleanly over blouse!
    fold.scale.set(d.sx, d.sy, 0.48);
    fold.castShadow = true;
    spine.add(fold);
  }

  // Soft pointed back shawl tucked cleanly inside shoulder line from front view
  const backGeo = new THREE.ConeGeometry(0.132, 0.25, 20);
  backGeo.scale(0.96, 1.0, 0.26);
  const backShawl = new THREE.Mesh(backGeo, hijabFoldMat);
  backShawl.position.set(0, torsoH - 0.12, -0.094);
  backShawl.rotation.x = Math.PI + 0.06;
  backShawl.castShadow = true;
  spine.add(backShawl);

  // ── EXPRESSION & ANIMATION CONTROLLER ──
  function setExpression(name = 'neutral') {
    leftBrow.position.y = 0.036;
    rightBrow.position.y = 0.036;
    leftBrow.rotation.z = Math.PI * 0.22;
    rightBrow.rotation.z = Math.PI * 0.10;
    mouth.scale.set(1, 1, 1);
    upperLip.position.y = 0.0032;
    lowerLip.position.y = -0.0032;
    cavity.scale.y = 0.01;
    mouth.rotation.z = 0;

    switch (name) {
      case 'angry':
        leftBrow.position.y = 0.029;
        rightBrow.position.y = 0.029;
        leftBrow.rotation.z = Math.PI * 0.04;
        rightBrow.rotation.z = Math.PI * 0.28;
        mouth.scale.set(0.92, 0.85, 1);
        lowerLip.position.y = -0.004;
        break;
      case 'annoyed':
        leftBrow.position.y = 0.031;
        rightBrow.position.y = 0.033;
        leftBrow.rotation.z = Math.PI * 0.10;
        rightBrow.rotation.z = Math.PI * 0.20;
        mouth.scale.set(0.88, 0.8, 1);
        mouth.rotation.z = -0.09;
        break;
      case 'surprised':
      case 'shocked':
        leftBrow.position.y = 0.050;
        rightBrow.position.y = 0.050;
        leftBrow.rotation.z = Math.PI * 0.25;
        rightBrow.rotation.z = Math.PI * 0.07;
        mouth.scale.set(0.76, 1.4, 1);
        upperLip.position.y = 0.008;
        lowerLip.position.y = -0.009;
        cavity.scale.y = 0.9;
        break;
      case 'worried':
      case 'tired':
        leftBrow.position.y = 0.034;
        rightBrow.position.y = 0.034;
        leftBrow.rotation.z = Math.PI * 0.30;
        rightBrow.rotation.z = Math.PI * 0.02;
        mouth.scale.set(0.85, 0.85, 1);
        break;
      case 'happy':
        leftBrow.position.y = 0.042;
        rightBrow.position.y = 0.042;
        mouth.scale.set(1.22, 1.12, 1);
        upperLip.position.y = 0.003;
        break;
      default:
        break;
    }
  }

  function setMouthOpen(amount = 0) {
    const a = Math.max(0, Math.min(1, amount));
    lowerLip.position.y = -0.0032 - a * 0.010;
    cavity.scale.y = Math.max(0.01, a * 0.85);
    mouth.scale.y = 1 + a * 0.35;
  }

  function setBlink(amount = 0) {
    const a = Math.max(0, Math.min(1, amount));
    const sy = Math.max(0.01, a * 0.80);
    leftEye.lid.scale.y = sy;
    rightEye.lid.scale.y = sy;
    leftEye.lid.position.y = 0.012 - a * 0.012;
    rightEye.lid.position.y = 0.012 - a * 0.012;
  }

  function resetPose() {
    hips.position.set(0, 0.92, 0);
    hips.rotation.set(0, 0, 0);
    spine.rotation.set(0, 0, 0);
    neck.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0);
    leftArm.shoulder.rotation.set(0, 0, 0.09);
    leftArm.elbow.rotation.set(-0.06, 0, 0);
    rightArm.shoulder.rotation.set(0, 0, -0.09);
    rightArm.elbow.rotation.set(-0.06, 0, 0);
    leftLeg.hip.rotation.set(0, 0, 0);
    leftLeg.knee.rotation.set(0, 0, 0);
    rightLeg.hip.rotation.set(0, 0, 0);
    rightLeg.knee.rotation.set(0, 0, 0);
    setExpression('neutral');
    setMouthOpen(0);
    setBlink(0);
  }

  return {
    root,
    hips,
    spine,
    neck,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    leftEye,
    rightEye,
    leftBrow,
    rightBrow,
    mouth,
    setExpression,
    setMouthOpen,
    setBlink,
    resetPose,
  };
}

/**
 * Shared stylized builder for Hakim & Danish (smooth joints, eye catchlights, clean hair).
 */
function buildCharacterRig({
  scale = 1.0,
  skinColor = '#d6a47e',
  topColor = '#72777d',
  bottomColor = '#25282c',
  shoeColor = '#303235',
  hairColor = '#1b1715',
  isChild = false,
  hasStubble = false,
  hasBackpack = false,
}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.6 });
  const topMat = new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.85 });
  const bottomMat = new THREE.MeshStandardMaterial({ color: bottomColor, roughness: 0.88 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.62 });
  const darkMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.72 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf7, roughness: 0.2 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.16 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0x9b6659, roughness: 0.52 });

  const hips = new THREE.Group();
  hips.position.y = 0.92;
  root.add(hips);

  const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.16, 0.18), bottomMat);
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  const buildLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.088, -0.05, 0);
    hips.add(hip);

    hip.add(capsuleLimb(0.42, 0.068, 0.054, bottomMat));
    const knee = new THREE.Group();
    knee.position.y = -0.42;
    hip.add(knee);

    knee.add(new THREE.Mesh(new THREE.SphereGeometry(0.053, 12, 10), bottomMat));
    knee.add(capsuleLimb(0.40, 0.052, 0.042, bottomMat));

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.075, 0.21), shoeMat);
    foot.position.set(0, -0.415, 0.045);
    foot.castShadow = true;
    knee.add(foot);
    return { hip, knee };
  };
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  const spine = new THREE.Group();
  spine.position.y = 0.08;
  hips.add(spine);

  const torsoW = isChild ? 0.25 : 0.34;
  const torsoH = isChild ? 0.36 : 0.44;
  const torsoD = 0.20;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(torsoW, torsoH, torsoD), topMat);
  torso.position.y = torsoH / 2;
  torso.castShadow = true;
  spine.add(torso);

  const shoulderGeo = new THREE.CylinderGeometry(torsoD / 2, torsoD / 2, torsoW + 0.07, 16);
  shoulderGeo.rotateZ(Math.PI / 2);
  const shoulders = new THREE.Mesh(shoulderGeo, topMat);
  shoulders.position.y = torsoH - 0.045;
  shoulders.castShadow = true;
  spine.add(shoulders);

  if (hasBackpack) {
    const bp = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.30, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x1d2b44, roughness: 0.78 })
    );
    bp.position.set(0, torsoH * 0.52, -torsoD / 2 - 0.07);
    bp.castShadow = true;
    spine.add(bp);
    const pocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.14, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x3b6ea5, roughness: 0.75 })
    );
    pocket.position.set(0, torsoH * 0.38, -torsoD / 2 - 0.15);
    spine.add(pocket);
  }

  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (torsoW / 2 + 0.05), torsoH - 0.055, 0);
    spine.add(shoulder);

    const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), topMat);
    shoulderBall.castShadow = true;
    shoulder.add(shoulderBall);

    shoulder.add(capsuleLimb(0.28, 0.042, 0.036, skinMat));
    shoulder.add(capsuleLimb(0.135, 0.058, 0.054, topMat));

    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    shoulder.add(elbow);

    elbow.add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), skinMat));
    elbow.add(capsuleLimb(0.24, 0.035, 0.030, skinMat));

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), skinMat);
    hand.scale.set(0.85, 1.15, 0.72);
    hand.position.y = -0.26;
    hand.castShadow = true;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  const neck = new THREE.Group();
  neck.position.y = torsoH + 0.005;
  spine.add(neck);

  const neckCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.052, 0.09, 14), skinMat);
  neckCyl.position.y = 0.04;
  neck.add(neckCyl);

  const head = new THREE.Group();
  head.position.y = 0.165;
  neck.add(head);

  const headGeo = new THREE.SphereGeometry(0.114, 24, 20);
  headGeo.scale(0.92, 1.07, 0.96);
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.castShadow = true;
  head.add(headMesh);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.040, 8), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.006, 0.110);
  head.add(nose);

  if (hasStubble) {
    const jaw = new THREE.Mesh(
      new THREE.SphereGeometry(0.102, 16, 12, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.34),
      new THREE.MeshStandardMaterial({ color: 0x3b2f28, roughness: 0.95, transparent: true, opacity: 0.24 })
    );
    jaw.scale.set(0.92, 1.02, 0.95);
    jaw.position.set(0, -0.01, 0.014);
    head.add(jaw);
  }

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), skinMat);
    ear.scale.set(0.55, 1.1, 0.85);
    ear.position.set(side * 0.104, -0.005, 0.0);
    head.add(ear);
  });

  const buildEye = (side) => {
    const eg = new THREE.Group();
    eg.position.set(side * 0.038, 0.020, 0.095);
    head.add(eg);

    const white = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 10), eyeWhiteMat);
    white.scale.set(1.1, 0.86, 0.55);
    eg.add(white);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 8), irisMat);
    iris.position.set(0, 0, 0.009);
    eg.add(iris);

    const catchDot = new THREE.Mesh(new THREE.SphereGeometry(0.0026, 8, 8), catchMat);
    catchDot.position.set(0.0032, 0.0032, 0.016);
    eg.add(catchDot);

    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.032, 0.012), skinMat);
    lid.position.set(0, 0.016, 0.011);
    lid.scale.y = 0.01;
    eg.add(lid);

    return { group: eg, iris, lid };
  };
  const leftEye = buildEye(-1);
  const rightEye = buildEye(1);

  const buildBrow = (side) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.009, 0.013), darkMat);
    b.position.set(side * 0.039, 0.052, 0.098);
    head.add(b);
    return b;
  };
  const leftBrow = buildBrow(-1);
  const rightBrow = buildBrow(1);

  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.010, 0.013), lipMat);
  mouth.position.set(0, -0.048, 0.099);
  head.add(mouth);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.119, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.44),
    darkMat
  );
  hairCap.scale.set(0.96, 1.06, 1.02);
  hairCap.position.set(0, 0.026, -0.012);
  hairCap.castShadow = true;
  head.add(hairCap);

  const wave = new THREE.Mesh(new THREE.SphereGeometry(0.082, 18, 12), darkMat);
  wave.scale.set(1.05, 0.34, 0.56);
  wave.position.set(0, 0.108, 0.042);
  wave.rotation.x = 0.22;
  head.add(wave);

  const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.106, 18, 14), darkMat);
  backHair.scale.set(0.92, 0.72, 0.40);
  backHair.position.set(0, 0.016, -0.072);
  head.add(backHair);

  function setExpression(name = 'neutral') {
    leftBrow.position.y = 0.052;
    rightBrow.position.y = 0.052;
    leftBrow.rotation.z = 0;
    rightBrow.rotation.z = 0;
    mouth.scale.set(1, 1, 1);
    mouth.rotation.z = 0;
    switch (name) {
      case 'angry':
        leftBrow.position.y = 0.044; rightBrow.position.y = 0.044;
        leftBrow.rotation.z = -0.34; rightBrow.rotation.z = 0.34;
        mouth.scale.set(0.92, 0.85, 1);
        break;
      case 'annoyed':
        leftBrow.position.y = 0.047; rightBrow.position.y = 0.047;
        leftBrow.rotation.z = -0.22; rightBrow.rotation.z = 0.22;
        mouth.scale.set(0.86, 0.8, 1); mouth.rotation.z = -0.08;
        break;
      case 'sarcastic':
        leftBrow.position.y = 0.064; rightBrow.position.y = 0.046;
        leftBrow.rotation.z = 0.12; rightBrow.rotation.z = 0.20;
        mouth.scale.set(0.95, 0.85, 1); mouth.rotation.z = 0.12;
        break;
      case 'worried':
      case 'tired':
        leftBrow.position.y = 0.050; rightBrow.position.y = 0.050;
        leftBrow.rotation.z = 0.26; rightBrow.rotation.z = -0.26;
        mouth.scale.set(0.82, 0.85, 1);
        break;
      case 'happy':
        leftBrow.position.y = 0.058; rightBrow.position.y = 0.058;
        mouth.scale.set(1.22, 1.15, 1);
        break;
      default:
        break;
    }
  }

  function setMouthOpen(amount = 0) {
    mouth.scale.y = Math.max(0.8, 1 + Math.max(0, Math.min(1, amount)) * 2.1);
  }

  function setBlink(amount = 0) {
    const a = Math.max(0, Math.min(1, amount));
    leftEye.lid.scale.y = Math.max(0.01, a);
    rightEye.lid.scale.y = Math.max(0.01, a);
    leftEye.lid.position.y = 0.016 - a * 0.016;
    rightEye.lid.position.y = 0.016 - a * 0.016;
  }

  function resetPose() {
    hips.position.set(0, 0.92, 0);
    hips.rotation.set(0, 0, 0);
    spine.rotation.set(0, 0, 0);
    neck.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0);
    leftArm.shoulder.rotation.set(0, 0, 0.08);
    leftArm.elbow.rotation.set(0, 0, 0);
    rightArm.shoulder.rotation.set(0, 0, -0.08);
    rightArm.elbow.rotation.set(0, 0, 0);
    leftLeg.hip.rotation.set(0, 0, 0);
    leftLeg.knee.rotation.set(0, 0, 0);
    rightLeg.hip.rotation.set(0, 0, 0);
    rightLeg.knee.rotation.set(0, 0, 0);
    setExpression('neutral');
    setMouthOpen(0);
    setBlink(0);
  }

  return {
    root, hips, spine, neck, head, leftArm, rightArm, leftLeg, rightLeg,
    leftEye, rightEye, leftBrow, rightBrow, mouth,
    setExpression, setMouthOpen, setBlink, resetPose,
  };
}

export function createCharacters(scene) {
  // ── FARAH (Hero sculpted rig matching source_documents/Farah.png) ──
  const farah = buildFarahHeroRig();
  scene.add(farah.root);

  // ── HAKIM (32yo, Male Lead, Unit 17-09) ──
  const hakim = buildCharacterRig({
    scale: 1.07,
    skinColor: '#c9956e',
    topColor: '#72777d',
    bottomColor: '#25282c',
    shoeColor: '#303235',
    hairColor: '#1b1715',
    hasStubble: true,
  });
  scene.add(hakim.root);

  const phone = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.135, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.25, metalness: 0.6 })
  );
  phone.position.set(0.02, -0.26, 0.03);
  phone.visible = false;
  hakim.rightArm.elbow.add(phone);
  hakim.phone = phone;

  const pen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.15, 8),
    new THREE.MeshStandardMaterial({ color: 0xd8a955, roughness: 0.3, metalness: 0.7 })
  );
  pen.position.set(0, -0.26, 0.04);
  pen.rotation.x = Math.PI / 2;
  pen.visible = false;
  hakim.rightArm.elbow.add(pen);
  hakim.pen = pen;

  // ── DANISH (6yo, Farah's son) ──
  const danish = buildCharacterRig({
    scale: 0.64,
    skinColor: '#dbb08e',
    topColor: '#7cb4e0',
    bottomColor: '#243044',
    shoeColor: '#f3f2ee',
    hairColor: '#1b1715',
    isChild: true,
    hasBackpack: true,
  });
  scene.add(danish.root);

  return { farah, hakim, danish };
}
