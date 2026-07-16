<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

const navGroups = computed(() => {
  const groups = new Map<string, { title: string; items: Array<{ title: string; path: string }> }>();

  for (const currentRoute of router.getRoutes()) {
    const nav = currentRoute.meta.nav;

    if (!nav) continue;

    const groupTitle = nav.group ?? 'Three.js Manual';
    const group = groups.get(groupTitle) ?? { title: groupTitle, items: [] };

    group.items.push({
      title: nav.title,
      path: currentRoute.path,
    });
    group.items.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'));
    groups.set(groupTitle, group);
  }

  return [...groups.values()];
});
</script>

<template>
  <div class="layout">
    <aside class="sidebar">
      <nav class="nav" aria-label="Three.js 学习目录">
        <h2 class="nav-title">
          <RouterLink class="nav-title-link" to="/">Three.js 学习</RouterLink>
        </h2>

        <section v-for="group in navGroups" :key="group.title" class="nav-group">
          <h3>{{ group.title }}</h3>
          <ul>
            <li v-for="item in group.items" :key="item.path">
              <RouterLink
                class="nav-link"
                :class="{ 'nav-link-active': route.path === item.path }"
                :to="item.path"
              >
                <span>{{ item.title }}</span>
              </RouterLink>
            </li>
          </ul>
        </section>
      </nav>
    </aside>

    <main class="content" aria-label="Three.js demo 主内容">
      <RouterView />
    </main>
  </div>
</template>

<style scoped lang="scss">
.layout {
  display: flex;
  width: 100vw;
  height: 100vh;
}

.sidebar {
  width: 260px;
  min-width: 260px;
  border-right: 1px solid #e5e7eb;
  background: #fafafa;
  padding: 24px 16px;
  overflow-y: auto;
}

.nav {
  position: sticky;
  top: 24px;
}

.nav-title {
  margin: 0 0 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
  font-size: 18px;
  font-weight: 700;
}

.nav-title-link {
  color: #1f6f4a;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}

.nav-group {
  h3 {
    margin: 0 0 8px;
    color: #6b7280;
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
  }

  ul {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
}

.nav-link {
  display: flex;
  align-items: center;
  min-height: 34px;
  padding: 8px 10px;
  border-left: 3px solid transparent;
  border-radius: 6px;
  color: #374151;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  transition:
    background 0.15s,
    border-color 0.15s,
    color 0.15s;

  &:hover {
    background: #edf7f0;
    color: #1f6f4a;
  }
}

.nav-link-active {
  border-left-color: #25b05f;
  background: #e4f6ea;
  color: #17633f;
}

.content {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 100vh;
  overflow: hidden;
}

@media (max-width: 560px) {
  .layout {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
    min-width: 0;
    max-height: 210px;
    padding: 16px;
    border-right: 0;
    border-bottom: 1px solid #e5e7eb;
  }

  .nav {
    position: static;
  }

  .content {
    height: calc(100vh - 210px);
  }
}
</style>
