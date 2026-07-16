<script setup lang="ts">
import { ref } from 'vue';

defineProps<{
  source: string;
  title: string;
  summary: string;
}>();

const collapsed = ref(false);
</script>

<template>
  <section class="lesson-meta" :class="{ 'lesson-meta-collapsed': collapsed }" aria-label="章节信息">
    <header class="meta-header">
      <div class="title-group">
        <p class="source">{{ source }}</p>
        <h1>{{ title }}</h1>
      </div>

      <button class="toggle-button" type="button" @click="collapsed = !collapsed">
        {{ collapsed ? '展开' : '隐藏' }}
      </button>
    </header>

    <div v-show="!collapsed" class="meta-body">
      <p class="summary">{{ summary }}</p>
      <div class="rich-content">
        <slot />
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.lesson-meta {
  position: absolute;
  right: 24px;
  bottom: 24px;
  z-index: 2;
  width: min(420px, calc(100vw - 48px));
  padding: 18px 20px;
  border: 1px solid rgba(27, 31, 36, 0.12);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 16px 40px rgba(27, 31, 36, 0.12);
  backdrop-filter: blur(10px);
}

.lesson-meta-collapsed {
  width: min(320px, calc(100vw - 48px));
}

.meta-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.title-group {
  min-width: 0;
}

.source {
  margin: 0 0 8px;
  color: #5b6472;
  font-size: 12px;
  overflow-wrap: anywhere;
}

h1 {
  margin: 0;
  font-size: 24px;
  line-height: 1.2;
}

.toggle-button {
  flex: 0 0 auto;
  min-width: 44px;
  min-height: 28px;
  border: 1px solid rgba(27, 31, 36, 0.14);
  border-radius: 6px;
  background: #ffffff;
  color: #374151;
  cursor: pointer;
  font-size: 13px;
  line-height: 1;

  &:hover {
    border-color: rgba(37, 176, 95, 0.5);
    color: #17633f;
  }
}

.meta-body {
  margin-top: 12px;
}

.summary {
  margin: 0;
  color: #3f4752;
  font-size: 14px;
  line-height: 1.55;
}

.rich-content {
  margin-top: 14px;
  color: #3f4752;
  font-size: 14px;
  line-height: 1.55;

  :deep(h2) {
    margin: 0 0 10px;
    color: #1b1f24;
    font-size: 16px;
    line-height: 1.3;
  }

  :deep(ul),
  :deep(ol) {
    display: grid;
    gap: 8px;
    margin: 0;
    padding-left: 18px;
  }

  :deep(code) {
    color: #17633f;
    font-family: "JetBrains Mono", "SFMono-Regular", Consolas, monospace;
    font-size: 13px;
  }

  :deep(strong) {
    color: #1b1f24;
    font-weight: 700;
  }
}

@media (max-width: 760px) {
  .lesson-meta {
    right: 16px;
    bottom: 16px;
    width: calc(100vw - 32px);
    padding: 14px 16px;
  }

  h1 {
    font-size: 20px;
  }
}
</style>
