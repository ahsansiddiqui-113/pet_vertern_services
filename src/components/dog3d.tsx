"use client";

import { useEffect, useRef, useState } from "react";
import type * as ThreeNS from "three";
import { PeekDog, RunningDogs } from "@/components/dogs";
import { cn } from "@/lib/utils";

type Three = typeof ThreeNS;
type Coat = { coat: number; dark: number; light: number };

const COATS: Record<string, Coat> = {
  golden: { coat: 0xd9a05b, dark: 0x8a5a2b, light: 0xf3dcbc },
  brown: { coat: 0x9a6334, dark: 0x4f3018, light: 0xe3c89f },
  cream: { coat: 0xf0dcb4, dark: 0xc79a5a, light: 0xfff3dc },
  grey: { coat: 0x8d98a3, dark: 0x4d5762, light: 0xdde3e8 },
};

type DogRig = {
  root: ThreeNS.Group;
  rig: ThreeNS.Group;
  head: ThreeNS.Group;
  tail: ThreeNS.Group;
  legs: { pivot: ThreeNS.Group; phase: number }[];
  dispose: () => void;
};

/** Procedural 3D dog facing +x, standing on y = 0. */
function buildDog(T: Three, c: Coat): DogRig {
  const geos: ThreeNS.BufferGeometry[] = [];
  const mats: ThreeNS.Material[] = [];
  const mat = (color: number, rough = 0.95) => {
    const m = new T.MeshStandardMaterial({ color, roughness: rough });
    mats.push(m);
    return m;
  };
  const geo = <G extends ThreeNS.BufferGeometry>(g: G) => (geos.push(g), g);
  const coat = mat(c.coat), dark = mat(c.dark), light = mat(c.light);
  const black = mat(0x16130f, 0.25), pink = mat(0xf27d8f, 0.6), white = mat(0xffffff, 0.2);

  const root = new T.Group();
  const rig = new T.Group();
  root.add(rig);

  const mesh = (g: ThreeNS.BufferGeometry, m: ThreeNS.Material, x: number, y: number, z: number, parent: ThreeNS.Object3D = rig) => {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };

  // body, chest and haunch
  const body = mesh(geo(new T.CapsuleGeometry(0.4, 0.95, 10, 20)), coat, 0, 1.02, 0);
  body.rotation.z = Math.PI / 2;
  body.scale.set(1, 1, 0.92);
  mesh(geo(new T.SphereGeometry(0.44, 24, 18)), coat, 0.58, 1.07, 0);
  mesh(geo(new T.SphereGeometry(0.42, 24, 18)), coat, -0.62, 1.04, 0);
  const belly = mesh(geo(new T.SphereGeometry(0.36, 20, 14)), light, 0.1, 0.8, 0);
  belly.scale.set(2.1, 0.7, 0.85);

  // neck + head
  const neck = mesh(geo(new T.CapsuleGeometry(0.2, 0.3, 8, 14)), coat, 0.88, 1.32, 0);
  neck.rotation.z = -0.55;
  const head = new T.Group();
  head.position.set(1.05, 1.5, 0);
  rig.add(head);
  mesh(geo(new T.SphereGeometry(0.35, 28, 20)), coat, 0, 0, 0, head);
  const snout = mesh(geo(new T.SphereGeometry(0.26, 22, 16)), light, 0.3, -0.1, 0, head);
  snout.scale.set(1.15, 0.7, 0.85);
  mesh(geo(new T.SphereGeometry(0.075, 14, 12)), black, 0.57, -0.03, 0, head);
  const tongue = mesh(geo(new T.SphereGeometry(0.08, 12, 10)), pink, 0.38, -0.27, 0, head);
  tongue.scale.set(1.2, 0.35, 0.85);
  for (const s of [-1, 1]) {
    // eyes sit on the surface of the head sphere (radius 0.35), slightly proud of it
    mesh(geo(new T.SphereGeometry(0.062, 16, 16)), black, 0.238, 0.122, 0.216 * s, head);
    mesh(geo(new T.SphereGeometry(0.02, 8, 8)), white, 0.27, 0.15, 0.226 * s, head);
    const ear = mesh(geo(new T.SphereGeometry(0.2, 18, 14)), dark, -0.08, 0.06, 0.28 * s, head);
    ear.scale.set(0.5, 1.25, 0.55);
    ear.rotation.x = 0.35 * s;
  }

  // legs (pivot at the hip so they swing)
  const legs: DogRig["legs"] = [];
  const legSpots: [number, number, number][] = [
    [0.58, 0.2, 0], // front left
    [0.58, -0.2, Math.PI], // front right
    [-0.6, 0.2, Math.PI], // back left
    [-0.6, -0.2, 0], // back right
  ];
  for (const [x, z, phase] of legSpots) {
    const pivot = new T.Group();
    pivot.position.set(x, 0.86, z);
    mesh(geo(new T.CapsuleGeometry(0.1, 0.5, 6, 12)), coat, 0, -0.33, 0, pivot);
    const paw = mesh(geo(new T.SphereGeometry(0.13, 14, 12)), light, 0.04, -0.74, 0, pivot);
    paw.scale.set(1.35, 0.65, 1);
    rig.add(pivot);
    legs.push({ pivot, phase });
  }

  // tail
  const tail = new T.Group();
  tail.position.set(-0.98, 1.18, 0);
  mesh(geo(new T.CapsuleGeometry(0.065, 0.55, 6, 10)), coat, 0, 0.3, 0, tail);
  tail.rotation.z = 1.0;
  rig.add(tail);

  // soft blob shadow on the ground
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const ctx = cv.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, "rgba(0,0,0,0.38)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(cv);
  const shadowMat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const shadow = new T.Mesh(new T.PlaneGeometry(3.2, 1.2), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  root.add(shadow);
  geos.push(shadow.geometry);
  mats.push(shadowMat);

  return {
    root,
    rig,
    head,
    tail,
    legs,
    dispose: () => {
      geos.forEach((x) => x.dispose());
      mats.forEach((x) => x.dispose());
      tex.dispose();
    },
  };
}

function animateGait(d: DogRig, t: number, rate: number, amp = 0.8) {
  const w = t * rate;
  for (const l of d.legs) l.pivot.rotation.z = Math.sin(w + l.phase) * amp;
  d.rig.position.y = Math.abs(Math.sin(w + 0.4)) * 0.09;
  d.rig.rotation.z = Math.sin(w * 2 + 1) * 0.025;
  d.head.rotation.z = Math.sin(w * 2 + 2) * 0.07;
  d.tail.rotation.x = Math.sin(w * 2.6) * 0.55;
}

async function setup(el: HTMLElement, T: Three) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  el.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  return renderer;
}

function lights(T: Three, scene: ThreeNS.Scene) {
  scene.add(new T.HemisphereLight(0xffffff, 0xd9c9a4, 1.25));
  const sun = new T.DirectionalLight(0xfff1d6, 1.9);
  sun.position.set(3, 6, 5);
  scene.add(sun);
}

/** Visibility + reduced-motion aware render loop. Returns a stop function. */
function startLoop(el: HTMLElement, frame: (t: number) => void) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    frame(1.2);
    return () => {};
  }
  let visible = true;
  let raf = 0;
  const start = performance.now();
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(el);
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (visible && !document.hidden) frame((performance.now() - start) / 1000);
  };
  tick();
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
  };
}

const RUNNERS = [
  { coat: "grey", scale: 0.7, z: -2.2, speed: 1.5, dir: 1, offset: 0.2, rate: 7 },
  { coat: "cream", scale: 0.9, z: -0.9, speed: 2.3, dir: -1, offset: 0.6, rate: 9 },
  { coat: "brown", scale: 0.95, z: 0.1, speed: 3.1, dir: 1, offset: 0.55, rate: 11 },
  { coat: "golden", scale: 1.1, z: 0.8, speed: 3.4, dir: 1, offset: 0.05, rate: 11.5 },
] as const;

/** Full-width strip of 3D dogs running across at different depths. Falls back to the SVG dogs without WebGL. */
export function RunningDogs3D({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stop = () => {};
    let cleanup = () => {};
    let cancelled = false;

    (async () => {
      try {
        const T = (await import("three")) as Three;
        if (cancelled) return;
        const renderer = await setup(el, T);
        const scene = new T.Scene();
        lights(T, scene);
        const camera = new T.PerspectiveCamera(32, 1, 0.1, 60);
        camera.position.set(0, 1.7, 7.5);
        camera.lookAt(0, 0.85, 0);

        const dogs = RUNNERS.map((r) => {
          const d = buildDog(T, COATS[r.coat]);
          d.root.scale.setScalar(r.scale);
          d.root.position.z = r.z;
          d.root.rotation.y = r.dir === 1 ? 0 : Math.PI;
          scene.add(d.root);
          return { d, r };
        });

        const resize = () => {
          const w = el.clientWidth, h = el.clientHeight;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(el);

        const halfWidth = (z: number) => Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - z) * camera.aspect;

        stop = startLoop(el, (t) => {
          for (const { d, r } of dogs) {
            const range = halfWidth(r.z) + 2.6 * r.scale;
            const span = range * 2;
            const p = (((t * r.speed + r.offset * span) % span) + span) % span;
            d.root.position.x = r.dir === 1 ? p - range : range - p;
            animateGait(d, t, r.rate);
          }
          renderer.render(scene, camera);
        });

        cleanup = () => {
          ro.disconnect();
          dogs.forEach(({ d }) => d.dispose());
          renderer.dispose();
          renderer.domElement.remove();
        };
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      stop();
      cleanup();
    };
  }, []);

  if (failed) return <RunningDogs />;
  return <div ref={ref} className={cn("relative h-64 w-full", className)} aria-hidden="true" />;
}

/** A 3D dog that pops up from below, looks around, and ducks back down. */
export function PeekDog3D({ coat = "golden", className, delay = 0 }: { coat?: keyof typeof COATS; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stop = () => {};
    let cleanup = () => {};
    let cancelled = false;

    (async () => {
      try {
        const T = (await import("three")) as Three;
        if (cancelled) return;
        const renderer = await setup(el, T);
        const scene = new T.Scene();
        lights(T, scene);
        const camera = new T.PerspectiveCamera(30, 1, 0.1, 30);
        camera.position.set(0, 1.55, 3.3);
        camera.lookAt(0, 1.4, 0);

        const d = buildDog(T, COATS[coat]);
        d.root.rotation.y = -Math.PI / 2; // face the camera
        d.legs.forEach((l) => (l.pivot.rotation.z = 0));
        scene.add(d.root);

        const resize = () => {
          const w = el.clientWidth, h = el.clientHeight;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(el);

        const DOWN = -1.35, UP = -0.12, CYCLE = 8;
        const ease = (x: number) => x * x * (3 - 2 * x);
        stop = startLoop(el, (t0) => {
          const t = t0 + delay;
          const k = (t % CYCLE) / CYCLE; // 0..1
          let y = DOWN;
          if (k > 0.1 && k < 0.22) y = DOWN + (UP - DOWN) * ease((k - 0.1) / 0.12);
          else if (k >= 0.22 && k <= 0.62) y = UP;
          else if (k > 0.62 && k < 0.72) y = UP + (DOWN - UP) * ease((k - 0.62) / 0.1);
          d.root.position.y = y;
          d.head.rotation.y = Math.sin(t * 1.6) * 0.5; // looks left and right
          d.head.rotation.z = Math.sin(t * 2.2) * 0.08;
          d.tail.rotation.x = Math.sin(t * 9) * 0.5;
          renderer.render(scene, camera);
        });

        cleanup = () => {
          ro.disconnect();
          d.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      stop();
      cleanup();
    };
  }, [coat, delay]);

  if (failed) return <PeekDog palette={coat as "golden"} className={className} delay={delay} />;
  return <div ref={ref} className={cn("pointer-events-none relative h-28 w-32 overflow-hidden", className)} aria-hidden="true" />;
}
