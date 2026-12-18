import { h } from 'vue'

/**
 * 歌词舞台专属图标：弧形舞台地平线与悬浮双音符
 */
export const LyricsStageIcon = {
  name: 'LyricsStageIcon',
  render() {
    return h(
      'svg',
      {
        viewBox: '0 0 24 24',
        fill: 'none',
        width: '1em',
        height: '1em',
        'aria-hidden': 'true'
      },
      [
        h('path', {
          d: 'M 9.8 13.7 V 5.0 L 18.6 3.5 V 12.1',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.75',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round'
        }),
        h('circle', {
          cx: '7.5',
          cy: '13.7',
          r: '2.3',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.75'
        }),
        h('circle', {
          cx: '16.3',
          cy: '12.1',
          r: '2.3',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.75'
        }),
        h('path', {
          d: 'M 3.2 20.2 Q 12 17.0 20.8 20.2',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.75',
          'stroke-linecap': 'round'
        })
      ]
    )
  }
}
