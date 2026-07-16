<script setup lang="ts">
import {
  CanvasTexture,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  type Object3D,
} from 'three';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { ref } from 'vue';
import LessonMeta from '@/components/lesson-meta.vue';
import { useThreeCanvas } from '@/composables/use-three-canvas';
import helvetikerFontData from '@/assets/fonts/helvetiker_regular.typeface.json';

const pageRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);

function createTextTexture(
  text: string,
  options: {
    width?: number;
    height?: number;
    font?: string;
    textColor?: string;
    background?: string;
    border?: string;
  } = {},
) {
  const {
    width = 640,
    height = 220,
    font = '700 56px Arial',
    textColor = '#163c2a',
    background = 'rgba(255,255,255,0.9)',
    border = '#25b05f',
  } = options;
  const textCanvas = document.createElement('canvas');
  textCanvas.width = width;
  textCanvas.height = height;

  const context = textCanvas.getContext('2d');

  if (!context) {
    throw new Error('Canvas 2D context was not found.');
  }

  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = border;
  context.lineWidth = 10;
  context.strokeRect(5, 5, width - 10, height - 10);
  context.fillStyle = textColor;
  context.font = font;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, width / 2, height / 2);

  const texture = new CanvasTexture(textCanvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;

  return texture;
}

function disposeObject(object: Object3D) {
  if (object instanceof Mesh) {
    object.geometry.dispose();

    if (Array.isArray(object.material)) {
      object.material.forEach((material) => material.dispose());
    } else {
      object.material.dispose();
    }
  }

  if (object instanceof Sprite) {
    object.material.dispose();
  }
}

useThreeCanvas(
  canvasRef,
  {
    background: 0xf5f7fb,
    camera: {
      fov: 50,
      near: 0.1,
      far: 100,
      position: [0, 0.4, 8],
    },
  },
  ({ onReady, onResize, onDispose }) => {
    let labelRenderer: CSS2DRenderer | null = null;
    let geometryText: Mesh | null = null;
    const disposableObjects: Object3D[] = [];
    const disposableTextures: CanvasTexture[] = [];

    onReady(({ canvas }) => {
      const page = pageRef.value;

      if (!page) {
        throw new Error('Text demo container was not found.');
      }

      labelRenderer = new CSS2DRenderer();
      labelRenderer.domElement.className = 'css2d-layer';
      page.appendChild(labelRenderer.domElement);
      labelRenderer.setSize(canvas.clientWidth, canvas.clientHeight);
    });

    onReady(({ scene }) => {
      // 方式 1：DOM + CSS 文本。
      // 这种文字不属于 WebGL 画面，而是覆盖在 canvas 上的 HTML，适合 UI 标签和交互控件。
      const htmlLabel = document.createElement('div');
      htmlLabel.className = 'html-text-label';
      htmlLabel.textContent = 'DOM/CSS Text';
      const htmlTextObject = new CSS2DObject(htmlLabel);
      htmlTextObject.position.set(-2.8, 2.1, 0);
      scene.add(htmlTextObject);
    });

    onReady(({ scene }) => {
      // 方式 2：CanvasTexture 文本。
      // 先用 Canvas 2D API 写字，再把 canvas 转成 texture 贴到 Sprite 上。
      const canvasTextTexture = createTextTexture('CanvasTexture');
      const canvasText = new Sprite(
        new SpriteMaterial({
          map: canvasTextTexture,
          transparent: true,
        }),
      );
      canvasText.position.set(2.2, 1.15, 0);
      canvasText.scale.set(2.9, 1, 1);
      scene.add(canvasText);
      disposableObjects.push(canvasText);
      disposableTextures.push(canvasTextTexture);
    });

    onReady(({ scene }) => {
      // 方式 3：TextGeometry 3D 文本。
      // FontLoader 读取 typeface.json 字体数据，TextGeometry 把文字轮廓转成真正的几何体。
      const font = new FontLoader().parse(helvetikerFontData);
      const textGeometry = new TextGeometry('TextGeometry', {
        font,
        size: 0.42,
        depth: 0.08,
        curveSegments: 12,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.01,
        bevelSegments: 2,
      });
      textGeometry.center();
      geometryText = new Mesh(
        textGeometry,
        new MeshBasicMaterial({
          color: 0x1f6f4a,
        }),
      );
      geometryText.position.set(0, -0.5, 0);
      scene.add(geometryText);
      disposableObjects.push(geometryText);
    });

    onReady(({ scene }) => {
      // 方式 4：BMFont/SDF 思路。
      // manual 中这类方案通常借助第三方库完成；这里用一张“字体图集风格”的纹理平面
      // 表达核心概念：文字来自预生成贴图/距离场，而不是每次动态生成几何体。
      const atlasTexture = createTextTexture('BMFont / SDF', {
        font: '700 48px Arial',
        textColor: '#4a2f75',
        background: 'rgba(248,246,255,0.95)',
        border: '#8b5cf6',
      });
      const atlasPlane = new Mesh(
        new PlaneGeometry(2.7, 0.92),
        new MeshBasicMaterial({
          map: atlasTexture,
          transparent: true,
          side: DoubleSide,
        }),
      );
      atlasPlane.position.set(0, -2, 0);
      scene.add(atlasPlane);
      disposableObjects.push(atlasPlane);
      disposableTextures.push(atlasTexture);
    });

    onReady(({ scene, camera, renderer }) => {
      renderer.setAnimationLoop(() => {
        if (geometryText) {
          geometryText.rotation.y = Math.sin(performance.now() * 0.001) * 0.22;
        }

        renderer.render(scene, camera);
        labelRenderer?.render(scene, camera);
      });
    });

    onResize(({ canvas }) => {
      labelRenderer?.setSize(canvas.clientWidth, canvas.clientHeight);
    });

    onDispose(() => {
      labelRenderer?.domElement.remove();
      labelRenderer = null;

      disposableObjects.forEach(disposeObject);
      disposableObjects.length = 0;
      disposableTextures.forEach((texture) => texture.dispose());
      disposableTextures.length = 0;
      geometryText = null;
    });
  },
);
</script>

<template>
  <div ref="pageRef" class="lesson-page">
    <canvas ref="canvasRef" class="scene-canvas"></canvas>

    <LessonMeta
      source="threejs.org/manual/#zh/creating-text"
      title="创建文字"
      summary="这一章比较 Three.js 中常见的文字创建方式：HTML/CSS、CanvasTexture、TextGeometry，以及 BMFont/SDF 字体图集思路。"
    >
      <h2>本页重点</h2>
      <ul>
        <li><strong>DOM/CSS</strong>：适合界面标签，不进入 WebGL 渲染管线。</li>
        <li><strong>CanvasTexture</strong>：把 Canvas 2D 文字贴到 Sprite 或 Mesh 上。</li>
        <li><strong>TextGeometry</strong>：用字体轮廓生成真正的 3D 几何体。</li>
        <li><strong>BMFont/SDF</strong>：适合大量文字，通常需要第三方字体图集工具链。</li>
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

:deep(.css2d-layer) {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

:deep(.html-text-label) {
  padding: 9px 13px;
  border: 1px solid rgba(27, 31, 36, 0.16);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 10px 30px rgba(27, 31, 36, 0.12);
  color: #17633f;
  font-size: 16px;
  font-weight: 700;
  white-space: nowrap;
}
</style>
