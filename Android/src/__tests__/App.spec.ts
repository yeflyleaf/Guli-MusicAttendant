import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '@/App.vue'
import i18n from '@/locales'
import HomeView from '@/views/HomeView.vue'

describe('App', () => {
  it('mounts mobile shell and home view cleanly', async () => {
    const pinia = createPinia()
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: HomeView },
        { path: '/local-music', component: HomeView },
        { path: '/favorites', component: HomeView },
        { path: '/recently-played', component: HomeView },
        { path: '/playlists', component: HomeView },
        { path: '/settings', component: HomeView },
      ],
    })

    await router.push('/')
    await router.isReady()

    const wrapper = mount(App, {
      global: {
        plugins: [pinia, router, i18n],
      },
    })

    expect(wrapper.find('.app-shell').exists()).toBe(true)
    expect(wrapper.find('.bottom-nav').exists()).toBe(true)
  })
})
