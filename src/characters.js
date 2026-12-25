import * as THREE from 'three';

function capsuleLimb(length, radiusTop, radiusBottom, mat) {
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 16);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = -length / 2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Shared humanoid builder with smooth joints, expressive face (eyes, blink, brows, mouth),
 * sleek sculpted hijab for Farah, and clean short-sleeve/hair fit for Hakim & Danish.
 */
function buildCharacterRig({
  scale = 1.0,
  skinColor = '#d6a47e',
  topColor = '#eee6d8',
  bottomColor = '#263246',
  shoeColor = '#f0efec',
  hairColor = '#1c1816',
  hijabColor = null,
  isFemale = false,
  isChild = false,
  hasStubble = false,
  hasBackpack = false,
}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.62 });
  const topMat = new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.85 });
  const bottomMat = new THREE.MeshStandardMaterial({ color: bottomColor, roughness: 0.88 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.65 });
  const darkMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.72 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf7, roughness: 0.22 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.18 });
  const lipMat = new THREE.MeshStandardMaterial({ color: isFemale ? 0xb56d6b : 0x9b6659, roughness: 0.52 });

  // Hips / Pelvis
  const hips = new THREE.Group();
  hips.position.y = 0.92;
  root.add(hips);

  const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.18), bottomMat);
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // Legs
  const buildLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.088, -0.05, 0);
    hips.add(hip);

    const thigh = capsuleLimb(0.42, 0.068, 0.054, bottomMat);
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.42;
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.053, 12, 10), bottomMat);
    knee.add(kneeCap);

    const calf = capsuleLimb(0.40, 0.052, 0.042, bottomMat);
    knee.add(calf);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.075, 0.21), shoeMat);
    foot.position.set(0, -0.415, 0.045);
    foot.castShadow = true;
    knee.add(foot);

    return { hip, knee };
  };
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Spine & Torso
  const spine = new THREE.Group();
  spine.position.y = 0.08;
  hips.add(spine);

  const torsoW = isFemale ? 0.28 : isChild ? 0.25 : 0.34;
  const torsoH = isChild ? 0.36 : 0.44;
  const torsoD = isFemale ? 0.18 : 0.20;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(torsoW, torsoH, torsoD), topMat);
  torso.position.y = torsoH / 2;
  torso.castShadow = true;
  spine.add(torso);

  // Softly rounded shoulders bar
  const shoulderGeo = new THREE.CylinderGeometry(torsoD / 2, torsoD / 2, torsoW + 0.07, 16);
  shoulderGeo.rotateZ(Math.PI / 2);
  const shoulders = new THREE.Mesh(shoulderGeo, topMat);
  shoulders.position.y = torsoH - 0.045;
  shoulders.castShadow = true;
  spine.add(shoulders);

  // Optional child backpack (Danish)
  if (hasBackpack) {
    const bpMat = new THREE.MeshStandardMaterial({ color: 0x1d2b44, roughness: 0.78 });
    const bp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.30, 0.14), bpMat);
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

  // Arms with smooth shoulder/elbow spheres & zero sleeve z-fighting
  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (torsoW / 2 + 0.05), torsoH - 0.055, 0);
    spine.add(shoulder);

    const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.052 : 0.058, 14, 12), topMat);
    shoulderBall.castShadow = true;
    shoulder.add(shoulderBall);

    const longSleeve = isFemale;
    const upper = capsuleLimb(0.28, longSleeve ? 0.048 : 0.042, longSleeve ? 0.042 : 0.036, longSleeve ? topMat : skinMat);
    shoulder.add(upper);

    if (!longSleeve) {
      // Short T-shirt sleeve cleanly wider than skin cylinder to avoid any z-fighting
      const sleeve = capsuleLimb(0.135, 0.058, 0.054, topMat);
      shoulder.add(sleeve);
    }

    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    shoulder.add(elbow);

    const elbowBall = new THREE.Mesh(
      new THREE.SphereGeometry(longSleeve ? 0.041 : 0.035, 12, 10),
      longSleeve ? topMat : skinMat
    );
    elbow.add(elbowBall);

    const fore = capsuleLimb(0.24, longSleeve ? 0.040 : 0.035, longSleeve ? 0.033 : 0.030, longSleeve ? topMat : skinMat);
    elbow.add(fore);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), skinMat);
    hand.scale.set(0.85, 1.15, 0.72);
    hand.position.y = -0.26;
    hand.castShadow = true;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Neck & Head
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

  // Subtle nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.040, 8), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.006, 0.110);
  head.add(nose);

  // Light stubble for Hakim
  if (hasStubble) {
    const stubbleMat = new THREE.MeshStandardMaterial({ color: 0x3b2f28, roughness: 0.95, transparent: true, opacity: 0.24 });
    const jaw = new THREE.Mesh(
      new THREE.SphereGeometry(0.102, 16, 12, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.34),
      stubbleMat
    );
    jaw.scale.set(0.92, 1.02, 0.95);
    jaw.position.set(0, -0.01, 0.014);
    head.add(jaw);
  }

  // Ears (when no hijab)
  if (!hijabColor) {
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), skinMat);
      ear.scale.set(0.55, 1.1, 0.85);
      ear.position.set(side * 0.104, -0.005, 0.0);
      head.add(ear);
    });
  }

  // Eyes (with smooth blinking eyelids)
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

    // Eyelid (collapsed when open so zero boxy rectangle shows above eyes)
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.032, 0.012), skinMat);
    lid.position.set(0, 0.016, 0.011);
    lid.scale.y = 0.01;
    eg.add(lid);

    return { group: eg, iris, lid };
  };
  const leftEye = buildEye(-1);
  const rightEye = buildEye(1);

  // Expressive Eyebrows
  const buildBrow = (side) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.009, 0.013), darkMat);
    b.position.set(side * 0.039, 0.052, 0.098);
    head.add(b);
    return b;
  };
  const leftBrow = buildBrow(-1);
  const rightBrow = buildBrow(1);

  // Mouth (animated height for lip sync & tilt/width for emotion)
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.010, 0.013), lipMat);
  mouth.position.set(0, -0.048, 0.099);
  head.add(mouth);

  // ── HIJAB (Sleek sculpted dusty-pink shawl — full clear face opening!) ──
  if (hijabColor) {
    const hMat = new THREE.MeshStandardMaterial({ color: hijabColor, roughness: 0.78 });
    const hDarkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hijabColor).multiplyScalar(0.90),
      roughness: 0.82,
    });

    // Smooth hood positioned behind cheeks so face stays 100% open & clean
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.128, 24, 20), hMat);
    hood.scale.set(1.02, 1.12, 0.92);
    hood.position.set(0, 0.015, -0.042);
    hood.castShadow = true;
    head.add(hood);

    // Subtle rounded brow band framing forehead and temples
    const browBand = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.020, 12, 26), hDarkMat);
    browBand.position.set(0, 0.014, 0.032);
    browBand.scale.set(0.95, 1.07, 0.90);
    head.add(browBand);

    // Soft neck wrap bridging head to shoulders seamlessly
    const neckWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.120, 0.13, 20), hDarkMat);
    neckWrap.scale.set(1.02, 1.0, 0.88);
    neckWrap.position.set(0, 0.038, -0.012);
    neck.add(neckWrap);

    // Soft slim chest drape flush with cream blouse
    const frontDrape = new THREE.Mesh(new THREE.SphereGeometry(0.132, 20, 16), hMat);
    frontDrape.scale.set(0.96, 0.72, 0.28);
    frontDrape.position.set(0, torsoH - 0.045, 0.082);
    frontDrape.castShadow = true;
    spine.add(frontDrape);

    // Smooth back drape neatly matching shoulder width
    const backDrape = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 16), hDarkMat);
    backDrape.scale.set(0.96, 0.82, 0.34);
    backDrape.position.set(0, torsoH - 0.04, -0.082);
    backDrape.castShadow = true;
    spine.add(backDrape);
  } else {
    // Smooth contoured short hair cap (sits ABOVE brows, never covers face!)
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.119, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.44),
      darkMat
    );
    hairCap.scale.set(0.96, 1.06, 1.02);
    hairCap.position.set(0, 0.026, -0.012);
    hairCap.castShadow = true;
    head.add(hairCap);

    // Soft sculpted front wave right at hairline
    const wave = new THREE.Mesh(new THREE.SphereGeometry(0.082, 18, 12), darkMat);
    wave.scale.set(1.05, 0.34, 0.56);
    wave.position.set(0, 0.108, 0.042);
    wave.rotation.x = 0.22;
    head.add(wave);

    // Back hair strictly behind ears (never pokes through cheeks/eyes!)
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.106, 18, 14), darkMat);
    backHair.scale.set(0.92, 0.72, 0.40);
    backHair.position.set(0, 0.016, -0.072);
    head.add(backHair);
  }

  function setExpression(name = 'neutral') {
    leftBrow.position.y = 0.052;
    rightBrow.position.y = 0.052;
    leftBrow.rotation.z = 0;
    rightBrow.rotation.z = 0;
    mouth.scale.set(1, 1, 1);
    mouth.rotation.z = 0;

    switch (name) {
      case 'angry':
        leftBrow.position.y = 0.044;
        rightBrow.position.y = 0.044;
        leftBrow.rotation.z = -0.34;
        rightBrow.rotation.z = 0.34;
        mouth.scale.set(0.92, 0.85, 1);
        break;
      case 'annoyed':
        leftBrow.position.y = 0.047;
        rightBrow.position.y = 0.047;
        leftBrow.rotation.z = -0.22;
        rightBrow.rotation.z = 0.22;
        mouth.scale.set(0.86, 0.8, 1);
        mouth.rotation.z = -0.08;
        break;
      case 'sarcastic':
        leftBrow.position.y = 0.064;
        rightBrow.position.y = 0.046;
        leftBrow.rotation.z = 0.12;
        rightBrow.rotation.z = 0.20;
        mouth.scale.set(0.95, 0.85, 1);
        mouth.rotation.z = 0.12;
        break;
      case 'surprised':
      case 'shocked':
        leftBrow.position.y = 0.068;
        rightBrow.position.y = 0.068;
        leftBrow.rotation.z = 0.12;
        rightBrow.rotation.z = -0.12;
        mouth.scale.set(0.65, 2.2, 1);
        break;
      case 'worried':
      case 'tired':
        leftBrow.position.y = 0.050;
        rightBrow.position.y = 0.050;
        leftBrow.rotation.z = 0.26;
        rightBrow.rotation.z = -0.26;
        mouth.scale.set(0.82, 0.85, 1);
        break;
      case 'happy':
        leftBrow.position.y = 0.058;
        rightBrow.position.y = 0.058;
        mouth.scale.set(1.22, 1.15, 1);
        break;
      default:
        break;
    }
  }

  function setMouthOpen(amount = 0) {
    const a = Math.max(0, Math.min(1, amount));
    mouth.scale.y = Math.max(0.8, 1 + a * 2.1);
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

export function createCharacters(scene) {
  // ── FARAH (30yo, Protagonist, Unit 17-08) ──
  const farah = buildCharacterRig({
    scale: 1.0,
    skinColor: '#d9a984',
    topColor: '#eee6d8',
    bottomColor: '#243044',
    shoeColor: '#f3f2ee',
    hijabColor: '#c59393',
    hairColor: '#3a2b28',
    isFemale: true,
  });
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

  // Smartphone prop held in Hakim's right hand (Shots 10 & 12)
  const phoneMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.25, metalness: 0.6 });
  const phone = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.135, 0.012), phoneMat);
  phone.position.set(0.02, -0.26, 0.03);
  phone.visible = false;
  hakim.rightArm.elbow.add(phone);
  hakim.phone = phone;

  // Pen prop held in Hakim's right hand (Shot 10 architect desk)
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
