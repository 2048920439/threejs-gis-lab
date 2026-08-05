import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import CreatingScene from '@/views/0001-creating-a-scene.vue';
import CreatingText from '@/views/0002-creating-text.vue';
import DrawingLines from '@/views/0003-drawing-lines.vue';
import Fundamentals from '@/views/0004-fundamentals.vue';
import Responsive from '@/views/0005-responsive.vue';

declare module 'vue-router' {
  interface RouteMeta {
    nav?: {
      title: string;
      group?: string;
    };
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/creating-a-scene',
  },
  {
    path: '/creating-a-scene',
    name: 'creating-a-scene',
    component: CreatingScene,
    meta: {
      nav: {
        title: '0001 创建一个场景',
        group: 'Three.js Manual',
      },
    },
  },
  {
    path: '/creating-text',
    name: 'creating-text',
    component: CreatingText,
    meta: {
      nav: {
        title: '0002 创建文字',
        group: 'Three.js Manual',
      },
    },
  },
  {
    path: '/drawing-lines',
    name: 'drawing-lines',
    component: DrawingLines,
    meta: {
      nav: {
        title: '0003 画线',
        group: 'Three.js Manual',
      },
    },
  },
  {
    path: '/fundamentals',
    name: 'fundamentals',
    component: Fundamentals,
    meta: {
      nav: {
        title: '0004 基础',
        group: 'Three.js Manual',
      },
    },
  },
  {
    path: '/responsive',
    name: 'responsive',
    component: Responsive,
    meta: {
      nav: {
        title: '0005 响应式设计',
        group: 'Three.js Manual',
      },
    },
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});
