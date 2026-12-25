import * as THREE from 'three';
// #region quickstart
import { HoloceiveAR, ImageTarget, Collection } from '@holoceive/sdk';
import { createCameraLoop, setProjection, applyPose } from '@holoceive/sdk/three';

const env = import.meta.env;
const ar = await HoloceiveAR.initialize({ key: env.VITE_HOLOCEIVE_KEY });
ar.on('error', (e) => console.warn(e.code, e.message));
ar.on('warning', (w) => console.info(w.code, w.message));
ar.on('searchStopped', () => console.info('point the camera at the object'));
// #endregion

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
const fit = () => renderer.setSize(innerWidth, innerHeight);
fit();
addEventListener('resize', fit);
Object.assign(renderer.domElement.style, { position: 'fixed', inset: '0' });
document.body.append(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
const anchors = new Map();
ar.on('tracking', (u) => {
  console.log(u.kind, u.targetId, u.status, u.statusInfo, u.pose);
  let anchor = anchors.get(u.kind + u.targetId);
  if (!anchor) {
    const edge = u.kind === 'image' ? 0.5 : 0.5 * Math.max(...u.physicalSizeM);
    const cube = new THREE.Mesh(new THREE.BoxGeometry(edge, edge, edge), new THREE.MeshNormalMaterial());
    cube.position.z = edge / 2;
    anchor = new THREE.Group();
    anchor.add(cube);
    scene.add(anchor);
    anchors.set(u.kind + u.targetId, anchor);
  }
  applyPose(anchor, u, u.kind === 'image' ? { units: 'width' } : {});
});
// #region quickstart
if (env.VITE_HOLOCEIVE_IMAGE_TARGET_ID) await ar.startImageTracking([ImageTarget.registered(env.VITE_HOLOCEIVE_IMAGE_TARGET_ID)]);
if (env.VITE_HOLOCEIVE_OBJECT_ID) await ar.startObjectTracking([env.VITE_HOLOCEIVE_OBJECT_ID]);
if (env.VITE_HOLOCEIVE_COLLECTION_ID) await ar.startObjectTracking(Collection.id(env.VITE_HOLOCEIVE_COLLECTION_ID));
// #endregion

const video = document.querySelector('video') ?? document.body.appendChild(Object.assign(document.createElement('video'), { playsInline: true, muted: true }));
Object.assign(video.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', objectFit: 'cover' });
if (!env.VITE_HOLOCEIVE_IMAGE_TARGET_ID && !env.VITE_HOLOCEIVE_OBJECT_ID && !env.VITE_HOLOCEIVE_COLLECTION_ID) {
  const hint = document.body.appendChild(document.createElement('p'));
  hint.textContent = 'Nothing to track yet: run holoceive init --target <id> or --object <id>, then start the page again.';
  Object.assign(hint.style, { position: 'fixed', inset: '0 0 auto 0', margin: '0', padding: '1em', background: '#000c', color: '#fff', font: '16px sans-serif' });
}
createCameraLoop(video, ar, {
  onFrame: (frame, K) => { setProjection(camera, K, { width: innerWidth, height: innerHeight }); renderer.render(scene, camera); },
});
