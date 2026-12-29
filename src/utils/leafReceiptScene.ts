import * as THREE from 'three';

export interface LeafReceiptSceneRefs {
  canvas: HTMLCanvasElement;
  track: HTMLDivElement;
  stage: HTMLDivElement;
  captions: Array<HTMLDivElement | null>;
  bill: HTMLDivElement | null;
  rows: Array<HTMLDivElement | null>;
  total: HTMLDivElement | null;
  stamp: HTMLSpanElement | null;
  actions: HTMLDivElement | null;
  playBtn: HTMLButtonElement | null;
  skipBtn: HTMLButtonElement | null;
  skipMealBtn: HTMLElement | null;
}

export interface LeafReceiptSceneController {
  togglePlay: () => void;
  skipToBill: () => void;
  stopAutoPlay: () => void;
  dispose: () => void;
}

const CAPS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0.05],
  [0.13, 0.22],
  [0.28, 0.4],
  [0.45, 0.55],
  [0.6, 0.69],
  [0.73, 0.81],
];

const REDUCED_STOPS = [0, 0.23, 0.36, 0.52, 0.66, 0.78, 1];

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (x: number) => Math.max(0, Math.min(1, x));

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function mountLeafReceiptScene(
  refs: LeafReceiptSceneRefs,
  reducedMotion: boolean,
  onReady?: () => void,
): LeafReceiptSceneController {
  const isSoftwareGl = detectSoftwareGl();

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const R = new THREE.WebGLRenderer({
    canvas: refs.canvas,
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  R.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
  R.outputColorSpace = THREE.SRGBColorSpace;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.02;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFShadowMap;

  const maxAnisotropy = Math.min(8, R.capabilities.getMaxAnisotropy() || 1);

  const cam = new THREE.PerspectiveCamera(40, 1, 0.02, 300);
  const K = new THREE.Scene();
  const F = new THREE.Scene();

  // Deterministic PRNG matching the user's exact seed
  let seed = 7;
  const rn = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rr = (a: number, b: number) => a + rn() * (b - a);

  const tex = (
    base: string,
    fn: (g: CanvasRenderingContext2D, S: number) => void,
    size = 512,
  ) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d')!;
    g.fillStyle = base;
    g.fillRect(0, 0, size, size);
    fn(g, size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAnisotropy;
    return trackTex(t);
  };

  const speck =
    (cols: string[], n: number, r: number) =>
    (g: CanvasRenderingContext2D, S: number) => {
      for (let i = 0; i < n; i++) {
        g.fillStyle = cols[i % cols.length];
        g.globalAlpha = rr(0.15, 0.6);
        g.beginPath();
        g.ellipse(rn() * S, rn() * S, rr(1, r), rr(1, r * 0.6), rn() * 3, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
    };

  // Three.js r188 handles hex sRGB -> linear automatically (ColorManagement enabled)
  const mat = (color: string, opts: THREE.MeshStandardMaterialParameters = {}) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.75,
        side: THREE.DoubleSide,
        ...opts,
      }),
    );

  const add = (
    sc: THREE.Scene | THREE.Group,
    geo: THREE.BufferGeometry,
    m: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
  ) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = sc === K;
    sc.add(o);
    return o;
  };

  const dummy = new THREE.Object3D();
  const many = (
    sc: THREE.Scene,
    geo: THREE.BufferGeometry,
    m: THREE.Material,
    n: number,
    fn: (obj: THREE.Object3D, i: number) => void,
  ) => {
    const o = new THREE.InstancedMesh(geo, m, n);
    for (let i = 0; i < n; i++) {
      dummy.position.set(0, 0, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      fn(dummy, i);
      dummy.updateMatrix();
      o.setMatrixAt(i, dummy.matrix);
    }
    o.instanceMatrix.needsUpdate = true;
    o.computeBoundingSphere();
    o.castShadow = o.receiveShadow = sc === K;
    sc.add(o);
    return o;
  };

  const timeUniform = { value: 0 };
  const wind = <T extends THREE.MeshStandardMaterial>(m: T): T => {
    m.customProgramCacheKey = () => 'leaf-receipt-wind-v1';
    m.onBeforeCompile = (shader) => {
      shader.uniforms.time = timeUniform;
      shader.vertexShader =
        'uniform float time;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
transformed.x += sin(time * 1.6 + instanceMatrix[3].x + instanceMatrix[3].z) * 0.06 * position.y * position.y;`,
        );
    };
    return m;
  };

  const blade = (w: number, h: number, bend: number) => {
    const g = trackGeo(new THREE.PlaneGeometry(w, h, 1, 6));
    g.translate(0, h / 2, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const q = p.getY(i) / h;
      p.setX(i, p.getX(i) * (1 - q * 0.9));
      p.setZ(i, bend * q * q);
    }
    g.computeVertexNormals();
    return g;
  };

  const grainG = (a: number, b: number) => {
    const g = trackGeo(new THREE.SphereGeometry(1, a, b));
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const k = 1 - 0.2 * x * x * x * x - (x > 0.62 && y > 0 ? (x - 0.62) * 0.9 : 0);
      p.setY(i, y * k + 0.22 * x * x);
      p.setZ(i, p.getZ(i) * k * (x < 0 ? 1 : 1 - 0.12 * x));
    }
    g.computeVertexNormals();
    return g;
  };

  const riceT = tex('#f6efdc', (g, S) => {
    for (let i = 0; i < 260; i++) {
      g.strokeStyle = i % 3 ? '#ffffff88' : '#cdbd9455';
      g.lineWidth = rr(1, 4);
      const y = rn() * S;
      const x = rn() * S;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + rr(30, 160));
      g.stroke();
    }
    speck(['#fffdf4', '#d9c9a0'], 900, 5)(g, S);
  });
  riceT.center.set(0.5, 0.5);

  const pearl = () =>
    trackMat(
      new THREE.MeshPhysicalMaterial({
        map: riceT,
        bumpMap: riceT,
        bumpScale: 0.004,
        roughness: 0.32,
        clearcoat: 0.5,
        clearcoatRoughness: 0.25,
      }),
    );

  const ball = trackGeo(new THREE.SphereGeometry(1, 16, 10));
  const lathe = (pts: ReadonlyArray<readonly [number, number]>) =>
    trackGeo(
      new THREE.LatheGeometry(
        pts.map((p) => new THREE.Vector2(p[0], p[1])),
        64,
      ),
    );

  const lights = (sc: THREE.Scene, sky: number, gr: number, sun: number, shadow: boolean) => {
    sc.add(new THREE.HemisphereLight(sky, gr, 1.15));
    const l = new THREE.DirectionalLight(sun, 2.75);
    l.position.set(-6, 10, 4);
    if (shadow) {
      l.castShadow = true;
      const mapSize = isSoftwareGl ? 1024 : 2048;
      l.shadow.mapSize.set(mapSize, mapSize);
      l.shadow.bias = -0.0004;
      l.shadow.normalBias = 0.02;
      Object.assign(l.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 30 });
      l.shadow.radius = 4;
    }
    sc.add(l);
  };

  /* ── BREAKFAST SCENE (K) ──────────────────────────────────────────────── */
  lights(K, 0xfff1dd, 0x6b4a2c, 0xffe0b0, true);
  K.background = new THREE.Color(0x5e4128);

  const kraft = tex(
    '#5a371f',
    (g, S) => {
      for (let k = 0; k < 5; k++) {
        const y = (k * S) / 5;
        g.fillStyle = ['#62401f', '#53321b', '#6b4423'][k % 3];
        g.fillRect(0, y, S, S / 5);
        for (let i = 0; i < 150; i++) {
          const q = y + (rn() * S) / 5;
          g.strokeStyle = i % 2 ? '#2a160866' : '#a8764544';
          g.lineWidth = rr(0.5, 3);
          g.beginPath();
          g.moveTo(0, q);
          g.bezierCurveTo(S * 0.3, q + rr(-9, 9), S * 0.6, q + rr(-9, 9), S, q);
          g.stroke();
        }
        g.fillStyle = '#1c0f06';
        g.fillRect(0, y, S, 4);
      }
    },
    1024,
  );
  kraft.wrapS = kraft.wrapT = THREE.RepeatWrapping;
  kraft.repeat.set(3, 3);

  add(
    K,
    trackGeo(new THREE.PlaneGeometry(40, 40)),
    mat('#ffffff', { map: kraft, bumpMap: kraft, bumpScale: 0.03, roughness: 0.6 }),
  ).rotation.x = -Math.PI / 2;

  const leafT = tex(
    '#3d7d2c',
    (g, S) => {
      for (let i = 0; i < 60; i++) {
        const x = rn() * S;
        const y = rn() * S;
        const r = rr(60, 200);
        const q = g.createRadialGradient(x, y, 0, x, y, r);
        q.addColorStop(0, i % 2 ? '#76ab3855' : '#1f4f1c66');
        q.addColorStop(1, '#0000');
        g.fillStyle = q;
        g.fillRect(0, 0, S, S);
      }
      for (let x = -40; x < S + 40; x += rr(5, 11)) {
        for (const e of [0, S]) {
          g.strokeStyle = rn() < 0.2 ? '#d4ea8f88' : '#1d4a1855';
          g.lineWidth = rr(1, 3);
          g.beginPath();
          g.moveTo(x, S / 2);
          g.quadraticCurveTo(x + 18, (S / 2 + e) / 2, x + 55, e);
          g.stroke();
        }
      }
      speck(['#5d4a1a', '#a9c95a'], 500, 4)(g, S);
      const q = g.createLinearGradient(0, S / 2 - 14, 0, S / 2 + 14);
      q.addColorStop(0, '#3d7d2c');
      q.addColorStop(0.5, '#d8e89a');
      q.addColorStop(1, '#3d7d2c');
      g.fillStyle = q;
      g.fillRect(0, S / 2 - 14, S, 28);
    },
    1024,
  );

  const lg = trackGeo(new THREE.PlaneGeometry(8, 5, 60, 30));
  const lp = lg.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const x = lp.getX(i) / 4;
    const y = lp.getY(i) / 2.5;
    const w = Math.pow(Math.max(0, 1 - x * x * x * x), 0.5) * (1 + 0.025 * Math.sin(x * 23));
    lp.setXYZ(
      i,
      x * 4,
      y * 2.5 * w,
      0.22 * y * y * w + 0.025 * Math.sin(x * 14) * Math.abs(y),
    );
  }
  lg.computeVertexNormals();
  add(
    K,
    lg,
    trackMat(
      new THREE.MeshPhysicalMaterial({
        map: leafT,
        bumpMap: leafT,
        bumpScale: 0.025,
        roughness: 0.42,
        clearcoat: 0.4,
        clearcoatRoughness: 0.3,
        side: THREE.DoubleSide,
      }),
    ),
    0,
    0.06,
    0,
  ).rotation.x = -Math.PI / 2;

  const dosaT = tex('#e0a03c', (g, S) => {
    speck(['#9a5212', '#b86d1c', '#f4c867', '#7c3d0c'], 2600, 9)(g, S);
  });
  const dg = trackGeo(new THREE.CylinderGeometry(0.5, 0.34, 4.2, 48, 40, true));
  const dp = dg.attributes.position;
  for (let i = 0; i < dp.count; i++) {
    const a = rr(0.99, 1.015);
    dp.setX(i, dp.getX(i) * a);
    dp.setZ(i, dp.getZ(i) * 0.72);
  }
  dg.computeVertexNormals();
  const dosa = add(K, dg, mat('#ffffff', { map: dosaT, roughness: 0.55 }), -0.7, 0.48, -0.35);
  dosa.rotation.set(0, 0.28, Math.PI / 2, 'YXZ');

  const steel = mat('#b9c0c4', { metalness: 0.62, roughness: 0.3 });
  const cup = (
    x: number,
    z: number,
    pts: ReadonlyArray<readonly [number, number]>,
    fill: string,
    fy: number,
    fr: number,
  ) => {
    add(K, lathe(pts), steel, x, 0.12, z);
    add(
      K,
      trackGeo(new THREE.CircleGeometry(fr, 48)),
      mat(fill, { roughness: 0.35 }),
      x,
      0.12 + fy,
      z,
    ).rotation.x = -Math.PI / 2;
  };
  cup(
    2.55,
    -0.9,
    [
      [0, 0],
      [0.42, 0],
      [0.46, 0.08],
      [0.55, 1.15],
      [0.66, 1.3],
      [0.6, 1.3],
      [0.5, 1.15],
      [0.42, 0.1],
    ],
    '#9b6438',
    1.12,
    0.5,
  );
  cup(
    2.55,
    -0.9,
    [
      [0, 0],
      [0.85, 0],
      [1, 0.3],
      [1.08, 0.32],
      [0.95, 0.33],
      [0.82, 0.06],
      [0, 0.05],
    ],
    '#c5c9cc',
    0.055,
    0.8,
  );
  cup(
    -1.9,
    1.15,
    [
      [0, 0],
      [0.5, 0],
      [0.72, 0.42],
      [0.78, 0.45],
      [0.68, 0.46],
      [0.48, 0.08],
    ],
    '#ece9d2',
    0.34,
    0.64,
  );

  many(K, ball, mat('#4f7a2c'), 12, (o) => {
    o.position.set(-1.9 + rr(-0.3, 0.3), 0.48, 1.15 + rr(-0.3, 0.3));
    o.scale.set(0.11, 0.012, 0.05);
    o.rotation.y = rn() * 7;
  });
  many(K, ball, mat('#2b1a0c'), 30, (o) => {
    o.position.set(-1.9 + rr(-0.4, 0.4), 0.47, 1.15 + rr(-0.4, 0.4));
    o.scale.setScalar(0.022);
  });

  const G = new THREE.Vector3(1.1, 0.6, 1.1);
  const heap = many(K, grainG(20, 14), pearl(), 1400, (o) => {
    const a = rn() * 7;
    const r = Math.sqrt(rn());
    const h = (1 - r * r) * 0.38;
    o.position.set(G.x + Math.cos(a) * r * 0.85, 0.14 + h * rr(0.65, 1), G.z + Math.sin(a) * r * 0.65);
    o.scale.set(0.095, 0.031, 0.033);
    o.rotation.set(rr(-0.5, 0.5), rn() * 7, rr(-0.35, 0.35));
  });
  const tmpColor = new THREE.Color();
  for (let i = 0; i < 1400; i++) {
    tmpColor.setHSL(0.11, rr(0.1, 0.45), rr(0.72, 0.95));
    heap.setColorAt(i, tmpColor);
  }
  if (heap.instanceColor) heap.instanceColor.needsUpdate = true;

  const grainGeo = grainG(96, 64);
  const whiteMat = pearl();
  const hk = add(K, grainGeo, whiteMat, G.x, G.y, G.z);
  hk.scale.set(0.1, 0.033, 0.035);
  hk.rotation.y = 0.5;

  /* ── FIELDS SCENE (F) ─────────────────────────────────────────────────── */
  lights(F, 0xcfe8ff, 0x5a4a2a, 0xffd9a0, false);
  F.background = new THREE.Color(0x9fc9d6);
  F.fog = new THREE.Fog(0x9fc9d6, 22, 75);

  const ground = (x: number, col: string, cols: string[]) => {
    const t = tex(
      col,
      (g, S) => {
        speck(cols, 14000, 5)(g, S);
        speck(['#1d1208', '#f0d9b0'], 1200, 3)(g, S);
      },
      1024,
    );
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(7, 14);
    const q = trackGeo(new THREE.PlaneGeometry(60, 120, 120, 240));
    const p = q.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i);
      const v = p.getY(i);
      p.setZ(i, Math.sin(u * 2.1 + v) * 0.05 + Math.sin(v * 3.7 - u * 1.3) * 0.04 + rr(-0.04, 0.04));
    }
    q.computeVertexNormals();
    add(F, q, mat('#ffffff', { map: t, bumpMap: t, bumpScale: 0.12, roughness: 0.95 }), x, 0, -20).rotation.x =
      -Math.PI / 2;
  };

  const skyT = tex(
    '#ffffff',
    (g, S) => {
      const q = g.createLinearGradient(0, 0, 0, S / 2);
      q.addColorStop(0, '#4f86c6');
      q.addColorStop(0.7, '#a9cfe6');
      q.addColorStop(1, '#fdf0d5');
      g.fillStyle = q;
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 500; i++) {
        const x = rn() * S;
        const y = S * rr(0.22, 0.43);
        const r = rr(8, 34);
        const c = g.createRadialGradient(x, y, 0, x, y, r);
        c.addColorStop(0, '#ffffff55');
        c.addColorStop(1, '#fff0');
        g.fillStyle = c;
        g.save();
        g.translate(x, y);
        g.scale(2.4, 0.7);
        g.translate(-x, -y);
        g.fillRect(x - r, y - r, r * 2, r * 2);
        g.restore();
      }
    },
    1024,
  );

  const skyMat = trackMat(
    new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, toneMapped: false }),
  );
  const sky = add(F, trackGeo(new THREE.SphereGeometry(150, 48, 24)), skyMat);

  const water = add(
    F,
    trackGeo(new THREE.PlaneGeometry(52, 60)),
    mat('#6f95a0', { metalness: 0.7, roughness: 0.08, transparent: true, opacity: 0.55 }),
    0,
    0.09,
    -14,
  );
  water.rotation.x = -Math.PI / 2;

  const hues = ['#ffe9cf', '#ffffff', '#ffc99a', '#ffe0b0', '#ffd2a8'].map((c) => new THREE.Color(c));

  ground(0, '#4d6b3c', ['#2e4a2a', '#8fa65a']);
  ground(60, '#7a5130', ['#4d301c', '#a87a4c']);
  ground(120, '#8a5d3a', ['#5b3a22', '#b98a5c']);
  ground(180, '#bfa06a', ['#94774a', '#e0c898']);
  ground(240, '#7a5130', ['#4d301c', '#a87a4c']);

  for (let i = 0; i < 26; i++) {
    const h = add(F, ball, mat(i % 2 ? '#355e45' : '#47705a'), i * 12 - 30, -1, rr(-48, -40));
    h.scale.set(rr(8, 13), rr(4, 8), 4);
  }

  const spread = (o: THREE.Object3D, x: number, w = 26) => {
    o.position.set(x + rr(-w, w), 0, rr(-30, 11));
    o.rotation.y = rn() * 7;
  };

  ['#6f9a2e', '#93b53a', '#c3b23f'].forEach((c) =>
    many(F, blade(0.09, 1.7, 0.6), wind(mat(c)), 3500, (o) => {
      spread(o, 0);
      o.scale.setScalar(rr(0.6, 1.3));
    }),
  );
  many(F, ball, mat('#d9a93e'), 2600, (o) => {
    o.position.set(rr(-24, 24), rr(1.1, 1.8), rr(-28, 9));
    o.scale.set(0.04, 0.1, 0.04);
    o.rotation.z = rr(-0.8, 0.8);
  });

  const lf = trackGeo(new THREE.CircleGeometry(0.2, 9));
  lf.scale(1, 0.65, 1);
  const bush = Array.from({ length: 260 }, () => [60 + rr(-22, 22), rr(-28, 9)] as const);
  ['#3c7a30', '#5d9a3c'].forEach((c) =>
    many(F, lf, mat(c), 2800, (o, i) => {
      const b = bush[i % 260];
      o.position.set(b[0] + rr(-0.5, 0.5), rr(0.15, 1.1), b[1] + rr(-0.5, 0.5));
      o.rotation.set(rr(-2, -0.8), rn() * 7, 0);
    }),
  );
  many(F, trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.4)), mat('#1f1a14'), 1400, (o, i) => {
    const b = bush[i % 260];
    o.position.set(b[0] + rr(-0.4, 0.4), rr(0.3, 0.8), b[1] + rr(-0.4, 0.4));
    o.rotation.z = rr(-0.5, 0.5);
  });

  const bulbs = Array.from({ length: 420 }, (_, i) => [
    120 + ((i % 20) - 10) * 1.8 + rr(-0.2, 0.2),
    10 - ((i / 20) | 0) * 1.8,
  ] as const);
  many(F, ball, mat('#a44a70', { roughness: 0.45 }), 420, (o, i) => {
    o.position.set(bulbs[i][0], 0.18, bulbs[i][1]);
    o.scale.set(0.32, 0.28, 0.32);
  });
  many(F, blade(0.13, 1.4, 0.4), wind(mat('#63a04c')), 2500, (o, i) => {
    const b = bulbs[i % 420];
    o.position.set(b[0], 0.3, b[1]);
    o.rotation.set(rr(-0.3, 0.3), rn() * 7, rr(-0.3, 0.3));
  });

  const frond = blade(0.9, 3.6, 0);
  const fp = frond.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    const q = fp.getY(i) / 3.6;
    fp.setXYZ(i, fp.getX(i), q * 3.4 * (1 - q * 0.25), -1.6 * q * q);
  }
  const palmTrunkMat = mat('#7a6048');
  const frondDarkMat = mat('#2f7a37');
  const frondLightMat = mat('#4f9440');
  const nutMat = mat('#7d8f2c');
  for (let j = 0; j < 22; j++) {
    const x = 180 + ((j % 6) - 2.5) * 6 + rr(-2, 2);
    const z = 4 - ((j / 6) | 0) * 7 + rr(-2, 2);
    const h = rr(5, 8);
    const lean = rr(-1, 1);
    add(
      F,
      trackGeo(
        new THREE.TubeGeometry(
          new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(x, 0, z),
            new THREE.Vector3(x, h * 0.5, z),
            new THREE.Vector3(x + lean, h, z),
          ),
          16,
          0.2,
          8,
        ),
      ),
      palmTrunkMat,
    );
    for (let k = 0; k < 11; k++) {
      const f = add(F, frond, k % 2 ? frondDarkMat : frondLightMat, x + lean, h, z);
      f.rotation.set(rr(-0.9, -0.4), k * 0.571, 0, 'YXZ');
    }
    for (let k = 0; k < 4; k++) {
      add(F, ball, nutMat, x + lean + rr(-0.3, 0.3), h - 0.35, z + rr(-0.3, 0.3)).scale.setScalar(0.28);
    }
  }

  const ridges: THREE.Mesh[] = [];
  const ridgeGeo = trackGeo(new THREE.CylinderGeometry(0.55, 0.55, 44, 20));
  const ridgeMat = mat('#6a4327');
  for (let i = -7; i <= 7; i++) {
    const r = add(F, ridgeGeo, ridgeMat, 240, 0, i * 1.7);
    r.rotation.z = Math.PI / 2;
    ridges.push(r);
  }
  const sprout = many(F, blade(0.22, 0.7, 0.2), mat('#8cbf4a'), 900, (o, i) => {
    o.position.set(240 + rr(-20, 20), 0.5, ((i % 15) - 7) * 1.7);
    o.rotation.y = rn() * 7;
  });

  /* ── HERO GRAIN ON ITS STALK ──────────────────────────────────────────── */
  const gold = mat('#fbf5e4', { roughness: 0.5 });
  const H = new THREE.Vector3(0, 4, 8);
  const hf = add(F, grainGeo, gold, H.x, H.y, H.z);
  hf.scale.copy(hk.scale);
  hf.rotation.y = 0.5;
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.09, 3.98, 7.96),
    new THREE.Vector3(0.9, 4.2, 7.7),
    new THREE.Vector3(0.7, 0, 7.4),
  );
  const stalk = new THREE.Group();
  F.add(stalk);
  add(stalk, trackGeo(new THREE.TubeGeometry(curve, 40, 0.015, 8)), mat('#8a9a32'));
  const huskA = mat('#d9a441');
  const huskB = mat('#c28d2e');
  for (let i = 1; i < 34; i++) {
    const pt = curve.getPoint(i / 70);
    const g = add(
      stalk,
      grainGeo,
      i % 3 ? huskA : huskB,
      pt.x,
      pt.y + (i % 2 ? 0.06 : -0.07),
      pt.z + rr(-0.06, 0.06),
    );
    g.scale.copy(hk.scale);
    g.rotation.z = i % 2 ? 0.8 : -0.8;
  }

  /* ── PARTICLE SWARM & PINK PAPER OVERLAY (O) ─────────────────────────── */
  const O = new THREE.Scene();
  const flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const U = {
    t: { value: 0 },
    a: { value: 1 },
    s: { value: 1 },
  };
  const paperMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#f6dcd6',
      transparent: true,
      opacity: 0,
      depthTest: false,
      toneMapped: false,
    }),
  );
  const paper = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2, 2)), paperMat);
  O.add(paper);

  let swarm: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial> | null = null;
  const disposeSwarm = () => {
    if (!swarm) return;
    O.remove(swarm);
    swarm.geometry.dispose();
    swarm.material.dispose();
    swarm = null;
  };

  const buildSwarm = () => {
    disposeSwarm();
    const N = 14000;
    const b = refs.canvas.getBoundingClientRect();
    if (b.width <= 0 || b.height <= 0) return;

    const rowEls = refs.rows.filter((el): el is HTMLDivElement => Boolean(el));
    if (rowEls.length === 0) return;

    const A: number[] = [];
    const B: number[] = [];
    const C: number[] = [];
    const D: number[] = [];

    // Project from the clean top-down ploughed field camera so jumps to end still align perfectly
    const top = new THREE.PerspectiveCamera(40, cam.aspect, 0.02, 300);
    const fit = Math.max(1, 1.25 / Math.max(0.25, cam.aspect));
    top.position.set(240, 25 * (1 + (fit - 1)), 0.1 * (1 + (fit - 1)));
    top.lookAt(240, 0, 0);
    top.updateMatrixWorld();

    const lines = rowEls.map((el) => el.getBoundingClientRect());
    const palette = ['#8cbf4a', '#2f7a37', '#d9a441', '#a44a70', '#c6da84'].map(
      (hex) => new THREE.Color(hex),
    );
    const vTmp = new THREE.Vector3();

    for (let i = 0; i < N; i++) {
      vTmp.set(240 + rr(-22, 22), 0.6, ((i % 15) - 7) * 1.7).project(top);
      A.push(vTmp.x, vTmp.y, 0);
      const l = lines[i % lines.length];
      B.push(
        ((l.left + rn() * l.width - b.left) / b.width) * 2 - 1,
        1 - ((l.bottom + rr(-1, 1) - b.top) / b.height) * 2,
        0,
      );
      const c = palette[i % palette.length];
      C.push(c.r, c.g, c.b);
      D.push(rn());
    }

    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute(A, 3));
    q.setAttribute('to', new THREE.Float32BufferAttribute(B, 3));
    q.setAttribute('col', new THREE.Float32BufferAttribute(C, 3));
    q.setAttribute('seed', new THREE.Float32BufferAttribute(D, 1));
    U.s.value = R.getPixelRatio();

    const m = new THREE.ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthTest: false,
      vertexShader: `attribute vec3 to, col;
attribute float seed;
uniform float t, s;
varying vec3 c;
varying float ang;
void main() {
  float k = clamp((t - seed * 0.35) / 0.65, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  float w = sin(k * 3.14159);
  vec2 p = mix(position.xy, to.xy, k);
  float r = w * w * (2.6 + seed * 2.0);
  p = mat2(cos(r), -sin(r), sin(r), cos(r)) * p * (1.0 - w * 0.35 * seed);
  c = mix(col, vec3(0.12, 0.36, 0.27), smoothstep(0.65, 1.0, k));
  ang = seed * 6.0 + k * 14.0;
  gl_Position = vec4(p, 0.0, 1.0);
  gl_PointSize = s * (2.0 + w * (6.0 + seed * 22.0));
}`,
      fragmentShader: `uniform float a;
varying vec3 c;
varying float ang;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * q;
  if (length(vec2(q.x, q.y * 2.3)) > 0.5) discard;
  gl_FragColor = vec4(c * (abs(q.y) < 0.025 ? 1.35 : 1.0), a);
}`,
    });

    swarm = new THREE.Points(q, m);
    swarm.frustumCulled = false;
    O.add(swarm);
  };

  /* ── CAMERA KEYFRAMES ─────────────────────────────────────────────────── */
  const at = (t: THREE.Vector3, dx: number, dy: number, dz: number) =>
    new THREE.Vector3(t.x + dx, t.y + dy, t.z + dz);

  const keys: ReadonlyArray<readonly [number, THREE.Vector3, THREE.Vector3]> = [
    [0, new THREE.Vector3(0, 8.2, 6.4), new THREE.Vector3(0, 0, 0.2)],
    [0.04, new THREE.Vector3(0, 8.2, 6.4), new THREE.Vector3(0, 0, 0.2)],
    [0.18, at(G, 0, 0.38, 0.14), G],
    [0.18, at(H, 0, 0.38, 0.14), H],
    [0.23, at(H, 0.2, 0.3, 1.1), H],
    [0.3, new THREE.Vector3(-2, 4.6, 17), new THREE.Vector3(0, 1.8, 0)],
    [0.41, new THREE.Vector3(2.5, 3, 13), new THREE.Vector3(0.5, 1.4, 0)],
    [0.47, new THREE.Vector3(58, 4.8, 13), new THREE.Vector3(60, 0.3, 0)],
    [0.56, new THREE.Vector3(62, 2.6, 9.5), new THREE.Vector3(60.5, 0.4, 0)],
    [0.61, new THREE.Vector3(118, 6, 13), new THREE.Vector3(120, 0, 0)],
    [0.7, new THREE.Vector3(122, 3, 9), new THREE.Vector3(120.5, 0.3, 0)],
    [0.74, new THREE.Vector3(178, 3, 23), new THREE.Vector3(180, 4, -3)],
    [0.82, new THREE.Vector3(182, 7, 20), new THREE.Vector3(180, 5, -3)],
    [0.87, new THREE.Vector3(240, 30, 0.1), new THREE.Vector3(240, 0, 0)],
    [1, new THREE.Vector3(240, 25, 0.1), new THREE.Vector3(240, 0, 0)],
  ];

  // Reusable per-frame math helpers (zero GC inside render loop)
  const _pos = new THREE.Vector3();
  const _tgt = new THREE.Vector3();
  const _off = new THREE.Vector3();
  const _goldStart = new THREE.Color('#fbf5e4');
  const _goldEnd = new THREE.Color('#d9a441');
  const _fogTint = new THREE.Color('#cfe0dc');

  let p = 0;
  let shown = 0;
  let rafId = 0;
  let timeoutId = 0;
  let autoRaf = 0;
  let disposed = false;
  let notifiedReady = false;

  const seg = (a: number, b: number) => clamp((p - a) / (b - a));

  const size = () => {
    const w = Math.max(1, refs.canvas.clientWidth);
    const h = Math.max(1, refs.canvas.clientHeight);
    R.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };

  const getTrackEnd = () =>
    refs.track.offsetTop + Math.max(0, refs.track.offsetHeight - refs.stage.offsetHeight);

  const stopAutoPlay = () => {
    if (autoRaf) {
      cancelAnimationFrame(autoRaf);
      autoRaf = 0;
    }
    if (refs.playBtn) refs.playBtn.textContent = 'Play the story';
  };

  const togglePlay = () => {
    if (autoRaf) {
      stopAutoPlay();
      return;
    }
    const endY = getTrackEnd();
    if (window.scrollY >= endY - 5) window.scrollTo(0, 0);
    let last = 0;
    let y = window.scrollY;
    if (refs.playBtn) refs.playBtn.textContent = 'Pause';
    const step = (now: number) => {
      if (disposed) return;
      y += ((now - (last || now)) / 55000) * Math.max(1, endY);
      last = now;
      window.scrollTo(0, y);
      if (y < endY) {
        autoRaf = requestAnimationFrame(step);
      } else {
        stopAutoPlay();
      }
    };
    autoRaf = requestAnimationFrame(step);
  };

  const skipToBill = () => {
    stopAutoPlay();
    window.scrollTo({ top: getTrackEnd(), behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const afterDraw = (cb: () => void) => {
    const gl = R.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      timeoutId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        timeoutId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        timeoutId = window.setTimeout(cb, 80);
      }
    };
    timeoutId = window.setTimeout(poll, 5);
  };

  const renderFrame = (ms: number) => {
    if (disposed) return;
    const maxScroll = Math.max(1, refs.track.offsetHeight - refs.stage.offsetHeight);
    const want = clamp(-refs.track.getBoundingClientRect().top / maxScroll);
    shown += (want - shown) * (reducedMotion || isSoftwareGl ? 1 : 0.14);
    p = reducedMotion
      ? REDUCED_STOPS.reduce((a, k) => (Math.abs(k - shown) < Math.abs(a - shown) ? k : a))
      : shown;
    timeUniform.value = reducedMotion ? 0 : ms / 1000;

    refs.stage.dataset.progress = p.toFixed(3);

    let i = 0;
    while (i < keys.length - 2 && p >= keys[i + 1][0]) i++;
    const a = keys[i];
    const b = keys[i + 1];
    let t = ease(seg(a[0], b[0] || 1));
    if (i === 1 || i === 4) {
      const k = i === 1 ? -3 : 3;
      t = (Math.exp(k * t) - 1) / (Math.exp(k) - 1);
    }

    _pos.copy(a[1]).lerp(b[1], t);
    _tgt.copy(a[2]).lerp(b[2], t);
    _off.copy(_pos).sub(_tgt);
    const fit = Math.max(1, 1.25 / Math.max(0.25, cam.aspect));
    _off.multiplyScalar(1 + (fit - 1) * clamp((_off.length() - 1) / 6));
    cam.position.copy(_tgt).add(_off);
    cam.lookAt(_tgt);

    sky.position.x = cam.position.x;
    const hx = clamp(cam.position.x / 240) * 4;
    const hi = Math.min(3, hx | 0);
    skyMat.color.copy(hues[hi]).lerp(hues[hi + 1], hx - hi);
    if (F.fog instanceof THREE.Fog) {
      F.fog.color.copy(_fogTint).multiply(skyMat.color);
    }

    gold.color.copy(_goldStart).lerp(_goldEnd, seg(0.19, 0.26));
    stalk.visible = p > 0.2;

    const flat = ease(seg(0.86, 0.92));
    for (let ri = 0; ri < ridges.length; ri++) {
      ridges[ri].scale.set(1 - flat * 0.95, 1, 1 - flat * 0.9);
    }
    sprout.visible = flat < 0.5;

    R.autoClear = true;
    R.render(p < 0.18 ? K : F, cam);

    if (!notifiedReady) {
      notifiedReady = true;
      onReady?.();
    }

    const m = seg(0.85, 0.955);
    if (m > 0) {
      if (!swarm) buildSwarm();
      if (swarm) {
        U.t.value = m;
        U.a.value = 1 - seg(0.965, 1);
        paperMat.opacity = ease(seg(0.89, 0.95));
        R.autoClear = false;
        R.clearDepth();
        R.render(O, flatCam);
      }
    } else {
      paperMat.opacity = 0;
    }

    CAPS.forEach(([x, y], idx) => {
      const el = refs.captions[idx];
      if (el) el.style.opacity = String(Math.min(seg(x, x + 0.025), 1 - seg(y, y + 0.025)));
    });

    const billOp = seg(0.93, 0.95);
    if (refs.bill) {
      refs.bill.style.opacity = String(billOp);
      refs.bill.style.pointerEvents = billOp > 0.5 ? 'auto' : 'none';
    }
    refs.rows.forEach((el, idx) => {
      if (!el) return;
      const reveal = seg(0.94 + idx * 0.004, 0.95 + idx * 0.004) * 100;
      el.style.clipPath = `inset(0 ${100 - reveal}% 0 0)`;
    });

    const st = ease(seg(0.985, 0.999));
    if (refs.total) refs.total.style.opacity = String(seg(0.975, 0.988));
    if (refs.stamp) {
      refs.stamp.style.opacity = String(st);
      refs.stamp.style.transform = `rotate(-7deg) scale(${2 - st})`;
    }
    if (refs.actions) {
      const actOp = seg(0.975, 0.995);
      refs.actions.style.opacity = String(actOp);
      refs.actions.style.pointerEvents = actOp > 0.5 ? 'auto' : 'none';
    }

    const onLightBg = p >= 0.9;
    if (refs.playBtn) {
      refs.playBtn.style.color = onLightBg ? '#27348b' : '#fff8e6';
    }
    if (refs.skipBtn) {
      refs.skipBtn.style.color = onLightBg ? '#27348b' : '#fff8e6';
      refs.skipBtn.style.opacity = String(1 - seg(0.94, 0.97));
      refs.skipBtn.style.pointerEvents = p > 0.96 ? 'none' : 'auto';
    }
    if (refs.skipMealBtn) {
      refs.skipMealBtn.style.color = onLightBg ? '#1f5c46' : '#fff8e6';
      refs.skipMealBtn.style.opacity = String(1 - billOp);
      refs.skipMealBtn.style.pointerEvents = billOp > 0.5 ? 'none' : 'auto';
    }

    if (isSoftwareGl) {
      afterDraw(() => renderFrame(performance.now()));
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  const onResize = () => {
    size();
    disposeSwarm();
  };
  const onUserInput = (ev: Event) => {
    if (autoRaf && ev.target !== refs.playBtn) {
      stopAutoPlay();
    }
  };

  window.addEventListener('resize', onResize);
  window.addEventListener('wheel', onUserInput, { passive: true });
  window.addEventListener('touchstart', onUserInput, { passive: true });

  size();
  rafId = requestAnimationFrame(renderFrame);

  return {
    togglePlay,
    skipToBill,
    stopAutoPlay,
    dispose: () => {
      disposed = true;
      stopAutoPlay();
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', onUserInput);
      window.removeEventListener('touchstart', onUserInput);
      disposeSwarm();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      R.dispose();
    },
  };
}
