<script setup lang="ts">
import {
  BoxGeometry,
  Color,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import LessonMeta from '../components/lesson-meta.vue';

const canvasRef = ref<HTMLCanvasElement | null>(null);

let renderer: WebGLRenderer | null = null;
let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  const canvas = canvasRef.value;

  if (!canvas) {
    throw new Error('Canvas element was not found.');
  }

  // Scene 是 Three.js 的根容器。后续创建的相机、灯光、网格、辅助线等对象，
  // 都需要放进这个场景或被场景中的对象间接引用，renderer 才知道要渲染什么。
  const scene = new Scene();
  scene.background = new Color(0xf5f7fb);

  // PerspectiveCamera 模拟人眼/真实相机的透视效果。
  // 参数依次是：垂直视野角度、宽高比、近裁剪面、远裁剪面。
  // 宽高比先给 1，真实值会在 resizeRenderer 中按 canvas 尺寸更新。
  const camera = new PerspectiveCamera(75, 1, 0.1, 1000);

  // Three.js 默认相机位于原点并看向 -Z 方向。
  // 立方体也放在原点，所以需要把相机沿 Z 轴后移，才看得到物体。
  camera.position.z = 5;

  // WebGLRenderer 负责把 scene + camera 的计算结果绘制到 canvas。
  // antialias 开启抗锯齿，让几何体边缘在学习 demo 中更清晰。
  renderer = new WebGLRenderer({
    canvas,
    antialias: true,
  });

  // 限制最大像素比，避免高分屏上渲染过多像素导致性能浪费。
  // 对入门 demo 来说，devicePixelRatio 超过 2 的收益通常不明显。
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Geometry 描述形状本身；BoxGeometry(1, 1, 1) 是边长为 1 的立方体。
  const geometry = new BoxGeometry(1, 1, 1);

  // Material 描述物体表面如何显示。
  // MeshBasicMaterial 不受灯光影响，适合第一课先专注 Scene/Camera/Renderer 的关系。
  const material = new MeshBasicMaterial({ color: 0x25b05f });

  // Mesh = Geometry + Material，是一个真正可以被加入场景并渲染出来的对象。
  const cube = new Mesh(geometry, material);
  scene.add(cube);

  const resizeRenderer = () => {
    const { clientWidth, clientHeight } = canvas;

    if (clientWidth === 0 || clientHeight === 0 || !renderer) return;

    // canvas 显示尺寸变化后，相机宽高比也必须同步更新；
    // 否则画面会被拉伸，立方体比例看起来不正确。
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();

    // 第三个参数 false 表示只更新绘图缓冲区尺寸，不让 renderer 改写 canvas 的 CSS 尺寸。
    // CSS 仍由页面布局控制，这样侧边栏和响应式布局不会被 Three.js 打乱。
    renderer.setSize(clientWidth, clientHeight, false);
  };

  // 使用 ResizeObserver 监听 canvas 自身尺寸，比只监听 window resize 更准确；
  // 以后侧边栏宽度、布局容器或路由页面变化时，canvas 都能自动适配。
  resizeObserver = new ResizeObserver(resizeRenderer);
  resizeObserver.observe(canvas);
  resizeRenderer();

  // setAnimationLoop 是 Three.js 推荐的动画入口，普通浏览器中类似 requestAnimationFrame。
  // 未来进入 WebXR/VR 场景时，它也能交给对应设备的刷新节奏驱动。
  renderer.setAnimationLoop(() => {
    // 每帧稍微改变立方体旋转角度，让静态几何体变成可观察的动画。
    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;

    // render 是真正绘制的一步：用当前 camera 观察 scene，并输出到 renderer 绑定的 canvas。
    renderer?.render(scene, camera);
  });
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;

  // 页面卸载时停止动画循环并释放 renderer 持有的 WebGL 资源。
  // 这能避免路由切换后旧 canvas 继续占用 GPU 上下文。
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
