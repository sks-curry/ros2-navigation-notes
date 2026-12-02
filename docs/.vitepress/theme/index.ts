import DefaultTheme from 'vitepress/theme'
import { useRoute } from 'vitepress'
import { nextTick, onMounted, onUnmounted, watch } from 'vue'
import mediumZoom from 'medium-zoom'
import Layout from './Layout.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout,
  setup() {
    const route = useRoute()
    let zoom: ReturnType<typeof mediumZoom>
    async function bindImages() {
      await nextTick()
      zoom?.detach()
      zoom = mediumZoom('.vp-doc img:not(a img)', {
        margin: 20,
        background: 'var(--vp-c-bg)'
      })
    }
    onMounted(bindImages)
    watch(() => route.path, bindImages, { flush: 'post' })
    onUnmounted(() => zoom?.detach())
  }
}
