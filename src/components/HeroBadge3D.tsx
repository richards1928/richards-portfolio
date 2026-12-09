"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from "@react-three/rapier";
import { usePassport, type StampId } from "@/context/PassportContext";
import { useSitePreferences } from "@/context/SitePreferencesContext";
import type { GitHubContributionData } from "@/lib/githubContributions";
import {
  createWovenLanyardCanvas,
  drawBackBadgeCanvas,
  drawFrontBadgeCanvas,
  type BadgeThemeMode,
} from "@/lib/badgeTextures";

const CARD_W = 2.42;
const CARD_H = 3.69;
const CARD_D = 0.056;
const CARD_R = 0.19;
const RIBBON_SEGMENTS = 24;
const RIBBON_HALF_W = 0.135;

// Scene framing (camera z=12, fov 28 => visible y ≈ -2.64..3.34 in a 520x720 canvas)
const ANCHOR_Y = 3.42;
const ROPE_SEG = 0.36;
const DRAG_CLAMP_X = 0.9;
const DRAG_MIN_Y = -1.55;
const DRAG_MAX_Y = 1.15;

const FALLBACK_WEEKS = [
  [0, 1, 2, 1, 0, 2, 1],
  [1, 2, 3, 2, 1, 0, 1],
  [0, 1, 1, 3, 2, 1, 0],
  [2, 3, 2, 1, 2, 1, 0],
  [1, 0, 2, 4, 3, 2, 1],
  [0, 2, 3, 2, 1, 1, 0],
  [1, 2, 4, 3, 2, 0, 1],
  [2, 1, 2, 3, 4, 2, 1],
  [1, 3, 2, 1, 2, 1, 0],
  [0, 2, 3, 4, 3, 2, 1],
  [2, 3, 2, 2, 3, 1, 1],
  [1, 2, 4, 3, 2, 2, 1],
];

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function createRoundedFaceGeometry(w: number, h: number, r: number): THREE.ShapeGeometry {
  const shape = createRoundedRectShape(w, h, r);
  const geom = new THREE.ShapeGeometry(shape, 16);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uvs[i * 2] = (px + w / 2) / w;
    uvs[i * 2 + 1] = (py + h / 2) / h;
  }
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return geom;
}

function createRibbonGeometry(segments: number): THREE.BufferGeometry {
  const vertCount = (segments + 1) * 2;
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    uvs[i * 4] = 0;
    uvs[i * 4 + 1] = t * 1.9;
    uvs[i * 4 + 2] = 1;
    uvs[i * 4 + 3] = t * 1.9;
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, b, b, c, d);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  return geom;
}

function applySceneEnvironment(target: THREE.Scene, tex: THREE.Texture | null, intensity = 1) {
  target.environment = tex;
  target.environmentIntensity = intensity;
}

function flagTextureDirty(tex: THREE.Texture) {
  tex.needsUpdate = true;
}

/** Generates a soft studio environment reflection map without external HDR network requests. */
function StudioEnvironment({ intensity }: { intensity: number }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = new RoomEnvironment();
    const rt = pmrem.fromScene(env, 0.04);
    applySceneEnvironment(scene, rt.texture, intensity);
    return () => {
      applySceneEnvironment(scene, null);
      rt.dispose();
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, intensity]);

  return null;
}

interface BadgeRigProps {
  theme: BadgeThemeMode;
  frontTexture: THREE.CanvasTexture;
  backTexture: THREE.CanvasTexture;
  lanyardTexture: THREE.CanvasTexture;
  isFlipped: boolean;
  onToggleFlip: () => void;
  onShiftReset: () => void;
  onReady: () => void;
}

function PhysicsBadgeRig({
  theme,
  frontTexture,
  backTexture,
  lanyardTexture,
  isFlipped,
  onToggleFlip,
  onShiftReset,
  onReady,
}: BadgeRigProps) {
  const fixedRef = useRef<RapierRigidBody>(null!);
  const j1Ref = useRef<RapierRigidBody>(null!);
  const j2Ref = useRef<RapierRigidBody>(null!);
  const j3Ref = useRef<RapierRigidBody>(null!);
  const j4Ref = useRef<RapierRigidBody>(null!);
  const cardRef = useRef<RapierRigidBody>(null!);
  const cardVisualGroupRef = useRef<THREE.Group>(null);
  const ribbonMeshRef = useRef<THREE.Mesh>(null);

  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);

  const dragStateRef = useRef({
    active: false,
    startClientX: 0,
    startClientY: 0,
    movedPx: 0,
    offset: new THREE.Vector3(),
    lastTarget: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    shiftKey: false,
  });

  const flipAngleRef = useRef(0);
  const readySignaledRef = useRef(false);

  // Reusable scratch vectors (zero per-frame allocations)
  const scratch = useMemo(
    () => ({
      p0: new THREE.Vector3(),
      p1: new THREE.Vector3(),
      p2: new THREE.Vector3(),
      p3: new THREE.Vector3(),
      p4: new THREE.Vector3(),
      p5: new THREE.Vector3(),
      clipLocal: new THREE.Vector3(0, CARD_H / 2 + 0.2, 0),
      cardQuat: new THREE.Quaternion(),
      curve: new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]),
      pt: new THREE.Vector3(),
      tan: new THREE.Vector3(),
      side: new THREE.Vector3(),
      camDir: new THREE.Vector3(0, 0, 1),
      rayDir: new THREE.Vector3(),
      targetPos: new THREE.Vector3(),
    }),
    []
  );

  // 4-segment Rapier rope + spherical joint to card clip
  useRopeJoint(fixedRef, j1Ref, [[0, 0, 0], [0, 0, 0], ROPE_SEG]);
  useRopeJoint(j1Ref, j2Ref, [[0, 0, 0], [0, 0, 0], ROPE_SEG]);
  useRopeJoint(j2Ref, j3Ref, [[0, 0, 0], [0, 0, 0], ROPE_SEG]);
  useRopeJoint(j3Ref, j4Ref, [[0, 0, 0], [0, 0, 0], ROPE_SEG]);
  useSphericalJoint(j4Ref, cardRef, [[0, 0, 0], [0, CARD_H / 2 + 0.24, 0]]);

  // Card geometries (disposed on unmount)
  const { bodyGeom, faceGeom, ribbonGeom } = useMemo(() => {
    const shape = createRoundedRectShape(CARD_W, CARD_H, CARD_R);
    const body = new THREE.ExtrudeGeometry(shape, {
      depth: CARD_D,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 3,
      curveSegments: 16,
    });
    body.translate(0, 0, -CARD_D / 2);

    const face = createRoundedFaceGeometry(CARD_W - 0.02, CARD_H - 0.02, CARD_R - 0.01);
    const ribbon = createRibbonGeometry(RIBBON_SEGMENTS);
    return { bodyGeom: body, faceGeom: face, ribbonGeom: ribbon };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeom.dispose();
      faceGeom.dispose();
      ribbonGeom.dispose();
    };
  }, [bodyGeom, faceGeom, ribbonGeom]);

  // Update document cursor for grab/grabbing affordance
  useEffect(() => {
    if (dragging) {
      document.body.style.cursor = "grabbing";
    } else if (hovered) {
      document.body.style.cursor = "grab";
    } else {
      document.body.style.cursor = "";
    }
    return () => {
      document.body.style.cursor = "";
    };
  }, [dragging, hovered]);

  // Global pointermove / pointerup so dragging outside the mesh releases cleanly
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds.active) return;
      ds.movedPx = Math.max(
        ds.movedPx,
        Math.hypot(e.clientX - ds.startClientX, e.clientY - ds.startClientY)
      );
    };

    const onUp = () => {
      const ds = dragStateRef.current;
      if (!ds.active) return;
      ds.active = false;
      setDragging(false);

      const card = cardRef.current;
      if (ds.movedPx < 7) {
        if (ds.shiftKey) {
          onShiftReset();
        } else {
          onToggleFlip();
          // Subtle tactile rotational nudge on flip
          if (card) {
            card.applyTorqueImpulse({ x: 0, y: 0.08, z: 0 }, true);
          }
        }
      } else if (card) {
        // Apply clamped toss velocity on release so it swings back realistically
        const vx = Math.max(-7, Math.min(7, ds.vel.x));
        const vy = Math.max(-7, Math.min(8, ds.vel.y));
        card.setLinvel({ x: vx, y: vy, z: 0 }, true);
        card.setAngvel({ x: 0, y: vx * 0.25, z: -vx * 0.14 }, true);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [onShiftReset, onToggleFlip]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const card = cardRef.current;
    if (!card) return;

    const t = card.translation();
    const ds = dragStateRef.current;
    ds.active = true;
    ds.startClientX = e.nativeEvent.clientX;
    ds.startClientY = e.nativeEvent.clientY;
    ds.movedPx = 0;
    ds.shiftKey = e.nativeEvent.shiftKey;
    ds.offset.set(t.x - e.point.x, t.y - e.point.y, 0);
    ds.lastTarget.set(t.x, t.y, 0);
    ds.vel.set(0, 0, 0);
    setDragging(true);
  };

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const fixed = fixedRef.current;
    const j1 = j1Ref.current;
    const j2 = j2Ref.current;
    const j3 = j3Ref.current;
    const j4 = j4Ref.current;
    const card = cardRef.current;

    if (!fixed || !j1 || !j2 || !j3 || !j4 || !card) return;

    if (!readySignaledRef.current) {
      readySignaledRef.current = true;
      onReady();
    }

    // 1. Handle kinematic dragging (clamped so card never leaves hero) OR gentle cursor sway
    const ds = dragStateRef.current;
    if (ds.active) {
      // Unproject pointer onto z = 0 plane
      scratch.rayDir.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      scratch.rayDir.sub(state.camera.position).normalize();
      const dist = -state.camera.position.z / (scratch.rayDir.z || -1);
      scratch.targetPos
        .copy(state.camera.position)
        .addScaledVector(scratch.rayDir, dist)
        .add(ds.offset);

      // Clamp tightly inside hero canvas bounds
      const clampedX = Math.max(-DRAG_CLAMP_X, Math.min(DRAG_CLAMP_X, scratch.targetPos.x));
      const clampedY = Math.max(DRAG_MIN_Y, Math.min(DRAG_MAX_Y, scratch.targetPos.y));

      if (dt > 0.001) {
        const nextVx = (clampedX - ds.lastTarget.x) / dt;
        const nextVy = (clampedY - ds.lastTarget.y) / dt;
        ds.vel.x = ds.vel.x * 0.65 + nextVx * 0.35;
        ds.vel.y = ds.vel.y * 0.65 + nextVy * 0.35;
      }
      ds.lastTarget.set(clampedX, clampedY, 0);
      card.setNextKinematicTranslation({ x: clampedX, y: clampedY, z: 0 });
    } else {
      // Soft safety clamp: keep the free-swinging card inside the hero canvas after a toss
      const pos = card.translation();
      const lin = card.linvel();
      if (Math.abs(pos.x) > DRAG_CLAMP_X + 0.35) {
        card.setLinvel({ x: lin.x * -0.35, y: lin.y, z: lin.z }, true);
      }

      // Gentle cursor sway + soft self-centering yaw so the card faces the viewer
      const rot = card.rotation();
      const ang = card.angvel();
      const targetYaw = state.pointer.x * 0.24;
      const targetPitch = -state.pointer.y * 0.12;
      const yawCorrection = (targetYaw - rot.y * 2) * 0.9 - ang.y * 0.35;
      const pitchCorrection = (targetPitch - rot.x * 2) * 0.6 - ang.x * 0.3;
      card.setAngvel(
        {
          x: ang.x + pitchCorrection * dt * 6,
          y: ang.y + yawCorrection * dt * 6,
          z: ang.z * (1 - dt * 1.4),
        },
        true
      );
      // Subtle horizontal cursor breeze on the lower lanyard
      const lin2 = card.linvel();
      const targetSwayX = state.pointer.x * 0.32;
      const swayAccelX = (targetSwayX - pos.x) * 1.1;
      card.setLinvel(
        {
          x: lin2.x + swayAccelX * dt,
          y: lin2.y,
          z: -pos.z * 3.5,
        },
        true
      );
    }

    // 2. Smoothly animate click-to-flip rotation on the inner visual group
    const targetFlip = isFlipped ? Math.PI : 0;
    flipAngleRef.current += (targetFlip - flipAngleRef.current) * Math.min(1, dt * 11);
    if (cardVisualGroupRef.current) {
      cardVisualGroupRef.current.rotation.y = flipAngleRef.current;
    }

    // 3. Update woven lanyard ribbon geometry from physics joint positions
    const tf = fixed.translation();
    const t1 = j1.translation();
    const t2 = j2.translation();
    const t3 = j3.translation();
    const t4 = j4.translation();
    const tc = card.translation();
    const rc = card.rotation();

    scratch.cardQuat.set(rc.x, rc.y, rc.z, rc.w);
    scratch.p0.set(tc.x, tc.y, tc.z);
    scratch.p5.copy(scratch.clipLocal).applyQuaternion(scratch.cardQuat).add(scratch.p0);

    scratch.curve.points[0].set(tf.x, tf.y, tf.z);
    scratch.curve.points[1].set(t1.x, t1.y, t1.z);
    scratch.curve.points[2].set(t2.x, t2.y, t2.z);
    scratch.curve.points[3].set(t3.x, t3.y, t3.z);
    scratch.curve.points[4].set(t4.x, t4.y, t4.z);
    scratch.curve.points[5].copy(scratch.p5);

    const ribbonMesh = ribbonMeshRef.current;
    if (ribbonMesh) {
      const geom = ribbonMesh.geometry;
      const posAttr = geom.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i <= RIBBON_SEGMENTS; i++) {
        const u = i / RIBBON_SEGMENTS;
        scratch.curve.getPoint(u, scratch.pt);
        scratch.curve.getTangent(u, scratch.tan).normalize();
        scratch.side.crossVectors(scratch.tan, scratch.camDir).normalize().multiplyScalar(RIBBON_HALF_W);

        const idx = i * 2;
        posAttr.setXYZ(
          idx,
          scratch.pt.x - scratch.side.x,
          scratch.pt.y - scratch.side.y,
          scratch.pt.z - scratch.side.z
        );
        posAttr.setXYZ(
          idx + 1,
          scratch.pt.x + scratch.side.x,
          scratch.pt.y + scratch.side.y,
          scratch.pt.z + scratch.side.z
        );
      }
      posAttr.needsUpdate = true;
      geom.computeVertexNormals();
    }
  });

  const edgeColor = theme === "dark" ? "#2E2026" : "#EAE2D6";
  const metalColor = theme === "dark" ? "#CFC6CB" : "#BEB8B3";

  return (
    <>
      {/* Fixed anchor at the top of the hero */}
      <RigidBody ref={fixedRef} type="fixed" position={[0, ANCHOR_Y, 0]} />

      {/* 4 dynamic rope segments (real mass so joints don't stretch under the card's weight) */}
      <RigidBody ref={j1Ref} position={[0, ANCHOR_Y - ROPE_SEG, 0]} linearDamping={2.4} angularDamping={2.4} canSleep={false}>
        <BallCollider args={[0.08]} mass={0.55} />
      </RigidBody>
      <RigidBody ref={j2Ref} position={[0, ANCHOR_Y - ROPE_SEG * 2, 0]} linearDamping={2.4} angularDamping={2.4} canSleep={false}>
        <BallCollider args={[0.08]} mass={0.55} />
      </RigidBody>
      <RigidBody ref={j3Ref} position={[0, ANCHOR_Y - ROPE_SEG * 3, 0]} linearDamping={2.4} angularDamping={2.4} canSleep={false}>
        <BallCollider args={[0.08]} mass={0.55} />
      </RigidBody>
      <RigidBody ref={j4Ref} position={[0, ANCHOR_Y - ROPE_SEG * 4, 0]} linearDamping={2.4} angularDamping={2.4} canSleep={false}>
        <BallCollider args={[0.08]} mass={0.55} />
      </RigidBody>

      {/* Woven burgundy fabric lanyard strap */}
      <mesh ref={ribbonMeshRef} geometry={ribbonGeom} frustumCulled={false}>
        <meshStandardMaterial
          map={lanyardTexture}
          roughness={0.82}
          metalness={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Hanging 3D ID Card + Brushed Metal Clip */}
      <RigidBody
        ref={cardRef}
        position={[0, ANCHOR_Y - ROPE_SEG * 4 - (CARD_H / 2 + 0.24), 0]}
        type={dragging ? "kinematicPosition" : "dynamic"}
        linearDamping={1.9}
        angularDamping={3.0}
        canSleep={false}
      >
        <CuboidCollider args={[CARD_W / 2, CARD_H / 2, 0.06]} mass={1.1} />

        {/* Brushed Metal Swivel Clasp & Ring */}
        <group position={[0, CARD_H / 2 + 0.04, 0]}>
          {/* Top D-ring */}
          <mesh position={[0, 0.21, 0]}>
            <torusGeometry args={[0.11, 0.024, 12, 24]} />
            <meshStandardMaterial color={metalColor} metalness={0.92} roughness={0.2} />
          </mesh>
          {/* Swivel barrel */}
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.055, 0.065, 0.14, 16]} />
            <meshStandardMaterial color={metalColor} metalness={0.9} roughness={0.22} />
          </mesh>
          {/* Card slot clamp */}
          <mesh position={[0, -0.02, 0]}>
            <boxGeometry args={[0.36, 0.12, 0.11]} />
            <meshStandardMaterial color={theme === "dark" ? "#7B3348" : "#51202F"} metalness={0.5} roughness={0.35} />
          </mesh>
        </group>

        {/* Flippable Laminate Card Assembly */}
        <group
          ref={cardVisualGroupRef}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={() => setHovered(false)}
          onPointerDown={handlePointerDown}
        >
          {/* Thin rounded extruded card body */}
          <mesh geometry={bodyGeom}>
            <meshPhysicalMaterial
              color={edgeColor}
              roughness={0.3}
              metalness={0.05}
              clearcoat={1}
              clearcoatRoughness={0.16}
              envMapIntensity={theme === "dark" ? 0.7 : 0.4}
            />
          </mesh>

          {/* Front glossy laminate face */}
          <mesh geometry={faceGeom} position={[0, 0, CARD_D / 2 + 0.018]}>
            <meshPhysicalMaterial
              map={frontTexture}
              roughness={0.32}
              metalness={0}
              clearcoat={1}
              clearcoatRoughness={0.12}
              envMapIntensity={theme === "dark" ? 0.32 : 0.16}
            />
          </mesh>

          {/* Back glossy laminate face */}
          <mesh
            geometry={faceGeom}
            position={[0, 0, -(CARD_D / 2 + 0.018)]}
            rotation={[0, Math.PI, 0]}
          >
            <meshPhysicalMaterial
              map={backTexture}
              roughness={0.32}
              metalness={0}
              clearcoat={1}
              clearcoatRoughness={0.12}
              envMapIntensity={theme === "dark" ? 0.32 : 0.16}
            />
          </mesh>
        </group>
      </RigidBody>
    </>
  );
}

export interface HeroBadge3DProps {
  isVisible: boolean;
  githubGraph?: GitHubContributionData;
  onReady?: () => void;
}

export default function HeroBadge3D({
  isVisible,
  githubGraph,
  onReady,
}: HeroBadge3DProps) {
  const { theme } = useSitePreferences();
  const { collectedSet, count, total, isComplete, resetStamps } = usePassport();
  const [isFlipped, setIsFlipped] = useState(false);
  const [hydTime, setHydTime] = useState("");
  const [photoImg, setPhotoImg] = useState<HTMLImageElement | null>(null);

  // Load portrait photograph once for the front badge texture
  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.src = "/images/richards-profile.jpg";
    img.onload = () => setPhotoImg(img);
  }, []);

  // Live Hyderabad IST clock (only ticks while hero is visible & flipped)
  useEffect(() => {
    if (!isVisible) return;
    const sync = () => {
      try {
        const fmt = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        });
        setHydTime(fmt.format(new Date()));
      } catch {
        setHydTime(new Date().toTimeString().slice(0, 8));
      }
    };
    sync();
    const id = setInterval(sync, 1000);
    return () => clearInterval(id);
  }, [isVisible]);

  // Allocate persistent CanvasTextures once and redraw when theme/stamps/photo/time update
  const { frontCanvas, backCanvas, frontTexture, backTexture } = useMemo(() => {
    const fc = document.createElement("canvas");
    fc.width = 720;
    fc.height = 1098;
    const bc = document.createElement("canvas");
    bc.width = 720;
    bc.height = 1098;

    const ft = new THREE.CanvasTexture(fc);
    ft.colorSpace = THREE.SRGBColorSpace;
    ft.anisotropy = 4;

    const bt = new THREE.CanvasTexture(bc);
    bt.colorSpace = THREE.SRGBColorSpace;
    bt.anisotropy = 4;

    return { frontCanvas: fc, backCanvas: bc, frontTexture: ft, backTexture: bt };
  }, []);

  // Woven burgundy lanyard texture (regenerates on theme change)
  const lanyardTexture = useMemo(() => {
    const canvas = createWovenLanyardCanvas(theme);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }, [theme]);

  useEffect(() => {
    return () => {
      frontTexture.dispose();
      backTexture.dispose();
    };
  }, [frontTexture, backTexture]);

  useEffect(() => {
    return () => {
      lanyardTexture.dispose();
    };
  }, [lanyardTexture]);

  // Redraw front canvas texture when theme, photo, or stamp count changes
  useEffect(() => {
    drawFrontBadgeCanvas({
      canvas: frontCanvas,
      theme,
      photo: photoImg,
      stampCount: count,
      totalStamps: total,
      isComplete,
    });
    flagTextureDirty(frontTexture);
  }, [frontCanvas, theme, photoImg, count, total, isComplete, frontTexture]);

  // Redraw back canvas texture when theme, stamps, time, or GitHub graph changes
  const graphWeeks = githubGraph?.weeks ?? FALLBACK_WEEKS;
  useEffect(() => {
    drawBackBadgeCanvas({
      canvas: backCanvas,
      theme,
      collectedSet: collectedSet as Set<StampId>,
      hydTime,
      graphWeeks,
      isComplete,
    });
    flagTextureDirty(backTexture);
  }, [backCanvas, theme, collectedSet, hydTime, graphWeeks, isComplete, backTexture]);

  return (
    <div
      data-testid="hero-badge-3d"
      data-flipped={isFlipped ? "true" : "false"}
      data-theme={theme}
      data-visible={isVisible ? "true" : "false"}
      className="relative w-full h-full select-none"
    >
      {/* Keyboard-accessible flip control for screen-reader & Tab users */}
      <button
        type="button"
        onClick={() => setIsFlipped((f) => !f)}
        aria-label={isFlipped ? "Flip 3D identity badge to front" : "Flip 3D identity badge to back"}
        className="sr-only focus:not-sr-only focus:absolute focus:bottom-2 focus:left-1/2 focus:-translate-x-1/2 focus:z-30 focus:px-3 focus:py-1.5 focus:rounded-full focus:bg-[var(--accent-fill)] focus:text-[#FFFCF7] focus:text-xs focus:font-mono"
      >
        {isFlipped ? "Show badge front" : "Flip 3D badge"}
      </button>

      <Canvas
        flat
        dpr={[1, 1.5]}
        frameloop={isVisible ? "always" : "never"}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0.35, 12], fov: 28 }}
        style={{ width: "100%", height: "100%", background: "transparent" }}
      >
        <StudioEnvironment intensity={theme === "dark" ? 0.34 : 0.32} />
        <ambientLight intensity={theme === "dark" ? 0.56 : 0.6} />
        <directionalLight
          position={[4, 6, 8]}
          intensity={theme === "dark" ? 0.74 : 0.74}
          color={theme === "dark" ? "#FCE8EE" : "#FFFBF4"}
        />
        <directionalLight
          position={[-5, -2, 4]}
          intensity={theme === "dark" ? 0.3 : 0.12}
          color="#E299AB"
        />

        <Physics gravity={[0, -22, 0]} interpolate timeStep={1 / 60} paused={!isVisible}>
          <PhysicsBadgeRig
            theme={theme}
            frontTexture={frontTexture}
            backTexture={backTexture}
            lanyardTexture={lanyardTexture}
            isFlipped={isFlipped}
            onToggleFlip={() => setIsFlipped((f) => !f)}
            onShiftReset={resetStamps}
            onReady={() => onReady?.()}
          />
        </Physics>
      </Canvas>
    </div>
  );
}
