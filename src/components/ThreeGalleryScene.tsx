'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import * as THREE from 'three';
import { CATALOG, SERVICE_ITEMS } from '@/data/catalog';
import {
  renderPlaqueCanvas,
  renderPortraitCardCanvas,
  renderSquareCardCanvas,
} from '@/lib/card-canvas';

export type SceneMode = 'start' | 'walk' | 'focus' | 'busy';

export interface ThreeGalleryHandle {
  enterGallery: () => void;
  goHome: () => void;
  step: (dir: number) => void;
  backToWalk: () => void;
  jumpToCard: (catalogIndex: number) => void;
}

interface ThreeGallerySceneProps {
  overlayActive: boolean;
  onModeChange: (mode: SceneMode) => void;
  onOpenCard: (index: number) => void;
  onFocusChange: (index: number | null) => void;
  onDrumProgress?: (pct: number) => void;
  onWebGLError?: () => void;
}

interface CamPose {
  th: number;
  r: number;
  yaw: number;
  y: number;
  pitch: number;
}

const PI = Math.PI;
const ST = (2 * PI) / 36;
const PW = 2.05;
const PH = (PW * 763) / 567;
const PY = 1.95;
const GALLERY_OUTER_RADIUS = 29.5;
const GALLERY_INNER_RADIUS = 22.5;
const OUTER_CARD_RADIUS = GALLERY_OUTER_RADIUS - 0.02;
const INNER_CARD_RADIUS = GALLERY_INNER_RADIUS + 0.02;
const WALK_RADIUS = (GALLERY_OUTER_RADIUS + GALLERY_INNER_RADIUS) / 2;

function createVerticalGradientTex(
  stops: [number, string][],
  maxAnisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 4, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export const ThreeGalleryScene = forwardRef<ThreeGalleryHandle, ThreeGallerySceneProps>(
  function ThreeGalleryScene(
    {
      overlayActive,
      onModeChange,
      onOpenCard,
      onFocusChange,
      onDrumProgress,
      onWebGLError,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const veilRef = useRef<HTMLDivElement | null>(null);
    const overlayActiveRef = useRef(overlayActive);
    overlayActiveRef.current = overlayActive;

    const callbacksRef = useRef({
      onModeChange,
      onOpenCard,
      onFocusChange,
      onDrumProgress,
      onWebGLError,
    });
    callbacksRef.current = {
      onModeChange,
      onOpenCard,
      onFocusChange,
      onDrumProgress,
      onWebGLError,
    };

    const actionsRef = useRef<ThreeGalleryHandle | null>(null);

    useImperativeHandle(ref, () => ({
      enterGallery: () => actionsRef.current?.enterGallery(),
      goHome: () => actionsRef.current?.goHome(),
      step: (dir: number) => actionsRef.current?.step(dir),
      backToWalk: () => actionsRef.current?.backToWalk(),
      jumpToCard: (idx: number) => actionsRef.current?.jumpToCard(idx),
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const smQuery = window.matchMedia(
        '(max-width:819px),(orientation:portrait) and (max-width:1100px),(orientation:landscape) and (max-height:500px)'
      );

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      } catch {
        callbacksRef.current.onWebGLError?.();
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const canvas = renderer.domElement;
      canvas.style.position = 'fixed';
      canvas.style.inset = '0';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.touchAction = 'none';
      canvas.style.cursor = 'grab';
      canvas.setAttribute('aria-label', 'Interactive 3D Services Gallery');
      container.appendChild(canvas);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#F8F7F3');
      const camera = new THREE.PerspectiveCamera(33.4, 1, 0.3, 100);
      camera.position.set(0, 0, 15.1);
      camera.lookAt(0, 0, 0);

      const drum = new THREE.Group();
      const ring = new THREE.Group();
      ring.visible = false;
      scene.add(drum, ring);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const disposables: { dispose: () => void }[] = [];
      const track = <T extends { dispose: () => void }>(obj: T): T => {
        disposables.push(obj);
        return obj;
      };

      const makeTex = (k: HTMLCanvasElement) => {
        const t = track(new THREE.CanvasTexture(k));
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        return t;
      };

      // The side drum rotates through every PDF service with enough room around each card.
      const heroItems = SERVICE_ITEMS;
      const drumRadius = 16.6;
      const drumGeom = track(new THREE.PlaneGeometry(3, 3));
      for (let i = 0; i < heroItems.length; i++) {
        const pivot = new THREE.Group();
        pivot.rotation.x = (i * 2 * PI) / heroItems.length;
        const mat = track(
          new THREE.MeshBasicMaterial({
            map: makeTex(renderSquareCardCanvas(heroItems[i], i, 512, 512)),
          })
        );
        const mesh = new THREE.Mesh(drumGeom, mat);
        mesh.position.z = drumRadius;
        pivot.add(mesh);
        drum.add(pivot);
      }

      // Build 3D circular gallery architecture
      const outerWall = new THREE.Mesh(
        track(new THREE.CylinderGeometry(GALLERY_OUTER_RADIUS, GALLERY_OUTER_RADIUS, 6.2, 160, 1, true)),
        track(
          new THREE.MeshBasicMaterial({
            map: track(
              createVerticalGradientTex(
                [
                  [0, '#EDE3D2'],
                  [0.2, '#F6EEDF'],
                  [0.6, '#F6EEDF'],
                  [0.86, '#F2E8D6'],
                  [1, '#E6D8C2'],
                ],
                maxAniso
              )
            ),
            side: THREE.BackSide,
          })
        )
      );
      outerWall.position.y = 3.1;

      const innerPillar = new THREE.Mesh(
        track(new THREE.CylinderGeometry(GALLERY_INNER_RADIUS, GALLERY_INNER_RADIUS, 6.2, 120, 1, true)),
        track(
          new THREE.MeshBasicMaterial({
            map: track(
              createVerticalGradientTex(
                [
                  [0, '#F0E6D4'],
                  [0.3, '#F9F2E4'],
                  [0.8, '#F6EEDD'],
                  [1, '#E9DCC6'],
                ],
                maxAniso
              )
            ),
          })
        )
      );
      innerPillar.position.y = 3.1;

      const floorCanvas = document.createElement('canvas');
      floorCanvas.width = floorCanvas.height = 1024;
      const fx = floorCanvas.getContext('2d');
      if (fx) {
        const fg = fx.createRadialGradient(512, 512, 180, 512, 512, 512);
        [
          [0, '#17365F'],
          [0.7, '#102B50'],
          [1, '#0B2243'],
        ].forEach(([o, col]) => fg.addColorStop(o as number, col as string));
        fx.fillStyle = fg;
        fx.fillRect(0, 0, 1024, 1024);
        // Low contrast diamond weave reads as carpet without turning into a tile grid.
        fx.save();
        fx.globalAlpha = 0.11;
        fx.strokeStyle = '#D8B95B';
        fx.lineWidth = 1.5;
        for (let p = -1024; p <= 2048; p += 48) {
          fx.beginPath(); fx.moveTo(p, 0); fx.lineTo(p + 1024, 1024); fx.stroke();
          fx.beginPath(); fx.moveTo(p + 1024, 0); fx.lineTo(p, 1024); fx.stroke();
        }
        fx.restore();
        fx.strokeStyle = 'rgba(216,185,91,0.55)';
        fx.lineWidth = 8;
        fx.beginPath(); fx.arc(512, 512, 505, 0, 2 * PI); fx.stroke();
        fx.lineWidth = 2;
        fx.beginPath(); fx.arc(512, 512, 488, 0, 2 * PI); fx.stroke();
      }

      const floor = new THREE.Mesh(
        track(new THREE.CircleGeometry(GALLERY_OUTER_RADIUS, 160)),
        track(new THREE.MeshBasicMaterial({ map: makeTex(floorCanvas) }))
      );
      floor.rotation.x = -PI / 2;

      const ceiling = new THREE.Mesh(
        track(new THREE.CircleGeometry(GALLERY_OUTER_RADIUS, 160)),
        track(new THREE.MeshBasicMaterial({ color: 0xf4ecdd, side: THREE.BackSide }))
      );
      ceiling.rotation.x = -PI / 2;
      ceiling.position.y = 6.2;

      ring.add(outerWall, innerPillar, floor, ceiling);

      // Fine museum moulding keeps the pale stone walls within the navy and gold palette.
      const moldingMaterial = track(new THREE.MeshBasicMaterial({ color: '#B89543' }));
      const moldingGeometry = track(new THREE.TorusGeometry(GALLERY_OUTER_RADIUS, 0.055, 8, 160));
      const innerMoldingGeometry = track(new THREE.TorusGeometry(GALLERY_INNER_RADIUS, 0.045, 8, 120));
      for (const y of [0.22, 0.42, 5.78, 5.98]) {
        const outerTrim = new THREE.Mesh(moldingGeometry, moldingMaterial);
        outerTrim.rotation.x = PI / 2;
        outerTrim.position.y = y;
        ring.add(outerTrim);
      }
      for (const y of [0.22, 5.98]) {
        const innerTrim = new THREE.Mesh(innerMoldingGeometry, moldingMaterial);
        innerTrim.rotation.x = PI / 2;
        innerTrim.position.y = y;
        ring.add(innerTrim);
      }

      const pilasterGeometry = track(new THREE.BoxGeometry(0.075, 5.3, 0.09));
      const pilasterMaterial = track(new THREE.MeshBasicMaterial({ color: '#D7C58D' }));
      for (let i = 0; i < 36; i++) {
        const angle = (i + 0.5) * ST;
        const pilaster = new THREE.Mesh(pilasterGeometry, pilasterMaterial);
        const pilasterRadius = GALLERY_OUTER_RADIUS - 0.13;
        pilaster.position.set(pilasterRadius * Math.cos(angle), 3.1, pilasterRadius * Math.sin(angle));
        pilaster.lookAt(0, 3.1, 0);
        ring.add(pilaster);
      }

      // Pendant fixtures repeat around the rotunda, with warm gold rings and cut-glass drops.
      const pendantStemGeometry = track(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 10));
      const pendantRingGeometry = track(new THREE.TorusGeometry(0.9, 0.045, 8, 40));
      const pendantInnerRingGeometry = track(new THREE.TorusGeometry(0.52, 0.032, 8, 32));
      const pendantDropGeometry = track(new THREE.OctahedronGeometry(0.15, 0));
      const pendantCenterGeometry = track(new THREE.SphereGeometry(0.2, 18, 14));
      const pendantBowlGeometry = track(new THREE.CylinderGeometry(0.28, 0.42, 0.26, 18));
      const pendantArmGeometry = track(new THREE.CylinderGeometry(0.018, 0.018, 0.7, 8));
      const pendantGold = track(new THREE.MeshBasicMaterial({ color: '#C69B3C' }));
      const pendantGlass = track(new THREE.MeshBasicMaterial({ color: '#F3C64E' }));
      const pendantGlow = track(
        new THREE.MeshBasicMaterial({ color: '#F8E7AE', transparent: true, opacity: 0.9 })
      );
      for (let i = 0; i < 8; i++) {
        const angle = (i * 2 * PI) / 8;
        const fixture = new THREE.Group();
        const pendantRadius = WALK_RADIUS - 0.05;
        fixture.position.set(pendantRadius * Math.cos(angle), 0, pendantRadius * Math.sin(angle));
        const stem = new THREE.Mesh(pendantStemGeometry, pendantGold);
        stem.position.y = 5.72;
        const outerRing = new THREE.Mesh(pendantRingGeometry, pendantGold);
        outerRing.rotation.x = PI / 2;
        outerRing.position.y = 5.35;
        const innerRing = new THREE.Mesh(pendantInnerRingGeometry, pendantGold);
        innerRing.rotation.x = PI / 2;
        innerRing.position.y = 5.14;
        const bowl = new THREE.Mesh(pendantBowlGeometry, pendantGlass);
        bowl.position.y = 4.98;
        const center = new THREE.Mesh(pendantCenterGeometry, pendantGlow);
        center.position.y = 5.16;
        fixture.add(stem, outerRing, innerRing, bowl, center);
        for (let j = 0; j < 8; j++) {
          const dropAngle = (j * 2 * PI) / 8;
          const arm = new THREE.Mesh(pendantArmGeometry, pendantGold);
          arm.position.set(0.5 * Math.cos(dropAngle), 5.2, 0.5 * Math.sin(dropAngle));
          arm.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            new THREE.Vector3(Math.cos(dropAngle), 0, Math.sin(dropAngle))
          );
          const drop = new THREE.Mesh(pendantDropGeometry, pendantGlass);
          drop.position.set(0.82 * Math.cos(dropAngle), 4.78, 0.82 * Math.sin(dropAngle));
          fixture.add(arm, drop);
        }
        ring.add(fixture);
      }

      const frameMat = track(new THREE.MeshBasicMaterial({ color: 0xd3aa72 }));
      const cardGeom = track(new THREE.PlaneGeometry(PW, PH));
      const plaqueGeom = track(new THREE.PlaneGeometry(0.92, (0.92 * 260) / 640));

      const cardTextures = CATALOG.map((item, i) =>
        makeTex(renderPortraitCardCanvas(item, i, 480, 646, false))
      );
      const plaqueTextures = CATALOG.map((item) => makeTex(renderPlaqueCanvas(item)));

      const hits: THREE.Mesh[] = [];
      const firstHitByCatalogIdx = new Map<number, THREE.Mesh>();

      const frameBarGeoms = [
        track(new THREE.BoxGeometry(PW + 0.07, 0.035, 0.08)),
        track(new THREE.BoxGeometry(0.035, PH, 0.08)),
      ];

      const hangCard = (angle: number, radius: number, outer: boolean, rawIdx: number) => {
        const catalogIdx = rawIdx % CATALOG.length;
        const g = new THREE.Group();
        g.position.set(radius * Math.cos(angle), 0, radius * Math.sin(angle));
        g.lookAt(outer ? 0 : g.position.x * 2, 0, outer ? 0 : g.position.z * 2);

        const frame = new THREE.Group();
        const top = new THREE.Mesh(frameBarGeoms[0], frameMat);
        top.position.set(0, PH / 2 + 0.0175, 0);
        const bottom = new THREE.Mesh(frameBarGeoms[0], frameMat);
        bottom.position.set(0, -PH / 2 - 0.0175, 0);
        const left = new THREE.Mesh(frameBarGeoms[1], frameMat);
        left.position.set(-PW / 2 - 0.0175, 0, 0);
        const right = new THREE.Mesh(frameBarGeoms[1], frameMat);
        right.position.set(PW / 2 + 0.0175, 0, 0);
        frame.add(top, bottom, left, right);
        frame.position.set(0, PY, 0.04);

        const cardMat = track(
          new THREE.MeshBasicMaterial({
            map: cardTextures[catalogIdx],
            side: THREE.DoubleSide,
          })
        );
        const mesh = new THREE.Mesh(cardGeom, cardMat);
        mesh.position.set(0, PY, 0.05);
        mesh.userData = { a: angle, o: outer, i: catalogIdx };

        const plaqueMat = track(
          new THREE.MeshBasicMaterial({
            map: plaqueTextures[catalogIdx],
            transparent: true,
            depthWrite: false,
          })
        );
        const plaque = new THREE.Mesh(plaqueGeom, plaqueMat);
        plaque.position.set(-PW / 2 + 0.46, PY - PH / 2 - 0.42, 0.04);

        g.add(frame, mesh, plaque);
        ring.add(g);
        hits.push(mesh);
        if (outer && !firstHitByCatalogIdx.has(catalogIdx)) {
          firstHitByCatalogIdx.set(catalogIdx, mesh);
        }
      };

      for (let s = 0; s < 36; s++) hangCard(s * ST, OUTER_CARD_RADIUS, true, s);
      for (let k = 0; k < 24; k++) hangCard(((k + 0.5) * 2 * PI) / 24, INNER_CARD_RADIUS, false, k + 4);

      let mode: SceneMode = 'start';
      let th = 0;
      let tg = 0;
      let cur: CamPose | null = null;
      let foc: THREE.Mesh | null = null;
      let ang = 0;
      let at = 0;
      let glideState: {
        f: CamPose;
        t: CamPose;
        s: number;
        dur: number;
        e: ((t: number) => number)[];
        done?: () => void;
      } | null = null;

      const isPortrait = () => window.innerWidth < window.innerHeight;
      const defaultTheta = () => 0.14 + (isPortrait() && smQuery.matches ? 0.9 * ST : 0);
      const walkPose = (t: number): CamPose =>
        isPortrait()
          ? { th: t, r: WALK_RADIUS - 0.2, yaw: 1.05, y: 1.9, pitch: -0.1 }
          : { th: t, r: WALK_RADIUS, yaw: 1.05, y: 1.92, pitch: -0.12 };

      const focusPose = (a: number, outer: boolean): CamPose => {
        const p = isPortrait();
        return {
          th: a,
          r: outer
            ? OUTER_CARD_RADIUS - (p ? 5.2 : 4.26)
            : INNER_CARD_RADIUS + (p ? 5.2 : 4.26),
          yaw: outer ? PI / 2 : -PI / 2,
          y: PY - (p ? 1.05 : 0.52),
          pitch: 0,
        };
      };

      const setMode = (next: SceneMode) => {
        mode = next;
        callbacksRef.current.onModeChange(next);
      };

      const layout = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const p = w < 820 && w < h;
        const k = p
          ? Math.min((h - 92) / 900, (0.46 * w) / 282)
          : Math.min(h / 900, (0.3 * w) / 282);
        renderer.setSize(w, h);
        camera.fov = mode === 'start' ? 33.4 : w < h ? 70 : 56;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        drum.scale.setScalar(k);
        drum.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.material instanceof THREE.Material) {
            obj.material.transparent = p;
            obj.material.opacity = p ? 0.85 : 1;
            obj.material.needsUpdate = true;
          }
        });
        drum.position.set(
          p ? (0.27 * 9 * w) / h : (0.2076 * 9 * w) / h,
          p ? (-46 / h) * 9 : 0,
          -drumRadius * k
        );
      };

      const setCam = (p: CamPose) => {
        const c = Math.cos(p.th);
        const s = Math.sin(p.th);
        const cy = Math.cos(p.yaw);
        const sy = Math.sin(p.yaw);
        camera.position.set(p.r * c, p.y, p.r * s);
        camera.lookAt(
          camera.position.x + cy * s + sy * c,
          p.y + p.pitch,
          camera.position.z - cy * c + sy * s
        );
      };

      const EASE_DEFAULT = [
        (t: number) => 1 - (1 - t) ** 4,
        (t: number) => 1 - (1 - t) ** 2,
        (t: number) => 1 - (1 - t) ** 3,
      ];

      const glide = (
        to: CamPose,
        done?: () => void,
        dur = 950,
        e = EASE_DEFAULT
      ) => {
        if (!cur) return;
        glideState = {
          f: { ...cur },
          t: to,
          s: performance.now(),
          dur: reducedMotion ? 0 : dur,
          e,
          done,
        };
      };

      const flashVeil = (fn: () => void) => {
        const veil = veilRef.current;
        if (veil && !reducedMotion) {
          veil.style.opacity = '1';
          window.setTimeout(() => {
            fn();
            veil.style.opacity = '0';
          }, 520);
        } else {
          fn();
        }
      };

      const enterGallery = () => {
        if (mode !== 'start') return;
        setMode('busy');
        flashVeil(() => {
          drum.visible = false;
          ring.visible = true;
          scene.fog = new THREE.Fog('#F8F7F3', 10, 46);
          layout();
          th = tg = defaultTheta();
          const w = walkPose(th);
          cur = { ...w, th: th + 0.16, r: w.r - 0.35 };
          callbacksRef.current.onFocusChange(null);
          glide(
            w,
            () => setMode('walk'),
            1350,
            [(t: number) => 1 - 2 ** (-10 * t)]
          );
        });
      };

      const goHome = () => {
        if (mode === 'start') return;
        setMode('busy');
        foc = null;
        callbacksRef.current.onFocusChange(null);
        flashVeil(() => {
          drum.visible = true;
          ring.visible = false;
          scene.fog = null;
          glideState = null;
          setMode('start');
          layout();
          camera.position.set(0, 0, 15.1);
          camera.lookAt(0, 0, 0);
        });
      };

      const zoomToMesh = (mesh: THREE.Mesh, openImmediately = true) => {
        foc = mesh;
        setMode('busy');
        const rawA = mesh.userData.a as number;
        const baseTh = cur ? cur.th : th;
        const a = rawA + 2 * PI * Math.round((baseTh - rawA) / (2 * PI));
        const idx = mesh.userData.i as number;
        callbacksRef.current.onFocusChange(idx);
        glide(focusPose(a, Boolean(mesh.userData.o)), () => {
          setMode('focus');
          if (openImmediately) {
            callbacksRef.current.onOpenCard(idx);
          }
        });
      };

      const backToWalk = () => {
        if (mode !== 'focus' || !cur) return;
        setMode('busy');
        th = tg = cur.th;
        foc = null;
        callbacksRef.current.onFocusChange(null);
        glide(walkPose(th), () => setMode('walk'));
      };

      const step = (dir: number) => {
        if (mode === 'focus') {
          backToWalk();
          return;
        }
        if (mode === 'walk') {
          tg = (Math.round((tg - defaultTheta()) / ST) - dir) * ST + defaultTheta();
        }
      };

      const jumpToCard = (catalogIndex: number) => {
        const mesh = firstHitByCatalogIdx.get(catalogIndex);
        if (!mesh) return;
        if (mode === 'start') {
          setMode('busy');
          flashVeil(() => {
            drum.visible = false;
            ring.visible = true;
            scene.fog = new THREE.Fog('#F8F7F3', 10, 46);
            layout();
            const a = mesh.userData.a as number;
            th = tg = a;
            cur = walkPose(a - 0.18);
            zoomToMesh(mesh, false);
          });
        } else {
          zoomToMesh(mesh, false);
        }
      };

      actionsRef.current = {
        enterGallery,
        goHome,
        step,
        backToWalk,
        jumpToCard,
      };

      // Raycasting & input handling
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let drag: { x: number; y: number; t: number; a: number; moved: boolean } | null = null;

      const pickMesh = (e: PointerEvent): THREE.Mesh | null => {
        pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObjects(hits)[0];
        return hit ? (hit.object as THREE.Mesh) : null;
      };

      const onPointerDown = (e: PointerEvent) => {
        if (overlayActiveRef.current) return;
        drag = { x: e.clientX, y: e.clientY, t: tg, a: at, moved: false };
        canvas.style.cursor = 'grabbing';
      };

      const onPointerMove = (e: PointerEvent) => {
        if (overlayActiveRef.current) return;
        if (!drag) {
          if (mode === 'walk' || mode === 'focus') {
            canvas.style.cursor = pickMesh(e) ? 'pointer' : 'grab';
          }
          return;
        }
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > 6) drag.moved = true;
        if (!drag.moved) return;
        if (mode === 'start') {
          at = drag.a - dy * 0.1;
        } else if (mode === 'focus') {
          backToWalk();
        } else if (mode === 'walk') {
          const factor = smQuery.matches ? 0.0042 : 0.0022;
          tg = drag.t + (Math.abs(dx) > Math.abs(dy) ? dx : dy) * factor;
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        canvas.style.cursor = 'grab';
        if (drag && !drag.moved && !overlayActiveRef.current && (mode === 'walk' || mode === 'focus')) {
          const m = pickMesh(e);
          if (mode === 'focus' && m && m === foc) {
            callbacksRef.current.onOpenCard(m.userData.i as number);
          } else if (m) {
            zoomToMesh(m, true);
          } else {
            backToWalk();
          }
        }
        drag = null;
      };

      const onWheel = (e: WheelEvent) => {
        if (overlayActiveRef.current) return;
        e.preventDefault();
        const delta = e.deltaY * (e.deltaMode ? 33 : 1);
        if (mode === 'start') at += delta * 0.09;
        else if (mode === 'focus') backToWalk();
        else if (mode === 'walk') tg -= delta * 0.0016;
      };

      const onKeyDown = (e: KeyboardEvent) => {
        if (overlayActiveRef.current) return;
        if (e.key === 'Escape') {
          backToWalk();
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          step(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          step(-1);
        }
      };

      const onContextLost = (e: Event) => {
        e.preventDefault();
        callbacksRef.current.onWebGLError?.();
      };

      canvas.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('wheel', onWheel, { passive: false });
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('resize', layout);
      canvas.addEventListener('webglcontextlost', onContextLost);

      layout();

      let rafId = 0;
      let lastTime = performance.now();
      const renderLoop = (now: number) => {
        rafId = requestAnimationFrame(renderLoop);
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        if (mode === 'start') {
          at += dt * 3;
          ang += (at - ang) * (1 - Math.exp(-dt / 0.18));
          if (reducedMotion) ang = at;
          drum.rotation.x = (-ang * PI) / 180;
          const pct = (((ang % 360) + 360) % 360) / 360;
          callbacksRef.current.onDrumProgress?.(pct);
        } else {
          if (glideState) {
            const u = glideState.dur
              ? Math.min(1, (now - glideState.s) / glideState.dur)
              : 1;
            const interp = (j: number, k: keyof CamPose) =>
              glideState!.f[k] +
              (glideState!.t[k] - glideState!.f[k]) *
                (glideState!.e[j] || glideState!.e[0])(u);
            cur = {
              th: interp(0, 'th'),
              yaw: interp(1, 'yaw'),
              r: interp(2, 'r'),
              y: interp(2, 'y'),
              pitch: interp(2, 'pitch'),
            };
            if (u >= 1) {
              const done = glideState.done;
              glideState = null;
              done?.();
            }
          } else if (mode === 'walk') {
            th += reducedMotion ? tg - th : (tg - th) * (1 - Math.exp(-dt / 0.36));
            cur = walkPose(th);
          }
          if (cur) setCam(cur);
        }

        renderer.render(scene, camera);
      };

      // Wait briefly for web fonts so Canvas 2D textures render in Montserrat / DM Mono
      let disposed = false;
      Promise.race([
        Promise.all(
          ['600 60px Montserrat', '500 30px "DM Mono"'].map((f) =>
            document.fonts.load(f)
          )
        ),
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]).then(() => {
        if (disposed) return;
        // Re-render card textures once fonts are loaded
        heroItems.forEach((item, i) => {
          const sq = renderSquareCardCanvas(item, i, 512, 512);
          const pivot = drum.children[i] as THREE.Group | undefined;
          const mesh = pivot?.children[0] as THREE.Mesh | undefined;
          if (mesh && mesh.material instanceof THREE.MeshBasicMaterial && mesh.material.map) {
            mesh.material.map.image = sq;
            mesh.material.map.needsUpdate = true;
          }
          const ptCanvas = renderPortraitCardCanvas(item, i, 480, 646, false);
          cardTextures[i].image = ptCanvas;
          cardTextures[i].needsUpdate = true;
          const plCanvas = renderPlaqueCanvas(item);
          plaqueTextures[i].image = plCanvas;
          plaqueTextures[i].needsUpdate = true;
        });

        layout();
        rafId = requestAnimationFrame(renderLoop);
        if (veilRef.current) {
          veilRef.current.style.opacity = '0';
        }
      });

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        canvas.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('wheel', onWheel);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('resize', layout);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
        if (canvas.parentNode === container) {
          container.removeChild(canvas);
        }
      };
    }, []);

    return (
      <>
        <div ref={containerRef} className="fixed inset-0 z-0" />
        <div
          ref={veilRef}
          className="pointer-events-none fixed inset-0 z-50 bg-[#F8F7F3] transition-opacity duration-500"
          style={{ opacity: 1 }}
        />
      </>
    );
  }
);
