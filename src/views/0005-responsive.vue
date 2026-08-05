<script setup lang="ts">
import LessonMeta from '@/components/lesson-meta.vue'
import { BoxGeometry, DirectionalLight, Mesh, MeshPhongMaterial, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { onMounted, onUnmounted, ref } from 'vue'

const canvasRef = ref<HTMLCanvasElement | null>(null)
let animationFrameId = 0
let disposeScene = () => {}

onMounted(() => {
  const canvas = canvasRef.value

  if (!canvas) {
    throw new Error('Canvas element was not found.')
  }


  const renderer = new WebGLRenderer({ antialias: true, canvas })

  const { clientWidth, clientHeight } = canvas

  renderer.setSize(clientWidth, clientHeight, false)

  const [fov, aspect, near, far] = [75, clientWidth / clientHeight, 0.1, 5]
  const camera = new PerspectiveCamera(fov, aspect, near, far)

  camera.position.set(0, 0, 2)

  const scene = new Scene()

  const [w, h, d] = [1, 1, 1]
  const geometry = new BoxGeometry(w, h, d)

  const material = new MeshPhongMaterial({ color: 0x44aa88 })
  const cube = new Mesh(geometry, material)
  scene.add(cube)

  const light = new DirectionalLight(0xffffff, 3)
  light.position.set(-1, 2, 4)
  scene.add(light)

  function resizeRendererToDisplaySize(renderer: WebGLRenderer) {
    const canvas = renderer.domElement

    // 根据设备像素比调整 canvas 大小
    const pixelRatio = window.devicePixelRatio;
    const width = Math.floor( canvas.clientWidth * pixelRatio );
    const height = Math.floor( canvas.clientHeight * pixelRatio );

    const needResize = canvas.width !== width || canvas.height !== height
    if (needResize) renderer.setSize(width, height, false)
    
    return needResize
  }

  const render = (time: number) => {
    /**
     * 调整 canvas 大小
     */
    if(resizeRendererToDisplaySize(renderer)){
      const { clientWidth, clientHeight } = canvas
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
    }

    const seconds = time * 0.001

    cube.rotation.set(seconds, seconds, 0)

    renderer.render(scene, camera)

    animationFrameId = requestAnimationFrame(render)
  }

  animationFrameId = requestAnimationFrame(render)

  disposeScene = () => {
    cancelAnimationFrame(animationFrameId)
    renderer.dispose()
    geometry.dispose()
    material.dispose()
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
        source="threejs.org/manual/#zh/responsive"
        title="响应式设计"
        summary="本页展示 Three.js 响应式渲染的关键流程：由 CSS 控制 canvas 显示尺寸，再按需同步绘图缓冲区和相机宽高比。"
    >
      <h2>本页重点</h2>
      <ul>
        <li>使用 CSS 决定 <code>canvas</code> 在页面中的显示尺寸。</li>
        <li><code>resizeRendererToDisplaySize</code> 只在尺寸变化时调用 <code>renderer.setSize</code>。</li>
        <li>尺寸变化后同步 <code>camera.aspect</code> 并调用 <code>camera.updateProjectionMatrix()</code>。</li>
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
