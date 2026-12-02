<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import { onMounted, onUnmounted, ref } from 'vue'

const { frontmatter } = useData()
const progress = ref(0)
const showTop = ref(false)
let observer: ResizeObserver | undefined
function measure() {
  const distance = document.documentElement.scrollHeight - window.innerHeight
  progress.value = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0
  showTop.value = window.scrollY > window.innerHeight
}
function toTop() {
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}
onMounted(() => {
  measure()
  observer = new ResizeObserver(measure)
  observer.observe(document.body)
  window.addEventListener('scroll', measure, { passive: true })
  window.addEventListener('resize', measure)
})
onUnmounted(() => {
  observer?.disconnect()
  window.removeEventListener('scroll', measure)
  window.removeEventListener('resize', measure)
})
</script>

<template>
  <DefaultTheme.Layout>
    <template #layout-bottom>
      <template v-if="(frontmatter.layout ?? 'doc') === 'doc'">
        <div class="reading-progress" aria-hidden="true" :style="{ transform: 'scaleX(' + progress + ')' }" />
        <button v-if="showTop" class="back-to-top" aria-label="回到顶部" title="回到顶部" @click="toTop">↑</button>
      </template>
    </template>
  </DefaultTheme.Layout>
</template>
