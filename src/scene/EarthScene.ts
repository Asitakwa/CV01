import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { PROFILE, StageId } from '../data/profile';
import { EARTH_RADIUS, createGeodesicCurve, latLonToVector3, vector3ToLatLon } from './geo';
import {
  createArcMaterial,
  createAtmosphereMaterial,
  createCloudMaterial,
  createEarthMaterial,
  createGlowSpriteTexture,
  createNebulaMaterial,
  createStarfieldMaterial,
} from './shaders';

export interface ProjectedMarker {
  id: 'zhengzhou' | 'chengdu' | 'hongkong';
  x: number;
  y: number;
  visible: boolean;
  scale: number;
  hovered: boolean;
}

export interface TelemetryData {
  lat: number;
  lon: number;
  altitudeKm: number;
  zoomPercent: number;
}

interface StageCameraPreset {
  camLat: number;
  camLon: number;
  distance: number;
  lookLat: number;
  lookLon: number;
  lookRadius: number;
  chinaOpacity: number;
  arcsOpacity: number;
  beaconsScale: number;
  orbitRingsOpacity: number;
  cityShimmer: number;
}

export const MIN_ZOOM_DIST = 2.28;
export const MAX_ZOOM_DIST = 8.2;

const STAGE_PRESETS: Record<StageId, StageCameraPreset> = {
  earth: {
    camLat: 18,
    camLon: 78,
    distance: 5.5,
    lookLat: 6,
    lookLon: 78,
    lookRadius: 0.0,
    chinaOpacity: 0.0,
    arcsOpacity: 0.0,
    beaconsScale: 0.0,
    orbitRingsOpacity: 0.52,
    cityShimmer: 0.1,
  },
  china: {
    camLat: 26.5,
    camLon: 97.5,
    distance: 3.3,
    lookLat: 29.0,
    lookLon: 100.5,
    lookRadius: EARTH_RADIUS * 0.92,
    chinaOpacity: 0.85,
    arcsOpacity: 1.0,
    beaconsScale: 1.0,
    orbitRingsOpacity: 0.1,
    cityShimmer: 0.24,
  },
  zhengzhou: {
    camLat: 29.4,
    camLon: 120.0,
    distance: 2.64,
    lookLat: 34.4,
    lookLon: 117.2,
    lookRadius: EARTH_RADIUS * 0.988,
    chinaOpacity: 0.68,
    arcsOpacity: 1.0,
    beaconsScale: 1.04,
    orbitRingsOpacity: 0.04,
    cityShimmer: 0.28,
  },
  chengdu: {
    camLat: 24.8,
    camLon: 95.0,
    distance: 2.66,
    lookLat: 30.2,
    lookLon: 97.6,
    lookRadius: EARTH_RADIUS * 0.988,
    chinaOpacity: 0.68,
    arcsOpacity: 1.0,
    beaconsScale: 1.04,
    orbitRingsOpacity: 0.04,
    cityShimmer: 0.28,
  },
  hongkong: {
    camLat: 16.4,
    camLon: 109.2,
    distance: 2.62,
    lookLat: 22.0,
    lookLon: 110.8,
    lookRadius: EARTH_RADIUS * 0.988,
    chinaOpacity: 0.68,
    arcsOpacity: 1.0,
    beaconsScale: 1.04,
    orbitRingsOpacity: 0.04,
    cityShimmer: 0.32,
  },
  capabilities: {
    camLat: 22.0,
    camLon: 118.0,
    distance: 4.1,
    lookLat: 26.0,
    lookLon: 108.0,
    lookRadius: EARTH_RADIUS * 0.35,
    chinaOpacity: 0.52,
    arcsOpacity: 0.85,
    beaconsScale: 0.85,
    orbitRingsOpacity: 0.28,
    cityShimmer: 0.28,
  },
};

interface CityBeaconObjects {
  id: 'zhengzhou' | 'chengdu' | 'hongkong';
  group: THREE.Group;
  surfacePos: THREE.Vector3;
  normal: THREE.Vector3;
  pulseRings: THREE.Mesh[];
  pillar: THREE.Mesh;
  coreOrb: THREE.Mesh;
  hitMesh: THREE.Mesh;
  accentColor: THREE.Color;
}

export class EarthScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;

  private clock = new THREE.Clock();
  private rafId = 0;
  private isDisposed = false;
  private isPaused = false;

  // Scene groups & animated materials
  private earthGroup = new THREE.Group();
  private earthMaterial!: THREE.ShaderMaterial;
  private cloudMaterial!: THREE.ShaderMaterial;
  private atmosphereMaterial!: THREE.ShaderMaterial;
  private cloudsMesh!: THREE.Mesh;
  private starfieldMaterial!: THREE.ShaderMaterial;
  private nebulaMaterial!: THREE.ShaderMaterial;
  private chinaBorderMat!: THREE.LineBasicMaterial;
  private chinaGlowMat!: THREE.LineBasicMaterial;
  private orbitRingMaterials: THREE.LineBasicMaterial[] = [];
  private satellites: { mesh: THREE.Mesh; curve: THREE.EllipseCurve; tilt: THREE.Quaternion; speed: number; phase: number }[] = [];
  private arcMaterials: THREE.ShaderMaterial[] = [];
  private beacons: CityBeaconObjects[] = [];
  private sunDir = latLonToVector3(21, 148, 1).normalize();

  // Camera choreography & universal zoom/orbit state
  private currentStage: StageId = 'earth';
  private cinemaView = false;
  private userManipulated = false;
  private currentCamDir = latLonToVector3(18, 78, 1).normalize();
  private targetCamDir = latLonToVector3(18, 78, 1).normalize();
  private currentDistance = 5.5;
  private targetDistance = 5.5;
  private currentLookAt = new THREE.Vector3(0, 0, 0);
  private targetLookAt = new THREE.Vector3(0, 0, 0);

  // Orbit drag, fluid velocity inertia & pinch tracking
  private orbitLon = 78;
  private orbitLat = 18;
  private velLon = 0;
  private velLat = 0;
  private lastDragTimestamp = 0;
  private isDragging = false;
  private dragMoved = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private activePointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;

  // Smooth animated scalar uniforms
  private chinaOpacityCurr = 0;
  private arcsOpacityCurr = 0;
  private beaconsScaleCurr = 0;
  private orbitRingsOpacityCurr = 0.52;
  private cityShimmerCurr = 0.1;

  // Pointer parallax & raycasting
  private pointerNDC = new THREE.Vector2(0, 0);
  private smoothPointer = new THREE.Vector2(0, 0);
  private raycaster = new THREE.Raycaster();
  private hoveredCity: 'zhengzhou' | 'chengdu' | 'hongkong' | null = null;
  private activeCity: 'zhengzhou' | 'chengdu' | 'hongkong' | null = null;

  // Reusable scratch math objects (eliminates per-frame GC allocations at 60fps)
  private readonly _vUp = new THREE.Vector3(0, 1, 0);
  private readonly _vZ = new THREE.Vector3(0, 0, 1);
  private readonly _vOrigin = new THREE.Vector3(0, 0, 0);
  private readonly _qCurr = new THREE.Quaternion();
  private readonly _qTgt = new THREE.Quaternion();
  private readonly _vRight = new THREE.Vector3();
  private readonly _vUpAxis = new THREE.Vector3();
  private readonly _vFinalPos = new THREE.Vector3();
  private readonly _vWorldTip = new THREE.Vector3();
  private readonly _vToCam = new THREE.Vector3();
  private readonly _vNdc = new THREE.Vector3();
  private readonly _projectedMarkers: ProjectedMarker[] = [
    { id: 'zhengzhou', x: 0, y: 0, visible: false, scale: 1, hovered: false },
    { id: 'chengdu', x: 0, y: 0, visible: false, scale: 1, hovered: false },
    { id: 'hongkong', x: 0, y: 0, visible: false, scale: 1, hovered: false },
  ];
  private viewportW = 1440;
  private viewportH = 900;
  private lastTelemetryEmit = 0;

  // Callbacks
  private onCitySelect: (cityId: 'zhengzhou' | 'chengdu' | 'hongkong') => void;
  private onMarkersUpdate: (markers: ProjectedMarker[]) => void;
  private onTelemetryUpdate: (telemetry: TelemetryData) => void;
  private onReady: () => void;

  private loadedTextures = 0;
  private totalTextures = 6;

  constructor(opts: {
    container: HTMLElement;
    onCitySelect: (cityId: 'zhengzhou' | 'chengdu' | 'hongkong') => void;
    onMarkersUpdate: (markers: ProjectedMarker[]) => void;
    onTelemetryUpdate: (telemetry: TelemetryData) => void;
    onReady: () => void;
  }) {
    this.container = opts.container;
    this.onCitySelect = opts.onCitySelect;
    this.onMarkersUpdate = opts.onMarkersUpdate;
    this.onTelemetryUpdate = opts.onTelemetryUpdate;
    this.onReady = opts.onReady;

    this.scene = new THREE.Scene();

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.viewportW = width;
    this.viewportH = height;

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.03, 180);
    this.camera.position.copy(this.currentCamDir).multiplyScalar(this.currentDistance);
    this.camera.lookAt(this.currentLookAt);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    // Cap DPR at 1.5 to keep 8K WebGL + post-processing locked at 60fps on high-DPI laptops
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.container.appendChild(this.renderer.domElement);

    // Half-res Cinema Bloom: cuts GPU bloom shader fill-rate by ~75% with smoother soft glow
    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(width * 0.5)), Math.max(1, Math.floor(height * 0.5))),
      0.34,
      0.42,
      0.82
    );
    this.composer.addPass(this.bloomPass);

    this.scene.add(this.earthGroup);

    this.buildDeepSpace();
    this.buildSun();
    this.buildEarth();
    this.buildOrbitalRings();
    this.buildCityBeacons();
    this.buildGeodesicArcs();
    this.loadChinaBorder();

    this.bindEvents();
    this.setStage('earth', true);
    this.animate();
  }

  private buildDeepSpace(): void {
    this.nebulaMaterial = createNebulaMaterial();
    const nebulaDome = new THREE.Mesh(new THREE.SphereGeometry(95, 48, 32), this.nebulaMaterial);
    this.scene.add(nebulaDome);

    const count = 7200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const spectralPalette = [
      new THREE.Color('#9ec5ff'),
      new THREE.Color('#d9e8ff'),
      new THREE.Color('#ffffff'),
      new THREE.Color('#fff2d6'),
      new THREE.Color('#ffd39e'),
    ];

    for (let i = 0; i < count; i++) {
      const r = 24 + Math.random() * 64;
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = spectralPalette[Math.floor(Math.random() * spectralPalette.length)];
      const brightness = 0.52 + Math.random() * 0.48;
      colors[i * 3] = c.r * brightness;
      colors[i * 3 + 1] = c.g * brightness;
      colors[i * 3 + 2] = c.b * brightness;

      const isHero = Math.random() > 0.968;
      sizes[i] = isHero ? 2.2 + Math.random() * 2.2 : 0.6 + Math.random() * 1.25;
      phases[i] = Math.random();
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.starfieldMaterial = createStarfieldMaterial();
    const stars = new THREE.Points(starGeo, this.starfieldMaterial);
    this.scene.add(stars);
  }

  private buildSun(): void {
    const sunPos = this.sunDir.clone().multiplyScalar(44);

    const coreTex = createGlowSpriteTexture(
      'rgba(255, 253, 244, 1.0)',
      'rgba(195, 230, 255, 0.55)',
      'rgba(56, 150, 255, 0.12)'
    );
    const sunSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: coreTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sunSprite.position.copy(sunPos);
    sunSprite.scale.set(15, 15, 1);
    this.scene.add(sunSprite);

    const flareTex = createGlowSpriteTexture(
      'rgba(215, 242, 255, 0.5)',
      'rgba(56, 189, 248, 0.16)',
      'rgba(14, 165, 233, 0.0)'
    );
    const flareSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flareTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    flareSprite.position.copy(sunPos);
    flareSprite.scale.set(32, 6.5, 1);
    this.scene.add(flareSprite);
  }

  private buildEarth(): void {
    const loader = new THREE.TextureLoader();
    const maxAniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 16);

    const onTexDone = () => {
      this.loadedTextures++;
      if (this.loadedTextures >= this.totalTextures) {
        this.onReady();
      }
    };

    const loadTex = (url: string, isColor: boolean) => {
      const tex = loader.load(url, onTexDone, undefined, onTexDone);
      tex.anisotropy = maxAniso;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      if (isColor) {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      return tex;
    };

    // 8K/4K Ultra-HD NASA Satellite Texture Set
    const dayTex = loadTex('./textures/earth_day_8k.jpg', true);
    const nightTex = loadTex('./textures/earth_night_8k.jpg', true);
    const bumpTex = loadTex('./textures/earth_bump_4k.jpg', false);
    const normalTex = loadTex('./textures/earth_normal.jpg', false);
    const specularTex = loadTex('./textures/earth_specular_4k.png', false);
    const cloudsTex = loadTex('./textures/earth_clouds_8k.jpg', false);

    // Crisp 128x128 globe: smooth silhouette + 4K displacement at half the vertex cost
    const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, 128, 128);
    this.earthMaterial = createEarthMaterial(
      {
        day: dayTex,
        night: nightTex,
        bump: bumpTex,
        normal: normalTex,
        specular: specularTex,
        clouds: cloudsTex,
      },
      this.sunDir
    );
    const earthMesh = new THREE.Mesh(earthGeo, this.earthMaterial);
    this.earthGroup.add(earthMesh);

    // Photorealistic 8K volumetric cloud sphere (syncs shadow offset with Earth surface shader)
    const cloudsGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.0115, 96, 96);
    this.cloudMaterial = createCloudMaterial(cloudsTex, this.sunDir);
    this.cloudsMesh = new THREE.Mesh(cloudsGeo, this.cloudMaterial);
    this.earthGroup.add(this.cloudsMesh);

    // Tight ISS-grade Outer Rayleigh Atmospheric Scattering Halo
    const atmoGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.088, 64, 64);
    this.atmosphereMaterial = createAtmosphereMaterial(this.sunDir);
    const atmoMesh = new THREE.Mesh(atmoGeo, this.atmosphereMaterial);
    this.earthGroup.add(atmoMesh);
  }

  private buildOrbitalRings(): void {
    const ringSpecs = [
      { radius: EARTH_RADIUS * 1.28, tiltX: 0.42, tiltZ: 0.22, color: '#e2ff3d', opacity: 0.2, speed: 0.075 },
      { radius: EARTH_RADIUS * 1.44, tiltX: -0.68, tiltZ: 0.48, color: '#f5f3ef', opacity: 0.14, speed: -0.05 },
      { radius: EARTH_RADIUS * 1.62, tiltX: 1.05, tiltZ: -0.35, color: '#a3e635', opacity: 0.12, speed: 0.038 },
    ];

    for (const spec of ringSpecs) {
      const curve = new THREE.EllipseCurve(0, 0, spec.radius, spec.radius, 0, Math.PI * 2, false, 0);
      const pts2d = curve.getPoints(180);
      const pts3d = pts2d.map((p) => new THREE.Vector3(p.x, 0, p.y));
      const geo = new THREE.BufferGeometry().setFromPoints(pts3d);
      const mat = new THREE.LineBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ring = new THREE.LineLoop(geo, mat);
      const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(spec.tiltX, 0, spec.tiltZ));
      ring.quaternion.copy(quat);
      this.scene.add(ring);
      this.orbitRingMaterials.push(mat);

      const satMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 12, 12),
        new THREE.MeshBasicMaterial({ color: spec.color })
      );
      this.scene.add(satMesh);
      this.satellites.push({
        mesh: satMesh,
        curve,
        tilt: quat,
        speed: spec.speed,
        phase: Math.random(),
      });
    }
  }

  private buildCityBeacons(): void {
    const up = new THREE.Vector3(0, 1, 0);

    for (const city of PROFILE.cities) {
      // Lift slightly above displaced terrain height so beacons sit crisply on surface
      const surfacePos = latLonToVector3(city.lat, city.lon, EARTH_RADIUS * 1.006);
      const normal = surfacePos.clone().normalize();
      const accentColor = new THREE.Color(city.accentHex);

      const group = new THREE.Group();
      group.position.copy(surfacePos);
      group.quaternion.setFromUnitVectors(up, normal);

      const baseRing = new THREE.Mesh(
        new THREE.RingGeometry(0.009, 0.015, 36),
        new THREE.MeshBasicMaterial({
          color: accentColor,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      baseRing.rotation.x = -Math.PI / 2;
      baseRing.position.y = 0.002;
      group.add(baseRing);

      const pulseRings: THREE.Mesh[] = [];
      for (let i = 0; i < 2; i++) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.013, 0.018, 36),
          new THREE.MeshBasicMaterial({
            color: accentColor,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.78,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.003 + i * 0.001;
        group.add(ring);
        pulseRings.push(ring);
      }

      const pillarHeight = 0.125;
      const pillarGeo = new THREE.CylinderGeometry(0.001, 0.0062, pillarHeight, 14, 1, true);
      pillarGeo.translate(0, pillarHeight / 2, 0);
      const pillarMat = new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      group.add(pillar);

      const coreOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.012, 16, 16),
        new THREE.MeshBasicMaterial({ color: '#ffffff' })
      );
      coreOrb.position.y = pillarHeight;
      group.add(coreOrb);

      const glowTex = createGlowSpriteTexture(
        'rgba(255,255,255,0.95)',
        city.accentHex,
        'rgba(0,0,0,0)'
      );
      const orbHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      orbHalo.position.y = pillarHeight;
      orbHalo.scale.set(0.082, 0.082, 1);
      group.add(orbHalo);

      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 12, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.y = pillarHeight * 0.55;
      hitMesh.userData = { cityId: city.id };
      group.add(hitMesh);

      this.earthGroup.add(group);
      this.beacons.push({
        id: city.id,
        group,
        surfacePos,
        normal,
        pulseRings,
        pillar,
        coreOrb,
        hitMesh,
        accentColor,
      });
    }
  }

  private buildGeodesicArcs(): void {
    // Chronological journey order: Zhengzhou (2019) -> Chengdu (2018-2024) -> Hong Kong (2025-2027)
    const zhengzhou = PROFILE.cities.find((c) => c.id === 'zhengzhou')!;
    const chengdu = PROFILE.cities.find((c) => c.id === 'chengdu')!;
    const hongkong = PROFILE.cities.find((c) => c.id === 'hongkong')!;

    const pairs: [typeof zhengzhou, typeof zhengzhou, number, number][] = [
      [zhengzhou, chengdu, 0.42, 0.0],
      [chengdu, hongkong, 0.36, 0.45],
      [zhengzhou, hongkong, 0.25, 0.78],
    ];

    for (const [a, b, speed, offset] of pairs) {
      const curve = createGeodesicCurve(a.lat, a.lon, b.lat, b.lon, 0.22, EARTH_RADIUS * 1.005);
      const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.0046, 8, false);
      const mat = createArcMaterial(a.accentHex, b.accentHex, speed, offset);
      const mesh = new THREE.Mesh(tubeGeo, mat);
      this.earthGroup.add(mesh);
      this.arcMaterials.push(mat);
    }
  }

  private async loadChinaBorder(): Promise<void> {
    this.chinaBorderMat = new THREE.LineBasicMaterial({
      color: '#e2ff3d',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.chinaGlowMat = new THREE.LineBasicMaterial({
      color: '#f5f3ef',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    try {
      const res = await fetch('./data/china_border.json');
      if (!res.ok) return;
      const geojson = await res.json();

      const innerPositions: number[] = [];
      const outerPositions: number[] = [];

      const pushRing = (ring: [number, number][]) => {
        if (!Array.isArray(ring) || ring.length < 3) return;
        const step = ring.length > 600 ? 2 : 1;
        for (let i = 0; i < ring.length - step; i += step) {
          const [lon1, lat1] = ring[i];
          const [lon2, lat2] = ring[Math.min(i + step, ring.length - 1)];
          const p1 = latLonToVector3(lat1, lon1, EARTH_RADIUS * 1.0075);
          const p2 = latLonToVector3(lat2, lon2, EARTH_RADIUS * 1.0075);
          innerPositions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);

          const g1 = latLonToVector3(lat1, lon1, EARTH_RADIUS * 1.0105);
          const g2 = latLonToVector3(lat2, lon2, EARTH_RADIUS * 1.0105);
          outerPositions.push(g1.x, g1.y, g1.z, g2.x, g2.y, g2.z);
        }
      };

      for (const feature of geojson.features || []) {
        const geom = feature.geometry;
        if (!geom) continue;
        if (geom.type === 'MultiPolygon') {
          for (const polygon of geom.coordinates) {
            if (polygon[0]) pushRing(polygon[0]);
          }
        } else if (geom.type === 'Polygon') {
          if (geom.coordinates[0]) pushRing(geom.coordinates[0]);
        }
      }

      const geoInner = new THREE.BufferGeometry();
      geoInner.setAttribute('position', new THREE.Float32BufferAttribute(innerPositions, 3));
      this.earthGroup.add(new THREE.LineSegments(geoInner, this.chinaBorderMat));

      const geoOuter = new THREE.BufferGeometry();
      geoOuter.setAttribute('position', new THREE.Float32BufferAttribute(outerPositions, 3));
      this.earthGroup.add(new THREE.LineSegments(geoOuter, this.chinaGlowMat));
    } catch {
      // Graceful fallback
    }
  }

  public setStage(stage: StageId, immediate = false): void {
    this.currentStage = stage;
    this.cinemaView = false;
    this.userManipulated = false;
    this.activeCity =
      stage === 'zhengzhou' || stage === 'chengdu' || stage === 'hongkong' ? stage : null;

    const preset = STAGE_PRESETS[stage];
    this.orbitLat = preset.camLat;
    this.orbitLon = preset.camLon;
    this.velLon = 0;
    this.velLat = 0;

    this.targetCamDir.copy(latLonToVector3(preset.camLat, preset.camLon, 1).normalize());
    this.targetDistance = preset.distance;
    this.targetLookAt.copy(
      preset.lookRadius > 0
        ? latLonToVector3(preset.lookLat, preset.lookLon, preset.lookRadius)
        : new THREE.Vector3(0, 0, 0)
    );

    if (immediate) {
      this.currentCamDir.copy(this.targetCamDir);
      this.currentDistance = this.targetDistance;
      this.currentLookAt.copy(this.targetLookAt);
      this.chinaOpacityCurr = preset.chinaOpacity;
      this.arcsOpacityCurr = preset.arcsOpacity;
      this.beaconsScaleCurr = preset.beaconsScale;
      this.orbitRingsOpacityCurr = preset.orbitRingsOpacity;
      this.cityShimmerCurr = preset.cityShimmer;
    }
  }

  public setCinemaView(enabled: boolean): void {
    this.cinemaView = enabled;
    if (enabled) {
      this.targetLookAt.set(0, 0, 0);
    } else {
      this.setStage(this.currentStage, false);
    }
  }

  /**
   * Pauses/resumes WebGL rendering cleanly when full-screen editorial showcase or project viewer covers the canvas.
   */
  public setPaused(paused: boolean): void {
    if (this.isPaused === paused) return;
    this.isPaused = paused;
    if (paused) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    } else if (!this.isDisposed) {
      this.clock.getDelta();
      this.animate();
    }
  }

  public isCinemaView(): boolean {
    return this.cinemaView;
  }

  /**
   * Smoothly zooms camera closer (negative delta) or further (positive delta) at ANY stage.
   */
  public zoomBy(deltaDist: number): void {
    this.userManipulated = true;
    const scaleFactor = Math.max(0.28, (this.targetDistance - EARTH_RADIUS) * 0.42);
    this.targetDistance = THREE.MathUtils.clamp(
      this.targetDistance + deltaDist * scaleFactor,
      MIN_ZOOM_DIST,
      MAX_ZOOM_DIST
    );

    // Pull lookAt softly toward center when zooming far out so the whole Earth stays centered
    if (this.targetDistance > 4.6) {
      const pull = THREE.MathUtils.clamp((this.targetDistance - 4.6) / 1.8, 0, 1);
      this.targetLookAt.lerp(this._vOrigin, pull * 0.35);
    }
  }

  /**
   * Smoothly resets camera angle & zoom back to the active stage's choreographed framing.
   */
  public resetView(): void {
    this.setStage(this.currentStage, false);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    window.addEventListener('wheel', this.handleGlobalWheel, { passive: false });
  }

  private handleResize = (): void => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.viewportW = width;
    this.viewportH = height;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
    this.bloomPass.setSize(Math.max(1, Math.floor(width * 0.5)), Math.max(1, Math.floor(height * 0.5)));
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.activePointers.size === 2) {
      const pts = Array.from(this.activePointers.values());
      this.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      this.isDragging = false;
      return;
    }

    this.isDragging = true;
    this.dragMoved = false;
    this.velLon = 0;
    this.velLat = 0;
    this.lastDragTimestamp = performance.now();
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.renderer.domElement.style.cursor = 'grabbing';
  };

  private handlePointerMove = (e: PointerEvent): void => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    if (this.activePointers.has(e.pointerId)) {
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger pinch-to-zoom support
    if (this.activePointers.size === 2) {
      const pts = Array.from(this.activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (this.lastPinchDist > 0) {
        const delta = (this.lastPinchDist - dist) * 0.015;
        this.zoomBy(delta);
      }
      this.lastPinchDist = dist;
      return;
    }

    if (this.isDragging) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        this.dragMoved = true;
        this.userManipulated = true;
      }

      // Smooth drag rotation proportional to current altitude + velocity capture for fluid release momentum
      const now = performance.now();
      const dtSec = Math.max(0.008, (now - this.lastDragTimestamp) / 1000);
      this.lastDragTimestamp = now;

      const altFactor = Math.max(0.22, (this.currentDistance - EARTH_RADIUS) * 0.34);
      const speed = altFactor * 0.22;
      const dLon = -dx * speed;
      const dLat = dy * speed;

      this.orbitLon += dLon;
      this.orbitLat = THREE.MathUtils.clamp(this.orbitLat + dLat, -76, 76);

      // Exponentially smooth angular velocity (deg/sec) for Apple-style momentum glide
      const instVelLon = THREE.MathUtils.clamp(dLon / dtSec, -140, 140);
      const instVelLat = THREE.MathUtils.clamp(dLat / dtSec, -95, 95);
      this.velLon = this.velLon * 0.45 + instVelLon * 0.55;
      this.velLat = this.velLat * 0.45 + instVelLat * 0.55;

      this.targetCamDir.copy(latLonToVector3(this.orbitLat, this.orbitLon, 1).normalize());
      this.targetLookAt.lerp(this._vOrigin, 0.14);

      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      return;
    }

    // Raycast against 3D city beacons when visible
    if (this.beaconsScaleCurr > 0.15) {
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const hitMeshes = this.beacons.map((b) => b.hitMesh);
      const hits = this.raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const cityId = hits[0].object.userData.cityId as 'zhengzhou' | 'chengdu' | 'hongkong';
        this.hoveredCity = cityId;
        this.renderer.domElement.style.cursor = 'pointer';
      } else {
        this.hoveredCity = null;
        this.renderer.domElement.style.cursor = 'grab';
      }
    } else {
      this.hoveredCity = null;
      this.renderer.domElement.style.cursor = 'grab';
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    this.activePointers.delete(e.pointerId);
    if (this.activePointers.size < 2) {
      this.lastPinchDist = 0;
    }
    if (this.isDragging && !this.dragMoved && this.hoveredCity) {
      this.velLon = 0;
      this.velLat = 0;
      this.onCitySelect(this.hoveredCity);
    } else if (performance.now() - this.lastDragTimestamp > 90) {
      // If pointer paused before release, do not flick
      this.velLon = 0;
      this.velLat = 0;
    }
    this.isDragging = false;
    this.renderer.domElement.style.cursor = this.hoveredCity ? 'pointer' : 'grab';
  };

  private handleGlobalWheel = (e: WheelEvent): void => {
    if (this.isPaused) return;
    // Allow inner scrollable dossier/editorial containers to scroll natively
    const target = e.target as HTMLElement | null;
    if (target?.closest('.holo-panel, .editorial-shell, .pv, .cmdk-overlay, .detail-modal-overlay')) {
      return;
    }

    e.preventDefault();
    const clampedDelta = THREE.MathUtils.clamp(e.deltaY, -140, 140);
    this.zoomBy(clampedDelta * 0.0058);
  };

  private animate = (): void => {
    if (this.isDisposed || this.isPaused) return;
    this.rafId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;
    const preset = STAGE_PRESETS[this.currentStage];

    // Apply Apple-style fluid release inertia when user flicks the 3D globe
    if (!this.isDragging && (Math.abs(this.velLon) > 0.08 || Math.abs(this.velLat) > 0.08)) {
      this.orbitLon += this.velLon * delta;
      this.orbitLat = THREE.MathUtils.clamp(this.orbitLat + this.velLat * delta, -76, 76);
      const decay = Math.exp(-delta * 4.2);
      this.velLon *= decay;
      this.velLat *= decay;
      if (Math.abs(this.velLon) < 0.08) this.velLon = 0;
      if (Math.abs(this.velLat) < 0.08) this.velLat = 0;
      this.targetCamDir.copy(latLonToVector3(this.orbitLat, this.orbitLon, 1).normalize());
    }

    // Gentle orbital drift ONLY on full-Earth stage before user drags
    if (this.currentStage === 'earth' && !this.isDragging && !this.userManipulated && !this.cinemaView) {
      this.orbitLon += delta * 1.9;
      this.targetCamDir.copy(latLonToVector3(this.orbitLat, this.orbitLon, 1).normalize());
    }

    // Smooth pointer parallax
    this.smoothPointer.lerp(this.pointerNDC, 1 - Math.exp(-delta * 4.0));

    // Smooth spherical camera interpolation (zero per-frame heap allocations)
    const camEase = 1 - Math.exp(-delta * (this.userManipulated ? 7.8 : 3.4));
    this._qCurr.setFromUnitVectors(this._vZ, this.currentCamDir);
    this._qTgt.setFromUnitVectors(this._vZ, this.targetCamDir);
    this._qCurr.slerp(this._qTgt, camEase);
    this.currentCamDir.copy(this._vZ).applyQuaternion(this._qCurr).normalize();

    this.currentDistance = THREE.MathUtils.lerp(this.currentDistance, this.targetDistance, camEase);
    this.currentLookAt.lerp(this.targetLookAt, camEase);

    this._vRight.crossVectors(this._vUp, this.currentCamDir).normalize();
    this._vUpAxis.crossVectors(this.currentCamDir, this._vRight).normalize();
    const parallaxStrength = this.userManipulated || this.cinemaView ? 0.0 : this.currentStage === 'earth' ? 0.11 : 0.04;

    this._vFinalPos
      .copy(this.currentCamDir)
      .multiplyScalar(this.currentDistance)
      .addScaledVector(this._vRight, -this.smoothPointer.x * parallaxStrength)
      .addScaledVector(this._vUpAxis, this.smoothPointer.y * parallaxStrength * 0.7);

    this.camera.position.copy(this._vFinalPos);
    this.camera.lookAt(this.currentLookAt);

    // Update shaders & synchronize cloud layer rotation with surface cloud-shadow offset
    const cloudRotRad = elapsed * 0.0055;
    this.cloudsMesh.rotation.y = cloudRotRad;
    this.earthMaterial.uniforms.uCloudOffset.value = (cloudRotRad / (Math.PI * 2)) % 1.0;
    this.earthMaterial.uniforms.uTime.value = elapsed;
    this.starfieldMaterial.uniforms.uTime.value = elapsed;
    this.nebulaMaterial.uniforms.uTime.value = elapsed;

    // Subtle cloud opacity reduction when zoomed super close so terrain & cities look crystal sharp
    const closeClearance = THREE.MathUtils.smoothstep(this.currentDistance, 2.35, 3.6);
    this.cloudMaterial.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.36, 0.74, closeClearance);
    this.earthMaterial.uniforms.uCloudShadowStrength.value = THREE.MathUtils.lerp(0.2, 0.36, closeClearance);

    // Reveal China border & beacons automatically if user manually zooms in close from Space!
    const zoomedCloseFactor = 1.0 - THREE.MathUtils.smoothstep(this.currentDistance, 3.2, 4.3);
    const fxEase = 1 - Math.exp(-delta * 3.8);
    const targetChinaOp = Math.max(this.cinemaView ? 0.6 : preset.chinaOpacity, zoomedCloseFactor * 0.78);
    const targetArcsOp = Math.max(this.cinemaView ? 0.85 : preset.arcsOpacity, zoomedCloseFactor * 0.95);
    const targetBeaconSc = Math.max(this.cinemaView ? 0.95 : preset.beaconsScale, zoomedCloseFactor * 0.95);
    const targetRingOp = this.cinemaView ? 0.24 : preset.orbitRingsOpacity;
    const targetShimmer = this.cinemaView ? 0.24 : preset.cityShimmer;

    this.chinaOpacityCurr = THREE.MathUtils.lerp(this.chinaOpacityCurr, targetChinaOp, fxEase);
    this.arcsOpacityCurr = THREE.MathUtils.lerp(this.arcsOpacityCurr, targetArcsOp, fxEase);
    this.beaconsScaleCurr = THREE.MathUtils.lerp(this.beaconsScaleCurr, targetBeaconSc, fxEase);
    this.orbitRingsOpacityCurr = THREE.MathUtils.lerp(this.orbitRingsOpacityCurr, targetRingOp, fxEase);
    this.cityShimmerCurr = THREE.MathUtils.lerp(this.cityShimmerCurr, targetShimmer, fxEase);

    this.earthMaterial.uniforms.uCityShimmer.value = this.cityShimmerCurr;

    if (this.chinaBorderMat) {
      this.chinaBorderMat.opacity = this.chinaOpacityCurr * (0.86 + 0.14 * Math.sin(elapsed * 2.1));
      this.chinaGlowMat.opacity = this.chinaOpacityCurr * 0.32;
    }

    for (const mat of this.arcMaterials) {
      mat.uniforms.uTime.value = elapsed;
      mat.uniforms.uOpacity.value = this.arcsOpacityCurr;
    }

    this.orbitRingMaterials.forEach((mat, idx) => {
      const baseOp = [0.24, 0.16, 0.14][idx] || 0.16;
      mat.opacity = baseOp * (this.orbitRingsOpacityCurr / 0.52);
    });

    for (const sat of this.satellites) {
      const t = (elapsed * sat.speed + sat.phase) % 1;
      const p2 = sat.curve.getPoint(t < 0 ? t + 1 : t);
      sat.mesh.position.set(p2.x, 0, p2.y).applyQuaternion(sat.tilt);
      sat.mesh.visible = this.orbitRingsOpacityCurr > 0.06;
    }

    // Distance-adaptive beacon sizing (cached viewport dimensions — zero layout reads in RAF!)
    const distScale = THREE.MathUtils.clamp((this.currentDistance - EARTH_RADIUS) / 0.9, 0.45, 1.15);
    const width = this.viewportW;
    const height = this.viewportH;

    for (let idx = 0; idx < this.beacons.length; idx++) {
      const b = this.beacons[idx];
      const isFocused = this.activeCity === b.id || this.hoveredCity === b.id;
      const sc = this.beaconsScaleCurr * distScale * (isFocused ? 1.28 : 1.0);
      b.group.scale.setScalar(Math.max(0.0001, sc));
      b.group.visible = this.beaconsScaleCurr > 0.03;

      if (b.group.visible) {
        b.pulseRings.forEach((ring, i) => {
          const cycle = (elapsed * 0.62 + i * 0.5) % 1;
          const rScale = 1.0 + cycle * (isFocused ? 4.2 : 3.0);
          ring.scale.setScalar(rScale);
          (ring.material as THREE.MeshBasicMaterial).opacity = (1.0 - cycle) * 0.72;
        });
      }

      const out = this._projectedMarkers[idx];
      out.id = b.id;
      out.hovered = isFocused;
      out.scale = isFocused ? 1.1 : 1.0;

      if (this.beaconsScaleCurr <= 0.2) {
        out.visible = false;
        continue;
      }

      this._vWorldTip.copy(b.surfacePos).addScaledVector(b.normal, 0.14 * Math.max(0.5, sc));
      this._vToCam.copy(this.camera.position).sub(b.surfacePos).normalize();
      const facing = b.normal.dot(this._vToCam);

      this._vNdc.copy(this._vWorldTip).project(this.camera);
      const sx = (this._vNdc.x * 0.5 + 0.5) * width;
      const sy = (-this._vNdc.y * 0.5 + 0.5) * height;
      out.x = sx;
      out.y = sy;
      out.visible =
        facing > 0.14 &&
        this._vNdc.z < 1.0 &&
        sx > 70 &&
        sx < width - 70 &&
        sy > 96 &&
        sy < height - 84;
    }

    this.onMarkersUpdate(this._projectedMarkers);

    // Throttle telemetry HUD emissions to ~12 Hz to eliminate 60fps DOM text mutations
    const nowMs = performance.now();
    if (nowMs - this.lastTelemetryEmit >= 80) {
      this.lastTelemetryEmit = nowMs;
      const geoPos = vector3ToLatLon(this.currentCamDir);
      const altitudeKm = Math.max(240, Math.round((this.currentDistance - EARTH_RADIUS) * 3200));
      const zoomNorm = 1.0 - (this.currentDistance - MIN_ZOOM_DIST) / (MAX_ZOOM_DIST - MIN_ZOOM_DIST);
      this.onTelemetryUpdate({
        lat: geoPos.lat,
        lon: geoPos.lon,
        altitudeKm,
        zoomPercent: Math.round(THREE.MathUtils.clamp(zoomNorm, 0, 1) * 100),
      });
    }

    this.composer.render();
  };

  public dispose(): void {
    this.isDisposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    window.removeEventListener('wheel', this.handleGlobalWheel);
    this.renderer.dispose();
  }
}
