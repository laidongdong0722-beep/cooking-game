// Cinematic Three.js WebGL First-Person Rapids Boating Engine for Dish #1 Stage 1
// Strictly follows Claude Opus 5.5 Art Direction (GATE-CLAUDE-3D):
// - First-person camera (1.1m high, 0.4m back, -6 deg pitch, 72 deg horiz FOV + 4 deg boost)
// - Decoupled camera roll (<=6 deg, lerp 0.12) & boat roll (<=14 deg); leap pitch <=8 deg + 0.15s landing spring
// - ACESFilmicToneMapping (exposure 0.9->1.15), PMREM env map, 7500K cold teal -> 3200K golden sunset (#F2B36B)
// - Custom GLSL ShaderMaterial water (dual-scrolling normals, Schlick Fresnel F0=0.02, #0E2A2E/#4F7F7A, crest foam)
// - Sculpted 3D pork belly bow (bottom 20%, 5% left) + bamboo-shoot mast with PBR MeshPhysicalMaterial
// - Frosted-glass multi-touch Left/Right/Jump HUD + keyboard controls

import * as THREE from "../../vendor/three.module.min.js";

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const DEG = Math.PI / 180;

const WATER_VERT = `
  uniform float uTime;
  uniform float uTravel;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vWave;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 0.55 + (pos.z - uTravel) * 0.35 + uTime * 3.1) * 0.14;
    float w2 = cos(pos.x * 1.15 - (pos.z - uTravel) * 0.62 + uTime * 4.4) * 0.08;
    float w3 = sin((pos.x + pos.z) * 0.32 + uTime * 2.0) * 0.10;
    pos.y += w1 + w2 + w3;
    vWave = w1 + w2 + w3;
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAG = `
  uniform sampler2D uNormalMap;
  uniform sampler2D uDetailMap;
  uniform float uTime;
  uniform float uFlowOffset;
  uniform float uProgress;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vWave;

  void main() {
    vec2 baseUv = vWorldPos.xz * vec2(0.085, 0.065);
    vec2 uvA = baseUv + vec2(0.02 * sin(uTime * 0.4), uFlowOffset * 0.11);
    vec2 uvB = baseUv * 1.73 + vec2(-0.045 * uTime, uFlowOffset * 0.175);

    vec3 nA = texture2D(uNormalMap, uvA).rgb * 2.0 - 1.0;
    vec3 nB = texture2D(uNormalMap, uvB).rgb * 2.0 - 1.0;
    vec3 n = normalize(vec3((nA.x + nB.x) * 0.72, 1.85, (nA.y + nB.y) * 0.72));

    vec3 detail = texture2D(uDetailMap, uvA * 0.9).rgb;
    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdotV = clamp(dot(n, V), 0.0, 1.0);

    // Schlick Fresnel with F0 = 0.02
    float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);

    vec3 deepCol = vec3(0.055, 0.165, 0.180);    // #0E2A2E
    vec3 shallowCol = vec3(0.310, 0.498, 0.478); // #4F7F7A
    vec3 skyCold = vec3(0.45, 0.64, 0.68);
    vec3 skyWarm = vec3(0.95, 0.72, 0.44);
    vec3 skyCol = mix(skyCold, skyWarm, smoothstep(0.55, 1.0, uProgress));

    float depthMix = clamp(0.35 + vWave * 1.5 + (detail.g - 0.45) * 0.7, 0.0, 1.0);
    vec3 waterCol = mix(deepCol, shallowCol, depthMix);
    vec3 col = mix(waterCol, skyCol, clamp(fresnel * 0.85, 0.0, 0.85));

    // Crisp sun specular sparkle on moving wavelets
    vec3 H = normalize(normalize(uSunDir) + V);
    float spec = pow(max(dot(n, H), 0.0), 110.0) * (0.65 + 0.55 * uProgress);
    col += uSunColor * spec;

    // Crest foam via normal.y threshold + detail noise + bank rapids
    float slopeFoam = smoothstep(0.905, 0.80, n.y);
    float crestFoam = smoothstep(0.11, 0.27, vWave + (detail.r - 0.5) * 0.24);
    float bankFoam = smoothstep(5.4, 8.6, abs(vWorldPos.x)) * (0.45 + 0.55 * detail.b);
    float foam = clamp(slopeFoam * 0.55 + crestFoam * 0.68 + bankFoam * 0.6, 0.0, 0.88);
    vec3 foamCol = mix(vec3(0.86, 0.94, 0.93), vec3(1.0, 0.93, 0.82), smoothstep(0.6, 1.0, uProgress));
    col = mix(col, foamCol, foam * 0.72);

    // Exponential atmospheric fog (matches FogExp2)
    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`;

function createPorkBoatMesh(porkMat) {
  const group = new THREE.Group();
  // Sculpted thick-cut pork belly slab with length subdivisions for subtle wave flex
  const geo = new THREE.BoxGeometry(1.18, 0.42, 2.65, 4, 3, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Taper slightly at front bow (-Z) and round edges organically
    const nz = z / 1.325; // -1 at front bow, +1 at stern
    const bowTaper = nz < -0.25 ? 1.0 - Math.pow((-nz - 0.25) / 0.75, 2) * 0.38 : 1.0;
    const bowLift = nz < -0.3 ? Math.pow((-nz - 0.3) / 0.7, 2) * 0.16 : 0;
    const edgeRound = 1.0 - 0.09 * Math.pow(y / 0.21, 2);
    pos.setX(i, x * bowTaper * edgeRound);
    pos.setY(i, y + bowLift);
  }
  geo.computeVertexNormals();
  const basePositions = new Float32Array(pos.array);

  const hull = new THREE.Mesh(geo, porkMat);
  hull.castShadow = true;
  hull.receiveShadow = true;
  group.add(hull);

  // Upright bamboo-shoot slice mast (插立的笋片桅杆)
  const mastGroup = new THREE.Group();
  mastGroup.position.set(0.05, 0.22, -0.52);

  const skewer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.02, 0.85, 8),
    new THREE.MeshStandardMaterial({ color: 0xb88b52, roughness: 0.72 }),
  );
  skewer.position.y = 0.42;
  mastGroup.add(skewer);

  // Curved pale-gold bamboo shoot sail slice
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.quadraticCurveTo(0.28, 0.16, 0.22, 0.56);
  sailShape.quadraticCurveTo(0.06, 0.72, 0, 0.78);
  sailShape.quadraticCurveTo(-0.18, 0.52, -0.16, 0.14);
  sailShape.closePath();
  const sailGeo = new THREE.ExtrudeGeometry(sailShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 2,
  });
  // Procedural striped bamboo-shoot sheath texture for the mast sail
  const sCan = document.createElement("canvas");
  sCan.width = 128;
  sCan.height = 256;
  const sg = sCan.getContext("2d");
  const grad = sg.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#7ea352");
  grad.addColorStop(0.25, "#e6c97a");
  grad.addColorStop(0.75, "#d8aa5b");
  grad.addColorStop(1, "#8c572b");
  sg.fillStyle = grad;
  sg.fillRect(0, 0, 128, 256);
  sg.strokeStyle = "rgba(88, 52, 24, 0.35)";
  sg.lineWidth = 4;
  for (let y = 24; y < 256; y += 36) {
    sg.beginPath();
    sg.moveTo(0, y + 14);
    sg.quadraticCurveTo(64, y - 10, 128, y + 14);
    sg.stroke();
  }
  const sailTex = new THREE.CanvasTexture(sCan);
  sailTex.colorSpace = THREE.SRGBColorSpace;
  const sailMat = new THREE.MeshPhysicalMaterial({
    map: sailTex,
    roughness: 0.48,
    metalness: 0,
    clearcoat: 0.32,
    clearcoatRoughness: 0.24,
    sheen: 0.25,
    sheenColor: new THREE.Color(0xfff4cc),
  });
  const sail = new THREE.Mesh(sailGeo, sailMat);
  sail.position.set(0, 0.08, -0.02);
  sail.rotation.y = 0.22;
  sail.castShadow = true;
  mastGroup.add(sail);
  group.add(mastGroup);

  return { group, hull, geo, basePositions, mastGroup };
}

function createMossRock(seed) {
  const geo = new THREE.DodecahedronGeometry(1.0, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const n =
      1 +
      0.22 * Math.sin(x * 3.1 + seed) * Math.cos(z * 2.7 - seed) +
      0.14 * Math.sin(y * 4.2 + seed * 2);
    pos.setXYZ(i, x * n * 1.15, y * n * 0.76, z * n * 1.05);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x263434,
    roughness: 0.62,
    metalness: 0.05,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  // Damp moss cap on top
  const moss = new THREE.Mesh(
    new THREE.SphereGeometry(0.74, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.52),
    new THREE.MeshStandardMaterial({ color: 0x3b5937, roughness: 0.84 }),
  );
  moss.position.y = 0.28;
  moss.scale.set(1.12, 0.55, 0.96);
  mesh.add(moss);

  // White upstream foam collar
  const foam = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.48, 16),
    new THREE.MeshBasicMaterial({
      color: 0xdff2ef,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    }),
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = -0.22;
  mesh.add(foam);
  return mesh;
}

class Wash3DEngine {
  constructor() {
    this.canvas = document.getElementById("stage3d");
    this.controlsEl = document.getElementById("boatControls");
    this.hudDist = document.getElementById("hud3dDist");
    this.hudMeat = document.getElementById("hud3dMeat");
    this.hudClean = document.getElementById("hud3dClean");
    this.hudSquad = document.getElementById("hud3dSquad");
    this.hudBar = document.getElementById("hud3dBar");
    this.hudToast = document.getElementById("hud3dToast");
    this.active = false;
    this.ready = false;
    this.input = { left: false, right: false, jumpQueued: false };
    this.idleSec = 0;
    this.toastTimer = 0;
    this.activePointers = new Map();

    if (!this.canvas) return;
    this.canvas.hidden = true;
    this.canvas.style.display = "none";
    if (this.controlsEl) {
      this.controlsEl.hidden = true;
      this.controlsEl.style.display = "none";
    }
    try {
      this._initThree();
      this._bindButtons();
      this.ready = true;
    } catch (err) {
      console.warn("Wash3D WebGL unavailable, falling back to 2D:", err);
      this.ready = false;
    }
  }

  _initThree() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.fogCold = new THREE.Color(0x16383e);
    this.fogWarm = new THREE.Color(0xf2b36b);
    this.scene.background = this.fogCold.clone();
    this.scene.fog = new THREE.FogExp2(0x16383e, 0.022);

    this.camera = new THREE.PerspectiveCamera(48, 1.5, 0.12, 240);

    // Load local self-hosted PBR textures
    const loader = new THREE.TextureLoader();
    const loadTex = (path, srgb = true, repeat = [1, 1]) => {
      const t = loader.load(path);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };

    const waterNormal = loadTex("assets/water_normal.jpg", false);
    const waterDetail = loadTex("assets/water_detail.jpg", true);
    const porkAlbedo = loadTex("assets/pork_albedo.jpg", true);
    const porkNormal = loadTex("assets/pork_normal.jpg", false);
    const porkRough = loadTex("assets/pork_roughness.jpg", false);

    // Canyon panorama sky cylinder + PMREM environment
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    const panoTex = loader.load("assets/canyon_pano.jpg", (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      const envRT = pmrem.fromEquirectangular(tex);
      this.scene.environment = envRT.texture;
      pmrem.dispose();
    });
    panoTex.colorSpace = THREE.SRGBColorSpace;
    panoTex.wrapS = THREE.RepeatWrapping;

    this.skyDome = new THREE.Mesh(
      new THREE.CylinderGeometry(118, 118, 72, 48, 1, true),
      new THREE.MeshBasicMaterial({
        map: panoTex,
        side: THREE.BackSide,
        fog: false,
      }),
    );
    this.skyDome.position.y = 14;
    this.scene.add(this.skyDome);

    // Lighting: 7500K cold teal -> 3200K golden sunset backlight
    this.hemiLight = new THREE.HemisphereLight(0x88bfc9, 0x162a2d, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xd2f0ff, 2.1);
    this.sunLight.position.set(16, 22, -26);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 70;
    const sc = 14;
    this.sunLight.shadow.camera.left = -sc;
    this.sunLight.shadow.camera.right = sc;
    this.sunLight.shadow.camera.top = sc;
    this.sunLight.shadow.camera.bottom = -sc;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Subtle warm sunset orb ahead (brightens near finish)
    this.sunsetGlow = new THREE.Mesh(
      new THREE.SphereGeometry(6.5, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0xffd185,
        transparent: true,
        opacity: 0.0,
        fog: false,
      }),
    );
    this.scene.add(this.sunsetGlow);

    // Custom GLSL water plane
    this.waterUniforms = {
      uNormalMap: { value: waterNormal },
      uDetailMap: { value: waterDetail },
      uTime: { value: 0 },
      uTravel: { value: 0 },
      uFlowOffset: { value: 0 },
      uProgress: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.4, 0.55, -0.7).normalize() },
      uSunColor: { value: new THREE.Color(0xdcf5ff) },
      uFogColor: { value: this.fogCold.clone() },
      uFogDensity: { value: 0.022 },
    };
    const waterGeo = new THREE.PlaneGeometry(86, 210, 44, 96);
    waterGeo.rotateX(-Math.PI / 2);
    this.waterMesh = new THREE.Mesh(
      waterGeo,
      new THREE.ShaderMaterial({
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG,
        uniforms: this.waterUniforms,
      }),
    );
    this.scene.add(this.waterMesh);

    // Hero pork belly PBR material (Claude Opus 5.5 exact redlines)
    this.porkMat = new THREE.MeshPhysicalMaterial({
      map: porkAlbedo,
      normalMap: porkNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: porkRough,
      roughness: 1.0,
      metalness: 0.0,
      transmission: 0.0,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
      sheen: 0.2,
      sheenColor: new THREE.Color(0xffe0c0),
    });

    this.boatRig = createPorkBoatMesh(this.porkMat);
    this.scene.add(this.boatRig.group);

    // 3D Companion trailing pork swimmers (pool of 4)
    this.companions = [];
    const compGeo = new THREE.BoxGeometry(0.56, 0.22, 1.25);
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(compGeo, this.porkMat);
      m.visible = false;
      m.castShadow = true;
      this.scene.add(m);
      this.companions.push(m);
    }

    // Canyon rocky riverbanks (recycled infinitely)
    this.banks = [];
    const bankMat = new THREE.MeshStandardMaterial({
      color: 0x1e2c2b,
      roughness: 0.85,
      metalness: 0.04,
    });
    const mossMat = new THREE.MeshStandardMaterial({
      color: 0x355033,
      roughness: 0.9,
    });
    const foliageCols = [0x8c2f1e, 0xc76624, 0xd8962e, 0x344d2e];
    for (let i = 0; i < 28; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const g = new THREE.Group();
      const cliff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(3.8 + (i % 4) * 1.3, 1),
        bankMat,
      );
      cliff.scale.set(1.25, 1.35 + (i % 3) * 0.4, 1.8);
      g.add(cliff);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(2.6, 8, 6), mossMat);
      cap.position.y = 2.6;
      cap.scale.set(1.2, 0.42, 1.4);
      g.add(cap);

      // Autumn foliage accent clump
      const tree = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.75 + (i % 3) * 0.45, 0),
        new THREE.MeshStandardMaterial({
          color: foliageCols[i % foliageCols.length],
          roughness: 0.86,
        }),
      );
      tree.position.set(side * 1.4, 4.1 + (i % 2), 0.3);
      g.add(tree);

      g.position.set(side * (10.6 + (i % 3) * 1.4), 0.5, -i * 6.8);
      this.scene.add(g);
      this.banks.push(g);
    }

    // Drifting 3D autumn maple leaves
    this.leaves = [];
    const leafGeo = new THREE.PlaneGeometry(0.28, 0.28);
    const leafMats = [0xc93b21, 0xe88d2a, 0xdba937].map(
      (c) =>
        new THREE.MeshBasicMaterial({
          color: c,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
        }),
    );
    for (let i = 0; i < 24; i++) {
      const lf = new THREE.Mesh(leafGeo, leafMats[i % leafMats.length]);
      lf.userData = {
        rx: (Math.random() - 0.5) * 18,
        ry: 0.9 + Math.random() * 4.5,
        rz: -Math.random() * 52,
        spin: 1.5 + Math.random() * 2.5,
      };
      this.scene.add(lf);
      this.leaves.push(lf);
    }

    // Splash & flying meat chunk particle pool (soft fine water spray)
    this.fxParticles = [];
    this.splashGeo = new THREE.SphereGeometry(0.055, 8, 8);
    this.splashMat = new THREE.MeshBasicMaterial({
      color: 0xdff6f5,
      transparent: true,
      opacity: 0.52,
    });
    this.chunkGeo = new THREE.BoxGeometry(0.24, 0.13, 0.24);

    // Dynamic obstacle/collectible container
    this.worldItemsGroup = new THREE.Group();
    this.scene.add(this.worldItemsGroup);
    this.items = [];
  }

  _bindButtons() {
    if (!this.controlsEl) return;
    const btnLeft = document.getElementById("btnBoatLeft");
    const btnRight = document.getElementById("btnBoatRight");
    const btnJump = document.getElementById("btnBoatJump");

    const bindHold = (el, side) => {
      if (!el) return;
      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (typeof unlock === "function") unlock();
        el.setPointerCapture?.(e.pointerId);
        this.activePointers.set(e.pointerId, side);
        el.classList.add("pressed");
        this.idleSec = 0;
        this._syncPointerInput();
      });
      const release = (e) => {
        if (this.activePointers.get(e.pointerId) === side) {
          this.activePointers.delete(e.pointerId);
        }
        el.classList.remove("pressed");
        this._syncPointerInput();
      };
      el.addEventListener("pointerup", release);
      el.addEventListener("pointercancel", release);
      el.addEventListener("lostpointercapture", release);
    };

    bindHold(btnLeft, "left");
    bindHold(btnRight, "right");

    if (btnJump) {
      btnJump.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (typeof unlock === "function") unlock();
        btnJump.classList.add("pressed");
        this.input.jumpQueued = true;
        this.idleSec = 0;
      });
      const relJump = () => btnJump.classList.remove("pressed");
      btnJump.addEventListener("pointerup", relJump);
      btnJump.addEventListener("pointercancel", relJump);
    }
  }

  _syncPointerInput() {
    let l = false,
      r = false;
    for (const v of this.activePointers.values()) {
      if (v === "left") l = true;
      if (v === "right") r = true;
    }
    this.input.left = l;
    this.input.right = r;
  }

  _spawnBurst(pos, isMeat = false, count = 12) {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        isMeat ? this.chunkGeo : this.splashGeo,
        isMeat ? this.porkMat : this.splashMat,
      );
      m.position.copy(pos);
      m.userData = {
        vx: (Math.random() - 0.5) * (isMeat ? 4.8 : 5.2),
        vy: (isMeat ? 3.2 : 2.6) + Math.random() * 3.8,
        vz: (Math.random() - 0.5) * 4.0,
        life: isMeat ? 0.9 : 0.55,
      };
      this.scene.add(m);
      this.fxParticles.push(m);
    }
  }

  toast(msg) {
    if (!this.hudToast) return;
    this.hudToast.textContent = msg;
    this.hudToast.classList.add("show");
    this.toastTimer = 1.25;
  }

  _buildCourse() {
    // Clear previous course meshes
    while (this.worldItemsGroup.children.length) {
      this.worldItemsGroup.remove(this.worldItemsGroup.children[0]);
    }
    this.items = [];

    const logGeo = new THREE.CylinderGeometry(0.36, 0.42, 4.4, 10);
    logGeo.rotateZ(Math.PI / 2);
    const logMat = new THREE.MeshStandardMaterial({
      color: 0x4a3121,
      roughness: 0.82,
    });
    const crystalGeo = new THREE.OctahedronGeometry(0.55, 0);
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x7ef2ff,
      emissive: 0x1d8a9c,
      emissiveIntensity: 0.65,
      roughness: 0.14,
      clearcoat: 0.9,
    });

    // Populate a rich 32-second river course (~520m)
    for (let i = 0; i < 42; i++) {
      const z = -(18 + i * 12.2);
      const lane = Math.sin(i * 1.73) * 4.4;

      if (i % 4 === 2) {
        // Floating log (encourages using the Leap button!)
        const mesh = new THREE.Mesh(logGeo, logMat);
        mesh.position.set(lane * 0.72, 0.16, z);
        mesh.rotation.y = Math.sin(i) * 0.15;
        mesh.castShadow = true;
        this.worldItemsGroup.add(mesh);
        this.items.push({ kind: "log", x: mesh.position.x, z, r: 2.1, mesh, used: false });
      } else {
        // Mossy boulder
        const mesh = createMossRock(i * 1.9);
        const s = 0.92 + (i % 3) * 0.24;
        mesh.scale.setScalar(s);
        mesh.position.set(lane, 0.34, z);
        this.worldItemsGroup.add(mesh);
        this.items.push({ kind: "rock", x: lane, z, r: 1.15 * s, mesh, used: false });
      }

      // Spring-water crystal collectible on offset safe lane
      const cx = clamp(-lane * 0.85 + Math.cos(i * 2.1) * 1.8, -5.2, 5.2);
      const cz = z - 6.0;
      const cm = new THREE.Mesh(crystalGeo, crystalMat);
      cm.position.set(cx, 0.95, cz);
      this.worldItemsGroup.add(cm);
      this.items.push({ kind: "crystal", x: cx, z: cz, r: 1.15, mesh: cm, used: false });
    }
  }

  start() {
    if (!this.ready) return false;
    this.active = true;
    this.canvas.hidden = false;
    this.canvas.style.display = "block";
    if (this.controlsEl) {
      this.controlsEl.hidden = false;
      this.controlsEl.style.display = "block";
      this.controlsEl.classList.remove("idle");
    }
    this.activePointers.clear();
    this.input = { left: false, right: false, jumpQueued: false };
    this.idleSec = 0;
    this.toastTimer = 0;
    if (this.hudToast) this.hudToast.classList.remove("show");

    this.boatX = 0;
    this.boatVx = 0;
    this.boatY = 0;
    this.boatVy = 0;
    this.boatZ = 0;
    this.boatRoll = 0;
    this.camRoll = 0;
    this.camPitch = 0;
    this.springY = 0;
    this.springVy = 0;
    this.immune = 0;
    this.boostTimer = 0;
    this.squad = 0;
    this.maxSquad = 0;
    this.duration = 28; // crisp 28s cinema rapids run
    this.elapsed = 0;
    this.flowOffset = 0;
    this.airborne = false;
    this.jumpsCleared = 0;
    this.shakeTimer = 0;

    this._buildCourse();
    this._resize();
    this.toast("左/右舵避礁 · 跃起跳过枯木！");
    return true;
  }

  stop() {
    this.active = false;
    if (this.canvas) {
      this.canvas.hidden = true;
      this.canvas.style.display = "none";
    }
    if (this.controlsEl) {
      this.controlsEl.hidden = true;
      this.controlsEl.style.display = "none";
    }
    this.activePointers.clear();
  }

  triggerJump() {
    this.input.jumpQueued = true;
    this.idleSec = 0;
  }

  _resize() {
    if (!this.canvas || !this.renderer) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    if (this.lastW !== w || this.lastH !== h) {
      this.lastW = w;
      this.lastH = h;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
    }
  }

  update(dt, keys) {
    if (!this.active || !this.ready) return false;
    this._resize();
    this.elapsed += dt;
    const progress = clamp(this.elapsed / this.duration, 0, 1);

    // Steering & jump inputs (buttons OR keyboard)
    const goLeft = this.input.left || keys.has("KeyA") || keys.has("ArrowLeft");
    const goRight = this.input.right || keys.has("KeyD") || keys.has("ArrowRight");
    const steer = (goRight ? 1 : 0) - (goLeft ? 1 : 0);

    if (steer !== 0 || this.input.jumpQueued) this.idleSec = 0;
    else this.idleSec += dt;

    if (this.controlsEl) {
      this.controlsEl.classList.toggle("idle", this.idleSec > 3.0);
    }

    // Forward speed & boost
    this.boostTimer = Math.max(0, this.boostTimer - dt);
    this.immune = Math.max(0, this.immune - dt);
    const baseSpeed = 14.5 + progress * 4.5 + (this.boostTimer > 0 ? 5.5 : 0);
    this.boatZ -= baseSpeed * dt;
    this.flowOffset += baseSpeed * 1.3 * dt;

    // Lateral steering physics
    const targetVx = steer * 9.8;
    this.boatVx = lerp(this.boatVx, targetVx, clamp(dt * 8.5));
    this.boatX = clamp(this.boatX + this.boatVx * dt, -6.2, 6.2);

    // Leap physics (normal button / Space)
    if (this.input.jumpQueued && !this.airborne) {
      this.airborne = true;
      this.boatVy = 7.4;
      if (typeof sound === "function") sound("splash");
      this._spawnBurst(new THREE.Vector3(this.boatX, 0.25, this.boatZ - 1.2), false, 14);
    }
    this.input.jumpQueued = false;

    if (this.airborne) {
      this.boatY += this.boatVy * dt;
      this.boatVy -= 19.5 * dt;
      if (this.boatY <= 0) {
        this.boatY = 0;
        this.boatVy = 0;
        this.airborne = false;
        // Landing Y-axis damped spring (0.15s feel) + subtle shake <=2px
        this.springVy = -4.2;
        this.shakeTimer = 0.14;
        if (typeof sound === "function") sound("splash");
        this._spawnBurst(new THREE.Vector3(this.boatX, 0.18, this.boatZ - 1.5), false, 16);
      }
    }

    // Damped Y landing spring
    const springK = 360,
      springD = 26;
    const springA = -springK * this.springY - springD * this.springVy;
    this.springVy += springA * dt;
    this.springY += this.springVy * dt;
    this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    // Decoupled roll & pitch per Claude Opus 5.5 spec
    const targetBoatRoll = clamp(-this.boatVx * 0.025, -14 * DEG, 14 * DEG);
    const targetCamRoll = clamp(-this.boatVx * 0.011, -6 * DEG, 6 * DEG);
    this.boatRoll = lerp(this.boatRoll, targetBoatRoll, 0.15);
    this.camRoll = lerp(this.camRoll, targetCamRoll, 0.12);
    const targetPitch = this.airborne ? clamp(this.boatVy * 0.019, -4 * DEG, 8 * DEG) : 0;
    this.camPitch = lerp(this.camPitch, targetPitch, 0.16);

    // Horizontal FOV 72 deg (+4 deg sprint boost) -> convert to vertical FOV
    const horizFov = (72 + (this.boostTimer > 0 ? 4 : 0)) * DEG;
    const vertFov = (2 * Math.atan(Math.tan(horizFov / 2) / Math.max(0.8, this.camera.aspect))) / DEG;
    this.camera.fov = lerp(this.camera.fov, vertFov, 0.14);
    this.camera.updateProjectionMatrix();

    // Update hero pork-belly boat (bottom 20%, shifted 5% left relative to camera)
    const meatRatio = clamp(runState.remainingMeat / runState.initialMeat, 0.28, 1);
    const bob = Math.sin(this.elapsed * 6.4) * 0.045;
    const bowWorldX = this.boatX - 0.18; // subtle 5% left offset for dramatic framing
    const bowWorldY = this.boatY + 0.16 + bob + this.springY * 0.35;
    const bowWorldZ = this.boatZ - 2.35;

    this.boatRig.group.position.set(bowWorldX, bowWorldY, bowWorldZ);
    this.boatRig.group.rotation.set(
      this.camPitch * 1.15 + Math.sin(this.elapsed * 4.8) * 0.025,
      -this.boatVx * 0.025,
      this.boatRoll,
    );
    this.boatRig.group.scale.set(1, 1, 0.62 + 0.38 * meatRatio);
    this.boatRig.mastGroup.rotation.z = -this.boatRoll * 0.45 + Math.sin(this.elapsed * 5.2) * 0.08;

    // Subtle vertex swim ripple on pork belly hull
    const pos = this.boatRig.geo.attributes.position;
    const base = this.boatRig.basePositions;
    for (let i = 0; i < pos.count; i++) {
      const bz = base[i * 3 + 2];
      const flex = Math.sin(this.elapsed * 9.5 + bz * 1.8) * 0.045 * (1 - Math.abs(bz) / 2.2);
      pos.setX(i, base[i * 3] + flex);
    }
    pos.needsUpdate = true;

    // Position first-person camera: 1.1m above water, 0.4m behind stern, -6 deg pitch
    const microShake = this.shakeTimer > 0 ? Math.sin(this.elapsed * 95) * 0.012 : 0;
    this.camera.position.set(
      this.boatX + microShake,
      1.12 + this.boatY * 0.65 + this.springY * 0.25,
      this.boatZ + 0.4,
    );
    this.camera.rotation.order = "YXZ";
    this.camera.rotation.set(
      -6 * DEG + this.camPitch,
      -this.boatVx * 0.008,
      this.camRoll,
    );

    // Update trailing 3D companion pork swimmers flanking our wake
    for (let i = 0; i < this.companions.length; i++) {
      const comp = this.companions[i];
      if (i < this.squad) {
        comp.visible = true;
        const side = i % 2 === 0 ? -1 : 1;
        const row = Math.floor(i / 2) + 1;
        comp.position.set(
          this.boatX + side * (1.45 + row * 0.52) + Math.sin(this.elapsed * 5 + i) * 0.18,
          0.14 + Math.sin(this.elapsed * 7 + i * 1.6) * 0.08,
          this.boatZ - 4.2 - row * 1.65,
        );
        comp.rotation.y = Math.sin(this.elapsed * 6 + i) * 0.16;
      } else {
        comp.visible = false;
      }
    }

    // Recycle canyon walls & update sky/water/lights
    this.waterMesh.position.set(0, 0, this.boatZ - 85);
    this.skyDome.position.set(this.boatX * 0.4, 14, this.boatZ - 12);
    this.sunsetGlow.position.set(this.boatX * 0.3, 9.5, this.boatZ - 95);

    for (const b of this.banks) {
      if (b.position.z > this.boatZ + 14) {
        b.position.z -= 28 * 6.8;
      }
    }

    // Update drifting 3D maple leaves
    for (const lf of this.leaves) {
      const d = lf.userData;
      d.rz += baseSpeed * 0.85 * dt;
      if (d.rz > 4) {
        d.rz = -45 - Math.random() * 20;
        d.rx = (Math.random() - 0.5) * 16;
        d.ry = 1.1 + Math.random() * 4.2;
      }
      lf.position.set(
        this.boatX * 0.3 + d.rx + Math.sin(this.elapsed * 2 + d.spin) * 0.8,
        d.ry + Math.cos(this.elapsed * 1.8 + d.spin) * 0.35,
        this.boatZ + d.rz,
      );
      lf.rotation.set(this.elapsed * d.spin, this.elapsed * d.spin * 0.7, 0);
    }

    // Cold 7500K -> Sunset 3200K cinematic lighting & fog interpolation
    const warmT = clamp((progress - 0.55) / 0.45, 0, 1);
    const fogCol = this.fogCold.clone().lerp(this.fogWarm, warmT);
    this.scene.fog.color.copy(fogCol);
    this.scene.background.copy(fogCol);
    this.waterUniforms.uFogColor.value.copy(fogCol);
    this.waterUniforms.uProgress.value = progress;
    this.waterUniforms.uTime.value = this.elapsed;
    this.waterUniforms.uTravel.value = -this.boatZ;
    this.waterUniforms.uFlowOffset.value = this.flowOffset;

    this.sunLight.color.setHex(0xd2f0ff).lerp(new THREE.Color(0xffb562), warmT);
    this.sunLight.intensity = lerp(2.05, 3.15, warmT);
    this.sunLight.position.set(lerp(16, 4, warmT), lerp(22, 8.5, warmT), this.boatZ - 32);
    this.sunLight.target.position.set(this.boatX, 0, this.boatZ - 6);
    this.waterUniforms.uSunColor.value.copy(this.sunLight.color);
    this.hemiLight.color.setHex(0x88bfc9).lerp(new THREE.Color(0xf7c384), warmT);
    this.renderer.toneMappingExposure = lerp(0.92, 1.15, progress);
    this.sunsetGlow.material.opacity = smoothstep(0.58, 0.98, progress) * 0.85;

    // Collisions & pickups
    const boatCollisionZ = bowWorldZ;
    for (const it of this.items) {
      if (it.kind === "crystal" && !it.used) {
        it.mesh.rotation.y += dt * 2.4;
        it.mesh.position.y = 0.92 + Math.sin(this.elapsed * 4 + it.z) * 0.16;
      }
      if (it.used) continue;
      const dz = Math.abs(it.z - boatCollisionZ);
      const dx = Math.abs(it.x - this.boatX);

      if (it.kind === "crystal" && dz < 1.9 && dx < it.r + 0.85) {
        it.used = true;
        it.mesh.visible = false;
        runState.cleanliness = Math.min(100, runState.cleanliness + 10);
        this.boostTimer = 1.45;
        this.squad = Math.min(4, this.squad + 1);
        this.maxSquad = Math.max(this.maxSquad, this.squad);
        runState.maxSquad = this.maxSquad;
        if (this.squad >= 3 && typeof moments !== "undefined") moments.add("鱼群洄游领队");
        if (typeof chain !== "undefined") chain.hit();
        if (typeof sound === "function") sound("wash");
        this._spawnBurst(new THREE.Vector3(it.x, 0.8, it.z), false, 14);
        this.toast("山泉加速 · 洁净 +10%！");
      } else if ((it.kind === "rock" || it.kind === "log") && dz < 1.35 && dx < it.r + 0.55) {
        // Jump clears logs (and low rocks) cleanly!
        if (this.boatY > (it.kind === "log" ? 0.52 : 0.95)) {
          if (!it.cleared) {
            it.cleared = true;
            this.jumpsCleared++;
            if (typeof moments !== "undefined") moments.add("飞跃压水花");
            if (typeof chain !== "undefined") chain.hit();
            this.toast("凌空跃障！");
          }
          continue;
        }
        it.used = true;
        if (this.immune <= 0) {
          this.immune = 0.85;
          this.shakeTimer = 0.18;
          if (typeof sound === "function") sound("hit");
          if (typeof moments !== "undefined") moments.add("暗礁贴脸王");
          this._spawnBurst(new THREE.Vector3(bowWorldX, 0.45, bowWorldZ), true, 12);
          if (this.squad > 0) {
            this.squad--;
            this.toast("撞礁脱落 1 只伴游五花肉！");
          } else {
            const before = runState.remainingMeat;
            runState = State.collide(runState, R);
            this.toast("撞礁掉肉 −" + (before - runState.remainingMeat) + " 克！");
          }
        }
      }
    }

    // Update 3D FX particles
    for (let i = this.fxParticles.length - 1; i >= 0; i--) {
      const p = this.fxParticles[i];
      const u = p.userData;
      u.life -= dt;
      if (u.life <= 0) {
        this.scene.remove(p);
        this.fxParticles.splice(i, 1);
        continue;
      }
      p.position.x += u.vx * dt;
      p.position.y += u.vy * dt;
      p.position.z += u.vz * dt - baseSpeed * 0.4 * dt;
      u.vy -= 14 * dt;
      p.rotation.x += 6 * dt;
      p.rotation.y += 5 * dt;
    }

    // Update lightweight HTML HUD numbers
    if (this.hudDist) this.hudDist.textContent = Math.round(progress * 100) + "%";
    if (this.hudMeat) this.hudMeat.textContent = runState.remainingMeat + "g";
    if (this.hudClean) this.hudClean.textContent = Math.round(runState.cleanliness) + "%";
    if (this.hudSquad) this.hudSquad.textContent = this.squad + " 只";
    if (this.hudBar) this.hudBar.style.width = Math.round(progress * 100) + "%";
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0 && this.hudToast) this.hudToast.classList.remove("show");
    }

    // Render 3D scene
    this.renderer.render(this.scene, this.camera);

    // Finish rapids -> enter Stage 2 (Cut)
    if (this.elapsed >= this.duration) {
      runState = State.prepare(runState, R);
      this.stop();
      if (typeof enter === "function") enter(2);
      return true;
    }
    return false;
  }
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

window.Wash3D = new Wash3DEngine();
