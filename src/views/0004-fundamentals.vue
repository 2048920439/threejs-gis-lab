<script setup lang="ts">
import LessonMeta from '@/components/lesson-meta.vue'
import { BoxGeometry, DirectionalLight, Mesh, MeshPhongMaterial, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { onMounted, onUnmounted, ref } from 'vue'

const canvasRef = ref<HTMLCanvasElement | null>(null)
let animationFrameId = 0
let disposeScene = () => {}

/**
 * Three.js Manual: 基础
 * https://threejs.org/manual/#zh/fundamentals
 */

onMounted(() => {
  const canvas = canvasRef.value

  if (!canvas) {
    throw new Error('Canvas element was not found.')
  }

  /**
   * WebGLRenderer 负责把 Three.js 的渲染结果绘制到 canvas 上。
   *
   * antialias:
   * 开启抗锯齿，让几何体边缘更平滑。
   *
   * canvas:
   * 明确告诉 Three.js 使用模板里的这个 canvas，而不是让 renderer 自己创建一个 canvas。
   */
  const renderer = new WebGLRenderer({ antialias: true, canvas })

  /**
   * canvas 有两套尺寸：
   *
   * 1. CSS 显示尺寸：由 .scene-canvas { width: 100%; height: 100%; } 决定。
   * 2. 绘图缓冲区尺寸：WebGL 真正渲染的像素尺寸。
   *
   * 如果只设置 CSS 尺寸，不设置 renderer 尺寸，canvas 会用默认 300x150 像素渲染，
   * 再被浏览器拉伸到页面大小，所以画面会发糊。
   *
   * devicePixelRatio 是设备像素比。高分屏下 1 个 CSS 像素可能对应多个物理像素。
   * 限制到 2 是为了在清晰度和性能之间取一个常见平衡。
   */
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  /**
   * 初始化阶段先读取一次 canvas 的显示尺寸。
   * 当前章节只学习最基础的渲染流程，所以这里不处理窗口变化和响应式重算。
   */
  const { clientWidth, clientHeight } = canvas

  /**
   * renderer.setSize(width, height, false)
   *
   * width / height:
   * 设置 WebGL 绘图缓冲区的尺寸，让渲染像素和 canvas 显示尺寸匹配。
   *
   * false:
   * 不让 Three.js 改写 canvas 的 CSS 宽高，页面布局仍由 CSS 控制。
   */
  renderer.setSize(clientWidth, clientHeight, false)

  /**
   * fov 是视野范围(field of view)的缩写，这里指垂直方向 75 度。
   * PerspectiveCamera 的 fov 使用角度，不是弧度。
   *
   * aspect 是画布宽高比。它必须来自 canvas 的实际显示尺寸：
   * canvas.clientWidth / canvas.clientHeight。
   *
   * near 和 far 是近裁剪面和远裁剪面。
   * 小于 near 或大于 far 的物体不会被相机绘制出来。
   */
  const [fov, aspect, near, far] = [75, clientWidth / clientHeight, 0.1, 5]
  const camera = new PerspectiveCamera(fov, aspect, near, far)

  /**
   * 相机默认看向 -Z 方向。
   * 立方体会放在世界坐标原点，所以把相机沿 +Z 移到 z = 2，
   * 让原点处的立方体落在 near=0.1 和 far=5 之间的视锥体内。
   */
  camera.position.set(0, 0, 2)

  /**
   * Scene 是 Three.js 的场景容器。
   * 需要被 Three.js 绘制的对象，都需要直接或间接加入到 scene 中。
   */
  const scene = new Scene()

  /**
   * BoxGeometry 创建一个立方体几何体。
   * 这里只定义形状本身，还没有颜色、纹理等表面信息。
   */
  const [w, h, d] = [1, 1, 1]
  const geometry = new BoxGeometry(w, h, d)

  /**
   * 每个立方体都复用同一个 BoxGeometry。
   * 这样顶点数据只创建一份；每个 Mesh 只负责自己的材质、位置、旋转等状态。
   */
  const makeInstance = (geometry: BoxGeometry, color: number, x: number) => {
    /**
     * MeshPhongMaterial 会受到灯光影响。
     * fundamentals 章节先从 MeshBasicMaterial 开始，随后为了看清 3D 体积，
     * 将材质替换成 MeshPhongMaterial 并加入 DirectionalLight。
     */
    const material = new MeshPhongMaterial({ color })

    /**
     * Mesh = Geometry + Material。
     * 它既知道“形状是什么”，也知道“表面怎么显示”，因此可以被加入场景渲染。
     */
    const cube = new Mesh(geometry, material)

    /**
     * position 是 Object3D 的空间位置。
     * 这里通过 x 轴偏移，把三个立方体横向排开。
     */
    cube.position.x = x
    scene.add(cube)

    return cube
  }

  const cubes = [
    makeInstance(geometry, 0x44aa88, 0),
    makeInstance(geometry, 0x8844aa, -2),
    makeInstance(geometry, 0xaa8844, 2),
  ]

  /**
   * DirectionalLight 是平行光。
   * 它有位置和目标点，默认目标点在原点。这里把光放到左上前方，
   * 让 MeshPhongMaterial 的明暗变化能体现出立方体的体积感。
   */
  const light = new DirectionalLight(0xffffff, 3)
  light.position.set(-1, 2, 4)
  scene.add(light)

  /**
   * render 是当前页面的动画循环。
   *
   * requestAnimationFrame 会把页面加载后经过的毫秒数传入回调。
   * 为了让旋转速度更直观，先把毫秒换算成秒。
   */
  const render = (time: number) => {
    const seconds = time * 0.001

    cubes.forEach((cube, index) => {
      const speed = 1 + index * 0.1
      const rot = seconds * speed

      /**
       * rotation 使用弧度。
       * 同时旋转 x 和 y 轴，可以避免只看到立方体正面的平面效果。
       */
      cube.rotation.set(rot, rot, 0)
    })

    /**
     * renderer.render(scene, camera) 是 Three.js 的核心渲染调用：
     * renderer 根据 camera 看到的范围，把 scene 里的对象绘制到 canvas。
     */
    renderer.render(scene, camera)

    animationFrameId = requestAnimationFrame(render)
  }

  animationFrameId = requestAnimationFrame(render)

  disposeScene = () => {
    cancelAnimationFrame(animationFrameId)
    renderer.dispose()
    geometry.dispose()
    cubes.forEach((cube) => {
      cube.material.dispose()
    })
  }
})

onUnmounted(() => {
  disposeScene()
})
</script>

<template>
  <div class="lesson-page">
    <canvas class="scene-canvas" ref="canvasRef"></canvas>

    <LessonMeta
        source="threejs.org/manual/#zh/fundamentals"
        title="基础"
        summary="本页展示 Three.js 最基础的渲染闭环：canvas、renderer、camera、scene、geometry、material 和 mesh。"
    >
      <h2>本页重点</h2>
      <ul>
        <li><code>renderer.setSize</code> 解决 canvas 被 CSS 拉伸后画面发糊的问题。</li>
        <li><code>camera.aspect</code> 需要和 canvas 宽高比一致，否则画面会变形。</li>
        <li><code>Scene</code> 是渲染对象的容器，<code>Mesh</code> 是几何体和材质的组合。</li>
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
