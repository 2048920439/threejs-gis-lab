<script setup lang="ts">
import * as THREE from 'three';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import LessonMeta from '../components/lesson-meta.vue';

const canvasRef = ref<HTMLCanvasElement | null>(null);

let renderer: THREE.WebGLRenderer | null = null;
let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  const canvas = canvasRef.value;

  if (!canvas) {
    throw new Error('Canvas element was not found.');
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf5f7fb);

  const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
  camera.position.z = 5;

  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshBasicMaterial({ color: 0x25b05f });
  const cube = new THREE.Mesh(geometry, material);
  scene.add(cube);

  const resizeRenderer = () => {
    const { clientWidth, clientHeight } = canvas;

    if (clientWidth === 0 || clientHeight === 0 || !renderer) return;

    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight, false);
  };

  resizeObserver = new ResizeObserver(resizeRenderer);
  resizeObserver.observe(canvas);
  resizeRenderer();

  renderer.setAnimationLoop(() => {
    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;

    renderer?.render(scene, camera);
  });
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;

  renderer?.setAnimationLoop(null);
  renderer?.dispose();
  renderer = null;
});
</script>

<template>
  <div class="lesson-page">
    <canvas ref="canvasRef" class="scene-canvas"></canvas>

    <LessonMeta
      source="threejs.org/manual/#zh/creating-a-scene"
      title="创建一个场景"
      summary="本章先搭出 Scene、Camera、Renderer 和 Mesh 的最小运行骨架。"
    >
      <h2>本页重点</h2>
      <ul>
        <li><code>Scene</code> 是所有可渲染对象的容器。</li>
        <li><code>PerspectiveCamera</code> 决定观察位置、视野和宽高比。</li>
        <li><code>WebGLRenderer</code> 把场景和相机渲染到 canvas。</li>
        <li><code>Mesh</code> 由几何体和材质组成，这里用绿色立方体做最小示例。</li>
      </ul>
    </LessonMeta>
  </div>
</template>

<style scoped lang="scss">
.lesson-page {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.scene-canvas {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
