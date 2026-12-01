import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  CONTAINERS,
  ContainerDef,
  ContainerId,
  FRAME_F,
  PALETTE,
  RESTING_DROPS,
  SIZES,
  WALL_T,
} from "./depot-data";
import { CONTAINER_CARDS, Locale } from "./portfolio-data";

export interface DepotElements {
  canvas: HTMLCanvasElement;
  wordWrap: HTMLElement;
  wordSpan: HTMLElement;
  card: HTMLElement;
  pill: HTMLElement;
  stage: HTMLElement;
  initialLocale?: Locale;
  onInspect?: (id: ContainerId, chipIndex?: number) => void;
  onActiveChange?: (id: ContainerId | null) => void;
  onWebGLError?: () => void;
  isModalOpen?: () => boolean;
}

export interface DepotController {
  pick: (id: ContainerId) => void;
  close: () => void;
  setLocale: (locale: Locale) => void;
  destroy: () => void;
}

interface ContainerRuntime {
  def: ContainerDef;
  L: number;
  H: number;
  D: number;
  group: THREE.Group;
  leftDoorPivot: THREE.Group;
  rightDoorPivot: THREE.Group;
  labelMesh: THREE.Mesh;
  labelMat: THREE.MeshStandardMaterial;
  shadowMeshes: THREE.Mesh[];
  homePos: THREE.Vector3;
  homeQuat: THREE.Quaternion;
  // Current resting offset applied when support lifts
  restPosOffset: THREE.Vector3;
  restRotOffset: THREE.Euler;
}

interface LayoutMetrics {
  vw: number;
  vh: number;
  isPortrait: boolean;
  k: number;
  n: number;
  tx: number;
  ty: number;
  railScreenY: number;
  railY: number;
  centerWorld: THREE.Vector3;
  camDist: number;
}

const UP = new THREE.Vector3(0, 1, 0);
const REST_CABLE_LEN = 118;
const SPREADER_H = 24;
const PILE_TOP_WORLD_Y = -350;

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);
const easeInQuad = (t: number) => t * t;
const easeInOutQuad = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export async function createDepotScene(
  els: DepotElements
): Promise<DepotController> {
  let destroyed = false;
  let currentLocale: Locale = els.initialLocale ?? "vi";

  // Ensure fonts are loaded before measuring word & drawing canvas stencil labels
  try {
    await Promise.all([
      document.fonts.load('900 40px "Archivo X"'),
      document.fonts.load('800 16px "Manrope"'),
      document.fonts.load('italic 400 24px "Instrument Serif"'),
    ]);
    await document.fonts.ready;
  } catch {
    // Proceed gracefully if a font load check throws
  }

  if (destroyed) {
    return { pick: () => {}, close: () => {}, setLocale: () => {}, destroy: () => {} };
  }

  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- Shared normal map & material caches ---
  const normalCanvas = document.createElement("canvas");
  normalCanvas.width = 64;
  normalCanvas.height = 4;
  const nCtx = normalCanvas.getContext("2d")!;
  const imgData = nCtx.createImageData(64, 4);
  for (let x = 0; x < 64; x++) {
    const u = (x + 0.5) / 64;
    const nx = Math.cos(2 * Math.PI * u) * 0.62;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
    const r = Math.round((nx * 0.5 + 0.5) * 255);
    const g = 128;
    const b = Math.round((nz * 0.5 + 0.5) * 255);
    for (let y = 0; y < 4; y++) {
      const idx = (y * 64 + x) * 4;
      imgData.data[idx] = r;
      imgData.data[idx + 1] = g;
      imgData.data[idx + 2] = b;
      imgData.data[idx + 3] = 255;
    }
  }
  nCtx.putImageData(imgData, 0, 0);

  const normalMapCache = new Map<string, THREE.CanvasTexture>();
  const corrugatedMatCache = new Map<string, THREE.MeshStandardMaterial>();
  const frameMatCache = new Map<string, THREE.MeshStandardMaterial>();
  const disposables: Array<{ dispose: () => void }> = [];

  function getNormalMap(length: number, rotated: boolean): THREE.CanvasTexture {
    const repeatCount = Math.max(1, Math.round(length / 10));
    const key = `${repeatCount}_${rotated ? 1 : 0}`;
    const existing = normalMapCache.get(key);
    if (existing) return existing;

    const tex = new THREE.CanvasTexture(normalCanvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatCount, 1);
    if (rotated) {
      tex.center.set(0.5, 0.5);
      tex.rotation = Math.PI / 2;
    }
    tex.needsUpdate = true;
    normalMapCache.set(key, tex);
    disposables.push(tex);
    return tex;
  }

  function getCorrugatedMat(
    hex: string,
    length: number,
    rotated = false
  ): THREE.MeshStandardMaterial {
    const repeatCount = Math.max(1, Math.round(length / 10));
    const key = `${hex}_${repeatCount}_${rotated ? 1 : 0}`;
    const existing = corrugatedMatCache.get(key);
    if (existing) return existing;

    const mat = new THREE.MeshStandardMaterial({
      color: hex,
      roughness: 0.6,
      metalness: 0,
      normalMap: getNormalMap(length, rotated),
      normalScale: new THREE.Vector2(0.55, 0.55),
    });
    corrugatedMatCache.set(key, mat);
    disposables.push(mat);
    return mat;
  }

  function getFrameMat(hex: string): THREE.MeshStandardMaterial {
    const existing = frameMatCache.get(hex);
    if (existing) return existing;

    const col = new THREE.Color(hex).multiplyScalar(0.9);
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.45,
      metalness: 0,
    });
    frameMatCache.set(hex, mat);
    disposables.push(mat);
    return mat;
  }

  // --- Three.js Renderer, Scene, Camera, Lights ---
  function tryCreateRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer | null {
    const configs: THREE.WebGLRendererParameters[] = [
      { canvas, antialias: true, alpha: true },
      { canvas, antialias: false, alpha: true, failIfMajorPerformanceCaveat: false },
    ];
    for (const cfg of configs) {
      try {
        return new THREE.WebGLRenderer(cfg);
      } catch {
        // Try next fallback configuration
      }
    }
    return null;
  }

  const maybeRenderer = tryCreateRenderer(els.canvas);
  if (!maybeRenderer) {
    for (const item of disposables) {
      item.dispose();
    }
    // Still measure word & set CSS layout variables so PROJECTS and UI align cleanly
    const measureFallback = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isPortrait = vw / vh < 1.05;
      const root = document.documentElement;
      root.style.setProperty("--wordFS", "100px");
      const widthAt100 = els.wordSpan.getBoundingClientRect().width || 670;
      const fs = (100 * (vw * 1.005)) / widthAt100;
      const mCanvas = document.createElement("canvas");
      const mCtx = mCanvas.getContext("2d")!;
      mCtx.font = `900 ${fs}px "Archivo X", sans-serif`;
      const tm = mCtx.measureText("PROJECTS");
      const fA = tm.fontBoundingBoxAscent ?? fs * 0.85;
      const fD = tm.fontBoundingBoxDescent ?? fs * 0.15;
      const aA = tm.actualBoundingBoxAscent ?? fs * 0.72;
      const k = !isPortrait ? Math.min(vw / 1440, vh / 900) : vw / 1130;
      const n = !isPortrait ? Math.max(0.62, k) : Math.min(1, Math.max(0.62, vw / 560));
      const baseGap = !isPortrait ? Math.max(35 * k, 36 * n) : 34 * n;
      const bottom = baseGap - ((fs - (fA + fD)) / 2 + fD);
      const railScreenY = Math.max(73 * k, 73 * n);
      root.style.setProperty("--k", `${k}`);
      root.style.setProperty("--n", `${n}`);
      root.style.setProperty("--rail", `${railScreenY}px`);
      root.style.setProperty("--wordFS", `${fs}px`);
      root.style.setProperty("--wordX", `${-vw * 0.004}px`);
      root.style.setProperty("--wordB", `${bottom}px`);
      root.style.setProperty("--wordH", `${aA}px`);
    };
    measureFallback();
    window.addEventListener("resize", measureFallback);
    document.documentElement.classList.add("ready");
    els.onWebGLError?.();
    return {
      pick: () => {},
      close: () => {},
      setLocale: () => {},
      destroy: () => {
        destroyed = true;
        window.removeEventListener("resize", measureFallback);
      },
    };
  }
  const renderer: THREE.WebGLRenderer = maybeRenderer;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1440 / 900, 100, 10000);

  const ambientLight = new THREE.AmbientLight(0xffffff, 2.2);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd27a5e, 0.22);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffaf4, 0.78);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.radius = 6;
  keyLight.shadow.bias = -0.0006;
  keyLight.shadow.normalBias = 0.6;
  scene.add(keyLight);
  scene.add(keyLight.target);

  const fillLight = new THREE.DirectionalLight(0xffe6d8, 0.35);
  scene.add(fillLight);
  scene.add(fillLight.target);

  // Shadow catcher at world y = -742
  const shadowPlaneGeo = new THREE.PlaneGeometry(6000, 3000);
  const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.22 });
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(720, -742, 0);
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);
  disposables.push(shadowPlaneGeo, shadowPlaneMat);

  // --- Build Crane ---
  const steelMat = new THREE.MeshStandardMaterial({
    color: PALETTE.steel,
    roughness: 0.38,
    metalness: 0.1,
  });
  const boltMat = new THREE.MeshStandardMaterial({
    color: PALETTE.bolts,
    roughness: 0.45,
    metalness: 0.15,
  });
  const cableMat = new THREE.MeshStandardMaterial({
    color: PALETTE.cable,
    roughness: 0.4,
    metalness: 0.1,
  });
  const lockRodMat = new THREE.MeshStandardMaterial({
    color: PALETTE.lockRods,
    roughness: 0.35,
    metalness: 0.15,
  });
  disposables.push(steelMat, boltMat, cableMat, lockRodMat);

  // Rail
  const railGeo = new THREE.CylinderGeometry(6.5, 6.5, 9000, 20);
  const railMesh = new THREE.Mesh(railGeo, steelMat);
  railMesh.rotation.z = Math.PI / 2;
  railMesh.position.set(720, -73, -10);
  railMesh.castShadow = true;
  railMesh.receiveShadow = true;
  scene.add(railMesh);
  disposables.push(railGeo);

  // 140 instanced bolts every 72px
  const BOLT_COUNT = 140;
  const boltGeo = new THREE.SphereGeometry(2.2, 10, 8);
  const boltsMesh = new THREE.InstancedMesh(boltGeo, boltMat, BOLT_COUNT);
  boltsMesh.castShadow = false;
  boltsMesh.receiveShadow = true;
  scene.add(boltsMesh);
  disposables.push(boltGeo);

  const boltMatrix = new THREE.Matrix4();
  function updateBolts(railY: number, centerX: number) {
    const startX = Math.round(centerX / 72) * 72 - ((BOLT_COUNT - 1) / 2) * 72;
    for (let i = 0; i < BOLT_COUNT; i++) {
      boltMatrix.makeTranslation(startX + i * 72, railY, -3.5);
      boltsMesh.setMatrixAt(i, boltMatrix);
    }
    boltsMesh.instanceMatrix.needsUpdate = true;
  }

  // Trolley
  const trolleyGroup = new THREE.Group();
  const trolleyBodyGeo = new RoundedBoxGeometry(62, 30, 30, 3, 7);
  const trolleyBody = new THREE.Mesh(trolleyBodyGeo, steelMat);
  trolleyBody.castShadow = true;
  trolleyBody.receiveShadow = true;
  trolleyGroup.add(trolleyBody);

  const wheelGeo = new THREE.CylinderGeometry(6, 6, 12, 16);
  const wheelL = new THREE.Mesh(wheelGeo, steelMat);
  wheelL.rotation.x = Math.PI / 2;
  wheelL.position.set(-17, 7, -14);
  const wheelR = wheelL.clone();
  wheelR.position.x = 17;
  trolleyGroup.add(wheelL, wheelR);

  const hubGeo = new RoundedBoxGeometry(22, 16, 20, 2, 4);
  const hubMesh = new THREE.Mesh(hubGeo, steelMat);
  hubMesh.position.set(0, -22, 0);
  hubMesh.castShadow = true;
  hubMesh.receiveShadow = true;
  trolleyGroup.add(hubMesh);
  scene.add(trolleyGroup);
  disposables.push(trolleyBodyGeo, wheelGeo, hubGeo);

  // Cable (unit height 1, scaled along Y)
  const cableGeo = new THREE.CylinderGeometry(2.4, 2.4, 1, 10);
  const cableMesh = new THREE.Mesh(cableGeo, cableMat);
  cableMesh.castShadow = true;
  scene.add(cableMesh);
  disposables.push(cableGeo);

  // Spreader (local y=0 is bottom attach surface, y=24 is top)
  const spreaderGroup = new THREE.Group();
  const spreaderPlateGeo = new RoundedBoxGeometry(58, 22, 30, 3, 5);
  const spreaderPlate = new THREE.Mesh(spreaderPlateGeo, steelMat);
  spreaderPlate.position.set(0, 11, 0);
  spreaderPlate.castShadow = true;
  spreaderPlate.receiveShadow = true;
  spreaderGroup.add(spreaderPlate);

  const knobGeo = new THREE.CylinderGeometry(7, 7, 6, 16);
  const knobMesh = new THREE.Mesh(knobGeo, steelMat);
  knobMesh.position.set(0, 21, 0);
  knobMesh.castShadow = true;
  spreaderGroup.add(knobMesh);

  const barGeo = new THREE.BoxGeometry(90, 6, 10);
  const barMesh = new THREE.Mesh(barGeo, steelMat);
  barMesh.position.set(0, 3, 0);
  barMesh.castShadow = true;
  barMesh.receiveShadow = true;
  spreaderGroup.add(barMesh);
  scene.add(spreaderGroup);
  disposables.push(spreaderPlateGeo, knobGeo, barGeo);

  // --- Build Containers ---
  function createLabelTexture(
    lines: string[],
    ink: string,
    wUnits: number,
    hUnits: number
  ): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = Math.round((1024 * hUnits) / wUnits);
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);

    let fs = Math.round(c.height * (lines.length === 2 ? 0.27 : 0.3));
    const setFont = (size: number) => {
      ctx.font = `900 ${size}px "Archivo X", sans-serif`;
    };
    setFont(fs);

    const maxWidth = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (maxWidth > c.width * 0.82 && maxWidth > 0) {
      fs = fs * ((c.width * 0.82) / maxWidth);
      setFont(fs);
    }

    const lh = fs * 0.9;
    ctx.fillStyle = ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    // Measure uppercase vertical optical center
    const sample = ctx.measureText(lines[0]);
    const ascent = sample.actualBoundingBoxAscent || fs * 0.36;
    const descent = sample.actualBoundingBoxDescent || fs * 0.36;
    const opticalOffset = (ascent - descent) * 0.5;

    const x = c.width * 0.075;
    if (lines.length === 1) {
      ctx.fillText(lines[0], x, c.height * 0.5 + opticalOffset);
    } else {
      const mid = c.height * 0.5 + opticalOffset;
      ctx.fillText(lines[0], x, mid - lh * 0.5);
      ctx.fillText(lines[1], x, mid + lh * 0.5);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    disposables.push(tex);
    return tex;
  }

  const containers = new Map<ContainerId, ContainerRuntime>();
  const raycastTargets: THREE.Object3D[] = [];

  function tagContainerMesh(mesh: THREE.Mesh, id: ContainerId, shadowList: THREE.Mesh[]) {
    mesh.userData.containerId = id;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    shadowList.push(mesh);
    raycastTargets.push(mesh);
  }

  for (const def of CONTAINERS) {
    const { L, H, D } = SIZES[def.size];
    const T = WALL_T;
    const F = FRAME_F;
    const group = new THREE.Group();
    const shadowMeshes: THREE.Mesh[] = [];

    const outerL = getCorrugatedMat(def.color, L, false);
    const outerD = getCorrugatedMat(def.color, D, false);
    const outerRoof = getCorrugatedMat(def.color, D, true);
    const insideL = getCorrugatedMat(PALETTE.inside, L, false);
    const insideD = getCorrugatedMat(PALETTE.inside, D, false);
    const insideRoof = getCorrugatedMat(PALETTE.inside, D, true);
    const frameMat = getFrameMat(def.color);

    // Back wall (L x H x T) at z = -D/2 + T/2 (+z points inside)
    const backGeo = new THREE.BoxGeometry(L, H, T);
    const backMesh = new THREE.Mesh(backGeo, [
      outerL,
      outerL,
      outerL,
      outerL,
      insideL,
      outerL,
    ]);
    backMesh.position.set(0, 0, -D / 2 + T / 2);
    tagContainerMesh(backMesh, def.id, shadowMeshes);
    group.add(backMesh);

    // Roof (L x T x D) at y = H/2 - T/2 (-y points inside)
    const rfGeo = new THREE.BoxGeometry(L, T, D);
    const roofMesh = new THREE.Mesh(rfGeo, [
      outerRoof,
      outerRoof,
      outerRoof,
      insideRoof,
      outerRoof,
      outerRoof,
    ]);
    roofMesh.position.set(0, H / 2 - T / 2, 0);
    tagContainerMesh(roofMesh, def.id, shadowMeshes);
    group.add(roofMesh);

    // Floor (L x T x D) at y = -H/2 + T/2 (+y points inside)
    const floorMesh = new THREE.Mesh(rfGeo, [
      outerRoof,
      outerRoof,
      insideRoof,
      outerRoof,
      outerRoof,
      outerRoof,
    ]);
    floorMesh.position.set(0, -H / 2 + T / 2, 0);
    tagContainerMesh(floorMesh, def.id, shadowMeshes);
    group.add(floorMesh);

    // Left end wall (T x H x D) at x = -L/2 + T/2 (+x points inside)
    const endGeo = new THREE.BoxGeometry(T, H, D);
    const leftWallMesh = new THREE.Mesh(endGeo, [
      insideD,
      outerD,
      outerD,
      outerD,
      outerD,
      outerD,
    ]);
    leftWallMesh.position.set(-L / 2 + T / 2, 0, 0);
    tagContainerMesh(leftWallMesh, def.id, shadowMeshes);
    group.add(leftWallMesh);

    // Right end wall (T x H x D) at x = L/2 - T/2 (-x points inside)
    const rightWallMesh = new THREE.Mesh(endGeo, [
      outerD,
      insideD,
      outerD,
      outerD,
      outerD,
      outerD,
    ]);
    rightWallMesh.position.set(L / 2 - T / 2, 0, 0);
    tagContainerMesh(rightWallMesh, def.id, shadowMeshes);
    group.add(rightWallMesh);
    disposables.push(backGeo, rfGeo, endGeo);

    // Frame bars sitting 0.5px proud
    const xFrame = L / 2 + 0.5 - F / 2;
    const yFrame = H / 2 + 0.5 - F / 2;
    const zFrame = D / 2 + 0.5 - F / 2;

    const postGeo = new THREE.BoxGeometry(F, H + 1, F);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const post = new THREE.Mesh(postGeo, frameMat);
        post.position.set(sx * xFrame, 0, sz * zFrame);
        tagContainerMesh(post, def.id, shadowMeshes);
        group.add(post);
      }
    }

    const longRailGeo = new THREE.BoxGeometry(L + 1, F, F);
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const rail = new THREE.Mesh(longRailGeo, frameMat);
        rail.position.set(0, sy * yFrame, sz * zFrame);
        tagContainerMesh(rail, def.id, shadowMeshes);
        group.add(rail);
      }
    }

    const shortRailGeo = new THREE.BoxGeometry(F, F, D + 1);
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const rail = new THREE.Mesh(shortRailGeo, frameMat);
        rail.position.set(sx * xFrame, sy * yFrame, 0);
        tagContainerMesh(rail, def.id, shadowMeshes);
        group.add(rail);
      }
    }
    disposables.push(postGeo, longRailGeo, shortRailGeo);

    // Doors: two half-panels (L/2 - F) x (H - 2F) x T
    const dW = L / 2 - F;
    const dH = H - 2 * F;
    const doorOuter = getCorrugatedMat(def.color, dW, false);
    const doorInside = getCorrugatedMat(PALETTE.inside, dW, false);
    const doorGeo = new THREE.BoxGeometry(dW, dH, T);
    const rodGeo = new THREE.CylinderGeometry(1.4, 1.4, dH * 0.92, 10);
    disposables.push(doorGeo, rodGeo);

    const doorMats = [
      doorOuter,
      doorOuter,
      doorOuter,
      doorOuter,
      doorOuter,
      doorInside,
    ];

    const leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-(L / 2 - F), 0, D / 2 - F / 2);
    const leftDoorMesh = new THREE.Mesh(doorGeo, doorMats);
    leftDoorMesh.position.set(dW / 2, 0, 0);
    tagContainerMesh(leftDoorMesh, def.id, shadowMeshes);
    leftDoorPivot.add(leftDoorMesh);

    for (const frac of [0.32, 0.72]) {
      const rod = new THREE.Mesh(rodGeo, lockRodMat);
      rod.position.set(dW * frac, 0, -T / 2 - 1.4);
      tagContainerMesh(rod, def.id, shadowMeshes);
      leftDoorPivot.add(rod);
    }
    group.add(leftDoorPivot);

    const rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(L / 2 - F, 0, D / 2 - F / 2);
    const rightDoorMesh = new THREE.Mesh(doorGeo, doorMats);
    rightDoorMesh.position.set(-dW / 2, 0, 0);
    tagContainerMesh(rightDoorMesh, def.id, shadowMeshes);
    rightDoorPivot.add(rightDoorMesh);

    for (const frac of [0.32, 0.72]) {
      const rod = new THREE.Mesh(rodGeo, lockRodMat);
      rod.position.set(-dW * frac, 0, -T / 2 - 1.4);
      tagContainerMesh(rod, def.id, shadowMeshes);
      rightDoorPivot.add(rod);
    }
    group.add(rightDoorPivot);

    // Label plane
    const labelW = L - 2 * F;
    const labelH = H - 2 * F;
    const labelGeo = new THREE.PlaneGeometry(labelW, labelH);
    const labelTex = createLabelTexture(def.labelLines, def.ink, labelW, labelH);
    const labelMat = new THREE.MeshStandardMaterial({
      map: labelTex,
      transparent: true,
      roughness: 0.65,
      metalness: 0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.set(0, 0, D / 2 - F / 2 + T / 2 + 2.2);
    labelMesh.receiveShadow = true;
    labelMesh.castShadow = false;
    labelMesh.userData.containerId = def.id;
    raycastTargets.push(labelMesh);
    group.add(labelMesh);
    disposables.push(labelGeo, labelMat);

    const homePos = new THREE.Vector3(def.pos[0], -def.pos[1], def.pos[2]);
    const homeEuler = new THREE.Euler(def.rot[0], def.rot[1], def.rot[2], "XYZ");
    const homeQuat = new THREE.Quaternion().setFromEuler(homeEuler);

    group.position.copy(homePos);
    group.quaternion.copy(homeQuat);
    scene.add(group);

    containers.set(def.id, {
      def,
      L,
      H,
      D,
      group,
      leftDoorPivot,
      rightDoorPivot,
      labelMesh,
      labelMat,
      shadowMeshes,
      homePos,
      homeQuat,
      restPosOffset: new THREE.Vector3(),
      restRotOffset: new THREE.Euler(0, 0, 0, "XYZ"),
    });
  }

  // --- Layout, Word Measurement & Camera Update ---
  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d")!;

  let metrics: LayoutMetrics = {
    vw: 1440,
    vh: 900,
    isPortrait: false,
    k: 1,
    n: 1,
    tx: 0,
    ty: 0,
    railScreenY: 73,
    railY: -73,
    centerWorld: new THREE.Vector3(720, -450, 0),
    camDist: 2550,
  };

  let trolleyX = 720;
  const spreaderPos = new THREE.Vector3(720, -73 - 31 - SPREADER_H - REST_CABLE_LEN, 6);

  function updateCraneTransforms() {
    railMesh.position.set(metrics.centerWorld.x, metrics.railY, -10);
    updateBolts(metrics.railY, metrics.centerWorld.x);
    trolleyGroup.position.set(trolleyX, metrics.railY - 6, 6);

    spreaderGroup.position.copy(spreaderPos);

    const cableTop = new THREE.Vector3(trolleyX, metrics.railY - 31, 6);
    const spreaderTop = new THREE.Vector3(
      spreaderPos.x,
      spreaderPos.y + SPREADER_H,
      spreaderPos.z
    );

    if (spreaderTop.y < cableTop.y - 0.5) {
      cableMesh.visible = true;
      const dist = cableTop.distanceTo(spreaderTop);
      cableMesh.scale.set(1, dist, 1);
      cableMesh.position.copy(cableTop).add(spreaderTop).multiplyScalar(0.5);
      const dir = cableTop.clone().sub(spreaderTop).normalize();
      cableMesh.quaternion.setFromUnitVectors(UP, dir);
    } else {
      cableMesh.visible = false;
    }
  }

  function toWorld(sx: number, sy: number, tx: number, ty: number, k: number) {
    return new THREE.Vector3((sx - tx) / k, -(sy - ty) / k, 0);
  }

  function computeHangTarget(entry: ContainerRuntime) {
    const { vw, vh, isPortrait, k, railY, centerWorld, camDist } = metrics;
    let fitW: number;
    let fitH: number;
    let x: number;
    let y: number;

    if (!isPortrait) {
      const bodyH = Math.max(218 * k, Math.min(170, vh * 0.42)) / k;
      fitH = bodyH;
      fitW = 2.5 * bodyH;
      x = centerWorld.x;
      y = railY - 48 * Math.min(1, bodyH / 218) - bodyH / 2;
    } else {
      const topEdge = railY - 40;
      const botEdge = PILE_TOP_WORLD_Y + 30;
      const gap = Math.max(120, topEdge - botEdge);
      x = centerWorld.x;
      y = (topEdge + botEdge) / 2 + 10;
      fitW = (vw * (vw < 360 ? 0.93 : 0.86)) / k;
      fitH = Math.min(0.62 * fitW, gap * 0.8);
    }

    let s = Math.min(fitW / entry.L, fitH / entry.H);
    let z = 70;

    // On very short landscape screens, prevent open doors from clipping viewport edges
    // and keep hoisted box forward of the central pile so lower boxes never clip inside.
    if (!isPortrait) {
      const theta = getDoorOpenAngle();
      const dW = entry.L / 2 - FRAME_F;
      const openRatioX = (entry.L + 2 * dW * Math.max(0, -Math.cos(theta))) / entry.L;
      const maxScreenOpenW = (vw * 0.94) / k;

      const overlapsPileY = y - (entry.H * s) / 2 < -345;
      if (overlapsPileY) {
        z = Math.max(70, (entry.D * s) / 2 + 125);
        const perspCenter = camDist / Math.max(100, camDist - z);
        s = Math.min(s, fitH / (entry.H * perspCenter));
        z = Math.max(70, (entry.D * s) / 2 + 125);
      }

      const doorTipZ = z + (entry.D / 2 + dW * Math.sin(theta)) * s;
      const doorPersp = camDist / Math.max(100, camDist - doorTipZ);
      const maxSForDoors = maxScreenOpenW / (entry.L * openRatioX * doorPersp);
      if (s > maxSForDoors) {
        s = maxSForDoors;
        if (overlapsPileY) {
          z = Math.max(70, (entry.D * s) / 2 + 125);
        }
        const bodyH = Math.max(218 * k, Math.min(170, vh * 0.42)) / k;
        y = railY - 48 * Math.min(1, bodyH / 218) - (entry.H * s) / 2 - 4;
      }
    }

    return {
      pos: new THREE.Vector3(x, y, z),
      scale: s,
    };
  }

  function getDoorOpenAngle() {
    return THREE.MathUtils.degToRad(metrics.isPortrait ? 98 : 122);
  }

  function placeCard(entry: ContainerRuntime) {
    const { vw, vh } = metrics;
    const { pos, scale } = computeHangTarget(entry);
    const halfW = entry.L / 2 - FRAME_F;
    const halfH = entry.H / 2 - FRAME_F;
    const backZ = -entry.D / 2 + WALL_T;

    const corners = [
      new THREE.Vector3(-halfW, -halfH, backZ),
      new THREE.Vector3(halfW, -halfH, backZ),
      new THREE.Vector3(-halfW, halfH, backZ),
      new THREE.Vector3(halfW, halfH, backZ),
    ];

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const c of corners) {
      const worldC = c.multiplyScalar(scale).add(pos);
      const ndc = worldC.project(camera);
      const sx = (ndc.x * 0.5 + 0.5) * vw;
      const sy = (-ndc.y * 0.5 + 0.5) * vh;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }

    const left = minX;
    const top = minY;
    const width = Math.max(10, maxX - minX);
    const height = Math.max(10, maxY - minY);
    const cScale = Math.min(height / 200, width / 480);

    els.card.style.left = `${left}px`;
    els.card.style.top = `${top}px`;
    els.card.style.width = `${width}px`;
    els.card.style.height = `${height}px`;
    els.card.style.setProperty("--c", `${cScale}`);
    els.card.classList.toggle("tight", height < 112);
  }

  function fillCard(entry: ContainerRuntime) {
    const card = CONTAINER_CARDS[entry.def.id][currentLocale];
    els.card.innerHTML = "";

    const eb = document.createElement("div");
    eb.className = "eb card-item";
    eb.textContent = card.eyebrow;
    els.card.appendChild(eb);

    const h2 = document.createElement("h2");
    h2.className = "card-item";
    h2.appendChild(document.createTextNode(`${card.titleLead} `));
    const em = document.createElement("em");
    em.textContent = card.titleAccent;
    h2.appendChild(em);
    els.card.appendChild(h2);

    if (card.body) {
      const p = document.createElement("p");
      p.className = "card-item";
      p.textContent = card.body;
      els.card.appendChild(p);
    }

    if (card.chips) {
      const chips = document.createElement("div");
      chips.className = "chips card-item";
      card.chips.forEach((label, idx) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip chip-btn";
        chip.textContent = label;
        chip.addEventListener("click", (ev) => {
          ev.stopPropagation();
          els.onInspect?.(entry.def.id, idx);
        });
        chips.appendChild(chip);
      });
      els.card.appendChild(chips);
    }

    const actions = document.createElement("div");
    actions.className = "card-actions card-item";

    const cta = document.createElement("button");
    cta.type = "button";
    cta.className = "mail card-cta";
    cta.textContent = card.ctaLabel;
    cta.addEventListener("click", (ev) => {
      ev.stopPropagation();
      els.onInspect?.(entry.def.id);
    });
    actions.appendChild(cta);

    if (card.mail) {
      const a = document.createElement("a");
      a.className = "mail mail-ghost";
      a.href = `mailto:${card.mail}`;
      a.textContent = card.mail;
      a.addEventListener("click", (ev) => {
        ev.stopPropagation();
      });
      actions.appendChild(a);
    }

    els.card.appendChild(actions);
  }

  function checkPillOverlap(entry: ContainerRuntime | null) {
    if (!entry) {
      els.pill.classList.remove("is-hidden");
      return;
    }

    const { vw, vh } = metrics;
    const { pos, scale } = computeHangTarget(entry);
    const theta = getDoorOpenAngle();
    const dW = entry.L / 2 - FRAME_F;
    const openSpreadX = entry.L / 2 - FRAME_F + Math.max(0, -dW * Math.cos(theta));
    const openExtentX = Math.max(entry.L / 2, openSpreadX);
    const openFrontZ = entry.D / 2 - FRAME_F / 2 + dW * Math.sin(theta);

    const pts = [
      new THREE.Vector3(-openExtentX, -entry.H / 2, -entry.D / 2),
      new THREE.Vector3(openExtentX, -entry.H / 2, -entry.D / 2),
      new THREE.Vector3(-openExtentX, entry.H / 2, -entry.D / 2),
      new THREE.Vector3(openExtentX, entry.H / 2, -entry.D / 2),
      new THREE.Vector3(-openExtentX, -entry.H / 2, openFrontZ),
      new THREE.Vector3(openExtentX, -entry.H / 2, openFrontZ),
      new THREE.Vector3(-openExtentX, entry.H / 2, openFrontZ),
      new THREE.Vector3(openExtentX, entry.H / 2, openFrontZ),
    ];

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of pts) {
      const ndc = p.multiplyScalar(scale).add(pos).project(camera);
      const sx = (ndc.x * 0.5 + 0.5) * vw;
      const sy = (-ndc.y * 0.5 + 0.5) * vh;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }

    const pillRect = els.pill.getBoundingClientRect();
    const pad = 6;
    const overlaps =
      maxX + pad > pillRect.left &&
      minX - pad < pillRect.right &&
      maxY + pad > pillRect.top &&
      minY - pad < pillRect.bottom;

    els.pill.classList.toggle("is-hidden", overlaps);
  }

  let openId: ContainerId | null = null;
  let busy = false;
  let queuedId: ContainerId | null = null;

  function resize() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isPortrait = vw / vh < 1.05;
    const root = document.documentElement;

    // 1. Measure word width at 100px using real DOM rendering (includes letter-spacing & stretch)
    root.style.setProperty("--wordFS", "100px");
    const widthAt100 = els.wordSpan.getBoundingClientRect().width || 670;
    const fs = (100 * (vw * 1.005)) / widthAt100;

    measureCtx.font = `900 ${fs}px "Archivo X", sans-serif`;
    const tm = measureCtx.measureText("PROJECTS");
    const fA = tm.fontBoundingBoxAscent ?? fs * 0.85;
    const fD = tm.fontBoundingBoxDescent ?? fs * 0.15;
    const aA = tm.actualBoundingBoxAscent ?? fs * 0.72;

    let k: number;
    let n: number;
    let tx: number;
    let ty: number;
    let baseGap: number;

    if (!isPortrait) {
      k = Math.min(vw / 1440, vh / 900);
      tx = (vw - 1440 * k) / 2;
      ty = vh - 900 * k;
      n = Math.max(0.62, k);
      baseGap = Math.max(35 * k, 36 * n);
    } else {
      n = Math.min(1, Math.max(0.62, vw / 560));
      k = vw / 1130;
      baseGap = 34 * n;
    }

    const bottom = baseGap - ((fs - (fA + fD)) / 2 + fD);
    const wordTop = vh - baseGap - aA;

    if (isPortrait) {
      tx = vw / 2 - 768 * k;
      ty = wordTop - 716 * k;
    }

    const railScreenY = Math.max(73 * k, 73 * n);
    const railY = -(railScreenY - ty!) / k;

    root.style.setProperty("--k", `${k}`);
    root.style.setProperty("--n", `${n}`);
    root.style.setProperty("--rail", `${railScreenY}px`);
    root.style.setProperty("--wordFS", `${fs}px`);
    root.style.setProperty("--wordX", `${-vw * 0.004}px`);
    root.style.setProperty("--wordB", `${bottom}px`);
    root.style.setProperty("--wordH", `${aA}px`);

    const centerWorld = toWorld(vw / 2, vh / 2, tx!, ty!, k);
    const halfFovRad = THREE.MathUtils.degToRad(10);
    const D = vh / k / 2 / Math.tan(halfFovRad);
    const pitch = THREE.MathUtils.degToRad(8);

    camera.aspect = vw / vh;
    camera.near = 0.3 * D;
    camera.far = 3 * D;
    camera.position.set(
      centerWorld.x,
      centerWorld.y + Math.sin(pitch) * D,
      Math.cos(pitch) * D
    );
    camera.lookAt(centerWorld);
    camera.updateProjectionMatrix();

    // Update lights and shadow frustum
    keyLight.position.set(
      centerWorld.x - 500,
      centerWorld.y + 1500,
      1100
    );
    keyLight.target.position.copy(centerWorld);
    const shadowHalf = (Math.max(vw, vh) / k) * 0.75;
    keyLight.shadow.camera.left = -shadowHalf;
    keyLight.shadow.camera.right = shadowHalf;
    keyLight.shadow.camera.top = shadowHalf;
    keyLight.shadow.camera.bottom = -shadowHalf;
    keyLight.shadow.camera.near = 100;
    keyLight.shadow.camera.far = 5000;
    keyLight.shadow.camera.updateProjectionMatrix();

    fillLight.position.set(centerWorld.x + 900, centerWorld.y + 200, 900);
    fillLight.target.position.copy(centerWorld);

    shadowPlane.position.set(centerWorld.x, -742, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(vw, vh, false);

    metrics = {
      vw,
      vh,
      isPortrait,
      k,
      n,
      tx: tx!,
      ty: ty!,
      railScreenY,
      railY,
      centerWorld,
      camDist: D,
    };

    if (!busy && openId === null) {
      spreaderPos.set(trolleyX, railY - 31 - SPREADER_H - REST_CABLE_LEN, 6);
    } else if (!busy && openId !== null) {
      const entry = containers.get(openId)!;
      const hang = computeHangTarget(entry);
      entry.group.position.copy(hang.pos);
      entry.group.scale.setScalar(hang.scale);
      entry.group.quaternion.identity();

      const theta = getDoorOpenAngle();
      entry.leftDoorPivot.rotation.y = -theta;
      entry.rightDoorPivot.rotation.y = theta;

      trolleyX = hang.pos.x;
      spreaderPos.set(hang.pos.x, hang.pos.y + (entry.H * hang.scale) / 2, hang.pos.z);

      placeCard(entry);
      checkPillOverlap(entry);
    }

    updateCraneTransforms();
    renderNow();
  }

  function renderNow() {
    renderer.render(scene, camera);
  }

  // --- Tween & Animation Helpers ---
  function tween(
    durationSec: number,
    onUpdate: (u: number) => void
  ): Promise<void> {
    if (destroyed) return Promise.resolve();
    if (prefersReducedMotion() || durationSec <= 0) {
      onUpdate(1);
      renderNow();
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const start = performance.now();
      const durMs = durationSec * 1000;
      function frame(now: number) {
        if (destroyed) {
          resolve();
          return;
        }
        const raw = Math.min(1, (now - start) / durMs);
        onUpdate(raw);
        renderNow();
        if (raw < 1) {
          requestAnimationFrame(frame);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(frame);
    });
  }

  function waitSec(sec: number): Promise<void> {
    if (destroyed || prefersReducedMotion() || sec <= 0) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      window.setTimeout(resolve, sec * 1000);
    });
  }

  function setContainerCastShadow(entry: ContainerRuntime, cast: boolean) {
    for (const m of entry.shadowMeshes) {
      m.castShadow = cast;
    }
  }

  function getWorldAttachPoint(entry: ContainerRuntime): THREE.Vector3 {
    entry.group.updateMatrixWorld(true);
    return new THREE.Vector3(0, entry.H / 2, 0).applyMatrix4(
      entry.group.matrixWorld
    );
  }

  function applyPose(entry: ContainerRuntime) {
    entry.group.position.copy(entry.homePos).add(entry.restPosOffset);
    const baseEuler = new THREE.Euler(
      entry.def.rot[0] + entry.restRotOffset.x,
      entry.def.rot[1] + entry.restRotOffset.y,
      entry.def.rot[2] + entry.restRotOffset.z,
      "XYZ"
    );
    entry.group.quaternion.setFromEuler(baseEuler);
  }

  // --- Resting Container Physics ---
  function triggerRestingDrop(supportId: ContainerId) {
    const drops = RESTING_DROPS[supportId];
    if (!drops) return;

    for (const d of drops) {
      const target = containers.get(d.id);
      if (!target) continue;

      void (async () => {
        await waitSec(0.12);
        if (destroyed) return;
        await tween(0.38, (raw) => {
          const a = easeInQuad(raw);
          target.restPosOffset.set(0, -d.dropY * a, 0);
          target.restRotOffset.set(
            (d.dRotX ?? 0) * a,
            0,
            (d.dRotZ ?? 0) * a
          );
          applyPose(target);
        });
        await tween(0.18, (raw) => {
          const bounce = Math.sin(Math.PI * raw) * (1 - raw) * 4;
          target.restPosOffset.set(0, -d.dropY + bounce, 0);
          applyPose(target);
        });
      })();
    }
  }

  function triggerRestingRestore(supportId: ContainerId) {
    const drops = RESTING_DROPS[supportId];
    if (!drops) return;

    for (const d of drops) {
      const target = containers.get(d.id);
      if (!target) continue;

      const startY = target.restPosOffset.y;
      const startRx = target.restRotOffset.x;
      const startRz = target.restRotOffset.z;

      void (async () => {
        await waitSec(0.24);
        if (destroyed) return;
        await tween(0.3, (raw) => {
          const a = easeOutQuad(raw);
          target.restPosOffset.set(0, startY * (1 - a), 0);
          target.restRotOffset.set(
            startRx * (1 - a),
            0,
            startRz * (1 - a)
          );
          applyPose(target);
        });
      })();
    }
  }

  // --- Core Pick & Close Sequences ---
  async function pickUp(id: ContainerId) {
    const entry = containers.get(id);
    if (!entry || destroyed) return;

    const attach = getWorldAttachPoint(entry);
    const startTrolleyX = trolleyX;
    const startSpreader = spreaderPos.clone();

    // 1. Trolley travels along rail to attach point
    const dist = Math.abs(attach.x - startTrolleyX);
    const travelDur = 0.22 + dist / 2600;
    await tween(travelDur, (raw) => {
      const a = easeInOutCubic(raw);
      trolleyX = THREE.MathUtils.lerp(startTrolleyX, attach.x, a);
      spreaderPos.x = trolleyX;
      spreaderPos.y = startSpreader.y;
      spreaderPos.z = startSpreader.z;
      updateCraneTransforms();
    });

    // 2. Cable lowers onto container + 0.08s grab pause
    const loweredStart = spreaderPos.clone();
    await tween(0.36, (raw) => {
      const a = easeOutQuad(raw);
      spreaderPos.lerpVectors(loweredStart, attach, a);
      updateCraneTransforms();
    });
    await waitSec(0.08);

    // 3. Hoist 0.55s ease-out quad (trigger resting drops 0.12s in)
    setContainerCastShadow(entry, false);
    triggerRestingDrop(id);

    const hang = computeHangTarget(entry);
    const hoistStartPos = entry.group.position.clone();
    const hoistStartQuat = entry.group.quaternion.clone();
    const hoistStartScale = entry.group.scale.x;
    const identityQuat = new THREE.Quaternion();

    await tween(0.55, (raw) => {
      const a = easeOutQuad(raw);
      entry.group.position.lerpVectors(hoistStartPos, hang.pos, a);
      entry.group.quaternion.slerpQuaternions(hoistStartQuat, identityQuat, a);
      entry.group.scale.setScalar(
        THREE.MathUtils.lerp(hoistStartScale, hang.scale, a)
      );

      const curAttach = getWorldAttachPoint(entry);
      trolleyX = curAttach.x;
      spreaderPos.copy(curAttach);
      updateCraneTransforms();
    });

    openId = id;
    els.onActiveChange?.(id);

    // 4, 5, 6 concurrently: settling swing, card reveal, doors open
    const theta = getDoorOpenAngle();
    checkPillOverlap(entry);

    const swingPromise = tween(0.7, (raw) => {
      entry.group.rotation.set(
        0,
        0,
        0.03 * Math.sin(3 * Math.PI * raw) * (1 - raw)
      );
    });

    const cardPromise = (async () => {
      await waitSec(0.05);
      if (destroyed) return;
      fillCard(entry);
      placeCard(entry);
      await waitSec(0.15);
      if (destroyed) return;
      els.card.classList.add("open");
    })();

    const doorsPromise = tween(0.42, (raw) => {
      const a = easeOutCubic(raw);
      entry.leftDoorPivot.rotation.y = -theta * a;
      entry.rightDoorPivot.rotation.y = theta * a;

      const labelAlpha = Math.max(0, 1 - 8 * a);
      entry.labelMat.opacity = labelAlpha;
      entry.labelMesh.visible = labelAlpha > 0.001;
    });

    await Promise.all([swingPromise, cardPromise, doorsPromise]);
  }

  async function closeOpen() {
    if (!openId || destroyed) return;
    const id = openId;
    const entry = containers.get(id)!;
    const theta = getDoorOpenAngle();

    // 1. Card fades out; doors close 0.17s ease-in quad; label fades back in
    els.card.classList.remove("open");
    checkPillOverlap(null);

    await tween(0.17, (raw) => {
      const a = easeInQuad(raw);
      const openFrac = 1 - a;
      entry.leftDoorPivot.rotation.y = -theta * openFrac;
      entry.rightDoorPivot.rotation.y = theta * openFrac;

      const labelAlpha = Math.max(0, 1 - 8 * openFrac);
      entry.labelMat.opacity = labelAlpha;
      entry.labelMesh.visible = labelAlpha > 0.001;
    });

    // 2. Pause 0.06s, then lower back to exact home pose (0.42s ease in-out quad)
    await waitSec(0.06);
    triggerRestingRestore(id);

    const startPos = entry.group.position.clone();
    const startQuat = entry.group.quaternion.clone();
    const startScale = entry.group.scale.x;

    await tween(0.42, (raw) => {
      const a = easeInOutQuad(raw);
      entry.group.position.lerpVectors(startPos, entry.homePos, a);
      entry.group.quaternion.slerpQuaternions(startQuat, entry.homeQuat, a);
      entry.group.scale.setScalar(THREE.MathUtils.lerp(startScale, 1, a));

      const curAttach = getWorldAttachPoint(entry);
      trolleyX = curAttach.x;
      spreaderPos.copy(curAttach);
      updateCraneTransforms();
    });

    // 3. Landing bounce (0.2s) & shadows back on
    setContainerCastShadow(entry, true);
    await tween(0.2, (raw) => {
      const bounce = Math.sin(Math.PI * raw) * (1 - raw) * 5;
      entry.group.position.set(
        entry.homePos.x,
        entry.homePos.y + bounce,
        entry.homePos.z
      );
    });
    entry.group.position.copy(entry.homePos);

    // 4. Empty cable retracts to 118 rest length (0.3s ease-out quad)
    const retractStart = spreaderPos.clone();
    const restTarget = new THREE.Vector3(
      trolleyX,
      metrics.railY - 31 - SPREADER_H - REST_CABLE_LEN,
      6
    );
    await tween(0.3, (raw) => {
      const a = easeOutQuad(raw);
      spreaderPos.lerpVectors(retractStart, restTarget, a);
      updateCraneTransforms();
    });

    openId = null;
    els.onActiveChange?.(null);
  }

  async function handlePick(id: ContainerId) {
    if (destroyed) return;
    if (busy) {
      queuedId = id;
      return;
    }

    busy = true;
    try {
      if (openId === id) {
        await closeOpen();
      } else {
        if (openId !== null) {
          await closeOpen();
        }
        await pickUp(id);
      }
    } finally {
      busy = false;
      if (!destroyed && queuedId !== null) {
        const next = queuedId;
        queuedId = null;
        void handlePick(next);
      }
    }
  }

  function handleClose() {
    if (destroyed || openId === null) return;
    void handlePick(openId);
  }

  // --- Raycasting ---
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function hitTest(clientX: number, clientY: number): ContainerId | null {
    const rect = els.canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(raycastTargets, false);
    if (hits.length === 0) return null;
    const id = hits[0].object.userData.containerId as ContainerId | undefined;
    return id ?? null;
  }

  function onPointerMove(e: PointerEvent) {
    const hit = hitTest(e.clientX, e.clientY);
    els.canvas.style.cursor = hit ? "pointer" : "default";
  }

  function onClick(e: MouseEvent) {
    const hit = hitTest(e.clientX, e.clientY);
    if (hit) {
      void handlePick(hit);
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    if (els.isModalOpen?.()) return;
    if (e.key === "Escape" && openId !== null && !busy) {
      void handlePick(openId);
    }
  }

  els.canvas.addEventListener("pointermove", onPointerMove);
  els.canvas.addEventListener("click", onClick);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("resize", resize);

  // Initial layout + render
  resize();

  // --- Entrance Timeline (§8) ---
  const rvElements = Array.from(
    els.stage.querySelectorAll<HTMLElement>(".rv")
  );
  if (!prefersReducedMotion()) {
    rvElements.forEach((el, i) => {
      const isWord = el.classList.contains("word");
      el.animate(
        [
          {
            opacity: 0,
            transform: isWord ? "translateY(18%)" : "translateY(12px)",
          },
          {
            opacity: 1,
            transform: "translateY(0)",
          },
        ],
        {
          duration: isWord ? 1100 : 850,
          delay: 120 + i * 70,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "backwards",
        }
      );
    });
  }
  document.documentElement.classList.add("ready");

  return {
    pick: (id: ContainerId) => {
      void handlePick(id);
    },
    close: handleClose,
    setLocale: (locale: Locale) => {
      currentLocale = locale;
      if (openId !== null) {
        const entry = containers.get(openId);
        if (entry) {
          fillCard(entry);
          placeCard(entry);
        }
      }
    },
    destroy: () => {
      destroyed = true;
      els.canvas.removeEventListener("pointermove", onPointerMove);
      els.canvas.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", resize);
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
    },
  };
}
