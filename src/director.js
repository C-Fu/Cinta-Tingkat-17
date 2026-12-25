import * as THREE from 'three';
import { getShotAtTime, getActiveLine } from './shots.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/**
 * Convert 35mm / 50mm focal lengths to vertical FOV in degrees.
 */
function lensToFov(lensMm, aspect) {
  const isVertical = aspect < 1.0;
  if (lensMm >= 50) return isVertical ? 42 : 33;
  return isVertical ? 56 : 44;
}

function applyBreathing(char, t, phase = 0) {
  const breath = Math.sin(t * 2.1 + phase);
  char.spine.rotation.x += breath * 0.015;
  char.hips.position.y += breath * 0.004;
}

function applyBlink(char, t, offset = 0) {
  const period = 3.6;
  const local = (t + offset) % period;
  char.setBlink(local < 0.14 ? Math.sin((local / 0.14) * Math.PI) : 0);
}

function applyLipSync(char, t, speakerMatch) {
  const line = getActiveLine(t);
  if (line && line.speaker.includes(speakerMatch) && line.speaker !== 'SFX') {
    const wave = Math.abs(Math.sin(t * 16.5)) * 0.72 + Math.abs(Math.sin(t * 7.3)) * 0.28;
    char.setMouthOpen(wave * 0.85);
  } else {
    char.setMouthOpen(0);
  }
}

function poseCarryBox(char, liftAmount = 1.0) {
  const a = clamp01(liftAmount);
  char.leftArm.shoulder.rotation.set(-0.92 * a - 0.15, 0, 0.22 * a + 0.08);
  char.leftArm.elbow.rotation.set(-0.85 * a, 0.22 * a, 0);
  char.rightArm.shoulder.rotation.set(-0.92 * a - 0.15, 0, -0.22 * a - 0.08);
  char.rightArm.elbow.rotation.set(-0.85 * a, -0.22 * a, 0);
  char.spine.rotation.x = 0.08 * a;
}

function poseCrossArms(char) {
  char.leftArm.shoulder.rotation.set(-0.78, 0.35, 0.26);
  char.leftArm.elbow.rotation.set(-1.18, 0.72, 0.22);
  char.rightArm.shoulder.rotation.set(-0.72, -0.35, -0.26);
  char.rightArm.elbow.rotation.set(-1.15, -0.72, -0.22);
}

function poseWalk(char, t, speed = 6.5) {
  const s = Math.sin(t * speed);
  char.leftLeg.hip.rotation.x = s * 0.38;
  char.leftLeg.knee.rotation.x = Math.max(0, -s * 0.42);
  char.rightLeg.hip.rotation.x = -s * 0.38;
  char.rightLeg.knee.rotation.x = Math.max(0, s * 0.42);
  char.leftArm.shoulder.rotation.x = -s * 0.28;
  char.rightArm.shoulder.rotation.x = s * 0.28;
  char.hips.position.y = 0.92 + Math.abs(Math.cos(t * speed)) * 0.025;
}

function poseHoldPhoneToEar(char) {
  // Natural raised arm holding phone next to right ear
  char.rightArm.shoulder.rotation.set(-1.35, -0.18, -0.38);
  char.rightArm.elbow.rotation.set(-1.42, 0.15, 0.26);
  char.leftArm.shoulder.rotation.set(-0.18, 0, 0.12);
  char.leftArm.elbow.rotation.set(-0.28, 0, 0);
}

function setCamera(camera, pos, lookAt, fov, handheldT = 0, handheldAmt = 0.01) {
  const hx = Math.sin(handheldT * 1.7) * handheldAmt;
  const hy = Math.cos(handheldT * 2.3) * handheldAmt * 0.6;
  camera.position.set(pos[0] + hx, pos[1] + hy, pos[2]);
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  if (Math.abs(camera.fov - fov) > 0.05) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}

/**
 * Character facing reminder (front face = local +Z):
 *   rotation.y =  0        -> faces +Z (toward Farah's end / 17-08)
 *   rotation.y =  Math.PI  -> faces -Z (toward Hakim's end / 17-09)
 *   rotation.y = -Math.PI/2 -> faces -X (out into corridor / sunset railing)
 *   rotation.y = +Math.PI/2 -> faces +X (into apartment)
 *
 * Door pivot signs so doors swing OPEN into the room (not blocking the corridor!):
 *   doorHakim (swingSign=-1): negative rotation.y swings inward (+X)
 *   doorFarah (swingSign=+1): positive rotation.y swings inward (+X)
 */
export function applyShotAtTime(t, env, chars, camera, aspect = 9 / 16) {
  const shot = getShotAtTime(t);
  const localT = t - shot.start;
  const dur = Math.max(0.01, shot.end - shot.start);
  const p = clamp01(localT / dur);

  const { farah, hakim, danish } = chars;
  const { doorFarah, doorHakim, heroBox, skyUniforms, motes, lights } = env;

  farah.resetPose();
  hakim.resetPose();
  danish.resetPose();
  farah.root.visible = true;
  hakim.root.visible = true;
  danish.root.visible = false;
  hakim.phone.visible = false;
  hakim.pen.visible = false;
  heroBox.visible = true;

  doorFarah.doorPivot.rotation.y = 0;
  doorFarah.grillePivot.rotation.y = 0;
  doorHakim.doorPivot.rotation.y = 0;
  doorHakim.grillePivot.rotation.y = 0;

  heroBox.position.set(0.56, 0.17, 1.05);
  heroBox.rotation.set(0, 0.12, 0);

  motes.position.y = Math.sin(t * 0.35) * 0.06;
  motes.rotation.y = t * 0.01;

  // Golden-hour (5:30 PM) -> Senja Dusk (6:45 PM)
  const dusk = clamp01((t - 28) / 30);
  skyUniforms.uDuskFactor.value = dusk;
  skyUniforms.uTopColor.value.set('#475274').lerp(new THREE.Color('#232542'), dusk);
  skyUniforms.uMidColor.value.set('#d98862').lerp(new THREE.Color('#8a4b5d'), dusk);
  skyUniforms.uHorizonColor.value.set('#ffbe73').lerp(new THREE.Color('#e06e4d'), dusk);
  lights.sunLight.intensity = lerp(2.45, 0.78, dusk);
  lights.sunLight.color.set('#ffbe7d').lerp(new THREE.Color('#ff8558'), dusk);
  lights.hemiLight.intensity = lerp(0.82, 0.48, dusk);
  lights.corridorPractical.intensity = lerp(1.35, 2.25, dusk);

  const fov35 = lensToFov(35, aspect);
  const fov50 = lensToFov(50, aspect);

  switch (shot.id) {
    // ── SHOT 01 | 00:00–00:04 | MS 35mm | Farah carries box, door 17-09 swings open!
    case 1: {
      const openEase = easeOut((t - 1.6) / 0.42);
      const startle = easeOut((t - 1.95) / 0.32);

      farah.root.position.set(0.24, 0, 1.05);
      farah.root.rotation.y = lerp(1.42, 2.65, startle);
      poseCarryBox(farah, 1.0);
      farah.head.rotation.y = lerp(0, 0.25, startle);
      farah.setExpression(t < 1.9 ? 'tired' : 'surprised');
      heroBox.position.set(
        0.24 + Math.sin(farah.root.rotation.y) * 0.32,
        1.04,
        1.05 + Math.cos(farah.root.rotation.y) * 0.32
      );
      heroBox.rotation.y = farah.root.rotation.y;

      // Door 17-09 swings OPEN inward into Hakim's apartment so he is visible!
      doorHakim.doorPivot.rotation.y = -openEase * 1.35;
      doorHakim.grillePivot.rotation.y = -openEase * 1.50;
      hakim.root.position.set(lerp(1.55, 1.02, openEase), 0, -1.75);
      hakim.root.rotation.y = -0.35;
      hakim.rightArm.shoulder.rotation.set(-0.55, 0, -0.22);
      hakim.setExpression('angry');

      setCamera(camera, [-0.52, 1.48, 3.05], [0.58, 1.30, -0.25], fov35, t, 0.012);
      break;
    }

    // ── SHOT 02 | 00:04–00:08 | MCU 50mm | Hakim clearly framed at 17-09 doorway (no grille bars!)
    case 2: {
      doorHakim.doorPivot.rotation.y = -1.45;
      doorHakim.grillePivot.rotation.y = -1.55;

      farah.root.visible = false;
      hakim.root.position.set(0.92, 0, -1.72);
      hakim.root.rotation.y = -0.52; // facing camera/Farah (+Z, -X)
      hakim.rightArm.shoulder.rotation.set(-0.42, 0, -0.24);
      hakim.leftArm.shoulder.rotation.set(-0.32, 0, 0.22);
      hakim.leftArm.elbow.rotation.set(-0.62, 0, 0);
      hakim.head.rotation.x = 0.04;
      hakim.setExpression('angry');

      const push = easeInOut(p);
      setCamera(
        camera,
        [lerp(0.05, 0.16, push), 1.48, lerp(-0.12, -0.38, push)],
        [0.92, 1.54, -1.72],
        fov50,
        t,
        0.007
      );
      break;
    }

    // ── SHOT 03 | 00:08–00:12 | MCU 50mm | Farah lowers box & adjusts dusty-pink hijab
    case 3: {
      doorHakim.doorPivot.rotation.y = -1.35;
      doorHakim.grillePivot.rotation.y = -1.50;

      const lower = easeInOut(localT / 1.2);
      const adj = easeInOut((localT - 1.35) / 0.65) * (1 - easeInOut((localT - 2.3) / 0.6));

      farah.root.position.set(0.28, 0, 1.05);
      farah.root.rotation.y = Math.PI - 0.18;
      farah.hips.position.y = 0.92 - Math.sin(lower * Math.PI) * 0.14;
      farah.spine.rotation.x = Math.sin(lower * Math.PI) * 0.22;

      if (lower < 0.95) {
        poseCarryBox(farah, 1.0 - lower * 0.55);
      } else {
        farah.rightArm.shoulder.rotation.set(-1.35 * adj, -0.2, -0.22);
        farah.rightArm.elbow.rotation.set(-1.15 * adj, 0, 0.2 * adj);
        farah.leftArm.shoulder.rotation.set(-0.18, 0, 0.12);
      }
      farah.setExpression('annoyed');

      heroBox.position.set(0.32, lerp(1.02, 0.17, lower), 0.72);
      heroBox.rotation.y = 0.08;

      const push = easeInOut(p);
      setCamera(
        camera,
        [lerp(-0.12, 0.02, push), 1.48, lerp(-0.55, -0.32, push)],
        [0.28, 1.45, 1.05],
        fov50,
        t,
        0.006
      );
      break;
    }

    // ── SHOT 04 | 00:12–00:17 | 2-SHOT 35mm | Clean lateral offset showing BOTH faces!
    case 4: {
      doorHakim.doorPivot.rotation.y = -1.35;
      doorHakim.grillePivot.rotation.y = -1.52;

      const stepOut = easeOut(localT / 1.1);
      // Farah foreground-left facing Hakim
      farah.root.position.set(-0.36, 0, 0.85);
      farah.root.rotation.y = Math.PI - 0.42;
      const talkBack = localT > 3.0 ? 1 : 0;
      if (talkBack) {
        farah.rightArm.shoulder.rotation.set(-0.68, 0, -0.22);
        farah.rightArm.elbow.rotation.set(-0.72, 0, 0);
      }
      farah.setExpression(talkBack ? 'angry' : 'annoyed');

      // Hakim midground-right stepping out, completely unobstructed!
      hakim.root.position.set(lerp(0.90, 0.62, stepOut), 0, lerp(-1.35, -0.78, stepOut));
      hakim.root.rotation.y = -0.38;
      const gesture = Math.sin(clamp01((localT - 0.4) / 2.4) * Math.PI);
      hakim.leftArm.shoulder.rotation.set(-0.85 * gesture, -0.25, 0.35);
      hakim.leftArm.elbow.rotation.set(-0.35 * gesture, 0, 0);
      hakim.setExpression('annoyed');

      setCamera(camera, [-0.68, 1.48, 2.75], [0.24, 1.30, -0.25], fov35, t, 0.01);
      break;
    }

    // ── SHOT 05 | 00:17–00:22 | OTS 50mm | Clean shoulder silhouette, zero mesh clip!
    case 5: {
      doorHakim.doorPivot.rotation.y = -1.25;
      doorHakim.grillePivot.rotation.y = -1.50;

      hakim.root.position.set(-0.22, 0, -0.75);
      hakim.root.rotation.y = 0.25;
      hakim.setExpression('sarcastic');

      farah.root.position.set(0.28, 0, 1.15);
      farah.root.rotation.y = Math.PI - 0.16;
      poseCrossArms(farah);
      farah.head.rotation.x = -0.04;
      farah.setExpression(localT > 2.5 ? 'angry' : 'annoyed');

      const push = easeInOut(p);
      setCamera(
        camera,
        [lerp(0.18, 0.22, push), 1.54, lerp(-1.42, -1.22, push)],
        [0.24, 1.46, 1.15],
        fov50,
        t,
        0.007
      );
      break;
    }

    // ── SHOT 06 | 00:22–00:26 | TIGHT 2-SHOT 50mm | Face-to-face ego stare-down
    case 6: {
      doorHakim.doorPivot.rotation.y = -1.25;
      doorHakim.grillePivot.rotation.y = -1.50;

      const stepCloser = easeInOut(localT / 1.2);
      farah.root.position.set(0.32, 0, 0.48);
      farah.root.rotation.y = Math.PI - 0.06;
      poseCrossArms(farah);
      farah.setExpression('angry');

      hakim.root.position.set(0.36, 0, lerp(-0.55, -0.32, stepCloser));
      hakim.root.rotation.y = 0.06;
      hakim.setExpression('sarcastic');

      setCamera(camera, [-1.02, 1.52, 0.08], [0.34, 1.46, 0.08], fov35, t, 0.004);
      break;
    }

    // ── SHOT 07 | 00:26–00:30 | MS -> CU 35mm | Hakim slams 17-09, Farah's reaction
    case 7: {
      const turnWalk = easeInOut(localT / 0.85);
      const slam = clamp01((localT - 0.72) / 0.22);
      doorHakim.doorPivot.rotation.y = lerp(-1.25, 0.0, slam);
      doorHakim.grillePivot.rotation.y = lerp(-1.50, 0.0, slam);

      hakim.root.position.set(lerp(0.65, 1.62, turnWalk), 0, lerp(-1.15, -1.75, turnWalk));
      hakim.root.rotation.y = lerp(2.2, 1.57, turnWalk);
      poseWalk(hakim, t, 8.0);
      hakim.root.visible = slam < 0.95;

      farah.root.position.set(0.26, 0, 1.02);
      farah.root.rotation.y = Math.PI - 0.16;
      farah.setExpression(localT > 1.0 ? 'annoyed' : 'surprised');

      const push = easeInOut((localT - 0.85) / 1.9);
      setCamera(
        camera,
        [lerp(-0.42, -0.02, push), 1.48, lerp(-0.88, -0.02, push)],
        [lerp(0.42, 0.26, push), lerp(1.38, 1.48, push), lerp(0.55, 1.02, push)],
        lerp(fov35, fov50, push),
        t,
        0.01
      );
      break;
    }

    // ── SHOT 08 | 00:30–00:35 | MS 35mm | Farah & Danish step cleanly into 17-08
    case 8: {
      hakim.root.visible = false;
      danish.root.visible = true;

      const doorOpen = easeOut(localT / 0.85);
      doorFarah.doorPivot.rotation.y = doorOpen * 1.25;
      doorFarah.grillePivot.rotation.y = -doorOpen * 1.15;

      const enter = easeInOut((localT - 0.4) / 4.2);
      farah.root.position.set(lerp(0.32, 1.12, enter), 0, 1.32);
      farah.root.rotation.y = Math.PI / 2;
      poseCarryBox(farah, 0.95);
      farah.head.rotation.y = localT < 2.8 ? -0.35 : 0.0;
      farah.setExpression('tired');
      heroBox.position.set(farah.root.position.x + 0.30, 1.02, 1.32);

      // Danish beside Farah — clear view of both faces!
      danish.root.position.set(lerp(0.05, 0.78, enter), 0, 2.02);
      danish.root.rotation.y = Math.PI / 2 + 0.35;
      if (enter > 0.02 && enter < 0.98) poseWalk(danish, t, 6.2);
      danish.head.rotation.x = -0.22;
      danish.setExpression('worried');

      setCamera(camera, [-0.92, 1.36, 2.85], [0.75, 1.15, 1.48], fov35, t, 0.008);
      break;
    }

    // ── SHOT 09 | 00:35–00:40 | MS 35mm | Rumah Farah 17-08 (both Farah & Danish visible!)
    case 9: {
      hakim.root.visible = false;
      danish.root.visible = true;
      heroBox.position.set(4.10, 0.57, 2.20);

      // Farah stands to the left facing slightly toward Danish & camera
      farah.root.position.set(3.15, 0, 2.25);
      farah.root.rotation.y = -0.65;
      farah.rightArm.shoulder.rotation.set(-1.32, -0.22, -0.22);
      farah.rightArm.elbow.rotation.set(-1.08, 0, 0.14);
      farah.setExpression('tired');

      // Danish standing unobstructed to the right beside the sofa/backpack
      danish.root.position.set(3.95, 0, 2.75);
      danish.root.rotation.y = -2.25;
      danish.setExpression('happy');

      const pan = easeInOut(p);
      setCamera(
        camera,
        [lerp(2.05, 2.28, pan), 1.40, lerp(0.55, 0.72, pan)],
        [3.65, 1.16, 2.48],
        fov35,
        t,
        0.007
      );
      break;
    }

    // ── SHOT 10 | 00:40–00:45 | MS 35mm | Rumah Hakim 17-09 Architect Office
    case 10: {
      farah.root.visible = false;
      heroBox.visible = false;

      hakim.root.position.set(4.10, 0, -2.10);
      hakim.root.rotation.y = Math.PI;
      hakim.hips.position.y = 0.64;
      hakim.leftLeg.hip.rotation.x = -1.45;
      hakim.leftLeg.knee.rotation.x = 1.42;
      hakim.rightLeg.hip.rotation.x = -1.45;
      hakim.rightLeg.knee.rotation.x = 1.42;

      const phonePhase = clamp01((localT - 2.0) / 0.8);
      if (phonePhase > 0.2) {
        hakim.phone.visible = true;
        poseHoldPhoneToEar(hakim);
        hakim.head.rotation.y = -0.18;
        hakim.setExpression('annoyed');
      } else {
        hakim.pen.visible = true;
        hakim.rightArm.shoulder.rotation.set(-0.68, -0.1, -0.15);
        hakim.rightArm.elbow.rotation.set(-0.78 + Math.sin(t * 9.0) * 0.12, 0, 0);
        hakim.setExpression('neutral');
      }

      const push = easeInOut(p);
      setCamera(
        camera,
        [lerp(2.45, 2.75, push), 1.46, lerp(-0.98, -1.28, push)],
        [4.05, 1.12, -2.55],
        fov35,
        t,
        0.007
      );
      break;
    }

    // ── SHOT 11 | 00:45–00:50 | MCU 50mm | Farah freezes near shared wall (facing camera!)
    case 11: {
      hakim.root.visible = false;
      heroBox.visible = false;

      const freeze = easeOut((localT - 1.0) / 0.6);
      farah.root.position.set(2.95, 0, 0.36);
      farah.root.rotation.y = 0.35; // 3/4 view toward camera so her expression reads cleanly!
      farah.head.rotation.y = lerp(0.18, -0.35, freeze);
      farah.leftArm.shoulder.rotation.set(-0.22, 0, 0.16);
      farah.rightArm.shoulder.rotation.set(-0.45 * freeze, 0, -0.18);
      farah.setExpression(localT > 1.2 ? 'worried' : 'neutral');

      const push = easeInOut(p);
      setCamera(
        camera,
        [lerp(3.25, 3.08, push), 1.48, lerp(1.92, 1.65, push)],
        [2.95, 1.48, 0.36],
        fov50,
        t,
        0.006
      );
      break;
    }

    // ── SHOT 12 | 00:50–00:55 | MCU 50mm | Hakim on phone facing camera! (Big Cliffhanger)
    case 12: {
      farah.root.visible = false;
      heroBox.visible = false;

      hakim.root.position.set(3.15, 0, -0.95);
      // Camera is at -Z looking toward +Z, so Hakim faces -Z (rotation.y = Math.PI) toward us!
      hakim.root.rotation.y = Math.PI + 0.25;
      hakim.phone.visible = true;
      poseHoldPhoneToEar(hakim);
      hakim.head.rotation.y = -0.12;
      hakim.setExpression('angry');

      const push = easeInOut(p);
      setCamera(
        camera,
        [lerp(2.75, 2.86, push), 1.54, lerp(-2.38, -2.08, push)],
        [3.15, 1.56, -0.95],
        fov50,
        t,
        0.006
      );
      break;
    }

    // ── SHOT 13 | 00:55–00:58 | Dramatic CU 50mm | Farah's shocked FACE directly to camera!
    case 13: {
      hakim.root.visible = false;
      heroBox.visible = false;

      farah.root.position.set(2.95, 0, 0.36);
      // Camera is at +Z looking toward -Z, so Farah faces +Z (rotation.y = 0) toward us!
      farah.root.rotation.y = 0.08;
      farah.rightArm.shoulder.rotation.set(-0.78, -0.22, -0.22);
      farah.rightArm.elbow.rotation.set(-0.95, 0, 0);
      farah.setExpression(localT > 0.4 ? 'shocked' : 'surprised');

      const push = easeInOut(p);
      setCamera(
        camera,
        [2.98, 1.51, lerp(1.52, 1.24, push)],
        [2.95, 1.50, 0.36],
        fov50,
        t,
        0.004
      );
      break;
    }

    // ── SHOT 14 | 00:58–01:00 | WS 35mm | Dusk corridor pull-back (17-08 & 17-09 closed)
    case 14: {
      farah.root.visible = false;
      hakim.root.visible = false;
      const pull = easeInOut(p);
      setCamera(
        camera,
        [lerp(-0.48, -0.78, pull), lerp(1.52, 1.62, pull), lerp(3.45, 4.45, pull)],
        [0.85, 1.28, -1.35],
        fov35,
        t,
        0.004
      );
      break;
    }

    default:
      break;
  }

  if (farah.root.visible) {
    applyBreathing(farah, t, 0);
    applyBlink(farah, t, 0.4);
    applyLipSync(farah, t, 'FARAH');
  }
  if (hakim.root.visible) {
    applyBreathing(hakim, t, 1.7);
    applyBlink(hakim, t, 1.9);
    applyLipSync(hakim, t, 'HAKIM');
  }
  if (danish.root.visible) {
    applyBreathing(danish, t, 0.8);
    applyBlink(danish, t, 0.9);
    applyLipSync(danish, t, 'DANISH');
  }

  return shot;
}
