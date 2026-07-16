import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import CreatingScene from '../views/creating-a-scene.vue';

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
        title: '01 创建一个场景',
        group: 'Three.js Manual',
      },
    },
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});
