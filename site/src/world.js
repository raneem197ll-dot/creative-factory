/** المصنع: مدينة ليلية، نجوم، منصّات المختبرات، وقاعة المختبر. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const BAY_Z = -200, GAP = 80, STATIONS = 9;
export const stationX = i => (i - (STATIONS - 1) / 2) * GAP;
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.4, ...o });
export const glow = (color, k = 1.4) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k * 0.74, roughness: 0.45 });

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.94;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#150916'); scene.fog = new THREE.Fog('#150916', 45, 150);
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env; scene.environmentIntensity = 0.42;
  const hemi = new THREE.HemisphereLight('#fff3ea', '#3a1830', 0.75), sun = new THREE.DirectionalLight('#fff4e6', 1.65);
  sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -0.0005; sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 70 });
  scene.add(hemi, sun, sun.target);

  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pal = ['#7A2E4A', '#1F5C46', '#2D3C7A', '#3A1B2E', '#17283F'];
  const city = (count, floor, place) => {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), mat('#ffffff', { metalness: 0.5, roughness: 0.3 }), count);
    const m = new THREE.Matrix4(), c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const [x, z] = place();
      const h = 2 + rnd() * rnd() * 20;
      m.makeScale(1.4 + rnd() * 2.4, h, 1.4 + rnd() * 2.4).setPosition(x, h / 2 + floor, z);
      mesh.setMatrixAt(i, m); mesh.setColorAt(i, c.set(pal[i % 5]));
    }
    scene.add(mesh);
  };
  // مدينة الافتتاحية بمقاساتها الأصلية
  city(520, -8, () => { let x, z; do { x = (rnd() - 0.5) * 110; z = (rnd() - 0.5) * 100 - 8; } while ((Math.abs(x) < 17 && z > -45) || (Math.abs(x) < 24 && z < 2 && z > -48)); return [x, z]; });
  // مدينة تحت الجزر يمرّ فوقها الطيران
  city(1100, -34, () => [(rnd() - 0.5) * (GAP * STATIONS + 80), BAY_Z + (rnd() - 0.6) * 150]);

  const pts = new Float32Array(3200 * 3);
  for (let i = 0; i < 3200; i++) pts.set([(rnd() - 0.5) * 900, rnd() * 100 - 4, (rnd() - 0.5) * 480 - 110], i * 3);
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pts, 3)), new THREE.PointsMaterial({ color: '#F3E7B0', size: 0.28, transparent: true, opacity: 0.7, fog: false }));
  scene.add(stars);


  /** جزيرة مختبر: منصّة طافية، حلقة ضوء، وأعمدة حولها. */
  const station = (i, color, accent) => {
    const g = new THREE.Group(); g.position.set(stationX(i), 0, BAY_Z); scene.add(g);
    const decor = new THREE.Group(); g.add(decor);
    const floorM = mat(color, { metalness: 0.45, roughness: 0.35 }), colM = mat(color, { metalness: 0.65 }); floorM.color.multiplyScalar(0.55);
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(17, 15.5, 1.2, 8), floorM); plat.position.y = -5; plat.receiveShadow = true; g.add(plat);
    const rock = new THREE.Mesh(new THREE.ConeGeometry(15.5, 13, 8), mat('#1b0d18', { metalness: 0.7, roughness: 0.4 })); rock.rotation.x = Math.PI; rock.position.y = -12.1; g.add(rock);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(16.2, 0.07, 8, 96), glow(accent, 1.6)); ring.rotation.x = Math.PI / 2; ring.position.y = -4.36; g.add(ring);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(15, 0.14, 8, 120, Math.PI), colM); arc.position.set(0, 3.4, -11); decor.add(arc);
    const orbCols = ['#1F5C46', '#C9A15F', '#F3E7B0', '#F5C9D8', '#FFD08A'];
    [-15, -9.5, 9.5, 15].forEach((x, k) => {
      const h = Math.abs(x) > 12 ? 8 : 13, c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.46, h, 12), colM); c.position.set(x, -4.4 + h / 2, -11.5); decor.add(c);
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), glow(orbCols[(i + k) % 5], 0.7)); o.position.set(x, -4.1 + h, -11.5); decor.add(o);
    });
    return { g, decor };
  };
  return { renderer, scene, sun, hemi, env, stars, station };
}
