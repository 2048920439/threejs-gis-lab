import {
  Color,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
  type WebGLRendererParameters,
} from 'three';
import { onBeforeUnmount, onMounted, type Ref } from 'vue';

export interface ThreeCanvasContext {
  canvas: HTMLCanvasElement;
  scene: Scene;
  camera: PerspectiveCamera;
  renderer: WebGLRenderer;
}

export interface ThreeCanvasConfig {
  background?: Color | number | string;
  camera?: {
    fov?: number;
    near?: number;
    far?: number;
    position?: [number, number, number];
  };
  renderer?: Omit<WebGLRendererParameters, 'canvas'>;
}

type ThreeCanvasLifecycle = (context: ThreeCanvasContext) => void;

interface ThreeCanvasSetupApi {
  onReady: (callback: ThreeCanvasLifecycle) => void;
  onResize: (callback: ThreeCanvasLifecycle) => void;
  onDispose: (callback: ThreeCanvasLifecycle) => void;
}

export function useThreeCanvas(
  canvasRef: Ref<HTMLCanvasElement | null>,
  config: ThreeCanvasConfig = {},
  setup?: (api: ThreeCanvasSetupApi) => void,
) {
  const readyCallbacks: ThreeCanvasLifecycle[] = [];
  const resizeCallbacks: ThreeCanvasLifecycle[] = [];
  const disposeCallbacks: ThreeCanvasLifecycle[] = [];

  let context: ThreeCanvasContext | null = null;
  let resizeObserver: ResizeObserver | null = null;

  setup?.({
    onReady(callback) {
      readyCallbacks.push(callback);
    },
    onResize(callback) {
      resizeCallbacks.push(callback);
    },
    onDispose(callback) {
      disposeCallbacks.push(callback);
    },
  });

  const resize = () => {
    const currentContext = context;

    if (!currentContext) return;

    const { canvas, camera, renderer } = currentContext;
    const { clientWidth, clientHeight } = canvas;

    if (clientWidth === 0 || clientHeight === 0) return;

    // canvas 的 CSS 尺寸变化后，相机的宽高比也必须同步变化。
    // 如果只更新 renderer 尺寸而不更新 camera.aspect，最终画面会被横向或纵向拉伸。
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();

    // setSize(width, height, false) 只更新 WebGL 绘图缓冲区，不改写 canvas 的 CSS 尺寸。
    // 这样 canvas 的展示尺寸仍完全交给 Vue 页面布局和 CSS 控制。
    renderer.setSize(clientWidth, clientHeight, false);
    resizeCallbacks.forEach((callback) => callback(currentContext));
  };

  onMounted(() => {
    const canvas = canvasRef.value;

    if (!canvas) {
      throw new Error('Canvas element was not found.');
    }

    // Scene 是 Three.js 的根容器。每个 demo 的 Mesh、Light、Helper、Group 等对象
    // 都会直接或间接加入这个 scene，renderer.render(scene, camera) 时才会被遍历绘制。
    const scene = new Scene();

    if (config.background !== undefined) {
      // scene.background 设置的是 WebGL 画布背景色，不是页面 CSS 背景。
      // 这里同时支持传入 Color、十六进制数字和 CSS 颜色字符串，方便 demo 页面按需指定。
      scene.background =
        config.background instanceof Color ? config.background : new Color(config.background);
    }

    // PerspectiveCamera 使用透视投影，近大远小，最适合入门阶段模拟人眼观察 3D 场景。
    // aspect 初始给 1，真实宽高比会在 resize() 中根据 canvas 实际尺寸更新。
    const camera = new PerspectiveCamera(
      config.camera?.fov ?? 75,
      1,
      config.camera?.near ?? 0.1,
      config.camera?.far ?? 1000,
    );

    // Three.js 相机默认在原点并朝 -Z 方向看。
    // 大多数基础 demo 会把物体放在原点，所以默认把相机沿 Z 轴后移。
    camera.position.set(...(config.camera?.position ?? [0, 0, 5]));

    // WebGLRenderer 负责把 scene + camera 的渲染结果写入 canvas。
    // antialias 默认开启，减少几何边缘锯齿；页面仍可通过 config.renderer 覆盖。
    const renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      ...config.renderer,
    });

    // 高分屏上 devicePixelRatio 可能很高，直接使用会让渲染像素量暴涨。
    // 入门 demo 限制到 2，通常能保持清晰度和性能的平衡。
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const currentContext: ThreeCanvasContext = {
      canvas,
      scene,
      camera,
      renderer,
    };
    context = currentContext;

    // onReady 先执行，让 demo 能先创建额外 renderer、DOM layer 或 Three.js 对象。
    // 随后的 resize() 才会触发 onResize，避免 resize 回调早于 demo 初始化。
    readyCallbacks.forEach((callback) => callback(currentContext));

    // 监听 canvas 自身尺寸比监听 window resize 更可靠。
    // 侧边栏宽度变化、路由页面布局变化、父容器尺寸变化都能触发重新适配。
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
  });

  onBeforeUnmount(() => {
    resizeObserver?.disconnect();
    resizeObserver = null;

    const currentContext = context;

    if (currentContext) {
      disposeCallbacks.forEach((callback) => callback(currentContext));

      // hook 不负责创建动画循环，但页面可能通过 context.renderer.setAnimationLoop()
      // 启动自己的循环；卸载时统一置空，避免路由切换后旧 demo 继续渲染。
      currentContext.renderer.setAnimationLoop(null);

      // dispose() 释放 renderer 持有的 WebGL 资源。
      // 具体几何体、材质、纹理通常由 demo 在 onDispose 中按自己创建的对象清理。
      currentContext.renderer.dispose();
    }

    context = null;
  });

  return {
    getContext: () => context,
    resize,
  };
}
