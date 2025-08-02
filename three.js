import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const scene = new THREE.Scene();
const renderer = new THREE.WebGLRenderer({ antialias: true });
document.body.appendChild(renderer.domElement);
renderer.setClearColor(0xcccccc, 1);
renderer.shadowMap.enabled = true; //影
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(-2,3,5)
scene.add(camera)
const controls = new OrbitControls(camera, renderer.domElement);
const light = new THREE.AmbientLight(0x999999);
scene.add(light)
// spotlight
const spotLight = new THREE.SpotLight(0xFFFFFF, 2, 100, Math.PI / 8, 1);
spotLight.position.set(10, 20, 10);
spotLight.castShadow = true;
scene.add(spotLight);
//ヘルパー
const sLightShadowHelper = new THREE.CameraHelper(spotLight.shadow.camera);
scene.add(sLightShadowHelper);
//プログレスバー
const container = document.querySelector(".container");
const progressBar = document.querySelector("#progressbar");
const text = document.querySelector(".text");

const loader = new GLTFLoader();
let root
loader.load('Husky.gltf?',
  (gltf) =>{
    container.style.display = "none";
    root = gltf.scene
    //全てのノードに影が必要
    root.traverse(child =>{
       if (child.isMesh) {
        child.castShadow = true;
    }
    scene.add(root);
    root.getObjectByName('Cube_1_0').material.color.set(0x5c3a21)
});
  },
  (xhr)  =>{
    progressBar.value = (xhr.loaded / xhr.total) * 100;
    text.textContent = (xhr.loaded / xhr.total) * 100 + "%";
  },
(error) => {
    console.error(error);
  }
);
//床
const floorGeometry = new THREE.PlaneGeometry(100, 100);
const floorMaterial = new THREE.MeshPhongMaterial({ color: 0xbbbbbb, side:THREE.DoubleSide });
const floor = new THREE.Mesh(floorGeometry, floorMaterial);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true; //影
scene.add(floor);

init();
renderer.setAnimationLoop(animate);
window.addEventListener("resize", init);
function animate() {
  if(root) root.rotation.y += 0.01; //非同期で取得しているので
  renderer.render(scene, camera);
}
function init() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  resizeRendererToDisplaySize(renderer);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
function resizeRendererToDisplaySize(renderer) {
  const canvas = renderer.domElement;
  const pixelRatio = window.devicePixelRatio;
  const width = (canvas.clientWidth * pixelRatio) | 0;
  const height = (canvas.clientHeight * pixelRatio) | 0;
  const needResize = canvas.width !== width || canvas.height !== height;
  if (needResize) {
    renderer.setSize(width, height, false);
  }
  return needResize;
}
