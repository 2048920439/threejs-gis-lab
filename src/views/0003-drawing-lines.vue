<script setup lang="ts">
import {
  BufferGeometry,
  GridHelper,
  Line,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Vector3,
  type Material,
  type Object3D,
} from 'three';
import { ref } from 'vue';
import LessonMeta from '@/components/lesson-meta.vue';
import { useThreeCanvas, type ThreeCanvasContext } from '@/composables/use-three-canvas';

const canvasRef = ref<HTMLCanvasElement | null>(null);

function disposeObject(object: Object3D) {
  if ('geometry' in object && object.geometry instanceof BufferGeometry) {
    object.geometry.dispose();
  }

  if ('material' in object) {
    const material = object.material as Material | Material[];

    if (Array.isArray(material)) {
      material.forEach((item) => item.dispose());
    } else {
      material.dispose();
    }
  }
}

function render(context: ThreeCanvasContext) {
  context.renderer.render(context.scene, context.camera);
}

useThreeCanvas(
  canvasRef,
  {
    background: 0xf5f7fb,
    camera: {
      fov: 45,
      near: 0.1,
      far: 100,
      position: [0, 0, 9],
    },
  },
  ({ onReady, onResize, onDispose }) => {
    const disposableObjects: Object3D[] = [];

    onReady((context) => {
      const { scene } = context;

      // manual 的核心路径：用 Vector3 描述线条经过的点。
      // Line 会按数组顺序把这些点连接成一条连续折线。
      const points = [
        new Vector3(-3, 0, 0),
        new Vector3(-1.5, 1.6, 0),
        new Vector3(0, -0.35, 0),
        new Vector3(1.5, 1.25, 0),
        new Vector3(3, 0, 0),
      ];

      // BufferGeometry 是现代 Three.js 推荐的几何数据容器。
      // setFromPoints 会把 Vector3[] 转成 position attribute，供 GPU 绘制。
      const lineGeometry = new BufferGeometry().setFromPoints(points);

      // LineBasicMaterial 是最直接的线条材质。
      // 注意：大多数 WebGL 平台不会可靠支持 linewidth，因此线宽通常保持为 1。
      const lineMaterial = new LineBasicMaterial({ color: 0x1f6f4a });
      const line = new Line(lineGeometry, lineMaterial);
      line.position.y = 1.7;
      scene.add(line);
      disposableObjects.push(line);

      // LineLoop 会在最后一个点和第一个点之间自动补一段线，适合闭合轮廓。
      const loopGeometry = new BufferGeometry().setFromPoints([
        new Vector3(-1.2, -0.35, 0),
        new Vector3(0, 0.8, 0),
        new Vector3(1.2, -0.35, 0),
      ]);
      const loop = new LineLoop(loopGeometry, new LineBasicMaterial({ color: 0x2563eb }));
      scene.add(loop);
      disposableObjects.push(loop);

      // LineSegments 把点两两配对成独立线段：0-1、2-3、4-5。
      // 它不会把所有点连成连续路径，适合坐标轴、刻度或大量独立短线。
      const segmentGeometry = new BufferGeometry().setFromPoints([
        new Vector3(-2.6, -1.7, 0),
        new Vector3(-1.6, -2.5, 0),
        new Vector3(-0.5, -1.7, 0),
        new Vector3(0.5, -2.5, 0),
        new Vector3(1.6, -1.7, 0),
        new Vector3(2.6, -2.5, 0),
      ]);
      const segments = new LineSegments(
        segmentGeometry,
        new LineBasicMaterial({ color: 0x8b5cf6 }),
      );
      scene.add(segments);
      disposableObjects.push(segments);

      const grid = new GridHelper(7, 7, 0xd1d5db, 0xe5e7eb);
      grid.rotation.x = Math.PI / 2;
      grid.position.z = -0.02;
      scene.add(grid);
      disposableObjects.push(grid);

      render(context);
    });

    onResize(render);

    onDispose(() => {
      disposableObjects.forEach(disposeObject);
      disposableObjects.length = 0;
    });
  },
);
</script>

<template>
  <div class="lesson-page">
    <canvas ref="canvasRef" class="scene-canvas"></canvas>

    <LessonMeta
      source="threejs.org/manual/#zh/drawing-lines"
      title="画线"
      summary="本章学习用点数组创建 BufferGeometry，再通过 LineBasicMaterial 和 Line 把点连接成线。"
    >
      <h2>本页重点</h2>
      <ul>
        <li><code>Vector3</code> 描述线条经过的每个 3D 点。</li>
        <li><code>BufferGeometry.setFromPoints</code> 把点数组转换成几何数据。</li>
        <li><code>Line</code> 会按顺序连接所有点，形成连续折线。</li>
        <li><code>LineLoop</code> 会自动闭合路径，<code>LineSegments</code> 会两两成段。</li>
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
