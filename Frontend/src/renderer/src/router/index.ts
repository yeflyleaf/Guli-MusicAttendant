/**
 * Vue Router 配置
 */
import { i18n } from '@/locales'
import {
  createRouter,
  createWebHashHistory,
  type RouteLocationNormalizedLoaded,
  type RouteRecordRaw
} from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { titleKey: 'nav.home' }
  },
  {
    path: '/local-music',
    name: 'LocalMusic',
    component: () => import('@/views/LocalMusic.vue'),
    meta: { titleKey: 'nav.localMusic' }
  },
  {
    path: '/favorites',
    name: 'Favorites',
    component: () => import('@/views/Favorites.vue'),
    meta: { titleKey: 'nav.favorites' }
  },
  {
    path: '/recently-played',
    name: 'RecentlyPlayed',
    component: () => import('@/views/RecentlyPlayed.vue'),
    meta: { titleKey: 'nav.recentlyPlayed' }
  },
  {
    path: '/playlists',
    name: 'Playlists',
    component: () => import('@/views/Playlists.vue'),
    meta: { titleKey: 'nav.playlists' }
  },
  {
    path: '/playlist/:id',
    name: 'PlaylistDetail',
    component: () => import('@/views/PlaylistDetail.vue'),
    meta: { titleKey: 'playlist.detailTitle' }
  },
  {
    path: '/lyrics',
    name: 'Lyrics',
    component: () => import('@/views/Lyrics.vue'),
    meta: { titleKey: 'nav.lyrics' }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/Settings.vue'),
    meta: { titleKey: 'nav.settings' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

/**
 * 根据当前路由与语言同步窗口和文档标题
 */
export function updateDocumentTitle(to: RouteLocationNormalizedLoaded = router.currentRoute.value) {
  const titleKey = to.meta?.titleKey as string | undefined
  const appName = i18n.global.t('settings.about.appName')
  const pageTitle = titleKey ? i18n.global.t(titleKey) : ''
  const fullTitle = pageTitle ? `${pageTitle} - ${appName}` : appName
  document.title = fullTitle
  window.electron?.window?.setTitle(fullTitle)
}

// 路由守卫：更新窗口标题
router.beforeEach((to, _from, next) => {
  updateDocumentTitle(to)
  next()
})

export default router
