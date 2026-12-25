import * as THREE from 'three';
import {
  createFloorTileTextures,
  createPlasterWallTexture,
  createWoodFloorTexture,
  createDoorWoodTexture,
  createPlaqueTexture,
  createCardboardTexture,
  createBlueprintTexture,
  createStainlessTexture,
  createSoccerBallTexture,
} from './textures.js';

function addBox(parent, w, h, d, mat, x, y, z, { cast = true, receive = true } = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

/**
 * Builds a complete hinged Malaysian apartment door + outer metal security grille.
 * Hinged at its pivot on the frame so rotation.y swings smoothly into/out of the doorway.
 */
function buildApartmentDoor(parent, { centerZ, woodVariant, plaqueText, swingSign = 1 }) {
  const wallX = 1.30;
  const doorW = 0.94;
  const doorH = 2.12;
  const doorD = 0.06;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.55, metalness: 0.25 });
  const grilleMat = new THREE.MeshStandardMaterial({ color: 0x1e1a18, roughness: 0.42, metalness: 0.65 });
  const woodMat = new THREE.MeshStandardMaterial({
    map: createDoorWoodTexture(woodVariant),
    roughness: 0.58,
    metalness: 0.05,
  });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0xcab082, roughness: 0.28, metalness: 0.82 });

  const group = new THREE.Group();
  group.position.set(wallX, 0, centerZ);
  parent.add(group);

  // Jambs and header around the doorway opening
  addBox(group, 0.22, doorH + 0.08, 0.08, frameMat, 0.02, (doorH + 0.08) / 2, -doorW / 2 - 0.04);
  addBox(group, 0.22, doorH + 0.08, 0.08, frameMat, 0.02, (doorH + 0.08) / 2, doorW / 2 + 0.04);
  addBox(group, 0.22, 0.09, doorW + 0.16, frameMat, 0.02, doorH + 0.045, 0);

  // Threshold strip
  addBox(group, 0.24, 0.02, doorW + 0.08, new THREE.MeshStandardMaterial({ color: 0x4b443e, roughness: 0.6 }), 0, 0.01, 0, { cast: false });

  // Inner wooden door pivot (hinged at -Z side of opening so +angle swings inward/outward cleanly)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.06, 0, swingSign > 0 ? -doorW / 2 : doorW / 2);
  group.add(doorPivot);

  const zOffset = swingSign > 0 ? doorW / 2 : -doorW / 2;
  const leaf = addBox(doorPivot, doorD, doorH - 0.02, doorW - 0.02, woodMat, 0, doorH / 2, zOffset);

  // Brass door handle (both sides) + peephole
  const handleZ = swingSign > 0 ? doorW - 0.12 : -doorW + 0.12;
  const handleOut = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), handleMat);
  handleOut.position.set(-0.045, 1.02, handleZ);
  doorPivot.add(handleOut);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.05), handleMat);
  plate.position.set(-0.035, 1.02, handleZ);
  doorPivot.add(plate);
  const peep = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.08, 12), handleMat);
  peep.rotation.z = Math.PI / 2;
  peep.position.set(0, 1.54, zOffset);
  doorPivot.add(peep);

  // Outer dark metal security grille (swings outward into corridor slightly when open)
  const grillePivot = new THREE.Group();
  grillePivot.position.set(-0.08, 0, swingSign > 0 ? -doorW / 2 : doorW / 2);
  group.add(grillePivot);

  // Outer bars
  addBox(grillePivot, 0.025, doorH - 0.04, 0.03, grilleMat, 0, doorH / 2, swingSign > 0 ? 0.015 : -0.015);
  addBox(grillePivot, 0.025, doorH - 0.04, 0.03, grilleMat, 0, doorH / 2, swingSign > 0 ? doorW - 0.015 : -doorW + 0.015);
  addBox(grillePivot, 0.025, 0.03, doorW, grilleMat, 0, doorH - 0.03, zOffset);
  addBox(grillePivot, 0.025, 0.03, doorW, grilleMat, 0, 0.05, zOffset);
  addBox(grillePivot, 0.025, 0.03, doorW, grilleMat, 0, 1.02, zOffset);
  // Vertical grille pickets
  for (let i = 1; i <= 5; i++) {
    const t = i / 6;
    const pz = swingSign > 0 ? t * doorW : -t * doorW;
    addBox(grillePivot, 0.018, doorH - 0.08, 0.018, grilleMat, 0, doorH / 2, pz);
  }
  // Small grille handle
  addBox(grillePivot, 0.06, 0.16, 0.025, grilleMat, -0.02, 1.02, handleZ);

  // Unit Plaque (`17-08` or `17-09`)
  const plaqueTex = createPlaqueTexture(plaqueText, '', { dark: true });
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.15, 0.30),
    new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35, metalness: 0.25 })
  );
  plaque.position.set(-0.02, 1.72, doorW / 2 + 0.28);
  group.add(plaque);

  // Small intercom bell box beneath plaque
  addBox(group, 0.04, 0.12, 0.075, new THREE.MeshStandardMaterial({ color: 0xe3dcd0, roughness: 0.45 }), -0.02, 1.32, doorW / 2 + 0.22, { cast: false });
  addBox(group, 0.02, 0.025, 0.025, new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.4 }), -0.042, 1.32, doorW / 2 + 0.22, { cast: false });

  return { group, doorPivot, grillePivot, leaf };
}

/**
 * Potted tropical apartment plant (Mood Board 01 & 02).
 */
function buildPottedPlant(parent, x, y, z, scale = 1.0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  parent.add(g);

  const potMat = new THREE.MeshStandardMaterial({ color: 0xc2b6a4, roughness: 0.8 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3d2e22, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f6b3e, roughness: 0.58, side: THREE.DoubleSide });
  const leafMatLight = new THREE.MeshStandardMaterial({ color: 0x52824b, roughness: 0.52, side: THREE.DoubleSide });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.32, 18), potMat);
  pot.position.y = 0.16;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 8, 20), potMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.32;
  g.add(rim);

  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), soilMat);
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.305;
  g.add(soil);

  // Broad arching leaves
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2 + (i % 2) * 0.25;
    const tilt = 0.32 + (i % 3) * 0.22;
    const stemGroup = new THREE.Group();
    stemGroup.position.y = 0.30;
    stemGroup.rotation.y = angle;
    stemGroup.rotation.z = tilt;

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.013, 0.34 + (i % 3) * 0.08, 6), leafMat);
    stem.position.y = 0.17;
    stemGroup.add(stem);

    const bladeGeo = new THREE.SphereGeometry(0.11, 10, 8);
    bladeGeo.scale(0.65, 1.5, 0.14);
    const blade = new THREE.Mesh(bladeGeo, i % 2 === 0 ? leafMat : leafMatLight);
    blade.position.y = 0.36 + (i % 3) * 0.07;
    blade.rotation.z = 0.35;
    blade.castShadow = true;
    stemGroup.add(blade);
    g.add(stemGroup);
  }

  return g;
}

/**
 * Builds a corrugated cardboard moving box with tape & label.
 */
function buildMovingBox(parent, w, h, d, label, x, y, z, rotY = 0) {
  const mat = new THREE.MeshStandardMaterial({
    map: createCardboardTexture(label),
    roughness: 0.88,
    metalness: 0.02,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Builds the golden-hour sky dome shader & KL-inspired distant city skyline.
 */
function buildSunsetBackdrop(scene) {
  const skyGeo = new THREE.SphereGeometry(120, 32, 24);
  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#475274') },
    uMidColor: { value: new THREE.Color('#d98862') },
    uHorizonColor: { value: new THREE.Color('#ffbe73') },
    uSunDir: { value: new THREE.Vector3(-0.92, 0.20, -0.34).normalize() },
    uDuskFactor: { value: 0.0 },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform float uDuskFactor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.20, 0.78, h));

        float sunAmt = max(dot(dir, uSunDir), 0.0);
        vec3 sunGlow = mix(vec3(1.0, 0.78, 0.45), vec3(0.95, 0.50, 0.35), uDuskFactor);
        col += sunGlow * pow(sunAmt, 10.0) * (0.45 - 0.15 * uDuskFactor);
        col += vec3(1.0, 0.96, 0.86) * pow(sunAmt, 220.0) * (1.2 - 0.5 * uDuskFactor);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  // Distant KL-style city skyline on BOTH -X (corridor view) and +X (living room balcony view)
  const skylineGroup = new THREE.Group();
  const bldgMat = new THREE.MeshStandardMaterial({ color: 0x3b3540, roughness: 0.9 });
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffd599 });

  const createCityCluster = (baseX, dirZSpread) => {
    for (let i = 0; i < 24; i++) {
      const w = 2.6 + (i % 4) * 1.4;
      const d = 3.0 + (i % 5) * 1.2;
      const h = 14 + ((i * 19) % 28);
      const z = -34 + i * dirZSpread + ((i % 3) - 1) * 2.5;
      const x = baseX + (i % 3) * (baseX < 0 ? -5.5 : 5.5);
      const b = addBox(skylineGroup, w, h, d, bldgMat, x, h / 2 - 22, z, { cast: false, receive: false });

      // Sparse glowing sunset apartment windows
      if (i % 2 === 0) {
        const winCount = 3 + (i % 4);
        for (let j = 0; j < winCount; j++) {
          const wy = -12 + ((i * 3 + j * 5) % Math.max(8, Math.floor(h - 6)));
          const wz = z + ((j % 3) - 1) * 0.9;
          const wx = baseX < 0 ? x + w / 2 + 0.05 : x - w / 2 - 0.05;
          const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.35), winMat);
          wMesh.position.set(wx, wy, wz);
          wMesh.rotation.y = baseX < 0 ? Math.PI / 2 : -Math.PI / 2;
          skylineGroup.add(wMesh);
        }
      }
      b.name = 'skyline_bldg';
    }
  };
  createCityCluster(-30, 3.0);
  createCityCluster(32, 3.0);
  scene.add(skylineGroup);

  // Subtle floating dust motes catching golden afternoon sunlight in the corridor
  const moteCount = 90;
  const moteGeo = new THREE.BufferGeometry();
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3 + 0] = -1.1 + Math.random() * 2.2;
    motePos[i * 3 + 1] = 0.4 + Math.random() * 2.1;
    motePos[i * 3 + 2] = -5.0 + Math.random() * 9.0;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xffd7a3,
    size: 0.025,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  return { skyUniforms, motes };
}

export function createEnvironment(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const floorTex = createFloorTileTextures(3, 14);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex.map,
    roughnessMap: floorTex.roughnessMap,
    roughness: 0.65,
    metalness: 0.04,
  });
  const creamWallMat = new THREE.MeshStandardMaterial({
    map: createPlasterWallTexture(4, 1, '#e8dfd0'),
    roughness: 0.9,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xc2b5a2, roughness: 0.85 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xded6c8, roughness: 0.92 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x2f2d2b, roughness: 0.45, metalness: 0.72 });

  // ── 1. LEVEL 17 CORRIDOR (x: -1.25 .. 1.30, z: -8.2 .. 5.5) ──
  const corridorLen = 13.7;
  const corridorCenterZ = -1.35;
  addBox(root, 2.75, 0.16, corridorLen, floorMat, 0.05, -0.08, corridorCenterZ, { cast: false });
  addBox(root, 2.85, 0.18, corridorLen, ceilingMat, 0.05, 2.84, corridorCenterZ, { cast: false });

  // Ceiling transverse beams
  for (let bz = -6.4; bz <= 4.2; bz += 3.1) {
    addBox(root, 2.75, 0.22, 0.22, trimMat, 0.05, 2.64, bz, { cast: true });
  }

  // Warm recessed ceiling light fixtures along corridor
  const lampEmissive = new THREE.MeshStandardMaterial({
    color: 0xfff0d4,
    emissive: 0xffd292,
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });
  const lampBezel = new THREE.MeshStandardMaterial({ color: 0x3b3632, roughness: 0.5 });
  for (let lz = -5.5; lz <= 3.5; lz += 3.0) {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 18), lampBezel);
    bezel.position.set(0.05, 2.74, lz);
    root.add(bezel);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.02, 16), lampEmissive);
    bulb.position.set(0.05, 2.725, lz);
    root.add(bulb);
  }

  // Open Parapet Balcony Wall & Metal Railing along x = -1.25
  addBox(root, 0.16, 0.88, corridorLen, creamWallMat, -1.25, 0.44, corridorCenterZ);
  addBox(root, 0.22, 0.06, corridorLen, trimMat, -1.25, 0.90, corridorCenterZ);
  // Top handrail & mid horizontal bar
  addBox(root, 0.04, 0.04, corridorLen, railMat, -1.25, 1.24, corridorCenterZ);
  addBox(root, 0.03, 0.025, corridorLen, railMat, -1.25, 1.08, corridorCenterZ);
  for (let rz = -7.8; rz <= 5.0; rz += 0.85) {
    addBox(root, 0.025, 0.34, 0.025, railMat, -1.25, 1.07, rz);
  }
  // Structural balcony columns framing sunset sky
  for (let cz = -7.8; cz <= 4.8; cz += 3.1) {
    addBox(root, 0.24, 2.85, 0.26, creamWallMat, -1.25, 1.425, cz);
  }

  // Right Apartment Wall (x = 1.30) with exact doorway cutouts for 17-08 (z=1.35) & 17-09 (z=-1.75)
  const wallX = 1.30;
  // Segments from z=-8.2 to 5.5 skipping [-2.22,-1.28] and [0.88,1.82]
  const wallSegments = [
    [-8.2, -2.22],
    [-1.28, 0.88],
    [1.82, 5.5],
  ];
  for (const [z0, z1] of wallSegments) {
    const len = z1 - z0;
    addBox(root, 0.16, 2.76, len, creamWallMat, wallX, 1.38, (z0 + z1) / 2);
    // Darker baseboard skirting
    addBox(root, 0.18, 0.11, len, new THREE.MeshStandardMaterial({ color: 0x7c7061, roughness: 0.8 }), wallX, 0.055, (z0 + z1) / 2, { cast: false });
  }
  // Lintels above doors
  addBox(root, 0.16, 0.64, 0.94, creamWallMat, wallX, 2.44, -1.75);
  addBox(root, 0.16, 0.64, 0.94, creamWallMat, wallX, 2.44, 1.35);

  // `Tingkat 17` hallway plaque between Unit 17-08 & 17-09
  const levelPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.30, 0.44),
    new THREE.MeshStandardMaterial({
      map: createPlaqueTexture('17', 'TINGKAT', { dark: true }),
      roughness: 0.35,
      metalness: 0.25,
    })
  );
  levelPlaque.position.set(wallX - 0.09, 1.66, -0.20);
  root.add(levelPlaque);

  // Far End Wall & Stainless-Steel Elevator Bay (z = -8.2)
  addBox(root, 2.85, 2.85, 0.2, creamWallMat, 0.05, 1.425, -8.2);
  const steelMat = new THREE.MeshStandardMaterial({
    map: createStainlessTexture(),
    roughness: 0.28,
    metalness: 0.78,
  });
  addBox(root, 1.36, 2.25, 0.08, railMat, 0.15, 1.125, -8.08);
  addBox(root, 0.56, 2.15, 0.06, steelMat, -0.14, 1.075, -8.04);
  addBox(root, 0.56, 2.15, 0.06, steelMat, 0.44, 1.075, -8.04);
  // Elevator floor badge `17`
  const elevBadge = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.16, 0.04),
    new THREE.MeshStandardMaterial({ map: createPlaqueTexture('17', '', { dark: true }), emissive: 0x332211 })
  );
  elevBadge.position.set(0.15, 2.40, -8.06);
  root.add(elevBadge);

  // ── 2. UNIT DOORS (17-08 Farah & 17-09 Hakim) ──
  const doorFarah = buildApartmentDoor(root, {
    centerZ: 1.35,
    woodVariant: 'farah',
    plaqueText: '17-08',
    swingSign: 1,
  });
  const doorHakim = buildApartmentDoor(root, {
    centerZ: -1.75,
    woodVariant: 'hakim',
    plaqueText: '17-09',
    swingSign: -1,
  });

  // ── 3. INTERIOR: RUMAH FARAH 17-08 (x: 1.3 .. 6.2, z: -0.2 .. 4.4) ──
  const farahGroup = new THREE.Group();
  root.add(farahGroup);

  const farahFloorMat = new THREE.MeshStandardMaterial({
    map: createWoodFloorTexture(3, 3, false),
    roughness: 0.62,
  });
  const farahWallMat = new THREE.MeshStandardMaterial({
    map: createPlasterWallTexture(2, 1, '#f0e9dd'),
    roughness: 0.9,
  });
  addBox(farahGroup, 4.9, 0.12, 4.6, farahFloorMat, 3.75, -0.06, 2.10, { cast: false });
  addBox(farahGroup, 4.9, 0.14, 4.6, ceilingMat, 3.75, 2.82, 2.10, { cast: false });
  // Shared thin dividing wall between 17-08 & 17-09 at z = -0.20
  addBox(farahGroup, 4.9, 2.78, 0.12, farahWallMat, 3.75, 1.39, -0.20);
  // Far side wall (z = 4.4)
  addBox(farahGroup, 4.9, 2.78, 0.14, farahWallMat, 3.75, 1.39, 4.40);
  // Back wall with wide sliding balcony window at x = 6.2
  addBox(farahGroup, 0.14, 2.78, 1.15, farahWallMat, 6.20, 1.39, 0.35);
  addBox(farahGroup, 0.14, 2.78, 1.15, farahWallMat, 6.20, 1.39, 3.85);
  addBox(farahGroup, 0.14, 0.60, 2.40, farahWallMat, 6.20, 2.48, 2.10);
  addBox(farahGroup, 0.14, 0.18, 2.40, farahWallMat, 6.20, 0.09, 2.10);
  // Glass window frame
  addBox(farahGroup, 0.04, 2.02, 0.04, railMat, 6.18, 1.19, 2.10);
  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffe4c4,
    transparent: true,
    opacity: 0.16,
    roughness: 0.08,
  });
  addBox(farahGroup, 0.02, 2.02, 2.38, windowGlassMat, 6.20, 1.19, 2.10, { cast: false, receive: false });

  // Grey fabric sofa (Mood Board 02)
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x6f7479, roughness: 0.92 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0xc59393, roughness: 0.88 });
  const sofaG = new THREE.Group();
  sofaG.position.set(4.15, 0, 3.45);
  farahGroup.add(sofaG);
  addBox(sofaG, 2.05, 0.38, 0.82, sofaMat, 0, 0.19, 0);
  addBox(sofaG, 2.05, 0.56, 0.22, sofaMat, 0, 0.56, 0.30);
  addBox(sofaG, 0.18, 0.50, 0.82, sofaMat, -0.94, 0.42, 0);
  addBox(sofaG, 0.18, 0.50, 0.82, sofaMat, 0.94, 0.42, 0);
  // Dusty-pink throw pillows tying Farah's palette to her home
  const p1 = addBox(sofaG, 0.32, 0.30, 0.12, cushionMat, -0.62, 0.52, 0.16);
  p1.rotation.z = 0.15;
  const p2 = addBox(sofaG, 0.32, 0.30, 0.12, new THREE.MeshStandardMaterial({ color: 0xe8dfd0, roughness: 0.9 }), 0.62, 0.52, 0.16);
  p2.rotation.z = -0.14;

  // Light wood coffee table + rug
  const rug = addBox(farahGroup, 2.2, 0.015, 1.5, new THREE.MeshStandardMaterial({ color: 0xd8cec0, roughness: 0.98 }), 4.10, 0.008, 2.15, { cast: false });
  rug.name = 'farah_rug';
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb2875e, roughness: 0.55 });
  addBox(farahGroup, 1.05, 0.05, 0.58, oakMat, 4.10, 0.38, 2.20);
  addBox(farahGroup, 0.06, 0.36, 0.06, oakMat, 3.65, 0.18, 1.98);
  addBox(farahGroup, 0.06, 0.36, 0.06, oakMat, 4.55, 0.18, 1.98);
  addBox(farahGroup, 0.06, 0.36, 0.06, oakMat, 3.65, 0.18, 2.42);
  addBox(farahGroup, 0.06, 0.36, 0.06, oakMat, 4.55, 0.18, 2.42);

  // Small framed artwork on shared wall
  addBox(farahGroup, 0.65, 0.48, 0.04, new THREE.MeshStandardMaterial({ color: 0x3b332d, roughness: 0.5 }), 3.35, 1.62, -0.12);
  addBox(farahGroup, 0.57, 0.40, 0.05, new THREE.MeshStandardMaterial({ color: 0xd5b1a8, roughness: 0.85 }), 3.35, 1.62, -0.115);

  // Interior stacked boxes & potted plant inside Farah's living room
  buildMovingBox(farahGroup, 0.48, 0.40, 0.44, 'BUKU', 5.25, 0.20, 0.55, 0.18);
  buildMovingBox(farahGroup, 0.42, 0.34, 0.38, 'MAINAN', 5.30, 0.57, 0.55, -0.12);
  buildPottedPlant(farahGroup, 5.55, 0, 3.70, 1.15);

  // Danish's navy backpack & soccer ball inside 17-08
  const backpackG = new THREE.Group();
  backpackG.position.set(3.22, 0, 3.15);
  backpackG.rotation.y = 0.42;
  farahGroup.add(backpackG);
  const bpMat = new THREE.MeshStandardMaterial({ color: 0x1e2c44, roughness: 0.78 });
  addBox(backpackG, 0.26, 0.34, 0.16, bpMat, 0, 0.17, 0);
  addBox(backpackG, 0.20, 0.16, 0.06, new THREE.MeshStandardMaterial({ color: 0x3a6494, roughness: 0.75 }), 0, 0.11, 0.10);

  const soccerBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 20, 16),
    new THREE.MeshStandardMaterial({ map: createSoccerBallTexture(), roughness: 0.45 })
  );
  soccerBall.position.set(3.52, 0.115, 2.75);
  soccerBall.castShadow = true;
  farahGroup.add(soccerBall);

  // ── 4. INTERIOR: RUMAH HAKIM 17-09 (x: 1.3 .. 6.2, z: -4.8 .. -0.2) ──
  const hakimGroup = new THREE.Group();
  root.add(hakimGroup);

  const hakimFloorMat = new THREE.MeshStandardMaterial({
    map: createWoodFloorTexture(3, 3, true),
    roughness: 0.58,
  });
  const hakimWallMat = new THREE.MeshStandardMaterial({
    map: createPlasterWallTexture(2, 1, '#585c61'),
    roughness: 0.88,
  });
  addBox(hakimGroup, 4.9, 0.12, 4.6, hakimFloorMat, 3.75, -0.06, -2.50, { cast: false });
  addBox(hakimGroup, 4.9, 0.14, 4.6, ceilingMat, 3.75, 2.82, -2.50, { cast: false });
  addBox(hakimGroup, 4.9, 2.78, 0.14, hakimWallMat, 3.75, 1.39, -4.80);
  addBox(hakimGroup, 0.14, 2.78, 4.6, hakimWallMat, 6.20, 1.39, -2.50);

  // Venetian blinds on Hakim's side window wall
  const blindMat = new THREE.MeshStandardMaterial({ color: 0x2a2725, roughness: 0.5 });
  for (let by = 0.85; by <= 2.25; by += 0.10) {
    const slat = addBox(hakimGroup, 0.06, 0.02, 2.1, blindMat, 6.08, by, -2.55, { cast: true });
    slat.rotation.z = 0.35;
  }
  // Warm sunset strip behind blinds
  const glowStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(2.05, 1.45),
    new THREE.MeshBasicMaterial({ color: 0xe6955a })
  );
  glowStrip.position.set(6.12, 1.55, -2.55);
  glowStrip.rotation.y = -Math.PI / 2;
  hakimGroup.add(glowStrip);

  // Architect's Dark Wood Desk
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3a2c22, roughness: 0.52 });
  const deskG = new THREE.Group();
  deskG.position.set(4.10, 0, -2.75);
  hakimGroup.add(deskG);
  addBox(deskG, 1.55, 0.055, 0.78, darkWoodMat, 0, 0.74, 0);
  addBox(deskG, 0.05, 0.72, 0.70, railMat, -0.72, 0.36, 0);
  addBox(deskG, 0.05, 0.72, 0.70, railMat, 0.72, 0.36, 0);

  // Monitor showing blueprint
  addBox(deskG, 0.58, 0.34, 0.03, railMat, 0.10, 1.02, -0.22);
  addBox(deskG, 0.08, 0.14, 0.06, railMat, 0.10, 0.82, -0.24);
  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.53, 0.29),
    new THREE.MeshBasicMaterial({ map: createBlueprintTexture({ darkScreen: true }) })
  );
  monScreen.position.set(0.10, 1.02, -0.203);
  deskG.add(monScreen);

  // Architectural blueprint sheet spread on desk
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.36),
    new THREE.MeshStandardMaterial({ map: createBlueprintTexture({ darkScreen: false }), roughness: 0.9 })
  );
  paper.rotation.x = -Math.PI / 2;
  paper.rotation.z = 0.12;
  paper.position.set(-0.22, 0.772, 0.12);
  deskG.add(paper);

  // Warm articulated desk lamp
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.025, 16), railMat);
  lampBase.position.set(-0.58, 0.78, -0.18);
  deskG.add(lampBase);
  const lampArm = addBox(deskG, 0.025, 0.42, 0.025, railMat, -0.58, 0.98, -0.18);
  lampArm.rotation.z = -0.25;
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.15, 16),
    new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.4, metalness: 0.5 })
  );
  lampShade.position.set(-0.46, 1.15, -0.14);
  lampShade.rotation.z = 0.55;
  deskG.add(lampShade);
  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xffe4ad })
  );
  lampBulb.position.set(-0.44, 1.09, -0.14);
  deskG.add(lampBulb);

  // Swivel ergonomic chair
  const chairG = new THREE.Group();
  chairG.position.set(4.10, 0, -2.05);
  chairG.rotation.y = Math.PI + 0.18;
  hakimGroup.add(chairG);
  addBox(chairG, 0.48, 0.07, 0.46, new THREE.MeshStandardMaterial({ color: 0x232528, roughness: 0.85 }), 0, 0.48, 0);
  addBox(chairG, 0.46, 0.56, 0.06, new THREE.MeshStandardMaterial({ color: 0x232528, roughness: 0.85 }), 0, 0.78, -0.22);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 10), railMat);
  pole.position.y = 0.25;
  chairG.add(pole);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = addBox(chairG, 0.035, 0.03, 0.26, railMat, Math.sin(a) * 0.13, 0.05, Math.cos(a) * 0.13);
    leg.rotation.y = a;
  }

  // Bookshelf with rolled architectural blueprints
  const shelfG = new THREE.Group();
  shelfG.position.set(3.25, 0, -4.45);
  hakimGroup.add(shelfG);
  addBox(shelfG, 1.35, 1.95, 0.34, darkWoodMat, 0, 0.975, 0);
  const rollMat = new THREE.MeshStandardMaterial({ color: 0xefe9dc, roughness: 0.8 });
  for (let r = 0; r < 5; r++) {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.46, 10), rollMat);
    roll.rotation.z = 0.15 * (r % 2 === 0 ? 1 : -1);
    roll.position.set(-0.42 + r * 0.14, 1.35, 0.10);
    shelfG.add(roll);
  }

  // ── 5. CORRIDOR MOVING PROPS (Mood Board 01 Continuity Lock) ──
  const propsGroup = new THREE.Group();
  root.add(propsGroup);

  // Stacked cardboard boxes beside Unit 17-08
  buildMovingBox(propsGroup, 0.50, 0.42, 0.46, 'DAPUR 17-08', 0.92, 0.21, 0.55, 0.08);
  buildMovingBox(propsGroup, 0.44, 0.36, 0.42, 'PAKAIAN', 0.94, 0.60, 0.52, -0.10);
  buildMovingBox(propsGroup, 0.46, 0.34, 0.40, 'FRAGILE', 0.94, 0.17, 2.22, 0.20);

  // Hero cardboard box that Farah carries in Shot 01, lowers in Shot 03, carries inside in Shot 08!
  const heroBox = buildMovingBox(propsGroup, 0.44, 0.34, 0.38, '17-08', 0.45, 1.05, 1.15, 0.1);

  // Black hand trolley leaning against wall next to boxes
  const trolleyG = new THREE.Group();
  trolleyG.position.set(1.06, 0, 0.12);
  trolleyG.rotation.y = -0.35;
  trolleyG.rotation.z = -0.10;
  propsGroup.add(trolleyG);
  addBox(trolleyG, 0.03, 1.18, 0.03, railMat, 0, 0.59, -0.14);
  addBox(trolleyG, 0.03, 1.18, 0.03, railMat, 0, 0.59, 0.14);
  addBox(trolleyG, 0.03, 0.03, 0.31, railMat, 0, 1.18, 0);
  addBox(trolleyG, 0.28, 0.025, 0.32, railMat, -0.12, 0.06, 0);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.9 });
  [-0.17, 0.17].forEach((wz) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 14), wheelMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(0.06, 0.075, wz);
    trolleyG.add(w);
  });

  // Dusty-pink hard-shell rolling suitcase (Mood Board 01 signature prop!)
  const suitG = new THREE.Group();
  suitG.position.set(0.88, 0, 2.68);
  suitG.rotation.y = -0.45;
  propsGroup.add(suitG);
  const pinkSuitMat = new THREE.MeshStandardMaterial({ color: 0xc89a9a, roughness: 0.36, metalness: 0.18 });
  addBox(suitG, 0.24, 0.54, 0.38, pinkSuitMat, 0, 0.31, 0);
  addBox(suitG, 0.03, 0.34, 0.03, railMat, 0, 0.72, -0.07);
  addBox(suitG, 0.03, 0.34, 0.03, railMat, 0, 0.72, 0.07);
  addBox(suitG, 0.04, 0.03, 0.17, railMat, 0, 0.89, 0);

  // Potted plants lining the open Level 17 parapet
  buildPottedPlant(root, -0.92, 0, 0.15, 1.0);
  buildPottedPlant(root, -0.92, 0, -2.95, 1.08);
  buildPottedPlant(root, -0.92, 0, 3.15, 0.92);

  // ── 6. LIGHTING & SUNSET SKY ──
  const { skyUniforms, motes } = buildSunsetBackdrop(scene);

  const hemiLight = new THREE.HemisphereLight(0xffe1bd, 0x5c4f46, 0.78);
  scene.add(hemiLight);

  // Warm 5:30 PM Golden-Hour Directional Sun streaming from -X balcony into corridor
  const sunLight = new THREE.DirectionalLight(0xffbe7d, 2.45);
  sunLight.position.set(-10, 4.4, -2.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 28;
  sunLight.shadow.camera.left = -8;
  sunLight.shadow.camera.right = 8;
  sunLight.shadow.camera.top = 6;
  sunLight.shadow.camera.bottom = -4;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Subtle cool dusk fill from elevator end
  const fillLight = new THREE.DirectionalLight(0x9cb4d8, 0.42);
  fillLight.position.set(2, 2.4, -9);
  scene.add(fillLight);

  // Warm corridor overhead practical light between 17-08 & 17-09
  const corridorPractical = new THREE.PointLight(0xffdfb0, 1.4, 7.5, 1.6);
  corridorPractical.position.set(0.15, 2.58, -0.2);
  scene.add(corridorPractical);

  // Interior Rumah Farah (17-08) warm living room light
  const farahRoomLight = new THREE.PointLight(0xffe0b5, 2.2, 8.0, 1.4);
  farahRoomLight.position.set(3.8, 2.45, 2.15);
  scene.add(farahRoomLight);

  // Interior Rumah Hakim (17-09) warm architect desk lamp light + cool evening rim
  const hakimDeskLight = new THREE.PointLight(0xffb866, 2.8, 5.2, 1.5);
  hakimDeskLight.position.set(3.75, 1.32, -2.65);
  scene.add(hakimDeskLight);

  const hakimRimLight = new THREE.PointLight(0x7ca2cc, 1.15, 5.5, 1.6);
  hakimRimLight.position.set(5.4, 1.9, -2.4);
  scene.add(hakimRimLight);

  return {
    root,
    doorFarah,
    doorHakim,
    heroBox,
    skyUniforms,
    motes,
    lights: {
      hemiLight,
      sunLight,
      fillLight,
      corridorPractical,
      farahRoomLight,
      hakimDeskLight,
      hakimRimLight,
    },
  };
}
