<template>
  <div
    class="cover-flow-wrap"
    :class="{ 'is-light': isLight, 'is-rtl': isRtl }"
  >
    <div
      ref="scrollerRef"
      class="cover-flow-scroller"
      @scroll.passive="scheduleUpdate"
    >
      <div
        v-for="({ song, coverUrl }, idx) in flowItems"
        :key="song.id"
        :ref="(el) => setSlotRef(el, idx)"
        class="flow-slot"
        @click="onSlotClick(song, idx)"
      >
        <div
          class="flow-card"
          :class="{ focused: idx === focusedIndex }"
          :style="cardStyles[idx]"
        >
          <div
            class="flow-vinyl-disc"
            :class="{
              extended: idx === focusedIndex,
              spinning:
                song.id === currentSongId &&
                isPlaying &&
                (isActive ?? true) &&
                !isLowMemoryMode &&
                !isMainScrolling,
            }"
            aria-hidden="true"
          ></div>

          <div class="flow-sleeve">
            <img
              v-if="coverUrl"
              :src="coverUrl"
              :alt="song.title"
              loading="lazy"
              decoding="async"
              width="130"
              height="130"
            />
            <Music2 v-else :size="30" class="cover-fallback" />

            <button
              type="button"
              class="flow-fav-chip"
              :class="{ active: favoriteIds.has(song.id) }"
              :aria-label="
                favoriteIds.has(song.id)
                  ? $t('favoriteMusic.removeFromFavorites')
                  : $t('favoriteMusic.addToFavorites')
              "
              @click.stop="emit('toggleFavorite', song.id)"
            >
              <Star :size="11" :fill="favoriteIds.has(song.id) ? 'currentColor' : 'none'" />
            </button>

            <button
              type="button"
              class="flow-more-btn"
              :aria-label="$t('common.moreActions')"
              @click.stop="emit('more', song)"
            >
              <MoreVertical :size="13" />
            </button>

            <span class="flow-play-dot">
              <Play :size="12" class="play-nudge" />
            </span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="focusedSong" class="flow-spotlight-caption">
      <div class="caption-title truncate">{{ focusedSong.title }}</div>
      <div class="caption-artist truncate">{{ formatArtist(focusedSong.artist, $t) }}</div>
      <div v-if="dotCount > 1" class="flow-dots" aria-hidden="true">
        <span
          v-for="dotIdx in dotCount"
          :key="dotIdx"
          class="flow-dot"
          :class="{ active: dotIdx - 1 === activeDotIndex }"
        ></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { MoreVertical, Music2, Play, Star } from 'lucide-vue-next'
import { computed, nextTick, onMounted, onUnmounted, ref, watch, type ComponentPublicInstance } from 'vue'
import { isLowMemoryMode } from '@/composables/useMemoryOptimization'
import { isMainScrolling } from '@/composables/useScrollState'
import { resolveCoverUrl } from '@/services/media-url'
import type { Music } from '@/types/music'
import { formatArtist } from '@/utils/format'

const props = defineProps<{
  songs: Music[]
  currentSongId: number | null
  isPlaying: boolean
  isActive?: boolean
  favoriteIds: Set<number>
  isLight: boolean
  isRtl: boolean
}>()

const emit = defineEmits<{
  play: [song: Music]
  toggleFavorite: [songId: number]
  more: [song: Music]
}>()

const scrollerRef = ref<HTMLElement | null>(null)
const slotRefs = ref<Array<HTMLElement | null>>([])
const focusedIndex = ref(0)
const cardStyles = ref<Array<Record<string, string>>>([])
let rafId: number | null = null

const setSlotRef = (el: Element | ComponentPublicInstance | null, idx: number) => {
  slotRefs.value[idx] = el instanceof HTMLElement ? el : null
}

const flowItems = computed(() =>
  props.songs.map((song) => ({
    song,
    coverUrl: resolveCoverUrl(song.cover_path),
  })),
)

const focusedSong = computed(() => props.songs[focusedIndex.value] ?? props.songs[0] ?? null)

const dotCount = computed(() => Math.min(props.songs.length, 8))

const activeDotIndex = computed(() => {
  if (props.songs.length <= 8) return focusedIndex.value
  return Math.min(7, Math.round((focusedIndex.value / Math.max(1, props.songs.length - 1)) * 7))
})

const buildStyleFromDelta = (delta: number): Record<string, string> => {
  const absDelta = Math.abs(delta)
  const arcDropY = Math.min(24, absDelta * 13)
  const rotY = Math.max(-40, Math.min(40, delta * -25))
  const scale = Math.max(0.78, 1 - absDelta * 0.14)
  const opacity = Math.max(0.52, 1 - absDelta * 0.24)
  const zIndex = String(Math.max(1, 20 - Math.round(absDelta * 5)))
  return {
    transform: `translate3d(0, ${arcDropY.toFixed(1)}px, 0) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
    opacity: opacity.toFixed(2),
    zIndex,
  }
}

const updateTransforms = () => {
  rafId = null
  const scroller = scrollerRef.value
  const total = props.songs.length
  if (total === 0) {
    cardStyles.value = []
    return
  }

  const scrollerRect = scroller?.getBoundingClientRect()
  if (!scroller || !scrollerRect || scrollerRect.width <= 0) {
    const safeFocus = Math.min(focusedIndex.value, total - 1)
    focusedIndex.value = Math.max(0, safeFocus)
    cardStyles.value = props.songs.map((_, idx) => buildStyleFromDelta(idx - focusedIndex.value))
    return
  }

  const scrollerCenter = scrollerRect.left + scrollerRect.width / 2
  const stride = 166
  let bestIdx = 0
  let bestAbs = Infinity
  const nextStyles: Array<Record<string, string>> = []

  for (let i = 0; i < total; i++) {
    const slot = slotRefs.value[i]
    let delta = i - focusedIndex.value
    if (slot) {
      const rect = slot.getBoundingClientRect()
      if (rect.width > 0) {
        const itemCenter = rect.left + rect.width / 2
        delta = (itemCenter - scrollerCenter) / stride
      }
    }
    const absD = Math.abs(delta)
    if (absD < bestAbs) {
      bestAbs = absD
      bestIdx = i
    }
    nextStyles.push(buildStyleFromDelta(delta))
  }

  focusedIndex.value = bestIdx
  cardStyles.value = nextStyles
}

const scheduleUpdate = () => {
  if (rafId !== null) return
  rafId = requestAnimationFrame(updateTransforms)
}

const onSlotClick = (song: Music, idx: number) => {
  if (idx !== focusedIndex.value) {
    const slot = slotRefs.value[idx]
    if (slot && typeof slot.scrollIntoView === 'function') {
      slot.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
      focusedIndex.value = idx
      scheduleUpdate()
      return
    }
  }
  emit('play', song)
}

watch(
  () => props.songs.map((s) => s.id).join(','),
  async () => {
    slotRefs.value = slotRefs.value.slice(0, props.songs.length)
    focusedIndex.value = Math.min(focusedIndex.value, Math.max(0, props.songs.length - 1))
    await nextTick()
    updateTransforms()
  },
  { immediate: true },
)

onMounted(() => {
  updateTransforms()
  window.addEventListener('resize', scheduleUpdate)
})

onUnmounted(() => {
  window.removeEventListener('resize', scheduleUpdate)
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
})
</script>

<style lang="scss" scoped>
.cover-flow-wrap {
  position: relative;
  perspective: 900px;
  contain: layout style;
}

.cover-flow-scroller {
  display: flex;
  align-items: center;
  gap: 14px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding: 12px calc(50% - 76px) 24px;
}

.flow-slot {
  width: 152px;
  flex-shrink: 0;
  scroll-snap-align: center;
  display: flex;
  justify-content: center;
}

.flow-card {
  position: relative;
  width: 142px;
  height: 132px;
  transform-style: preserve-3d;
  transition: opacity 0.12s linear;
  cursor: pointer;

  &:active .flow-sleeve {
    transform: scale(0.96);
  }
}

.flow-vinyl-disc {
  position: absolute;
  top: 9px;
  inset-inline-end: 10px;
  width: 112px;
  height: 112px;
  border-radius: 50%;
  background: var(--vinyl-disc-bg);
  border: 1.5px solid var(--vinyl-ring-border);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.36);
  transition: transform 0.34s cubic-bezier(0.34, 1.4, 0.64, 1);

  &::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 22px;
    height: 22px;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: var(--gradient-primary);
    opacity: 0.88;
  }

  &.extended {
    transform: translateX(20px);
  }

  &.spinning {
    animation: flow-disc-spin 10s linear infinite;
  }
}

.cover-flow-wrap.is-rtl .flow-vinyl-disc.extended {
  transform: translateX(-20px);
}

.flow-sleeve {
  position: relative;
  z-index: 1;
  width: 130px;
  height: 130px;
  border-radius: $radius-cover;
  overflow: hidden;
  background: $gradient-card;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: $shadow-lg;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform var(--transition-spring);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-fallback {
    color: $text-muted;
  }
}

.flow-fav-chip {
  position: absolute;
  top: 7px;
  inset-inline-start: 7px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(12, 14, 22, 0.72);
  color: rgba(255, 255, 255, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;

  &.active {
    color: $accent-color;
  }
}

.flow-more-btn {
  position: absolute;
  top: 7px;
  inset-inline-end: 7px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(12, 14, 22, 0.72);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.flow-play-dot {
  position: absolute;
  inset-inline-end: 8px;
  bottom: 8px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--gradient-primary);
  color: #fff;
  box-shadow: 0 3px 10px rgba(var(--primary-color-rgb), 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.play-nudge {
  transform: translateX(1px);
}

.flow-spotlight-caption {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 2px;
  padding: 0 18px;
}

.caption-title {
  font-size: $font-size-md;
  font-weight: $font-weight-bold;
  color: $text-primary;
  max-width: 100%;
}

.caption-artist {
  font-size: 11.5px;
  color: $text-secondary;
  max-width: 100%;
}

.flow-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  margin-top: 6px;
}

.flow-dot {
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: var(--surface-subtle);
  transition:
    width 0.24s ease,
    background 0.24s ease;

  &.active {
    width: 16px;
    background: var(--gradient-primary);
  }
}

@keyframes flow-disc-spin {
  from {
    transform: translateX(20px) rotate(0deg);
  }
  to {
    transform: translateX(20px) rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .flow-vinyl-disc.spinning {
    animation: none !important;
  }
}
</style>
