"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  siAnthropic,
  siBetterauth,
  siClaude,
  siCloudflare,
  siCss,
  siDocker,
  siDrizzle,
  siEslint,
  siExpress,
  siFigma,
  siFirebase,
  siGit,
  siGithub,
  siGoogle,
  siGooglecloud,
  siGooglegemini,
  siGsap,
  siHtml5,
  siHuggingface,
  siJavascript,
  siLangchain,
  siMeta,
  siMistralai,
  siModelcontextprotocol,
  siMongodb,
  siMysql,
  siNeon,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siOllama,
  siOpenjdk,
  siPnpm,
  siPostgresql,
  siPostman,
  siPrisma,
  siPython,
  siRailway,
  siReact,
  siRedis,
  siShadcnui,
  siSpringboot,
  siSqlite,
  siSupabase,
  siTailwindcss,
  siThreedotjs,
  siTrpc,
  siTypescript,
  siUpstash,
  siVercel,
  siVite,
  siVitest,
  siZod,
} from "simple-icons";

/**
 * A 3×3×3 puzzle cube. Each face is one part of the stack (AI, frontend, backend, data, cloud and
 * platforms, tooling) in one blue, and every cube takes the colours of the faces it belongs to, inner
 * sides and bevels included. The main technology sits in the centre of its face, eight more around
 * it. It scrambles a few slice turns, holds, then solves itself by playing the turns back, so the
 * stack keeps falling back into order. On load the cubes fly in and lock into the block; the pointer
 * tilts it; scrolling out of the hero lifts the cubes apart.
 */

const N = 3;
const STEP = 1.04;
const TURN_TIME = 0.7;
/** Pauses: between turns, once scrambled, and once solved (the longest, so the faces read). */
const BEAT = 0.3;
const HOLD_SCRAMBLED = 1.4;
const HOLD_SOLVED = 4.5;
const SCRAMBLE_MOVES = 6;
/** How long the cubes take to fly in and lock into the block on load, in seconds. */
const INTRO = 4;

type Cell = {
  /** Integer grid position, -1..1. Updated after every turn. */
  grid: THREE.Vector3;
  orient: THREE.Quaternion;
  scatter: THREE.Vector3;
  spin: THREE.Euler;
  delay: number;
};

function rand(seed: number) {
  let t = seed;
  return () => {
    t = (t * 16807) % 2147483647;
    return (t - 1) / 2147483646;
  };
}

function buildCells(): Cell[] {
  const r = rand(23);
  const cells: Cell[] = [];
  const h = (N - 1) / 2;
  for (let x = 0; x < N; x += 1)
    for (let y = 0; y < N; y += 1)
      for (let z = 0; z < N; z += 1) {
        const grid = new THREE.Vector3(x - h, y - h, z - h);
        const dir = grid.clone().normalize();
        cells.push({
          grid,
          orient: new THREE.Quaternion(),
          scatter: new THREE.Vector3(dir.x * (8 + r() * 6), dir.y * (6 + r() * 5), 3 + r() * 9),
          spin: new THREE.Euler(r() * 4 - 2, r() * 4 - 2, r() * 4 - 2),
          // Lock in from the bottom layer up.
          delay: (y / N) * 0.5 + r() * 0.15,
        });
      }
  return cells;
}

/** An icon is a 24×24 SVG path (simple-icons) or, where the set has none, a drawing on the same grid. */
type Icon = { path: string } | { draw: (ctx: CanvasRenderingContext2D) => void };

/** simple-icons dropped the Amazon marks; the AWS mark is drawn instead: the word over the smile. */
const AWS: Icon = {
  draw: (ctx) => {
    ctx.font = "800 11.5px Helvetica, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("aws", 12, 12.5);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 1.9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(2.6, 15.6);
    ctx.quadraticCurveTo(11.5, 21.4, 20.4, 15.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(17.4, 15);
    ctx.lineTo(20.6, 15.6);
    ctx.lineTo(20.2, 18.7);
    ctx.stroke();
  },
};

const NAVY = new THREE.Color("#0c1660");
const WHITE = new THREE.Color("#ffffff");

/**
 * The six faces, each one part of the stack in one blue: the main technology first (the centre),
 * then the four edges, then the four corners. The three faces toward the viewer when solved are AI
 * (front), frontend (right) and backend (top).
 */
const FACES = [
  {
    n: [0, 0, 1],
    r: [0, 0, 0],
    color: "#2f50ff",
    icons: [siClaude, siGooglegemini, siAnthropic, siModelcontextprotocol, siPython, siLangchain, siHuggingface, siOllama, siMistralai],
  },
  {
    n: [1, 0, 0],
    r: [0, Math.PI / 2, 0],
    color: "#6b86ff",
    icons: [siNextdotjs, siReact, siTypescript, siTailwindcss, siVite, siJavascript, siShadcnui, siHtml5, siCss],
  },
  {
    n: [0, 1, 0],
    r: [-Math.PI / 2, 0, 0],
    color: "#eef1ff",
    icons: [siNodedotjs, siNestjs, siSpringboot, siOpenjdk, siExpress, siZod, siBetterauth, siPrisma, siTrpc],
  },
  {
    n: [0, 0, -1],
    r: [0, Math.PI, 0],
    color: "#1a2fb0",
    icons: [siPostgresql, siSupabase, siMysql, siRedis, siMongodb, siSqlite, siNeon, siUpstash, siDrizzle],
  },
  {
    n: [-1, 0, 0],
    r: [0, -Math.PI / 2, 0],
    color: "#c8d1ff",
    icons: [siVercel, AWS, siGooglecloud, siGoogle, siMeta, siRailway, siFirebase, siCloudflare, siGithub],
  },
  {
    n: [0, -1, 0],
    r: [Math.PI / 2, 0, 0],
    color: "#0c1660",
    icons: [siThreedotjs, siGsap, siGit, siDocker, siPnpm, siVitest, siEslint, siFigma, siPostman],
  },
].map((f) => {
  const color = new THREE.Color(f.color);
  // Relative luminance (the colour is already linear): light faces get navy logos, dark ones white.
  const luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;
  return {
    n: new THREE.Vector3(f.n[0], f.n[1], f.n[2]),
    q: new THREE.Quaternion().setFromEuler(new THREE.Euler(f.r[0], f.r[1], f.r[2])),
    color,
    ink: luminance > 0.25 ? NAVY : WHITE,
    icons: f.icons as Icon[],
  };
});

const ICONS = FACES.flatMap((f) => f.icons);
const ATLAS_COLS = 8;
const TILE = 256;
const LOGO = 0.56;

/** Draws every logo, white on transparent, into one texture: an 8×8 grid of 256 px tiles. */
function buildAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = ATLAS_COLS * TILE;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#fff";
    const pad = TILE * 0.06;
    ICONS.forEach((icon, i) => {
      ctx.save();
      ctx.translate((i % ATLAS_COLS) * TILE + pad, Math.floor(i / ATLAS_COLS) * TILE + pad);
      ctx.scale((TILE - pad * 2) / 24, (TILE - pad * 2) / 24);
      if ("path" in icon) ctx.fill(new Path2D(icon.path));
      else icon.draw(ctx);
      ctx.restore();
    });
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A logo on one cube: its transform in the cube's frame, its face, and its tile in the atlas. */
type Sticker = { cell: number; logo: THREE.Matrix4; face: number; icon: number };

/** One logo on every outer face of every cube: the centre gets slot 0, edges 1–4, corners 5–8. */
function buildStickers(cells: Cell[]): Sticker[] {
  const stickers: Sticker[] = [];
  const h = (N - 1) / 2;
  FACES.forEach((f, face) => {
    let edge = 0;
    let corner = 0;
    cells.forEach((c, cell) => {
      if (Math.abs(c.grid.dot(f.n) - h) > 0.01) return;
      // In-face coordinates off the centre line: 0 centre, 1 edge, 2 corner.
      const off = [0, 1, 2].filter((a) => f.n.getComponent(a) === 0 && Math.abs(c.grid.getComponent(a)) > 0.01).length;
      const slot = off === 0 ? 0 : off === 1 ? 1 + edge++ : 5 + corner++;
      const logo = new THREE.Matrix4().compose(f.n.clone().multiplyScalar(0.502), f.q, new THREE.Vector3(LOGO, LOGO, 1));
      stickers.push({ cell, logo, face, icon: face * 9 + slot });
    });
  });
  return stickers;
}

/**
 * The colour of each side of each cube (+x, −x, +y, −y, +z, −z, in the cube's own frame). An outer
 * side takes its face's colour; an inner side takes the colour of the outer side on the same axis,
 * and sides with none take the cube's first face, so a cube reads as one piece of its faces.
 */
function buildSideColors(cells: Cell[]) {
  const h = (N - 1) / 2;
  const sides = Array.from({ length: 6 }, () => new Float32Array(cells.length * 3));
  cells.forEach((c, i) => {
    const own = FACES.filter((f) => Math.abs(c.grid.dot(f.n) - h) < 0.01);
    const fallback = own[0]?.color ?? NAVY;
    for (let axis = 0; axis < 3; axis += 1) {
      const onAxis = own.find((f) => f.n.getComponent(axis) !== 0)?.color ?? fallback;
      for (let sign = 0; sign < 2; sign += 1) onAxis.toArray(sides[axis * 2 + sign], i * 3);
    }
  });
  return sides;
}

/** A slice turn: which axis and layer, and which way. */
type Move = { axis: 0 | 1 | 2; layer: number; dir: 1 | -1 };

/** A scramble that never turns the same slice twice in a row, so it always reads as a real mix. */
function scramble(r: () => number): Move[] {
  const moves: Move[] = [];
  while (moves.length < SCRAMBLE_MOVES) {
    const m: Move = { axis: Math.floor(r() * 3) as 0 | 1 | 2, layer: Math.floor(r() * N) - (N - 1) / 2, dir: r() < 0.5 ? 1 : -1 };
    const prev = moves[moves.length - 1];
    if (prev && prev.axis === m.axis && prev.layer === m.layer) continue;
    moves.push(m);
  }
  return moves;
}

const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)] as const;
const SIDE_ATTRS = ["aSidePX", "aSideNX", "aSidePY", "aSideNY", "aSidePZ", "aSideNZ"] as const;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Scratch objects reused every frame (there is only one block on the page).
const dummy = new THREE.Object3D();
const turnQ = new THREE.Quaternion();
const pos = new THREE.Vector3();
const quat = new THREE.Quaternion();
const stickerM = new THREE.Matrix4();

/**
 * Narrow screens: the cube's centre (x, y) and on-screen size (s) as fractions of the hero,
 * measured by the layer from where the name sits (s < 0 until measured).
 */
type Live = { progress: number; px: number; py: number; inside: boolean; narrow: { x: number; y: number; s: number } };
type Turn = Move & { start: number };
type Phase = "solved" | "scrambling" | "solving";

function Block({ live, still }: { live: React.RefObject<Live>; still: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const logos = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const cells = useMemo(() => buildCells(), []);
  const stickers = useMemo(() => buildStickers(cells), [cells]);
  const cellMatrices = useMemo(() => cells.map(() => new THREE.Matrix4()), [cells]);

  const geometry = useMemo(() => {
    // Each side of each cube reads its own colour (see buildSideColors).
    const g = new RoundedBoxGeometry(1, 1, 1, 3, 0.12);
    buildSideColors(cells).forEach((data, i) => g.setAttribute(SIDE_ATTRS[i], new THREE.InstancedBufferAttribute(data, 3)));
    return g;
  }, [cells]);
  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.1 });
    m.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>\n${SIDE_ATTRS.map((a) => `attribute vec3 ${a};`).join("\n")}\nvarying vec3 vSide;`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
  vec3 an = abs(normal);
  if (an.x >= an.y && an.x >= an.z) vSide = normal.x > 0.0 ? aSidePX : aSideNX;
  else if (an.y >= an.z) vSide = normal.y > 0.0 ? aSidePY : aSideNY;
  else vSide = normal.z > 0.0 ? aSidePZ : aSideNZ;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vSide;")
        .replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.rgb *= vSide;");
    };
    return m;
  }, []);
  const logoGeo = useMemo(() => {
    // Each logo reads its own tile of the atlas.
    const g = new THREE.PlaneGeometry(1, 1);
    const tiles = new Float32Array(stickers.length * 2);
    stickers.forEach((st, i) => {
      tiles[i * 2] = (st.icon % ATLAS_COLS) / ATLAS_COLS;
      tiles[i * 2 + 1] = (ATLAS_COLS - 1 - Math.floor(st.icon / ATLAS_COLS)) / ATLAS_COLS;
    });
    g.setAttribute("aTile", new THREE.InstancedBufferAttribute(tiles, 2));
    return g;
  }, [stickers]);
  const logoMaterial = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      map: buildAtlas(),
      transparent: true,
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    m.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec2 aTile;")
        .replace("#include <uv_vertex>", `#include <uv_vertex>\n  vMapUv = vMapUv / ${ATLAS_COLS}.0 + aTile;`);
    };
    return m;
  }, []);

  // Own clock: R3F resets clock.elapsedTime to 0 whenever the frameloop changes (the hero
  // leaving and re-entering the screen), which would leave a turn computing a huge angle.
  const state = useRef<{ time: number; turn: Turn | null; next: number; queue: Move[]; done: Move[]; phase: Phase; r: () => number }>({
    time: 0,
    turn: null,
    next: INTRO + 1.5,
    queue: [],
    done: [],
    phase: "solved",
    r: rand(7),
  });
  const { viewport, size } = useThree();

  useLayoutEffect(() => {
    const l = logos.current;
    if (!l) return;
    stickers.forEach((st, i) => l.setColorAt(i, FACES[st.face].ink));
    if (l.instanceColor) l.instanceColor.needsUpdate = true;
  }, [stickers]);

  // Wide screens: right of the name. Narrow screens: top-right corner, cropped by the edge.
  const wide = size.width >= 900;
  const span = N * STEP * 1.55; // on-screen extent of the tilted block
  const wideScale = Math.min((viewport.width * 0.3) / span, (viewport.height * 0.55) / span);

  useFrame((_, delta) => {
    const m = mesh.current;
    const g = group.current;
    const l = live.current;
    const s = state.current;
    if (!m || !g || !l) return;
    s.time += Math.min(delta, 0.1);
    const local = s.time;
    const intro = still ? 1 : Math.min(1, local / INTRO);
    const lift = l.progress;
    const dt = Math.min(delta, 1 / 30);
    // Narrow: a corner object, cropped by the right edge, above the name.
    const n = l.narrow.s > 0 ? l.narrow : { x: 0.8, y: 0.27, s: 0.55 };
    const scale = wide ? wideScale : (viewport.width * n.s) / span;
    const baseX = wide ? viewport.width * 0.24 : (n.x - 0.5) * viewport.width;
    const baseY = wide ? 0 : (0.5 - n.y) * viewport.height;

    // Solved → scramble a few turns → hold → play them back to solved → hold, and again.
    if (!still && !s.turn && local > s.next && lift < 0.05) {
      if (!s.queue.length) {
        if (s.phase === "solved") {
          s.queue = scramble(s.r);
          s.done = [];
          s.phase = "scrambling";
        } else if (s.phase === "scrambling") {
          s.queue = s.done
            .slice()
            .reverse()
            .map((mv) => ({ ...mv, dir: (mv.dir * -1) as 1 | -1 }));
          s.phase = "solving";
        }
      }
      const move = s.queue.shift();
      if (move) {
        s.turn = { ...move, start: local };
        if (s.phase === "scrambling") s.done.push(move);
      }
    }
    const turnK = s.turn ? easeInOut(Math.min(1, (local - s.turn.start) / TURN_TIME)) : 0;

    // Tilt so three faces always read; the pointer leans it further.
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.52 + l.py * 0.3, 3, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, -0.72 + l.px * 0.45 + (still ? 0 : Math.sin(local * 0.3) * 0.08), 3, dt);
    g.position.set(baseX, baseY + lift * 1.2, 0);
    g.scale.setScalar(scale);

    const turn = s.turn;
    if (turn) turnQ.setFromAxisAngle(AXES[turn.axis], (Math.PI / 2) * turn.dir * turnK);

    for (let i = 0; i < cells.length; i += 1) {
      const c = cells[i];
      const k = easeOut(Math.min(1, Math.max(0, (intro - c.delay) / 0.45)));

      pos.copy(c.grid);
      quat.copy(c.orient);
      if (turn && Math.abs(c.grid.getComponent(turn.axis) - turn.layer) < 0.01) {
        pos.applyQuaternion(turnQ);
        quat.premultiply(turnQ);
      }
      pos.multiplyScalar(STEP * (1 + lift * 1.1));

      dummy.position.set(
        THREE.MathUtils.lerp(c.scatter.x, pos.x, k),
        THREE.MathUtils.lerp(c.scatter.y, pos.y, k),
        THREE.MathUtils.lerp(c.scatter.z, pos.z, k),
      );
      dummy.quaternion.copy(quat);
      dummy.rotateX(c.spin.x * (1 - k) + lift * c.spin.x * 0.6);
      dummy.rotateY(c.spin.y * (1 - k) + lift * c.spin.y * 0.6);
      dummy.scale.setScalar(0.96 * (0.4 + 0.6 * k) * (1 - lift * 0.3));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      cellMatrices[i].copy(dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;

    // Logos ride on their cube.
    const lg = logos.current;
    if (lg) {
      stickers.forEach((st, i) => lg.setMatrixAt(i, stickerM.multiplyMatrices(cellMatrices[st.cell], st.logo)));
      lg.instanceMatrix.needsUpdate = true;
    }

    // Bake the finished turn into the grid so the next one starts from the new arrangement.
    if (turn && turnK >= 1) {
      for (const c of cells) {
        if (Math.abs(c.grid.getComponent(turn.axis) - turn.layer) < 0.01) {
          c.grid.applyQuaternion(turnQ);
          c.grid.set(Math.round(c.grid.x), Math.round(c.grid.y), Math.round(c.grid.z));
          c.orient.premultiply(turnQ).normalize();
        }
      }
      s.turn = null;
      if (s.queue.length) s.next = local + BEAT;
      else if (s.phase === "scrambling") s.next = local + HOLD_SCRAMBLED;
      else {
        s.phase = "solved";
        s.next = local + HOLD_SOLVED;
      }
    }
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[geometry, material, cells.length]} frustumCulled={false} />
      <instancedMesh ref={logos} args={[logoGeo, logoMaterial, stickers.length]} frustumCulled={false} />
    </group>
  );
}

type Props = { still: boolean; paused: boolean; live: React.RefObject<Live>; onLost: () => void };

export default function CubeMark({ still, paused, live, onLost }: Props) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={paused ? "never" : still ? "demand" : "always"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 14], fov: 32, near: 0.1, far: 60 }}
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onLost, { once: true })}
      style={{ background: "transparent" }}
    >
      <hemisphereLight args={["#ffffff", "#c7cde6", 1.1]} />
      <directionalLight position={[-5, 7, 8]} intensity={2.2} />
      <directionalLight position={[6, -2, 3]} intensity={0.7} color="#dfe5ff" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={4} position={[0, 6, 4]} scale={[14, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#dfe5ff" position={[-7, 0, 3]} rotation-y={Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[7, 0, 3]} rotation-y={-Math.PI / 2} scale={[10, 4, 1]} />
      </Environment>
      <Block live={live} still={still} />
    </Canvas>
  );
}

export type { Live };
