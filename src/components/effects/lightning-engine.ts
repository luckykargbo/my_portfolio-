/**
 * Lightweight 2D-canvas lightning + spark engine.
 * Draws jagged branching bolts with an electric glow and gravity-driven sparks.
 * The animation loop only runs while bolts or sparks are alive.
 */

interface Point {
  x: number;
  y: number;
}

interface BoltPath {
  pts: Point[];
  width: number;
}

interface Bolt {
  paths: BoltPath[];
  born: number;
  life: number;
  scale: number;
  flash: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  life: number;
  hue: number;
  size: number;
}

export interface StrikeOptions {
  fromX?: number;
  fromY?: number;
  scale?: number;
  sparkCount?: number;
  branches?: number;
  flash?: boolean;
}

export interface LightningEngine {
  strike: (x: number, y: number, options?: StrikeOptions) => void;
  emit: (x: number, y: number, count?: number, scale?: number) => void;
  destroy: () => void;
}

const SPARK_GRAVITY = 0.0009; // px per ms^2

function jaggedPath(a: Point, b: Point, roughness: number): Point[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return [a, b];

  const segments = Math.max(6, Math.round(len / 14));
  const nx = -dy / len;
  const ny = dx / len;
  const pts: Point[] = [a];

  for (let i = 1; i < segments; i += 1) {
    const t = i / segments;
    const taper = Math.sin(Math.PI * t);
    const offset = (Math.random() - 0.5) * roughness * taper;
    pts.push({ x: a.x + dx * t + nx * offset, y: a.y + dy * t + ny * offset });
  }

  pts.push(b);
  return pts;
}

function buildBoltPaths(a: Point, b: Point, scale: number, branches: number): BoltPath[] {
  const main = jaggedPath(a, b, 46 * scale);
  const paths: BoltPath[] = [{ pts: main, width: 1 }];
  const baseAngle = Math.atan2(b.y - a.y, b.x - a.x);

  for (let k = 0; k < branches; k += 1) {
    const idx = Math.floor(main.length * (0.25 + Math.random() * 0.55));
    const origin = main[Math.min(idx, main.length - 1)];
    const angle = baseAngle + (Math.random() - 0.5) * 1.7;
    const length = (30 + Math.random() * 70) * scale;
    const end = {
      x: origin.x + Math.cos(angle) * length,
      y: origin.y + Math.sin(angle) * length,
    };
    paths.push({ pts: jaggedPath(origin, end, 18 * scale), width: 0.55 });
  }

  return paths;
}

export function createLightningEngine(canvas: HTMLCanvasElement): LightningEngine {
  const ctx = canvas.getContext("2d");
  let bolts: Bolt[] = [];
  let sparks: Spark[] = [];
  let raf: number | null = null;
  let last = 0;
  let cssWidth = 0;
  let cssHeight = 0;

  function resize() {
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cssWidth = Math.max(1, rect.width);
    cssHeight = Math.max(1, rect.height);
    const w = Math.round(cssWidth * dpr);
    const h = Math.round(cssHeight * dpr);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function addSparks(x: number, y: number, count: number, scale: number, now: number) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.08 + Math.random() * 0.32) * scale;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.12 * scale,
        born: now,
        life: 380 + Math.random() * 520,
        hue: Math.random() > 0.35 ? 195 : 45,
        size: (0.8 + Math.random() * 1.4) * scale,
      });
    }
  }

  function drawPath(path: BoltPath, alpha: number, scale: number) {
    if (!ctx || path.pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(path.pts[0].x, path.pts[0].y);
    for (let i = 1; i < path.pts.length; i += 1) {
      ctx.lineTo(path.pts[i].x, path.pts[i].y);
    }

    ctx.shadowColor = "rgba(76, 201, 255, 0.95)";
    ctx.shadowBlur = 18 * scale;
    ctx.strokeStyle = `rgba(90, 190, 255, ${alpha * 0.45})`;
    ctx.lineWidth = 6 * scale * path.width;
    ctx.stroke();

    ctx.shadowBlur = 8 * scale;
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = Math.max(0.8, 1.8 * scale * path.width);
    ctx.stroke();
  }

  function frame(t: number) {
    if (!ctx) return;
    const dt = last ? Math.min(48, t - last) : 16;
    last = t;
    ctx.clearRect(0, 0, cssWidth, cssHeight);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    bolts = bolts.filter((bolt) => t - bolt.born < bolt.life);
    for (const bolt of bolts) {
      const age = t - bolt.born;
      const progress = age / bolt.life;
      const flicker = Math.random() > 0.25 ? 1 : 0.35;
      const alpha = Math.max(0, (1 - progress) * flicker);

      if (bolt.flash && age < 110) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = `rgba(200, 232, 255, ${0.22 * (1 - age / 110)})`;
        ctx.fillRect(0, 0, cssWidth, cssHeight);
      }

      for (const path of bolt.paths) drawPath(path, alpha, bolt.scale);
    }

    ctx.shadowBlur = 6;
    sparks = sparks.filter((spark) => t - spark.born < spark.life);
    for (const spark of sparks) {
      spark.vy += SPARK_GRAVITY * dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      const fade = 1 - (t - spark.born) / spark.life;
      const color =
        spark.hue === 45
          ? `rgba(255, 214, 102, ${fade})`
          : `rgba(125, 220, 255, ${fade})`;
      ctx.shadowColor = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = spark.size;
      ctx.beginPath();
      ctx.moveTo(spark.x, spark.y);
      ctx.lineTo(spark.x - spark.vx * 14, spark.y - spark.vy * 14);
      ctx.stroke();
    }

    if (bolts.length > 0 || sparks.length > 0) {
      raf = requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, cssWidth, cssHeight);
      raf = null;
      last = 0;
    }
  }

  function ensureLoop() {
    if (raf === null) raf = requestAnimationFrame(frame);
  }

  return {
    strike(x, y, options = {}) {
      if (!ctx) return;
      resize();
      const now = performance.now();
      const scale = options.scale ?? 1;
      const from = {
        x: options.fromX ?? x + (Math.random() - 0.5) * 140 * scale,
        y: options.fromY ?? -12,
      };

      bolts.push({
        paths: buildBoltPaths(from, { x, y }, scale, options.branches ?? 3),
        born: now,
        life: 520,
        scale,
        flash: options.flash ?? true,
      });

      // Secondary after-strike for a "cracking thunder" double flash
      if (Math.random() > 0.35) {
        bolts.push({
          paths: buildBoltPaths(
            { x: from.x + (Math.random() - 0.5) * 60 * scale, y: from.y },
            { x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 24 },
            scale * 0.8,
            2
          ),
          born: now + 90,
          life: 380,
          scale: scale * 0.8,
          flash: false,
        });
      }

      addSparks(x, y, options.sparkCount ?? 26, scale, now);
      ensureLoop();
    },
    emit(x, y, count = 2, scale = 0.6) {
      if (!ctx) return;
      if (raf === null) resize();
      addSparks(x, y, count, scale, performance.now());
      ensureLoop();
    },
    destroy() {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
      bolts = [];
      sparks = [];
    },
  };
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
