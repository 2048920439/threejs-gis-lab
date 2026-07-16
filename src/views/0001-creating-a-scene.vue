<script setup lang="ts">
import { BoxGeometry, Mesh, MeshBasicMaterial } from 'three';
import { ref } from 'vue';
import LessonMeta from '@/components/lesson-meta.vue';
import { useThreeCanvas } from '@/composables/use-three-canvas';

const canvasRef = ref<HTMLCanvasElement | null>(null);

useThreeCanvas(
  canvasRef,
  {
    background: 0xf5f7fb,
    camera: {
      fov: 75,
      near: 0.1,
      far: 1000,
      position: [0, 0, 5],
    },
  },
  ({ onReady, onDispose }) => {
    let cube: Mesh | null = null;

    onReady(({ scene, camera, renderer }) => {
      // Geometry 描述形状本身；BoxGeometry(1, 1, 1) 是边长为 1 的立方体。
      const geometry = new BoxGeometry(1, 1, 1);

      // Material 描述物体表面如何显示。
      // MeshBasicMaterial 不受灯光影响，适合第一课先专注 Scene/Camera/Renderer 的关系。
      const material = new MeshBasicMaterial({ color: 0x25b05f });

      // Mesh = Geometry + Material，是一个真正可以被加入场景并渲染出来的对象。
      cube = new Mesh(geometry, material);
      scene.add(cube);

      renderer.setAnimationLoop(() => {
        if (!cube) return;

        // 每帧稍微改变立方体旋转角度，让静态几何体变成可观察的动画。
        cube.rotation.x += 0.01;
        cube.rotation.y += 0.01;
        renderer.render(scene, camera);
      });
    });

    onDispose(() => {
      cube?.geometry.dispose();

      if (Array.isArray(cube?.material)) {
        cube.material.forEach((material) => material.dispose());
      } else {
        cube?.material.dispose();
      }

      cube = null;
    });
  },
);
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
