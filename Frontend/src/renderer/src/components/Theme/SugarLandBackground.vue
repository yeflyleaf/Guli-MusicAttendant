<template>
  <div
    ref="containerRef"
    class="sugarland-background"
    :class="{ embedded, 'is-paused': isAnimationPaused }"
    aria-hidden="true"
  >
    <!-- 第0层：静态粉紫霞光与香槟暖日梦幻天幕（零动画、零 filter，GPU 一次光栅化） -->
    <div class="sugarland-backdrop"></div>

    <!-- 第1层：远景静态宏大皇家糖果奇境 SVG（零内部 CSS 动画、零 filter/mask） -->
    <svg
      class="scene-svg layer-far"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <!-- 城堡背后香槟玫瑰广域背光 -->
        <radialGradient :id="`${uid}-castleBacklight`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fffef6" stop-opacity="0.92" />
          <stop offset="26%" stop-color="#ffe4ad" stop-opacity="0.54" />
          <stop offset="52%" stop-color="#ffb8d9" stop-opacity="0.3" />
          <stop offset="78%" stop-color="#d4c0ff" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#ffeef6" stop-opacity="0" />
        </radialGradient>

        <!-- 主副双彩虹宝石粉彩渐变 -->
        <linearGradient :id="`${uid}-rbPink`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ff69aa" stop-opacity="0.05" />
          <stop offset="20%" stop-color="#ff5da3" stop-opacity="0.48" />
          <stop offset="50%" stop-color="#ff85ba" stop-opacity="0.56" />
          <stop offset="80%" stop-color="#ff5da3" stop-opacity="0.48" />
          <stop offset="100%" stop-color="#ff69aa" stop-opacity="0.05" />
        </linearGradient>

        <linearGradient :id="`${uid}-rbPeach`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ffab7d" stop-opacity="0.05" />
          <stop offset="20%" stop-color="#ffa673" stop-opacity="0.44" />
          <stop offset="50%" stop-color="#ffc194" stop-opacity="0.52" />
          <stop offset="80%" stop-color="#ffa673" stop-opacity="0.44" />
          <stop offset="100%" stop-color="#ffab7d" stop-opacity="0.05" />
        </linearGradient>

        <linearGradient :id="`${uid}-rbLemon`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ffe270" stop-opacity="0.05" />
          <stop offset="20%" stop-color="#ffdd66" stop-opacity="0.46" />
          <stop offset="50%" stop-color="#ffea8f" stop-opacity="0.54" />
          <stop offset="80%" stop-color="#ffdd66" stop-opacity="0.46" />
          <stop offset="100%" stop-color="#ffe270" stop-opacity="0.05" />
        </linearGradient>

        <linearGradient :id="`${uid}-rbMint`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#64ead6" stop-opacity="0.05" />
          <stop offset="20%" stop-color="#4ee0ca" stop-opacity="0.44" />
          <stop offset="50%" stop-color="#84f2e1" stop-opacity="0.52" />
          <stop offset="80%" stop-color="#4ee0ca" stop-opacity="0.44" />
          <stop offset="100%" stop-color="#64ead6" stop-opacity="0.05" />
        </linearGradient>

        <linearGradient :id="`${uid}-rbSky`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#6bc8ff" stop-opacity="0.05" />
          <stop offset="20%" stop-color="#5ec0ff" stop-opacity="0.42" />
          <stop offset="50%" stop-color="#8ed6ff" stop-opacity="0.5" />
          <stop offset="80%" stop-color="#5ec0ff" stop-opacity="0.42" />
          <stop offset="100%" stop-color="#6bc8ff" stop-opacity="0.05" />
        </linearGradient>

        <linearGradient :id="`${uid}-rbLav`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#b48cff" stop-opacity="0.05" />
          <stop offset="20%" stop-color="#a87cf7" stop-opacity="0.4" />
          <stop offset="50%" stop-color="#c9adff" stop-opacity="0.48" />
          <stop offset="80%" stop-color="#a87cf7" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#b48cff" stop-opacity="0.05" />
        </linearGradient>

        <linearGradient :id="`${uid}-rainbowShimmer`" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="18%" stop-color="#fff8d6" stop-opacity="0.62" />
          <stop offset="50%" stop-color="#ffffff" stop-opacity="0.82" />
          <stop offset="82%" stop-color="#fff8d6" stop-opacity="0.62" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
        </linearGradient>

        <!-- 立体蛋白霜云海渐变 -->
        <linearGradient :id="`${uid}-cloudCream`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.98" />
          <stop offset="55%" stop-color="#fff0f6" stop-opacity="0.92" />
          <stop offset="100%" stop-color="#e7c6ec" stop-opacity="0.82" />
        </linearGradient>

        <linearGradient :id="`${uid}-cloudPeach`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#fff9f4" stop-opacity="0.95" />
          <stop offset="58%" stop-color="#ffd9e6" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#d9b8eb" stop-opacity="0.76" />
        </linearGradient>

        <!-- 三层甜品起伏山峦渐变 -->
        <linearGradient :id="`${uid}-hillFarPurple`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#d4b3ff" stop-opacity="0.92" />
          <stop offset="55%" stop-color="#efc5ed" stop-opacity="0.86" />
          <stop offset="100%" stop-color="#ffe1f0" stop-opacity="0.68" />
        </linearGradient>

        <linearGradient :id="`${uid}-hillMidMint`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#87ebd9" stop-opacity="0.92" />
          <stop offset="55%" stop-color="#c4f5ec" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#e9fcf9" stop-opacity="0.72" />
        </linearGradient>

        <linearGradient :id="`${uid}-hillNearBerry`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#ff9ec8" />
          <stop offset="48%" stop-color="#ffcce2" />
          <stop offset="100%" stop-color="#f2b8df" />
        </linearGradient>

        <linearGradient :id="`${uid}-hillNearPeach`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#ffb894" />
          <stop offset="50%" stop-color="#ffd9c4" />
          <stop offset="100%" stop-color="#ffc1d6" />
        </linearGradient>

        <linearGradient :id="`${uid}-icingCap`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.99" />
          <stop offset="68%" stop-color="#ffedf5" stop-opacity="0.96" />
          <stop offset="100%" stop-color="#ffc7df" stop-opacity="0.9" />
        </linearGradient>

        <!-- 奢华材质：玫瑰鎏金焦糖、宝石覆盆子、比利时可可华夫、翡翠薄荷、皇家紫晶 -->
        <linearGradient :id="`${uid}-roseGold`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fff3c4" />
          <stop offset="36%" stop-color="#f4b64c" />
          <stop offset="72%" stop-color="#ce7926" />
          <stop offset="100%" stop-color="#8b4616" />
        </linearGradient>

        <linearGradient :id="`${uid}-caramelRail`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fff4cc" />
          <stop offset="50%" stop-color="#f0ac48" />
          <stop offset="100%" stop-color="#a85e24" />
        </linearGradient>

        <linearGradient :id="`${uid}-waferBody`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#a8683a" />
          <stop offset="28%" stop-color="#e5aa72" />
          <stop offset="56%" stop-color="#f9ddb8" />
          <stop offset="84%" stop-color="#d68f56" />
          <stop offset="100%" stop-color="#8f4e34" />
        </linearGradient>

        <linearGradient :id="`${uid}-cocoaBridge`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#d8925a" />
          <stop offset="42%" stop-color="#a35e3c" />
          <stop offset="100%" stop-color="#6b3428" />
        </linearGradient>

        <linearGradient :id="`${uid}-towerBerry`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#d93878" />
          <stop offset="28%" stop-color="#ff9cc8" />
          <stop offset="58%" stop-color="#ffeef6" />
          <stop offset="84%" stop-color="#ff7ab4" />
          <stop offset="100%" stop-color="#b5245e" />
        </linearGradient>

        <linearGradient :id="`${uid}-towerMint`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#14a894" />
          <stop offset="30%" stop-color="#75edd9" />
          <stop offset="60%" stop-color="#e2fff9" />
          <stop offset="86%" stop-color="#38dec6" />
          <stop offset="100%" stop-color="#0d6f67" />
        </linearGradient>

        <linearGradient :id="`${uid}-towerLav`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#6a3ec4" />
          <stop offset="30%" stop-color="#c2a2ff" />
          <stop offset="60%" stop-color="#f3ecff" />
          <stop offset="86%" stop-color="#9f72f8" />
          <stop offset="100%" stop-color="#5d34b8" />
        </linearGradient>

        <linearGradient :id="`${uid}-roofBerry`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ff9cc8" />
          <stop offset="44%" stop-color="#ef3c86" />
          <stop offset="100%" stop-color="#a81956" />
        </linearGradient>

        <linearGradient :id="`${uid}-roofMint`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#d6fff7" />
          <stop offset="46%" stop-color="#38dec6" />
          <stop offset="100%" stop-color="#0d6f67" />
        </linearGradient>

        <linearGradient :id="`${uid}-roofLav`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#e8d8ff" />
          <stop offset="46%" stop-color="#9f72f8" />
          <stop offset="100%" stop-color="#5d34b8" />
        </linearGradient>

        <linearGradient :id="`${uid}-gateWood`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#8f4e34" />
          <stop offset="48%" stop-color="#6e362c" />
          <stop offset="100%" stop-color="#482022" />
        </linearGradient>

        <radialGradient :id="`${uid}-gateWarmGlow`" cx="50%" cy="62%" r="62%">
          <stop offset="0%" stop-color="#fffef2" />
          <stop offset="42%" stop-color="#ffe296" />
          <stop offset="80%" stop-color="#ff9c6e" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#6b3428" stop-opacity="0" />
        </radialGradient>

        <radialGradient :id="`${uid}-winGlow`" cx="50%" cy="46%" r="58%">
          <stop offset="0%" stop-color="#fffef2" />
          <stop offset="48%" stop-color="#ffdf8a" />
          <stop offset="100%" stop-color="#f26ba4" stop-opacity="0.92" />
        </radialGradient>

        <radialGradient :id="`${uid}-cherryGloss`" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stop-color="#ffc2d6" />
          <stop offset="30%" stop-color="#ef2d6e" />
          <stop offset="76%" stop-color="#ad1449" />
          <stop offset="100%" stop-color="#69082c" />
        </radialGradient>

        <linearGradient :id="`${uid}-syrupFallL`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#ff8cc0" stop-opacity="0.88" />
          <stop offset="56%" stop-color="#ffc9e0" stop-opacity="0.56" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-syrupFallR`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#62e6d2" stop-opacity="0.86" />
          <stop offset="56%" stop-color="#c4faf0" stop-opacity="0.54" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
        </linearGradient>

        <!-- 草莓奶昔镜面糖浆湖 -->
        <linearGradient :id="`${uid}-lakeBase`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#ffd9eb" />
          <stop offset="22%" stop-color="#f0ccf4" />
          <stop offset="52%" stop-color="#d2f2f7" />
          <stop offset="82%" stop-color="#dcecff" />
          <stop offset="100%" stop-color="#eedff7" />
        </linearGradient>

        <radialGradient :id="`${uid}-lakeGlow`" cx="50%" cy="14%" r="68%">
          <stop offset="0%" stop-color="#fffef6" stop-opacity="0.92" />
          <stop offset="34%" stop-color="#ffdfaa" stop-opacity="0.5" />
          <stop offset="70%" stop-color="#ffbddb" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#dcecff" stop-opacity="0" />
        </radialGradient>

        <linearGradient :id="`${uid}-moonGrad`" x1="20%" y1="10%" x2="80%" y2="90%">
          <stop offset="0%" stop-color="#fffbe6" />
          <stop offset="55%" stop-color="#ffe194" />
          <stop offset="100%" stop-color="#f0a858" />
        </linearGradient>

        <clipPath :id="`${uid}-castleKeepClip`">
          <rect x="862" y="370" width="196" height="378" rx="10" />
        </clipPath>
      </defs>

      <!-- 1. 天际双道彩虹 + 三重巴洛克糖霜星盘 + 弯月星座 -->
      <g class="sky-astrolabe">
        <circle cx="960" cy="404" r="498" :fill="`url(#${uid}-castleBacklight)`" />

        <!-- 主副双彩虹棱镜拱门 -->
        <g fill="none" stroke-linecap="round">
          <path d="M 46 764 A 918 728 0 0 1 1874 764" :stroke="`url(#${uid}-rbLav)`" stroke-width="11" opacity="0.46" />
          <path d="M 62 764 A 902 712 0 0 1 1858 764" :stroke="`url(#${uid}-rbMint)`" stroke-width="11" opacity="0.46" />
          <path d="M 78 764 A 886 696 0 0 1 1842 764" :stroke="`url(#${uid}-rbPink)`" stroke-width="11" opacity="0.46" />

          <path d="M 104 764 A 860 676 0 0 1 1816 764" :stroke="`url(#${uid}-rbPink)`" stroke-width="26" />
          <path d="M 128 764 A 836 652 0 0 1 1792 764" :stroke="`url(#${uid}-rbPeach)`" stroke-width="22" />
          <path d="M 150 764 A 814 630 0 0 1 1770 764" :stroke="`url(#${uid}-rbLemon)`" stroke-width="22" />
          <path d="M 172 764 A 792 608 0 0 1 1748 764" :stroke="`url(#${uid}-rbMint)`" stroke-width="22" />
          <path d="M 194 764 A 770 586 0 0 1 1726 764" :stroke="`url(#${uid}-rbSky)`" stroke-width="20" />
          <path d="M 214 764 A 750 566 0 0 1 1706 764" :stroke="`url(#${uid}-rbLav)`" stroke-width="18" />

          <path
            d="M 116 764 A 848 664 0 0 1 1804 764"
            :stroke="`url(#${uid}-rainbowShimmer)`"
            stroke-width="2.4"
            stroke-dasharray="16 14 4 14"
          />
          <path
            d="M 240 764 A 724 540 0 0 1 1680 764"
            stroke="#fff7de"
            stroke-opacity="0.54"
            stroke-width="1.5"
            stroke-dasharray="6 14"
          />
        </g>

        <!-- 三重同心玫瑰金星盘 (24 辐光芒 + 36 珍珠星钉 + 4 卷草弧) -->
        <g transform="translate(960 404)" fill="none">
          <circle cx="0" cy="0" r="318" stroke="#e9a954" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="20 10 4 10" />
          <circle cx="0" cy="0" r="378" stroke="#f05a98" stroke-opacity="0.28" stroke-width="1.3" stroke-dasharray="8 14" />
          <circle cx="0" cy="0" r="446" stroke="#2ccab4" stroke-opacity="0.24" stroke-width="1.1" stroke-dasharray="26 18" />
          <path
            v-for="arc in astrolabeScrolls"
            :key="`as-${arc.idx}`"
            :d="arc.d"
            stroke="#f4b64c"
            stroke-opacity="0.42"
            stroke-width="1.6"
          />
          <g stroke="#e9a954" stroke-opacity="0.24" stroke-width="1.05">
            <line
              v-for="ray in haloRays"
              :key="`hr-${ray.idx}`"
              :x1="ray.x1"
              :y1="ray.y1"
              :x2="ray.x2"
              :y2="ray.y2"
            />
          </g>
          <circle
            v-for="bead in haloBeads"
            :key="`hb-${bead.idx}`"
            :cx="bead.x"
            :cy="bead.y"
            :r="bead.idx % 3 === 0 ? 3.8 : 2.1"
            :fill="bead.idx % 3 === 0 ? '#ff6ea8' : bead.idx % 3 === 1 ? '#ffe078' : '#4ee0ca'"
            :fill-opacity="bead.idx % 3 === 0 ? 0.8 : 0.56"
          />
        </g>

        <!-- 左上华夫弯月与星辰星座 -->
        <g transform="translate(445 128)">
          <path
            d="M 10 -34 A 34 34 0 1 0 34 22 A 26 26 0 1 1 10 -34 Z"
            :fill="`url(#${uid}-moonGrad)`"
            stroke="#fffdf2"
            stroke-width="1.6"
          />
          <path d="M 38 -24 L 41 -16 L 49 -13 L 41 -10 L 38 -2 L 35 -10 L 27 -13 L 35 -16 Z" fill="#fff7c4" />
          <g stroke="#f0be7a" stroke-opacity="0.38" stroke-width="1" stroke-dasharray="4 5">
            <line x1="68" y1="-16" x2="112" y2="8" />
            <line x1="112" y1="8" x2="148" y2="-22" />
            <line x1="112" y1="8" x2="134" y2="34" />
          </g>
          <circle cx="68" cy="-16" r="2.8" fill="#ffffff" />
          <circle cx="112" cy="8" r="3.4" fill="#ffe48c" />
          <circle cx="148" cy="-22" r="2.6" fill="#ff9cc8" />
          <circle cx="134" cy="34" r="2.4" fill="#8ef5e4" />
        </g>

        <!-- 右上糖晶星芒星座 -->
        <g transform="translate(1475 134)">
          <g stroke="#f0be7a" stroke-opacity="0.38" stroke-width="1" stroke-dasharray="4 5">
            <line x1="-88" y1="-14" x2="-46" y2="18" />
            <line x1="-46" y1="18" x2="6" y2="-10" />
            <line x1="6" y1="-10" x2="48" y2="16" />
            <line x1="6" y1="-10" x2="22" y2="36" />
          </g>
          <circle cx="-88" cy="-14" r="2.6" fill="#d6beff" />
          <circle cx="-46" cy="18" r="3.2" fill="#ffe48c" />
          <circle cx="6" cy="-10" r="3.8" fill="#ff9cc8" />
          <circle cx="48" cy="16" r="2.8" fill="#8ef5e4" />
          <circle cx="22" cy="36" r="2.4" fill="#ffffff" />
          <path d="M 30 -32 L 34 -22 L 44 -18 L 34 -14 L 30 -4 L 26 -14 L 16 -18 L 26 -22 Z" fill="#fff7cc" />
        </g>
      </g>

      <!-- 2. 左右悬浮奶油甜品浮岛与糖浆小瀑布 -->
      <g class="floating-islands">
        <!-- 左空中浮岛 (cx=535, cy=254) -->
        <g transform="translate(535 254)">
          <!-- 草莓糖浆小瀑布 -->
          <path d="M -22 18 Q -28 74 -18 148 L -2 148 Q -8 74 -6 18 Z" :fill="`url(#${uid}-syrupFallL)`" />
          <!-- 华夫浮岩倒锥底 -->
          <path
            d="M -68 6 Q -42 36 -18 58 Q 0 74 14 54 Q 44 38 68 6 Z"
            :fill="`url(#${uid}-cocoaBridge)`"
            stroke="#f0bd78"
            stroke-width="1.3"
          />
          <ellipse cx="0" cy="4" rx="74" ry="14" :fill="`url(#${uid}-icingCap)`" stroke="#f7bdd6" stroke-width="1.3" />
          <!-- 迷你糖晶小凉亭 -->
          <rect x="-14" y="-28" width="28" height="30" rx="3" :fill="`url(#${uid}-towerBerry)`" stroke="#f2be78" stroke-width="1.2" />
          <path d="M -22 -26 L 0 -58 L 22 -26 Z" :fill="`url(#${uid}-roofMint)`" stroke="#fff7ec" stroke-width="1.2" />
          <circle cx="0" cy="-61" r="3.5" fill="#ffe782" />
          <path d="M -5 2 L -5 -12 Q 0 -17 5 -12 L 5 2 Z" :fill="`url(#${uid}-winGlow)`" />
          <!-- 迷你棒棒糖树 -->
          <line x1="-42" y1="2" x2="-42" y2="-22" stroke="#fff7fb" stroke-width="3.2" />
          <circle cx="-42" cy="-26" r="10" fill="#ff7cb4" stroke="#ffffff" stroke-width="1.3" />
          <line x1="40" y1="2" x2="40" y2="-18" stroke="#fff7fb" stroke-width="2.8" />
          <circle cx="40" cy="-22" r="8.5" fill="#7be8d6" stroke="#ffffff" stroke-width="1.2" />
        </g>

        <!-- 右空中浮岛 (cx=1395, cy=244) -->
        <g transform="translate(1395 244)">
          <path d="M 8 18 Q 14 78 6 154 L 22 154 Q 26 78 24 18 Z" :fill="`url(#${uid}-syrupFallR)`" />
          <path
            d="M -66 6 Q -38 38 -10 62 Q 10 72 28 50 Q 48 34 66 6 Z"
            :fill="`url(#${uid}-cocoaBridge)`"
            stroke="#f0bd78"
            stroke-width="1.3"
          />
          <ellipse cx="0" cy="4" rx="72" ry="14" fill="#d9faf4" stroke="#75e3d2" stroke-width="1.3" />
          <!-- 迷你纸杯蛋糕风车亭 -->
          <polygon points="-14,4 14,4 10,-22 -10,-22" :fill="`url(#${uid}-waferBody)`" stroke="#f2be78" stroke-width="1.1" />
          <path d="M -18 -20 C -18 -38 -8 -44 0 -46 C 8 -44 18 -38 18 -20 Z" :fill="`url(#${uid}-roofLav)`" stroke="#ffffff" stroke-width="1.2" />
          <circle cx="0" cy="-49" r="3.5" fill="#ff7ab4" />
          <!-- 迷你风车叶片 -->
          <g transform="translate(0 -16)" stroke="#fff8de" stroke-width="2.2" stroke-linecap="round">
            <line x1="-18" y1="-12" x2="18" y2="12" />
            <line x1="18" y1="-12" x2="-18" y2="12" />
            <circle cx="0" cy="0" r="3.2" fill="#ffe180" />
          </g>
          <line x1="42" y1="2" x2="42" y2="-20" stroke="#fff7fb" stroke-width="3" />
          <circle cx="42" cy="-24" r="9.5" fill="#c2a2ff" stroke="#ffffff" stroke-width="1.2" />
        </g>
      </g>

      <!-- 3. 三层立体棉花糖云海 -->
      <g class="cotton-clouds">
        <g transform="translate(198 184)">
          <path
            d="M -178 46 C -172 12 -136 -8 -102 2 C -86 -36 -36 -48 -2 -24 C 22 -60 84 -58 110 -20 C 146 -26 178 2 174 36 C 194 42 204 60 186 74 L -168 74 C -194 68 -196 50 -178 46 Z"
            :fill="`url(#${uid}-cloudCream)`"
            stroke="#f5bdd6"
            stroke-opacity="0.68"
            stroke-width="1.5"
          />
          <path
            d="M -104 12 C -84 -16 -42 -24 -12 -4 M 14 -12 C 40 -42 84 -38 102 -8"
            fill="none"
            stroke="#ffffff"
            stroke-opacity="0.9"
            stroke-width="3.2"
            stroke-linecap="round"
          />
        </g>

        <g transform="translate(1724 176) scale(-1 1)">
          <path
            d="M -182 48 C -176 14 -138 -8 -104 0 C -88 -38 -36 -48 0 -24 C 26 -62 88 -58 114 -18 C 150 -24 182 4 178 38 C 198 46 206 62 188 76 L -172 76 C -196 68 -198 52 -182 48 Z"
            :fill="`url(#${uid}-cloudCream)`"
            stroke="#e0bff5"
            stroke-opacity="0.66"
            stroke-width="1.5"
          />
          <path
            d="M -102 10 C -80 -18 -40 -26 -8 -6 M 18 -14 C 44 -42 88 -38 108 -8"
            fill="none"
            stroke="#ffffff"
            stroke-opacity="0.88"
            stroke-width="3.2"
            stroke-linecap="round"
          />
        </g>

        <g transform="translate(612 346) scale(0.76)">
          <path
            d="M -138 38 C -134 10 -106 -4 -80 2 C -64 -26 -24 -34 4 -16 C 28 -40 74 -36 94 -8 C 122 -10 144 10 140 34 C 154 40 158 52 142 60 L -132 60 C -150 56 -152 42 -138 38 Z"
            :fill="`url(#${uid}-cloudPeach)`"
            stroke="#f7c8de"
            stroke-opacity="0.6"
            stroke-width="1.3"
          />
        </g>

        <g transform="translate(1312 340) scale(0.78)">
          <path
            d="M -138 38 C -134 10 -106 -4 -80 2 C -64 -26 -24 -34 4 -16 C 28 -40 74 -36 94 -8 C 122 -10 144 10 140 34 C 154 40 158 52 142 60 L -132 60 C -150 56 -152 42 -138 38 Z"
            :fill="`url(#${uid}-cloudPeach)`"
            stroke="#dfc4f7"
            stroke-opacity="0.6"
            stroke-width="1.3"
          />
        </g>

        <g transform="translate(686 644) scale(0.92)">
          <path
            d="M -146 36 C -140 12 -114 0 -86 4 C -68 -20 -26 -26 6 -8 C 30 -28 78 -24 98 2 C 126 0 148 16 144 38 L -142 46 Z"
            :fill="`url(#${uid}-cloudCream)`"
            fill-opacity="0.76"
          />
        </g>
        <g transform="translate(1234 644) scale(0.92)">
          <path
            d="M -146 36 C -140 12 -114 0 -86 4 C -68 -20 -26 -26 6 -8 C 30 -28 78 -24 98 2 C 126 0 148 16 144 38 L -142 46 Z"
            :fill="`url(#${uid}-cloudCream)`"
            fill-opacity="0.76"
          />
        </g>
      </g>

      <!-- 4. 三层冰淇淋马卡龙山峦 + 糖果云霄飞车 + 蒸汽小火车华夫高架 -->
      <g class="candy-hills">
        <!-- 远紫蓝莓雪峰 -->
        <path
          d="M -40 752 L -40 582 Q 124 494 316 544 Q 496 592 678 516 Q 828 456 960 512 Q 1112 454 1282 524 Q 1460 598 1632 526 Q 1796 458 1960 554 L 1960 752 Z"
          :fill="`url(#${uid}-hillFarPurple)`"
        />
        <!-- 中薄荷开心果丘陵 -->
        <path
          d="M -40 756 L -40 650 Q 108 574 268 620 Q 434 666 614 598 Q 748 548 960 632 Q 1172 548 1348 606 Q 1532 666 1714 590 Q 1848 538 1960 612 L 1960 756 Z"
          :fill="`url(#${uid}-hillMidMint)`"
        />

        <!-- 右后方蜿蜒过山车回环与华夫高架小火车 -->
        <g class="coaster-and-train">
          <!-- 丝带云霄过山车回环 -->
          <g fill="none" stroke-linecap="round">
            <g stroke="#d59c6c" stroke-opacity="0.62" stroke-width="3">
              <line x1="1338" y1="604" x2="1338" y2="748" />
              <line x1="1408" y1="518" x2="1408" y2="748" />
              <line x1="1496" y1="490" x2="1496" y2="748" />
              <line x1="1728" y1="502" x2="1728" y2="748" />
              <line x1="1818" y1="454" x2="1818" y2="748" />
              <line x1="1898" y1="528" x2="1898" y2="748" />
            </g>
            <!-- 回环轨道 -->
            <ellipse cx="1474" cy="542" rx="48" ry="62" stroke="#ffffff" stroke-width="9" stroke-opacity="0.82" />
            <ellipse cx="1474" cy="542" rx="48" ry="62" stroke="#f05a98" stroke-width="4.5" stroke-opacity="0.78" />
            <path
              d="M 1290 668 Q 1346 572 1408 518 Q 1458 472 1516 502 Q 1574 532 1626 578 Q 1680 622 1728 502 Q 1786 368 1846 478 Q 1888 558 1956 534"
              stroke="#ffffff"
              stroke-width="11"
              stroke-opacity="0.88"
            />
            <path
              d="M 1290 668 Q 1346 572 1408 518 Q 1458 472 1516 502 Q 1574 532 1626 578 Q 1680 622 1728 502 Q 1786 368 1846 478 Q 1888 558 1956 534"
              stroke="#ef3c86"
              stroke-width="6"
              stroke-opacity="0.78"
            />
            <path
              d="M 1290 668 Q 1346 572 1408 518 Q 1458 472 1516 502 Q 1574 532 1626 578 Q 1680 622 1728 502 Q 1786 368 1846 478 Q 1888 558 1956 534"
              stroke="#62ead6"
              stroke-width="2.4"
              stroke-dasharray="14 14"
            />
          </g>

          <!-- 华夫拱形铁路高架桥 -->
          <path
            d="M 1268 708 L 1952 708 L 1952 748 L 1924 748 Q 1900 718 1876 748 L 1824 748 Q 1800 718 1776 748 L 1724 748 Q 1700 718 1676 748 L 1624 748 Q 1600 718 1576 748 L 1524 748 Q 1500 718 1476 748 L 1424 748 Q 1400 718 1376 748 L 1324 748 Q 1300 718 1276 748 L 1268 748 Z"
            fill-rule="evenodd"
            :fill="`url(#${uid}-cocoaBridge)`"
            stroke="#f4bd6e"
            stroke-width="1.3"
          />
          <line x1="1268" y1="708" x2="1952" y2="708" stroke="#fff6db" stroke-width="3" />

          <!-- 皇家糖果蒸汽小火车（朝左驶向城堡） -->
          <g transform="translate(1324 706)">
            <!-- 棉花糖蒸汽烟团 -->
            <g fill="#ffffff" fill-opacity="0.88" stroke="#f7cbe0" stroke-width="0.9">
              <circle cx="14" cy="-34" r="6" />
              <circle cx="26" cy="-42" r="8" />
              <circle cx="42" cy="-48" r="9.5" />
            </g>
            <!-- 蒸汽机车头 -->
            <rect x="6" y="-22" width="38" height="16" rx="4" fill="#ef3c86" stroke="#fff5da" stroke-width="1.2" />
            <rect x="28" y="-32" width="16" height="18" rx="2" fill="#46dec8" stroke="#ffffff" stroke-width="1.1" />
            <rect x="10" y="-32" width="7" height="12" rx="2" fill="#f4b64c" stroke="#ffffff" stroke-width="1" />
            <rect x="31" y="-28" width="9" height="7" rx="1.5" fill="#fff7b8" />
            <polygon points="6,-8 0,-2 8,-2" fill="#f4b64c" />
            <!-- 车轮 -->
            <circle cx="15" cy="-4" r="5" fill="#ffe17d" stroke="#8f4e34" stroke-width="1.6" />
            <circle cx="33" cy="-4" r="5" fill="#ffe17d" stroke="#8f4e34" stroke-width="1.6" />
            <!-- 3 节马卡龙蛋糕车厢 -->
            <g v-for="(car, ci) in trainCarriages" :key="`tc-${ci}`" :transform="`translate(${48 + ci * 36} 0)`">
              <line x1="-4" y1="-8" x2="2" y2="-8" stroke="#ce7926" stroke-width="2" />
              <rect x="0" y="-20" width="31" height="14" rx="4" :fill="car.body" stroke="#ffffff" stroke-width="1.2" />
              <path d="M -2 -20 Q 15 -28 33 -20 Z" :fill="car.roof" stroke="#fff5de" stroke-width="1" />
              <rect x="5" y="-16" width="7" height="6" rx="1.2" fill="#fff8c4" />
              <rect x="18" y="-16" width="7" height="6" rx="1.2" fill="#fff8c4" />
              <circle cx="8" cy="-4" r="4" fill="#ffe17d" stroke="#8f4e34" stroke-width="1.4" />
              <circle cx="23" cy="-4" r="4" fill="#ffe17d" stroke="#8f4e34" stroke-width="1.4" />
            </g>
          </g>
        </g>

        <!-- 近景左右草莓/蜜桃梯田山坡与糖霜雪帽 -->
        <path
          d="M -40 756 L -40 672 Q 124 618 302 652 Q 486 688 672 654 L 764 756 Z"
          :fill="`url(#${uid}-hillNearBerry)`"
        />
        <path
          d="M 102 648 Q 204 630 308 652 Q 392 670 462 668 Q 428 692 392 680 Q 348 704 312 682 Q 268 708 228 684 Q 186 700 148 676 Q 118 684 102 648 Z"
          :fill="`url(#${uid}-icingCap)`"
        />

        <path
          d="M 1156 756 L 1248 654 Q 1442 690 1626 650 Q 1796 616 1960 664 L 1960 756 Z"
          :fill="`url(#${uid}-hillNearPeach)`"
        />
        <path
          d="M 1478 666 Q 1560 656 1646 648 Q 1744 636 1828 648 Q 1798 678 1756 664 Q 1712 692 1672 670 Q 1624 698 1582 676 Q 1532 694 1478 666 Z"
          :fill="`url(#${uid}-icingCap)`"
        />

        <!-- 远景棒棒糖柏树群 -->
        <g v-for="tree in distantCandyTrees" :key="`dt-${tree.idx}`" :transform="`translate(${tree.x} ${tree.y}) scale(${tree.s})`">
          <rect x="-2.4" y="0" width="4.8" height="24" rx="2" fill="#e5b07c" />
          <circle cx="0" cy="-4" r="13" :fill="tree.color" stroke="#ffffff" stroke-opacity="0.82" stroke-width="1.4" />
          <circle cx="-4" cy="-8" r="4" fill="#ffffff" fill-opacity="0.58" />
        </g>
      </g>

      <!-- 5. 左翼双奇观：皇家鎏金 16 辐摩天轮 + 姜饼华夫糖果钟楼小屋 -->
      <g class="ferris-wheel" transform="translate(290 456)">
        <!-- 巴洛克拐杖糖 A 型塔架 -->
        <g stroke-linecap="round">
          <line x1="0" y1="0" x2="-118" y2="286" stroke="#fff7fb" stroke-width="15" />
          <line x1="0" y1="0" x2="-118" y2="286" stroke="#ef3c86" stroke-width="8" stroke-dasharray="16 14" />
          <line x1="0" y1="0" x2="118" y2="286" stroke="#fff7fb" stroke-width="15" />
          <line x1="0" y1="0" x2="118" y2="286" stroke="#2ccab4" stroke-width="8" stroke-dasharray="16 14" />
          <line x1="-74" y1="176" x2="74" y2="176" :stroke="`url(#${uid}-caramelRail)`" stroke-width="6" />
          <path d="M -52 176 Q 0 138 52 176" fill="none" stroke="#f4b64c" stroke-width="3" />
          <path d="M 0 162 C -9 152 -20 162 -13 174 L 0 187 L 13 174 C 20 162 9 152 0 162 Z" fill="#ef3c86" stroke="#fff7de" stroke-width="1.6" />
        </g>

        <!-- 16 根拉丝糖辐条 -->
        <g stroke="#fff9f2" stroke-opacity="0.9" stroke-width="2">
          <line v-for="spoke in ferrisSpokes" :key="`fs-${spoke.idx}`" x1="0" y1="0" :x2="spoke.x" :y2="spoke.y" />
        </g>

        <!-- 内层八芒金蕾丝星轮 -->
        <polygon :points="ferrisInnerStarPoints" fill="none" stroke="#f4b64c" stroke-opacity="0.72" stroke-width="2.2" />

        <!-- 镀金焦糖双外圈与花环 -->
        <circle cx="0" cy="0" r="196" fill="none" :stroke="`url(#${uid}-roseGold)`" stroke-width="9" />
        <circle cx="0" cy="0" r="181" fill="none" stroke="#fff9f2" stroke-opacity="0.94" stroke-width="3.6" />
        <circle cx="0" cy="0" r="134" fill="none" stroke="#ff7cb4" stroke-opacity="0.68" stroke-width="2.6" stroke-dasharray="12 10" />
        <circle cx="0" cy="0" r="84" fill="none" stroke="#38dec6" stroke-opacity="0.64" stroke-width="2.2" />

        <!-- 32 颗外圈宝石彩灯 -->
        <circle
          v-for="bulb in ferrisBulbs"
          :key="`fb-${bulb.idx}`"
          :cx="bulb.x"
          :cy="bulb.y"
          r="4"
          :fill="bulb.color"
          stroke="#ffffff"
          stroke-width="1"
        />

        <!-- 12 座差异化甜品观光轿厢（马卡龙 / 纸杯蛋糕 / 旋转茶杯） -->
        <g v-for="cab in ferrisGondolas" :key="`fg-${cab.idx}`" :transform="`translate(${cab.x} ${cab.y})`">
          <circle cx="0" cy="0" r="3.4" fill="#ffe180" stroke="#a85e24" stroke-width="1" />
          <line x1="0" y1="2" x2="0" y2="11" stroke="#a85e24" stroke-width="1.6" />
          <template v-if="cab.style === 0">
            <!-- 马卡龙轿厢 -->
            <path d="M -14 14 Q 0 5 14 14 L 12 29 Q 0 36 -12 29 Z" :fill="cab.color" stroke="#ffffff" stroke-width="1.5" />
            <rect x="-8" y="16" width="16" height="8" rx="3" fill="#fffef4" fill-opacity="0.9" />
            <path d="M -15 14 Q 0 8 15 14" fill="none" stroke="#f4b64c" stroke-width="2" />
          </template>
          <template v-else-if="cab.style === 1">
            <!-- 樱桃纸杯蛋糕轿厢 -->
            <polygon points="-11,18 11,18 8,32 -8,32" :fill="`url(#${uid}-waferBody)`" stroke="#ffffff" stroke-width="1.2" />
            <path d="M -13 18 Q -8 8 0 10 Q 8 8 13 18 Z" :fill="cab.color" stroke="#ffffff" stroke-width="1.2" />
            <circle cx="0" cy="9" r="3.4" fill="#ef2d6e" />
          </template>
          <template v-else>
            <!-- 金边糖瓷茶杯轿厢 -->
            <path d="M -13 15 L 13 15 Q 11 31 0 32 Q -11 31 -13 15 Z" :fill="cab.color" stroke="#f4b64c" stroke-width="1.6" />
            <ellipse cx="0" cy="15" rx="13" ry="3.5" fill="#fffdf6" />
            <path d="M 12 18 Q 18 22 11 26" fill="none" stroke="#f4b64c" stroke-width="2" />
          </template>
        </g>

        <!-- 中心星糖轮毂 -->
        <circle cx="0" cy="0" r="38" fill="#fff9f5" :stroke="`url(#${uid}-roseGold)`" stroke-width="5" />
        <circle cx="0" cy="0" r="26" :fill="`url(#${uid}-roofBerry)`" />
        <path
          d="M 0 -20 L 5.4 -5.8 L 20 -3.4 L 7.8 5.8 L 11.4 19.6 L 0 11.4 L -11.4 19.6 L -7.8 5.8 L -20 -3.4 L -5.4 -5.8 Z"
          fill="#fff5b8"
          stroke="#ce7926"
          stroke-width="1.1"
        />
      </g>

      <!-- 姜饼华夫糖果钟楼小屋 (cx=518, base y=748) -->
      <g class="gingerbread-cottage" transform="translate(518 656)">
        <!-- 烟囱与棉花糖烟云 -->
        <rect x="34" y="-68" width="18" height="36" rx="2" :fill="`url(#${uid}-cocoaBridge)`" stroke="#fff6de" stroke-width="1.3" />
        <circle cx="43" cy="-76" r="7" fill="#ffffff" fill-opacity="0.88" />
        <circle cx="52" cy="-86" r="9" fill="#fff0f6" fill-opacity="0.82" />
        <!-- 屋身 -->
        <rect x="-56" y="-22" width="112" height="114" rx="4" :fill="`url(#${uid}-waferBody)`" stroke="#fff6e0" stroke-width="2" />
        <!-- 白色糖霜转角花边 -->
        <path d="M -56 -16 L -48 -16 M -56 -2 L -48 -2 M -56 12 L -48 12 M 48 -16 L 56 -16 M 48 -2 L 56 -2 M 48 12 L 56 12" stroke="#ffffff" stroke-width="4" stroke-linecap="round" />
        <!-- 草莓糖霜人字屋顶 -->
        <path d="M -70 -18 L 0 -86 L 70 -18 Z" :fill="`url(#${uid}-roofBerry)`" stroke="#ffffff" stroke-width="2.2" />
        <path d="M -72 -18 Q -56 0 -40 -18 Q -24 4 -8 -18 Q 8 2 24 -18 Q 40 4 56 -18 Q 66 -2 72 -18 Z" fill="#ffffff" stroke="#f7bdd6" stroke-width="1.2" />
        <!-- 发光薄荷螺旋山墙时钟 (global: 518, 616) -->
        <circle cx="0" cy="-40" r="16" fill="#fffdf0" :stroke="`url(#${uid}-roseGold)`" stroke-width="3" />
        <circle cx="0" cy="-40" r="11" fill="#d9faf4" />
        <line x1="0" y1="-40" x2="0" y2="-48" stroke="#c92a6a" stroke-width="2" stroke-linecap="round" />
        <line x1="0" y1="-40" x2="6" y2="-36" stroke="#c92a6a" stroke-width="2" stroke-linecap="round" />
        <!-- 粉白条纹遮阳雨棚与橱窗 -->
        <path d="M -42 36 L -42 82 L 42 82 L 42 36 Z" fill="#fff8df" stroke="#f0be7a" stroke-width="2" />
        <line x1="0" y1="36" x2="0" y2="82" stroke="#ce7926" stroke-width="2" />
        <path d="M -48 36 L -42 22 L 42 22 L 48 36 Z" fill="#ef3c86" stroke="#ffffff" stroke-width="1.3" />
        <path d="M -28 36 L -24 22 L -10 22 L -12 36 Z M 10 36 L 10 22 L 24 22 L 28 36 Z" fill="#ffffff" />
      </g>

      <!-- 6. 右翼奇观：双层巴洛克皇家旋转木马宫亭 (cx=1618, cy=560) -->
      <g class="candy-carousel" transform="translate(1618 560)">
        <ellipse cx="0" cy="148" rx="168" ry="20" fill="#d99a74" fill-opacity="0.54" />
        <rect x="-156" y="122" width="312" height="24" rx="6" :fill="`url(#${uid}-caramelRail)`" stroke="#8b4616" stroke-width="1.4" />
        <rect x="-140" y="110" width="280" height="14" rx="4" fill="#fff6fa" stroke="#f7b4d2" stroke-width="1.3" />

        <!-- 中心雕花螺旋柱 -->
        <rect x="-28" y="-56" width="56" height="168" :fill="`url(#${uid}-towerLav)`" stroke="#f4b64c" stroke-width="1.6" />
        <path d="M -28 84 L 28 48 M -28 48 L 28 12 M -28 12 L 28 -24 M -28 -24 L 28 -56" stroke="#ffffff" stroke-opacity="0.72" stroke-width="3.2" />

        <!-- 6 根螺旋鎏金立柱 -->
        <g v-for="colX in carouselColumns" :key="`cc-${colX}`">
          <line :x1="colX" y1="-52" :x2="colX" y2="112" stroke="#fff9f6" stroke-width="6.5" />
          <line :x1="colX" y1="-52" :x2="colX" y2="112" stroke="#ef3c86" stroke-width="2.6" stroke-dasharray="10 10" />
        </g>

        <!-- 中层花边挑台 -->
        <rect x="-136" y="26" width="272" height="10" rx="5" :fill="`url(#${uid}-caramelRail)`" stroke="#fff6de" stroke-width="1.1" />

        <!-- 上下双层骏马与旋转茶杯剪影 -->
        <g
          v-for="horse in carouselHorses"
          :key="`ch-${horse.idx}`"
          :transform="`translate(${horse.x} ${horse.y}) scale(${horse.dir} 1)`"
        >
          <path
            d="M -18 10 Q -12 -6 2 -4 Q 10 -12 16 -20 Q 20 -24 23 -16 Q 21 -10 16 -6 L 20 8 Q 16 14 11 8 L 8 2 L -6 4 L -12 16 Q -18 16 -18 10 Z"
            :fill="horse.color"
            stroke="#ffffff"
            stroke-width="1.2"
          />
          <circle cx="17" cy="-14" r="1.4" fill="#3b2347" />
        </g>

        <!-- 华丽多色分片帐篷穹顶 -->
        <path d="M -164 -46 Q -88 -134 0 -168 Q 88 -134 164 -46 Z" fill="#fff8fc" stroke="#ce7926" stroke-width="2.2" />
        <path d="M -164 -46 Q -120 -104 -60 -138 Q -88 -92 -104 -46 Z" fill="#ef3c86" fill-opacity="0.88" />
        <path d="M -104 -46 Q -88 -92 -60 -138 Q -32 -154 -52 -46 Z" fill="#c2a2ff" fill-opacity="0.82" />
        <path d="M -52 -46 Q -32 -114 0 -168 Q 32 -114 52 -46 Z" fill="#ff6ca9" fill-opacity="0.9" />
        <path d="M 52 -46 Q 32 -154 60 -138 Q 88 -92 104 -46 Z" fill="#ffe078" fill-opacity="0.84" />
        <path d="M 104 -46 Q 88 -92 60 -138 Q 120 -104 164 -46 Z" fill="#38dec6" fill-opacity="0.86" />
        <!-- 波浪鎏金流苏裙边 -->
        <path
          d="M -172 -46 Q -156 -22 -140 -46 Q -124 -22 -108 -46 Q -92 -22 -76 -46 Q -60 -22 -44 -46 Q -28 -22 -12 -46 Q 4 -22 20 -46 Q 36 -22 52 -46 Q 68 -22 84 -46 Q 100 -22 116 -46 Q 132 -22 148 -46 Q 160 -26 172 -46 Z"
          :fill="`url(#${uid}-roseGold)`"
          stroke="#fff7de"
          stroke-width="1.4"
        />
        <!-- 顶冠金旗与星尖 (global: 1618, 344) -->
        <line x1="0" y1="-168" x2="0" y2="-214" stroke="#ce7926" stroke-width="3.8" />
        <path d="M 0 -208 L 36 -196 L 0 -184 Z" fill="#ef3c86" stroke="#fff4d2" stroke-width="1.3" />
        <circle cx="0" cy="-216" r="7" fill="#ffe67a" stroke="#b5671e" stroke-width="1.5" />
      </g>

      <!-- 7. 中央核心主景：7 塔洛可可皇家婚礼蛋糕糖晶宫殿 (x: 618..1302, y: 82..752) -->
      <g class="sugar-castle">
        <!-- 三层婚礼蛋糕花边露台基座 -->
        <rect x="650" y="692" width="620" height="58" rx="8" :fill="`url(#${uid}-waferBody)`" stroke="#f4b64c" stroke-width="2" />
        <rect x="692" y="608" width="536" height="86" rx="8" fill="#fff4f9" stroke="#f4b64c" stroke-width="1.8" />
        <rect x="744" y="486" width="432" height="126" rx="8" :fill="`url(#${uid}-waferBody)`" stroke="#f4b64c" stroke-width="2" />
        <!-- 糖霜垂滴花边领 -->
        <path
          d="M 744 486 L 1176 486 L 1176 504 Q 1152 526 1128 504 Q 1104 530 1080 504 Q 1056 524 1032 504 Q 1008 528 984 504 Q 960 524 936 504 Q 912 528 888 504 Q 864 524 840 504 Q 816 530 792 504 Q 768 526 744 504 Z"
          fill="#ff8ec0"
          stroke="#ffffff"
          stroke-width="1.2"
        />

        <!-- 连接各塔的糖霜雕花连廊 -->
        <path d="M 672 608 Q 713 582 754 608 L 754 624 Q 713 606 672 624 Z" fill="#fff7fb" stroke="#f4b64c" stroke-width="1.4" />
        <path d="M 1166 608 Q 1207 582 1248 608 L 1248 624 Q 1207 606 1166 624 Z" fill="#fff7fb" stroke="#f4b64c" stroke-width="1.4" />
        <path d="M 764 544 Q 806 516 848 544 L 848 564 Q 806 544 764 564 Z" fill="#fff7fb" stroke="#f4b64c" stroke-width="1.5" />
        <path d="M 1072 544 Q 1114 516 1156 544 L 1156 564 Q 1114 544 1072 564 Z" fill="#fff7fb" stroke="#f4b64c" stroke-width="1.5" />

        <!-- 最外侧左/右洋葱穹顶糖果亭塔 (cx=664, cx=1256) -->
        <g v-for="pav in outerOnionTowers" :key="`ot-${pav.cx}`" :transform="`translate(${pav.cx} 0)`">
          <rect x="-26" y="534" width="52" height="214" :fill="`url(#${uid}-${pav.body})`" stroke="#f4b64c" stroke-width="1.5" />
          <rect x="-34" y="520" width="68" height="16" rx="5" fill="#fff9fd" stroke="#f4b64c" stroke-width="1.3" />
          <path d="M -34 520 C -44 484 -16 472 0 434 C 16 472 44 484 34 520 Z" :fill="`url(#${uid}-${pav.roof})`" stroke="#fff7ec" stroke-width="1.6" />
          <circle cx="0" cy="426" r="8" :fill="pav.finial" stroke="#fff7de" stroke-width="1.2" />
          <path d="M -9 612 L -9 576 Q 0 564 9 576 L 9 612 Z" :fill="`url(#${uid}-winGlow)`" stroke="#f4b64c" stroke-width="1.6" />
        </g>

        <!-- 外侧左/右三色马卡龙堡垒塔 (cx=754, cx=1166) -->
        <g v-for="ft in macaronFortTowers" :key="`mf-${ft.cx}`" :transform="`translate(${ft.cx} 0)`">
          <path d="M 42 748 L 36 472 L -36 472 L -42 748 Z" :fill="`url(#${uid}-towerBerry)`" stroke="#f4b64c" stroke-width="1.6" />
          <!-- 三色马卡龙腰环 -->
          <rect x="-42" y="454" width="84" height="14" rx="7" fill="#ffe278" stroke="#ffffff" stroke-width="1.2" />
          <rect x="-40" y="440" width="80" height="14" rx="7" fill="#7be8d6" stroke="#ffffff" stroke-width="1.2" />
          <rect x="-44" y="468" width="88" height="12" rx="4" :fill="`url(#${uid}-caramelRail)`" stroke="#fff6de" stroke-width="1" />
          <!-- 饱满奶油螺旋圆锥顶与红宝石樱桃 -->
          <path d="M -46 442 C -48 412 -28 394 0 388 C 28 394 48 412 46 442 Z" :fill="`url(#${uid}-icingCap)`" stroke="#f5bdd6" stroke-width="1.4" />
          <path d="M -30 398 L 0 330 L 30 398 Z" :fill="`url(#${uid}-${ft.roof})`" stroke="#fff7ec" stroke-width="1.6" />
          <circle cx="0" cy="322" r="9.5" :fill="`url(#${uid}-cherryGloss)`" />
          <circle cx="-3" cy="319" r="2.8" fill="#ffffff" fill-opacity="0.78" />
          <path d="M -11 584 L -11 544 Q 0 530 11 544 L 11 584 Z" :fill="`url(#${uid}-winGlow)`" stroke="#f4b64c" stroke-width="2" />
          <path d="M -10 668 L -10 634 Q 0 622 10 634 L 10 668 Z" :fill="`url(#${uid}-winGlow)`" stroke="#f4b64c" stroke-width="1.8" />
        </g>

        <!-- 内侧左/右水晶皇冠尖塔 (cx=848, cx=1072) -->
        <g v-for="sp in innerCrownSpires" :key="`ic-${sp.cx}`" :transform="`translate(${sp.cx} 0)`">
          <rect x="-38" y="362" width="76" height="386" :fill="`url(#${uid}-${sp.body})`" stroke="#f4b64c" stroke-width="1.8" />
          <rect x="-46" y="352" width="92" height="14" rx="4" fill="#fff9fd" stroke="#f4b64c" stroke-width="1.5" />
          <path d="M -46 366 Q -34 386 -22 366 Q -10 390 2 366 Q 14 386 26 366 Q 38 386 46 366 Z" :fill="sp.drip" />
          <path d="M -50 354 L 0 194 L 50 354 Z" :fill="`url(#${uid}-${sp.roof})`" stroke="#fff9f0" stroke-width="2" />
          <path d="M -38 318 L 26 276 M -26 278 L 16 250 M -14 238 L 9 224" stroke="#ffffff" stroke-opacity="0.78" stroke-width="5.5" stroke-linecap="round" />
          <line x1="0" y1="194" x2="0" y2="152" stroke="#ce7926" stroke-width="3.2" />
          <path :d="`M 0 156 L ${sp.flagDir * 30} 166 L 0 176 Z`" :fill="sp.flagColor" stroke="#fff5da" stroke-width="1.1" />
          <circle cx="0" cy="150" r="5.5" fill="#ffe77a" stroke="#b5671e" stroke-width="1.2" />
          <rect x="-42" y="486" width="84" height="12" rx="6" :fill="sp.band" stroke="#ffffff" stroke-width="1.2" />
          <path d="M -13 446 L -13 406 Q 0 392 13 406 L 13 446 Z" :fill="`url(#${uid}-winGlow)`" stroke="#f4b64c" stroke-width="2" />
          <path d="M -12 586 L -12 548 Q 0 534 12 548 L 12 586 Z" :fill="`url(#${uid}-winGlow)`" stroke="#f4b64c" stroke-width="2" />
        </g>

        <!-- 中央宏伟华夫主殿与巴洛克螺旋主尖塔 (cx=960, 塔尖 y=82) -->
        <g transform="translate(960 0)">
          <!-- 上层钟楼鼓座 -->
          <rect x="-60" y="274" width="120" height="106" rx="8" :fill="`url(#${uid}-towerBerry)`" stroke="#f4b64c" stroke-width="2.2" />
          <!-- 鎏金糖果大钟圆盘 (global: 960, 312) -->
          <circle cx="0" cy="312" r="28" fill="#fffdf2" :stroke="`url(#${uid}-roseGold)`" stroke-width="4" />
          <circle cx="0" cy="312" r="22" fill="#ffeef6" stroke="#f09ac0" stroke-width="1.2" />
          <line x1="0" y1="312" x2="0" y2="296" stroke="#b5245e" stroke-width="2.4" stroke-linecap="round" />
          <line x1="0" y1="312" x2="11" y2="318" stroke="#b5245e" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="0" cy="312" r="3" fill="#f4b64c" />
          <path d="M -70 278 Q -52 300 -34 278 Q -16 306 2 278 Q 20 302 38 278 Q 54 298 70 278 L 70 264 L -70 264 Z" fill="#ffffff" stroke="#f5bdd6" stroke-width="1.5" />

          <!-- 主螺旋圆锥大尖顶 (apex y=104) -->
          <path d="M -72 266 L 0 104 L 72 266 Z" :fill="`url(#${uid}-roofBerry)`" stroke="#fff7ec" stroke-width="2.4" />
          <path d="M -56 234 L 40 194 M -40 194 L 28 164 M -26 160 L 14 140" stroke="#ffffff" stroke-opacity="0.82" stroke-width="7.5" stroke-linecap="round" />
          <!-- 皇家金冠与八芒糖星 (global: 960, 82) -->
          <path d="M -18 108 L -22 88 L -8 98 L 0 80 L 8 98 L 22 88 L 18 108 Z" :fill="`url(#${uid}-roseGold)`" stroke="#fff7df" stroke-width="1.3" />
          <circle cx="0" cy="76" r="6.5" fill="#fff7b2" stroke="#ce7926" stroke-width="1.5" />

          <!-- 主殿宽阔奶油华夫墙体 -->
          <rect x="-98" y="370" width="196" height="378" rx="10" fill="#fff6fb" stroke="#f4b64c" stroke-width="2.4" />
          <g :clip-path="`url(#${uid}-castleKeepClip)`" stroke="#f2bcd4" stroke-opacity="0.52" stroke-width="1.2">
            <line x1="-98" y1="528" x2="98" y2="528" />
            <line x1="-98" y1="594" x2="98" y2="594" />
            <line x1="-68" y1="370" x2="-68" y2="748" />
            <line x1="68" y1="370" x2="68" y2="748" />
          </g>
          <path
            d="M -108 372 Q -84 398 -60 372 Q -36 404 -12 372 Q 12 400 36 372 Q 60 404 84 372 L 108 372 L 108 354 L -108 354 Z"
            fill="#ff78b4"
            stroke="#fff7fb"
            stroke-width="1.6"
          />

          <!-- 双层 24 瓣宝石糖晶玫瑰花窗 (global: 960, 444) -->
          <g transform="translate(0 444)">
            <circle cx="0" cy="0" r="62" fill="#fff9f2" :stroke="`url(#${uid}-roseGold)`" stroke-width="5.5" />
            <circle cx="0" cy="0" r="52" fill="#ffe6f2" stroke="#e9a954" stroke-width="1.5" />
            <!-- 外层 12 瓣高饱和宝石尖莲瓣 -->
            <path
              v-for="petal in candyRoseOuterPetals"
              :key="`cro-${petal.idx}`"
              :d="petal.d"
              :fill="petal.color"
              stroke="#ffffff"
              stroke-width="1.4"
            />
            <!-- 内层 12 瓣香槟金花丝瓣 -->
            <path
              v-for="petal in candyRoseInnerPetals"
              :key="`cri-${petal.idx}`"
              :d="petal.d"
              fill="#fff3c4"
              fill-opacity="0.82"
              stroke="#ce7926"
              stroke-width="0.9"
            />
            <!-- 24 颗珍珠钉 -->
            <circle
              v-for="dot in roseWindowBeads"
              :key="`rwb-${dot.idx}`"
              :cx="dot.x"
              :cy="dot.y"
              r="2"
              fill="#ffffff"
            />
            <circle cx="0" cy="0" r="14" fill="#fffbe0" :stroke="`url(#${uid}-roseGold)`" stroke-width="2.4" />
            <path d="M 0 -9.5 L 2.8 -2.8 L 9.5 0 L 2.8 2.8 L 0 9.5 L -2.8 2.8 L -9.5 0 L -2.8 -2.8 Z" fill="#ef3c86" />
          </g>

          <!-- 拱门上方暖金迎宾辉光与双翼爱心 -->
          <path d="M -56 748 L -56 644 Q -56 566 0 552 Q 56 566 56 644 L 56 748 Z" :fill="`url(#${uid}-roseGold)`" />
          <path d="M -46 748 L -46 648 Q -46 580 0 568 Q 46 580 46 648 L 46 748 Z" :fill="`url(#${uid}-gateWood)`" />
          <ellipse cx="0" cy="686" rx="34" ry="52" :fill="`url(#${uid}-gateWarmGlow)`" opacity="0.62" />
          <path d="M -40 748 L -40 650 Q -40 588 0 578 Q 40 588 40 650 L 40 748 Z" fill="none" stroke="#ffd88e" stroke-opacity="0.78" stroke-width="1.6" stroke-dasharray="8 6" />
          <line x1="0" y1="572" x2="0" y2="748" stroke="#ffd48a" stroke-width="2.2" />
          <circle cx="-12" cy="682" r="4.2" fill="#ffe690" />
          <circle cx="12" cy="682" r="4.2" fill="#ffe690" />
          <!-- 门楣双翼爱心宝石 -->
          <path d="M -14 552 Q -30 538 -36 550 Q -26 558 -12 558 Z M 14 552 Q 30 538 36 550 Q 26 558 12 558 Z" fill="#fff5cf" stroke="#f4b64c" stroke-width="1" />
          <path d="M 0 544 C -11 533 -22 544 -14 556 L 0 568 L 14 556 C 22 544 11 533 0 544 Z" fill="#ef3c86" stroke="#fff7e2" stroke-width="1.6" />
        </g>
      </g>

      <!-- 8. 底部草莓奶昔镜面糖浆湖、五孔镂空皇家拱桥、奶油天鹅船与软糖莲花灯 -->
      <g class="milkshake-lake">
        <rect x="-40" y="748" width="2000" height="356" :fill="`url(#${uid}-lakeBase)`" />
        <ellipse cx="960" cy="792" rx="580" ry="128" :fill="`url(#${uid}-lakeGlow)`" />

        <!-- 彩虹与城堡水面柔和倒影 -->
        <g opacity="0.24">
          <path d="M 260 748 A 700 190 0 0 0 1660 748" fill="none" stroke="#ff6aa8" stroke-width="18" />
          <path d="M 314 748 A 646 168 0 0 0 1606 748" fill="none" stroke="#ffe072" stroke-width="14" />
          <path d="M 366 748 A 594 148 0 0 0 1554 748" fill="none" stroke="#4ee0ca" stroke-width="14" />
          <path d="M 664 748 L 754 892 L 848 948 L 960 1008 L 1072 948 L 1166 892 L 1256 748 Z" fill="#f28ec0" />
        </g>

        <!-- S 形金粉水波涟漪 -->
        <g fill="none" stroke-linecap="round">
          <path d="M 148 790 Q 312 780 462 794 Q 600 806 726 790" stroke="#ffffff" stroke-opacity="0.78" stroke-width="2.2" />
          <path d="M 1214 790 Q 1344 806 1486 794 Q 1638 780 1784 790" stroke="#ffffff" stroke-opacity="0.78" stroke-width="2.2" />
          <path d="M 268 852 Q 486 840 686 856 Q 828 866 960 854 Q 1120 842 1320 856 Q 1528 868 1696 852" stroke="#ffe8f5" stroke-opacity="0.7" stroke-width="2.4" />
          <path d="M 412 918 Q 620 906 812 922 Q 960 932 1148 918 Q 1348 906 1548 922" stroke="#fff3da" stroke-opacity="0.64" stroke-width="2.2" />
          <line x1="876" y1="774" x2="1044" y2="774" stroke="#fffef2" stroke-opacity="0.86" stroke-width="2.8" />
          <line x1="836" y1="804" x2="1084" y2="804" stroke="#fff2c2" stroke-opacity="0.68" stroke-width="2.4" />
        </g>

        <!-- 五孔 fill-rule="evenodd" 镂空巧克力焦糖皇家拱桥（零 SVG <mask>） -->
        <g class="royal-five-arch-bridge">
          <path :d="fiveArchBridgePath" fill-rule="evenodd" :fill="`url(#${uid}-cocoaBridge)`" stroke="#f4b64c" stroke-width="1.6" />
          <path d="M 608 778 Q 960 714 1312 778" fill="none" stroke="#fff8ef" stroke-width="5.5" stroke-linecap="round" />
          <path d="M 608 778 Q 960 714 1312 778" fill="none" stroke="#ef3c86" stroke-width="2.2" stroke-dasharray="14 12" />
          <!-- 桥畔 4 盏拐杖糖路灯 -->
          <g v-for="bl in bridgeLamps" :key="`brl-${bl.x}`" :transform="`translate(${bl.x} ${bl.y})`">
            <line x1="0" y1="12" x2="0" y2="-12" stroke="#ffffff" stroke-width="3.8" />
            <line x1="0" y1="12" x2="0" y2="-12" :stroke="bl.stripe" stroke-width="1.8" stroke-dasharray="4 4" />
            <circle cx="0" cy="-16" r="5.2" fill="#fff7b8" stroke="#ce7926" stroke-width="1.2" />
          </g>
        </g>

        <!-- 2 只奶油裱花天鹅船 -->
        <g v-for="sw in swanBoats" :key="`sw-${sw.x}`" :transform="`translate(${sw.x} ${sw.y}) scale(${sw.dir} 1)`">
          <ellipse cx="0" cy="14" rx="44" ry="8" fill="#ffffff" fill-opacity="0.54" />
          <path d="M -38 8 C -28 20 26 20 38 6 C 24 0 18 -14 26 -24 C 30 -32 22 -38 16 -30 C 12 -24 14 -12 8 -6 C -6 -2 -26 -4 -38 8 Z" fill="#fffdf9" stroke="#f7b8d4" stroke-width="1.6" />
          <path d="M -28 4 C -14 -8 6 -4 14 6" fill="none" stroke="#ff9ec8" stroke-width="2.2" stroke-linecap="round" />
          <polygon points="24,-30 31,-28 26,-24" fill="#ffa86e" />
          <circle cx="22" cy="-29" r="1.4" fill="#3b2347" />
        </g>

        <!-- 6 盏水上发光软糖荷花灯 -->
        <g v-for="lotus in lakeLotusLanterns" :key="`lt-${lotus.idx}`" :transform="`translate(${lotus.x} ${lotus.y})`">
          <ellipse cx="0" cy="4" rx="18" ry="5" fill="#7be8d6" fill-opacity="0.82" stroke="#ffffff" stroke-width="1" />
          <path d="M -12 2 Q -6 -10 0 2 Q 6 -10 12 2 Z" :fill="lotus.color" stroke="#ffffff" stroke-width="1" />
          <circle cx="0" cy="-2" r="4.2" fill="#fff9be" />
        </g>
      </g>
    </svg>

    <!-- 第2层：中近景法式甜品花园与皇家庆典华盖 SVG（保持中央通透，零内部动画、零 filter） -->
    <svg
      class="scene-svg layer-mid"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="`${uid}-bankLeft`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffcce2" />
          <stop offset="56%" stop-color="#ffeef6" />
          <stop offset="100%" stop-color="#e8b8e0" />
        </linearGradient>

        <linearGradient :id="`${uid}-bankRight`" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#c2f4eb" />
          <stop offset="56%" stop-color="#ecfcf9" />
          <stop offset="100%" stop-color="#d2cef8" />
        </linearGradient>

        <linearGradient :id="`${uid}-glazeBerry`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ff8cc0" />
          <stop offset="52%" stop-color="#ef3c86" />
          <stop offset="100%" stop-color="#b5205c" />
        </linearGradient>

        <linearGradient :id="`${uid}-glazeBlue`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#8ce4ff" />
          <stop offset="52%" stop-color="#5a9ef5" />
          <stop offset="100%" stop-color="#6c52d4" />
        </linearGradient>

        <linearGradient :id="`${uid}-valanceVelvet`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#ff8ec0" />
          <stop offset="55%" stop-color="#e53c84" />
          <stop offset="100%" stop-color="#a61c56" />
        </linearGradient>

        <radialGradient :id="`${uid}-donutPinkGlaze`" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#ffc2de" />
          <stop offset="46%" stop-color="#ff6aa8" />
          <stop offset="100%" stop-color="#c9266a" />
        </radialGradient>

        <radialGradient :id="`${uid}-donutMatchaGlaze`" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#d9fff6" />
          <stop offset="48%" stop-color="#48dec6" />
          <stop offset="100%" stop-color="#148c7a" />
        </radialGradient>

        <radialGradient :id="`${uid}-donutBlueGlaze`" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#e4d0ff" />
          <stop offset="48%" stop-color="#9462f5" />
          <stop offset="100%" stop-color="#5632b8" />
        </radialGradient>

        <radialGradient :id="`${uid}-donutLemonGlaze`" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#fffce0" />
          <stop offset="50%" stop-color="#ffde66" />
          <stop offset="100%" stop-color="#d98c1c" />
        </radialGradient>

        <radialGradient :id="`${uid}-donutCakeRing`" cx="50%" cy="50%" r="55%">
          <stop offset="34%" stop-color="#b57042" />
          <stop offset="72%" stop-color="#e8b27c" />
          <stop offset="100%" stop-color="#ffe0be" />
        </radialGradient>

        <linearGradient :id="`${uid}-cupWrapper`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#b56c3c" />
          <stop offset="36%" stop-color="#ffdcb4" />
          <stop offset="68%" stop-color="#e8a872" />
          <stop offset="100%" stop-color="#a85e32" />
        </linearGradient>

        <linearGradient :id="`${uid}-creamSwirl`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="58%" stop-color="#ffedf6" />
          <stop offset="100%" stop-color="#ffcce2" />
        </linearGradient>

        <radialGradient :id="`${uid}-lampGlobe`" cx="40%" cy="36%" r="64%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="42%" stop-color="#fff2ad" />
          <stop offset="100%" stop-color="#ff9858" stop-opacity="0.94" />
        </radialGradient>

        <radialGradient :id="`${uid}-cherryRed`" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stop-color="#ffc2d6" />
          <stop offset="32%" stop-color="#ef2d6e" />
          <stop offset="100%" stop-color="#870d36" />
        </radialGradient>
      </defs>

      <!-- 1. 顶部左右皇家庆典帷幔华盖、双层交叉彩旗与 4 盏垂吊糖晶吊灯 -->
      <g class="top-festival-canopy">
        <!-- 左上帷幔华盖 -->
        <path
          d="M -20 -20 L 420 -20 L 420 26 Q 340 76 260 28 Q 180 86 100 32 Q 40 78 -20 34 Z"
          :fill="`url(#${uid}-valanceVelvet)`"
          stroke="#fff5d2"
          stroke-width="2"
        />
        <!-- 右上帷幔华盖 -->
        <path
          d="M 1940 -20 L 1500 -20 L 1500 26 Q 1580 76 1660 28 Q 1740 86 1820 32 Q 1880 78 1940 34 Z"
          :fill="`url(#${uid}-valanceVelvet)`"
          stroke="#fff5d2"
          stroke-width="2"
        />

        <!-- 双层交叉彩旗 -->
        <path d="M -20 56 Q 260 144 590 8" fill="none" stroke="#ce7926" stroke-width="2.2" />
        <g v-for="flag in buntingLeft" :key="`bl-${flag.idx}`" :transform="`translate(${flag.x} ${flag.y}) rotate(${flag.deg})`">
          <path d="M -21 0 Q 0 10 21 0 L 0 42 Z" :fill="flag.color" stroke="#ffffff" stroke-width="1.4" />
          <circle cx="0" cy="14" r="3" fill="#ffffff" fill-opacity="0.86" />
        </g>

        <path d="M 1330 8 Q 1660 144 1940 56" fill="none" stroke="#ce7926" stroke-width="2.2" />
        <g v-for="flag in buntingRight" :key="`br-${flag.idx}`" :transform="`translate(${flag.x} ${flag.y}) rotate(${flag.deg})`">
          <path d="M -21 0 Q 0 10 21 0 L 0 42 Z" :fill="flag.color" stroke="#ffffff" stroke-width="1.4" />
          <circle cx="0" cy="14" r="3" fill="#ffffff" fill-opacity="0.86" />
        </g>

        <!-- 串灯珠本体 -->
        <circle
          v-for="bulb in buntingBulbPositions"
          :key="`bb-${bulb.idx}`"
          :cx="bulb.x"
          :cy="bulb.y"
          r="5"
          fill="#fff9cc"
          stroke="#ce7926"
          stroke-width="1.2"
        />

        <!-- 4 盏垂吊宝石糖晶小吊灯 -->
        <g v-for="ch in hangingSugarChandeliers" :key="`hsc-${ch.x}`" :transform="`translate(${ch.x} ${ch.y})`">
          <line x1="0" :y1="-ch.y" x2="0" y2="-16" stroke="#e5a24c" stroke-width="1.8" stroke-dasharray="5 4" />
          <!-- 丝带小蝴蝶结 -->
          <path d="M 0 -16 C -14 -28 -20 -8 -6 -10 Z M 0 -16 C 14 -28 20 -8 6 -10 Z" :fill="ch.bow" stroke="#ffffff" stroke-width="1" />
          <polygon points="0,-10 14,4 0,24 -14,4" :fill="ch.gem" stroke="#fff7df" stroke-width="1.5" />
          <circle cx="0" cy="4" r="4.5" fill="#fffef2" />
          <polygon points="0,24 5,32 0,40 -5,32" fill="#ffe17d" stroke="#ce7926" stroke-width="0.9" />
        </g>
      </g>

      <!-- 2. 左下前景法式甜品花园 (x: -40..510, y: 560..1100) -->
      <g class="garden-left">
        <path
          d="M -40 1100 L -40 806 Q 112 762 270 834 Q 402 894 508 972 L 508 1100 Z"
          :fill="`url(#${uid}-bankLeft)`"
        />
        <path
          d="M -40 806 Q 112 762 270 834 Q 402 894 508 972 L 478 986 Q 442 942 402 948 Q 362 908 318 906 Q 268 866 218 866 Q 162 836 106 848 Q 50 818 -40 852 Z"
          :fill="`url(#${uid}-glazeBerry)`"
          stroke="#ffffff"
          stroke-opacity="0.68"
          stroke-width="1.5"
        />

        <!-- 3 支三色双螺旋手工波板糖树 -->
        <g v-for="pop in leftLollipops" :key="`lp-${pop.idx}`" :transform="`translate(${pop.x} ${pop.y}) rotate(${pop.rot}) scale(${pop.s})`">
          <rect x="-5.5" y="42" width="11" height="172" rx="5.5" fill="#fff9fc" stroke="#f2bcd4" stroke-width="1.4" />
          <path d="M -5 64 L 5 54 M -5 96 L 5 86 M -5 128 L 5 118 M -5 160 L 5 150" stroke="#ef3c86" stroke-width="2.6" />
          <path d="M 0 58 C -22 42 -30 70 -8 66 Z M 0 58 C 22 42 30 70 8 66 Z" :fill="pop.bowColor" stroke="#ffffff" stroke-width="1.2" />
          <path d="M -3 62 L -14 90 M 3 62 L 14 90" :stroke="pop.bowColor" stroke-width="3.2" stroke-linecap="round" />
          <circle cx="0" cy="60" r="4.6" fill="#ffe688" stroke="#ffffff" stroke-width="1" />
          <circle cx="0" cy="0" r="56" :fill="pop.baseColor" stroke="#ffffff" stroke-width="3.6" />
          <path :d="lollipopSpiralPath" fill="none" stroke="#ffffff" stroke-opacity="0.92" stroke-width="7.8" stroke-linecap="round" />
          <path :d="lollipopSpiralAccentPath" fill="none" :stroke="pop.stripeColor" stroke-opacity="0.88" stroke-width="3.6" stroke-linecap="round" />
          <path d="M -36 -18 A 40 40 0 0 1 -6 -40" fill="none" stroke="#ffffff" stroke-opacity="0.78" stroke-width="6.5" stroke-linecap="round" />
        </g>

        <!-- 四层法式马卡龙塔 -->
        <g transform="translate(80 936)">
          <g transform="translate(-4 52) rotate(-4)">
            <ellipse cx="0" cy="-6" rx="46" ry="15" fill="#d9a2ff" stroke="#ffffff" stroke-width="1.2" />
            <rect x="-44" y="-4" width="88" height="10" rx="5" fill="#fffdf8" stroke="#d4b3f5" stroke-width="1" />
            <ellipse cx="0" cy="8" rx="44" ry="13" fill="#a268f0" stroke="#7c46cc" stroke-width="1" />
          </g>
          <g transform="translate(4 22) rotate(5)">
            <ellipse cx="0" cy="-6" rx="42" ry="14" fill="#ffe478" stroke="#ffffff" stroke-width="1.2" />
            <rect x="-40" y="-4" width="80" height="9" rx="4.5" fill="#fffdf2" stroke="#ebd088" stroke-width="1" />
            <ellipse cx="0" cy="8" rx="40" ry="12" fill="#f0b838" stroke="#c98e1a" stroke-width="1" />
          </g>
          <g transform="translate(-2 -8) rotate(-5)">
            <ellipse cx="0" cy="-6" rx="38" ry="13" fill="#ff7cb4" stroke="#ffffff" stroke-width="1.2" />
            <rect x="-36" y="-4" width="72" height="9" rx="4.5" fill="#fff2f8" stroke="#f5a2c6" stroke-width="1" />
            <ellipse cx="0" cy="8" rx="36" ry="11" fill="#e63e82" stroke="#b5205c" stroke-width="1" />
          </g>
          <g transform="translate(4 -36) rotate(4)">
            <ellipse cx="0" cy="-6" rx="33" ry="11" fill="#6ae8d4" stroke="#ffffff" stroke-width="1.2" />
            <rect x="-31" y="-3" width="62" height="8" rx="4" fill="#f2fffc" stroke="#85e0d2" stroke-width="1" />
            <ellipse cx="0" cy="7" rx="31" ry="10" fill="#2cc2ac" stroke="#188c7b" stroke-width="1" />
          </g>
        </g>

        <!-- 双款立体淋面甜甜圈（草莓洒针 + 抹茶开心果） -->
        <g transform="translate(216 958) rotate(-14)">
          <circle cx="0" cy="0" r="64" :fill="`url(#${uid}-donutCakeRing)`" stroke="#e5a672" stroke-width="2" />
          <path d="M -60 -12 C -62 -46 -32 -66 0 -64 C 36 -66 64 -44 62 -8 C 56 12 52 28 38 22 C 26 42 12 24 -4 34 C -24 44 -34 18 -48 24 C -60 18 -58 2 -60 -12 Z" :fill="`url(#${uid}-donutPinkGlaze)`" stroke="#ffd8ea" stroke-width="1.5" />
          <circle cx="0" cy="0" r="22" fill="#ffeef6" stroke="#b57042" stroke-width="2.5" />
          <g stroke-linecap="round" stroke-width="4.2">
            <line x1="-38" y1="-26" x2="-28" y2="-32" stroke="#fff59d" />
            <line x1="-10" y1="-44" x2="2" y2="-40" stroke="#7ef5e2" />
            <line x1="22" y1="-34" x2="34" y2="-28" stroke="#d4b8ff" />
            <line x1="36" y1="-4" x2="42" y2="8" stroke="#ffffff" />
            <line x1="-42" y1="6" x2="-34" y2="14" stroke="#7ef5e2" />
          </g>
          <path d="M -38 -30 A 44 44 0 0 1 -6 -48" fill="none" stroke="#ffffff" stroke-opacity="0.72" stroke-width="5.2" stroke-linecap="round" />
        </g>

        <g transform="translate(154 1012) rotate(12) scale(0.74)">
          <circle cx="0" cy="0" r="60" :fill="`url(#${uid}-donutCakeRing)`" stroke="#e5a672" stroke-width="2" />
          <path d="M -56 -10 C -58 -44 -30 -62 0 -60 C 34 -62 60 -42 58 -6 C 52 12 48 26 36 20 C 24 38 10 22 -4 30 C -22 38 -32 16 -46 22 C -56 16 -54 2 -56 -10 Z" :fill="`url(#${uid}-donutMatchaGlaze)`" stroke="#e2fff9" stroke-width="1.5" />
          <circle cx="0" cy="0" r="20" fill="#ffeef6" stroke="#b57042" stroke-width="2.2" />
          <path d="M -36 -28 A 40 40 0 0 1 -4 -44" fill="none" stroke="#ffffff" stroke-opacity="0.7" stroke-width="4.8" stroke-linecap="round" />
        </g>

        <!-- 华夫网格双球冰淇淋圣代甜筒 (x=342, y=932) -->
        <g transform="translate(342 932) rotate(14)">
          <!-- 威化脆卷 -->
          <rect x="12" y="-76" width="12" height="46" rx="3" fill="#e8aa72" stroke="#b57042" stroke-width="1.2" transform="rotate(24 18 -54)" />
          <!-- 菱形华夫脆筒 -->
          <polygon points="-32,12 32,12 0,104" :fill="`url(#${uid}-cupWrapper)`" stroke="#a85e32" stroke-width="1.5" />
          <g stroke="#b57042" stroke-opacity="0.55" stroke-width="1.3">
            <line x1="-22" y1="14" x2="10" y2="74" />
            <line x1="-6" y1="14" x2="20" y2="50" />
            <line x1="22" y1="14" x2="-10" y2="74" />
            <line x1="6" y1="14" x2="-20" y2="50" />
          </g>
          <!-- 下球薄荷冰淇淋 -->
          <circle cx="-12" cy="-2" r="28" fill="#7be8d6" stroke="#ffffff" stroke-width="1.5" />
          <!-- 上球覆盆子冰淇淋 -->
          <circle cx="8" cy="-34" r="26" fill="#ff74ad" stroke="#ffffff" stroke-width="1.5" />
          <!-- 鲜红樱桃顶 -->
          <circle cx="6" cy="-64" r="10" :fill="`url(#${uid}-cherryRed)`" />
          <circle cx="3" cy="-67" r="3" fill="#ffffff" fill-opacity="0.78" />
        </g>

        <!-- 心形焦糖椒盐脆饼与巧克力草莓闪电泡芙 -->
        <g transform="translate(426 984) rotate(-18)">
          <path d="M 0 18 C -26 6 -34 -24 -12 -28 C -2 -30 0 -18 0 -12 C 0 -18 2 -30 12 -28 C 34 -24 26 6 0 18 Z" fill="none" stroke="#c97d42" stroke-width="10" stroke-linejoin="round" />
          <path d="M 0 18 C -26 6 -34 -24 -12 -28 C -2 -30 0 -18 0 -12 C 0 -18 2 -30 12 -28 C 34 -24 26 6 0 18 Z" fill="none" stroke="#f0ba82" stroke-width="4" stroke-linejoin="round" />
          <circle cx="-14" cy="-16" r="2" fill="#ffffff" />
          <circle cx="14" cy="-16" r="2" fill="#ffffff" />
          <circle cx="0" cy="10" r="2" fill="#ffffff" />
        </g>

        <!-- 2 盏带巴洛克玫瑰金托架拐杖糖路灯 -->
        <g transform="translate(142 718)">
          <path d="M 0 120 L 0 0 C 0 -22 24 -22 24 -4" fill="none" stroke="#ffffff" stroke-width="10.5" stroke-linecap="round" />
          <path d="M 0 120 L 0 0 C 0 -22 24 -22 24 -4" fill="none" stroke="#ef3c86" stroke-width="5.5" stroke-dasharray="10 10" stroke-linecap="round" />
          <path d="M 2 24 Q 14 22 20 12" fill="none" stroke="#f4b64c" stroke-width="2" />
          <circle cx="24" cy="4" r="12.5" :fill="`url(#${uid}-lampGlobe)`" stroke="#ce7926" stroke-width="1.8" />
        </g>
        <g transform="translate(348 796)">
          <path d="M 0 106 L 0 0 C 0 -20 22 -20 22 -4" fill="none" stroke="#ffffff" stroke-width="9.5" stroke-linecap="round" />
          <path d="M 0 106 L 0 0 C 0 -20 22 -20 22 -4" fill="none" stroke="#2ccab4" stroke-width="5" stroke-dasharray="10 10" stroke-linecap="round" />
          <path d="M 2 20 Q 12 18 18 10" fill="none" stroke="#f4b64c" stroke-width="1.8" />
          <circle cx="22" cy="4" r="11.5" :fill="`url(#${uid}-lampGlobe)`" stroke="#ce7926" stroke-width="1.6" />
        </g>

        <!-- 左边缘水晶冰糖簇 -->
        <g transform="translate(476 1006)">
          <polygon points="0,0 -8,-38 2,-48 12,-34 10,0" fill="#8cf5e5" fill-opacity="0.88" stroke="#ffffff" stroke-width="1.3" />
          <polygon points="10,2 14,-28 24,-34 28,-22 20,2" fill="#ffb8da" fill-opacity="0.9" stroke="#ffffff" stroke-width="1.3" />
          <polygon points="-14,4 -20,-20 -10,-26 -2,-16 -4,4" fill="#d4b8ff" fill-opacity="0.88" stroke="#ffffff" stroke-width="1.2" />
        </g>
      </g>

      <!-- 3. 右下前景法式甜品花园 (x: 1410..1960, y: 560..1100) -->
      <g class="garden-right">
        <path
          d="M 1960 1100 L 1960 806 Q 1808 762 1650 834 Q 1518 894 1412 972 L 1412 1100 Z"
          :fill="`url(#${uid}-bankRight)`"
        />
        <path
          d="M 1960 806 Q 1808 762 1650 834 Q 1518 894 1412 972 L 1442 986 Q 1478 942 1518 948 Q 1558 908 1602 906 Q 1652 866 1702 866 Q 1758 836 1814 848 Q 1870 818 1960 852 Z"
          :fill="`url(#${uid}-glazeBlue)`"
          stroke="#ffffff"
          stroke-opacity="0.68"
          stroke-width="1.5"
        />

        <!-- 2 支手工波板糖树 -->
        <g v-for="pop in rightLollipops" :key="`rp-${pop.idx}`" :transform="`translate(${pop.x} ${pop.y}) rotate(${pop.rot}) scale(${pop.s})`">
          <rect x="-5.5" y="42" width="11" height="172" rx="5.5" fill="#fff9fc" stroke="#bdebe2" stroke-width="1.4" />
          <path d="M -5 64 L 5 54 M -5 96 L 5 86 M -5 128 L 5 118 M -5 160 L 5 150" stroke="#2ccab4" stroke-width="2.6" />
          <path d="M 0 58 C -22 42 -30 70 -8 66 Z M 0 58 C 22 42 30 70 8 66 Z" :fill="pop.bowColor" stroke="#ffffff" stroke-width="1.2" />
          <circle cx="0" cy="60" r="4.6" fill="#ffe688" stroke="#ffffff" stroke-width="1" />
          <circle cx="0" cy="0" r="56" :fill="pop.baseColor" stroke="#ffffff" stroke-width="3.6" />
          <path :d="lollipopSpiralPath" fill="none" stroke="#ffffff" stroke-opacity="0.92" stroke-width="7.8" stroke-linecap="round" />
          <path :d="lollipopSpiralAccentPath" fill="none" :stroke="pop.stripeColor" stroke-opacity="0.88" stroke-width="3.6" stroke-linecap="round" />
          <path d="M -36 -18 A 40 40 0 0 1 -6 -40" fill="none" stroke="#ffffff" stroke-opacity="0.78" stroke-width="6.5" stroke-linecap="round" />
        </g>

        <!-- 皇家三层裱花纸杯蛋糕圣代塔 (x=1818, y=920) -->
        <g transform="translate(1818 920)">
          <polygon points="-64,-8 64,-8 46,78 -46,78" :fill="`url(#${uid}-cupWrapper)`" stroke="#fff7df" stroke-width="1.8" />
          <g stroke="#a85e32" stroke-opacity="0.45" stroke-width="1.8">
            <line x1="-42" y1="-6" x2="-30" y2="76" />
            <line x1="-21" y1="-6" x2="-15" y2="76" />
            <line x1="0" y1="-6" x2="0" y2="76" />
            <line x1="21" y1="-6" x2="15" y2="76" />
            <line x1="42" y1="-6" x2="30" y2="76" />
          </g>
          <!-- 双威化脆卷 -->
          <g transform="translate(28 -78) rotate(26)">
            <rect x="-7" y="-44" width="14" height="68" rx="4" fill="#f0ba82" stroke="#a85e32" stroke-width="1.3" />
            <path d="M -7 -26 L 7 -36 M -7 -8 L 7 -18 M -7 10 L 7 0" stroke="#8f4e34" stroke-width="2" />
          </g>
          <g transform="translate(-28 -72) rotate(-22)">
            <rect x="-6" y="-36" width="12" height="58" rx="4" fill="#ffd9ea" stroke="#ef3c86" stroke-width="1.2" />
            <path d="M -6 -20 L 6 -28 M -6 -4 L 6 -12" stroke="#ef3c86" stroke-width="1.8" />
          </g>
          <!-- 三层奶油漩涡 -->
          <path d="M -70 -6 C -74 -40 -40 -54 0 -54 C 40 -54 74 -40 70 -6 Z" :fill="`url(#${uid}-creamSwirl)`" stroke="#f5bdd6" stroke-width="1.6" />
          <path d="M -52 -46 C -52 -74 -26 -88 0 -88 C 26 -88 52 -74 52 -46 Z" :fill="`url(#${uid}-creamSwirl)`" stroke="#f5bdd6" stroke-width="1.5" />
          <path d="M -32 -82 C -28 -106 -12 -122 0 -126 C 12 -122 28 -106 32 -82 Z" fill="#ffffff" stroke="#f7cce0" stroke-width="1.4" />
          <circle cx="-26" cy="-30" r="4" fill="#4ee0ca" />
          <circle cx="24" cy="-26" r="4" fill="#ffe172" />
          <circle cx="-6" cy="-68" r="4" fill="#ff6aa8" />
          <circle cx="0" cy="-134" r="15.5" :fill="`url(#${uid}-cherryRed)`" />
          <circle cx="-5" cy="-139" r="4.5" fill="#ffffff" fill-opacity="0.78" />
        </g>

        <!-- 蓝莓星空甜甜圈 + 柠檬蛋白霜甜甜圈 -->
        <g transform="translate(1668 958) rotate(12)">
          <circle cx="0" cy="0" r="58" :fill="`url(#${uid}-donutCakeRing)`" stroke="#e5a672" stroke-width="2" />
          <path d="M -55 -10 C -56 -42 -30 -60 0 -58 C 32 -60 58 -40 56 -6 C 50 12 46 26 34 20 C 22 38 10 22 -4 30 C -22 38 -32 16 -44 22 C -54 16 -52 2 -55 -10 Z" :fill="`url(#${uid}-donutBlueGlaze)`" stroke="#eee2ff" stroke-width="1.5" />
          <circle cx="0" cy="0" r="20" fill="#ecfcf9" stroke="#b57042" stroke-width="2.2" />
          <g stroke-linecap="round" stroke-width="4">
            <line x1="-34" y1="-22" x2="-24" y2="-28" stroke="#ff7cb4" />
            <line x1="-8" y1="-38" x2="2" y2="-35" stroke="#ffe772" />
            <line x1="20" y1="-30" x2="30" y2="-24" stroke="#7ef5e2" />
          </g>
          <path d="M -34 -26 A 40 40 0 0 1 -6 -42" fill="none" stroke="#ffffff" stroke-opacity="0.72" stroke-width="4.6" stroke-linecap="round" />
        </g>

        <g transform="translate(1736 1018) rotate(-14) scale(0.68)">
          <circle cx="0" cy="0" r="58" :fill="`url(#${uid}-donutCakeRing)`" stroke="#e5a672" stroke-width="2" />
          <path d="M -54 -10 C -56 -42 -30 -60 0 -58 C 32 -60 58 -40 56 -6 C 50 12 46 26 34 20 C 22 38 10 22 -4 30 C -22 38 -32 16 -44 22 C -54 16 -52 2 -54 -10 Z" :fill="`url(#${uid}-donutLemonGlaze)`" stroke="#fff8d6" stroke-width="1.5" />
          <circle cx="0" cy="0" r="20" fill="#ecfcf9" stroke="#b57042" stroke-width="2.2" />
        </g>

        <!-- 法式草莓千层酥泡芙塔 (x=1546, y=946) -->
        <g transform="translate(1546 946)">
          <rect x="-42" y="28" width="84" height="14" rx="4" fill="#f0b672" stroke="#a85e24" stroke-width="1.2" />
          <rect x="-38" y="16" width="76" height="12" rx="6" fill="#fff6fa" stroke="#f5bdd6" stroke-width="1" />
          <rect x="-36" y="4" width="72" height="12" rx="4" fill="#f0b672" stroke="#a85e24" stroke-width="1.2" />
          <rect x="-32" y="-8" width="64" height="12" rx="6" fill="#fff6fa" stroke="#f5bdd6" stroke-width="1" />
          <rect x="-30" y="-20" width="60" height="12" rx="4" fill="#e59e54" stroke="#8f4e34" stroke-width="1.2" />
          <!-- 顶部草莓与奶油尖 -->
          <circle cx="-12" cy="-28" r="9" :fill="`url(#${uid}-cherryRed)`" />
          <circle cx="12" cy="-28" r="9" :fill="`url(#${uid}-cherryRed)`" />
          <path d="M -10 -20 Q 0 -46 10 -20 Z" fill="#ffffff" stroke="#f7bdd6" stroke-width="1.1" />
        </g>

        <!-- 姜饼五角星饼干 -->
        <g transform="translate(1476 1004) rotate(18)">
          <path d="M 0 -22 L 6.5 -7.5 L 22 -5.5 L 10 5.5 L 13.5 21 L 0 13 L -13.5 21 L -10 5.5 L -22 -5.5 L -6.5 -7.5 Z" fill="#d9945a" stroke="#fff7df" stroke-width="2.2" />
          <circle cx="0" cy="0" r="4" fill="#ef3c86" />
        </g>

        <!-- 2 盏对称巴洛克拐杖糖路灯 -->
        <g transform="translate(1572 796)">
          <path d="M 0 106 L 0 0 C 0 -20 -22 -20 -22 -4" fill="none" stroke="#ffffff" stroke-width="9.5" stroke-linecap="round" />
          <path d="M 0 106 L 0 0 C 0 -20 -22 -20 -22 -4" fill="none" stroke="#9f72f8" stroke-width="5" stroke-dasharray="10 10" stroke-linecap="round" />
          <path d="M -2 20 Q -12 18 -18 10" fill="none" stroke="#f4b64c" stroke-width="1.8" />
          <circle cx="-22" cy="4" r="11.5" :fill="`url(#${uid}-lampGlobe)`" stroke="#ce7926" stroke-width="1.6" />
        </g>
        <g transform="translate(1778 718)">
          <path d="M 0 120 L 0 0 C 0 -22 -24 -22 -24 -4" fill="none" stroke="#ffffff" stroke-width="10.5" stroke-linecap="round" />
          <path d="M 0 120 L 0 0 C 0 -22 -24 -22 -24 -4" fill="none" stroke="#ef3c86" stroke-width="5.5" stroke-dasharray="10 10" stroke-linecap="round" />
          <path d="M -2 24 Q -14 22 -20 12" fill="none" stroke="#f4b64c" stroke-width="2" />
          <circle cx="-24" cy="4" r="12.5" :fill="`url(#${uid}-lampGlobe)`" stroke="#ce7926" stroke-width="1.8" />
        </g>
      </g>

      <!-- 4. 底部糖霜蕾丝波浪岸边 -->
      <path
        d="M -20 1096 L -20 1030 Q 92 1004 204 1036 Q 320 1066 452 1034 Q 596 1058 748 1046 Q 960 1066 1172 1046 Q 1324 1058 1468 1034 Q 1600 1066 1716 1036 Q 1828 1004 1940 1030 L 1940 1096 Z"
        fill="#fff8fc"
        fill-opacity="0.78"
      />
    </svg>

    <!-- 第3层：单一三段式合批预烘焙精灵画布 -->
    <canvas ref="wonderlandCanvas" class="wonderland-canvas"></canvas>

    <!-- 第4层：洛可可玫瑰金糖霜蕾丝角饰画框（144px，小窗自动隐藏） -->
    <div class="sugarland-frame">
      <svg class="frame-corner top-left" viewBox="0 0 144 144" fill="none">
        <path d="M 5 118 L 5 22 L 22 5 L 118 5" stroke="#ce7926" stroke-opacity="0.58" stroke-width="1.6" />
        <path d="M 13 92 L 13 27 L 27 13 L 92 13" stroke="#ef3c86" stroke-opacity="0.34" stroke-width="1" />
        <path d="M 22 36 C 36 36 36 22 50 22 M 36 22 C 36 36 22 36 22 50" stroke="#f4b64c" stroke-opacity="0.62" stroke-width="1.3" stroke-linecap="round" />
        <path d="M 58 13 Q 68 24 80 13 M 13 58 Q 24 68 13 80" stroke="#38dec6" stroke-opacity="0.52" stroke-width="1.1" />
        <g transform="translate(24 24)">
          <circle cx="0" cy="0" r="10" stroke="#ce7926" stroke-opacity="0.68" stroke-width="1.2" />
          <circle cx="0" cy="0" r="6" stroke="#f4b64c" stroke-opacity="0.55" stroke-width="0.9" stroke-dasharray="2 2" />
          <path d="M 0 -6 L 2 -2 L 6 0 L 2 2 L 0 6 L -2 2 L -6 0 L -2 -2 Z" fill="#ef3c86" />
        </g>
        <path d="M 86 5 L 91 10 L 86 15 L 81 10 Z M 5 86 L 10 91 L 15 86 L 10 81 Z" fill="#38dec6" fill-opacity="0.82" />
      </svg>

      <svg class="frame-corner top-right" viewBox="0 0 144 144" fill="none">
        <path d="M 139 118 L 139 22 L 122 5 L 26 5" stroke="#ce7926" stroke-opacity="0.58" stroke-width="1.6" />
        <path d="M 131 92 L 131 27 L 117 13 L 52 13" stroke="#ef3c86" stroke-opacity="0.34" stroke-width="1" />
        <path d="M 122 36 C 108 36 108 22 94 22 M 108 22 C 108 36 122 36 122 50" stroke="#f4b64c" stroke-opacity="0.62" stroke-width="1.3" stroke-linecap="round" />
        <path d="M 86 13 Q 76 24 64 13 M 131 58 Q 120 68 131 80" stroke="#38dec6" stroke-opacity="0.52" stroke-width="1.1" />
        <g transform="translate(120 24)">
          <circle cx="0" cy="0" r="10" stroke="#ce7926" stroke-opacity="0.68" stroke-width="1.2" />
          <circle cx="0" cy="0" r="6" stroke="#f4b64c" stroke-opacity="0.55" stroke-width="0.9" stroke-dasharray="2 2" />
          <path d="M 0 -6 L 2 -2 L 6 0 L 2 2 L 0 6 L -2 2 L -6 0 L -2 -2 Z" fill="#ef3c86" />
        </g>
        <path d="M 58 5 L 53 10 L 58 15 L 63 10 Z M 139 86 L 134 91 L 129 86 L 134 81 Z" fill="#38dec6" fill-opacity="0.82" />
      </svg>

      <svg class="frame-corner bottom-left" viewBox="0 0 144 144" fill="none">
        <path d="M 5 26 L 5 122 L 22 139 L 118 139" stroke="#ce7926" stroke-opacity="0.58" stroke-width="1.6" />
        <path d="M 13 52 L 13 117 L 27 131 L 92 131" stroke="#38dec6" stroke-opacity="0.4" stroke-width="1" />
        <path d="M 22 108 C 36 108 36 122 50 122 M 36 122 C 36 108 22 108 22 94" stroke="#f4b64c" stroke-opacity="0.62" stroke-width="1.3" stroke-linecap="round" />
        <g transform="translate(24 120)">
          <circle cx="0" cy="0" r="10" stroke="#ce7926" stroke-opacity="0.68" stroke-width="1.2" />
          <circle cx="0" cy="0" r="6" stroke="#f4b64c" stroke-opacity="0.55" stroke-width="0.9" stroke-dasharray="2 2" />
          <path d="M 0 -6 L 2 -2 L 6 0 L 2 2 L 0 6 L -2 2 L -6 0 L -2 -2 Z" fill="#9f72f8" />
        </g>
        <path d="M 86 139 L 91 134 L 86 129 L 81 134 Z M 5 58 L 10 53 L 15 58 L 10 63 Z" fill="#ff7ab4" fill-opacity="0.82" />
      </svg>

      <svg class="frame-corner bottom-right" viewBox="0 0 144 144" fill="none">
        <path d="M 139 26 L 139 122 L 122 139 L 26 139" stroke="#ce7926" stroke-opacity="0.58" stroke-width="1.6" />
        <path d="M 131 52 L 131 117 L 117 131 L 52 131" stroke="#38dec6" stroke-opacity="0.4" stroke-width="1" />
        <path d="M 122 108 C 108 108 108 122 94 122 M 108 122 C 108 108 122 108 122 94" stroke="#f4b64c" stroke-opacity="0.62" stroke-width="1.3" stroke-linecap="round" />
        <g transform="translate(120 120)">
          <circle cx="0" cy="0" r="10" stroke="#ce7926" stroke-opacity="0.68" stroke-width="1.2" />
          <circle cx="0" cy="0" r="6" stroke="#f4b64c" stroke-opacity="0.55" stroke-width="0.9" stroke-dasharray="2 2" />
          <path d="M 0 -6 L 2 -2 L 6 0 L 2 2 L 0 6 L -2 2 L -6 0 L -2 -2 Z" fill="#9f72f8" />
        </g>
        <path d="M 58 139 L 53 134 L 58 129 L 63 134 Z M 139 58 L 134 53 L 129 58 L 134 63 Z" fill="#ff7ab4" fill-opacity="0.82" />
      </svg>

      <div class="frame-divider divider-top"></div>
      <div class="frame-divider divider-bottom"></div>
    </div>

    <!-- 第5层：静态预烘焙糖霜细噪点纹理 -->
    <div
      v-if="grainTextureUrl"
      class="sugar-grain"
      :style="{ backgroundImage: `url(${grainTextureUrl})` }"
    ></div>

    <!-- 第6层：柔和粉紫珍珠边缘暗角 -->
    <div class="sugarland-vignette"></div>
  </div>
</template>

<script lang="ts">
let instanceSeq = 0
</script>

<script setup lang="ts">
import { isLowMemoryMode } from '@/hooks/useMemoryOptimization'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps<{
  embedded?: boolean
}>()

const uid = `sl-${++instanceSeq}`

const SVG_WIDTH = 1920
const SVG_HEIGHT = 1080
const SVG_BLEED = 24
const PARALLAX_FAR = 0.18
const PARALLAX_MID = 0.44
const FERRIS_CX = 290
const FERRIS_CY = 456
const FERRIS_BULB_RADIUS = 188
const WISP_TRAIL_LENGTH = 8
const BLOOM_SLOT_COUNT = 2
const BLOOM_SPARK_COUNT = 8

const containerRef = ref<HTMLElement | null>(null)
const wonderlandCanvas = ref<HTMLCanvasElement | null>(null)
const grainTextureUrl = ref('')

const settingsStore = useSettingsStore()
const playerStore = usePlayerStore()

const isDocumentHidden = ref(typeof document !== 'undefined' ? document.hidden : false)
const prefersReducedMotion = ref(false)

// 零唤醒完全暂停条件
const isAnimationPaused = computed(() => {
  return (
    isLowMemoryMode.value ||
    isDocumentHidden.value ||
    prefersReducedMotion.value ||
    (!props.embedded && playerStore.showLyrics)
  )
})

const createRng = (seed: number) => {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ==================== 静态 SVG 几何预计算 ====================
const buildRadialLines = (count: number, r1: number, r2: number) => {
  return Array.from({ length: count }, (_, idx) => {
    const a = (idx * Math.PI * 2) / count
    return {
      idx,
      x1: (Math.cos(a) * r1).toFixed(1),
      y1: (Math.sin(a) * r1).toFixed(1),
      x2: (Math.cos(a) * r2).toFixed(1),
      y2: (Math.sin(a) * r2).toFixed(1)
    }
  })
}

const buildCirclePoints = (count: number, radius: number, startRad = 0) => {
  return Array.from({ length: count }, (_, idx) => {
    const a = startRad + (idx * Math.PI * 2) / count
    return {
      idx,
      x: Number((Math.cos(a) * radius).toFixed(1)),
      y: Number((Math.sin(a) * radius).toFixed(1))
    }
  })
}

const haloRays = buildRadialLines(24, 286, 444)
const haloBeads = buildCirclePoints(36, 318)
const astrolabeScrolls = [0, 90, 180, 270].map((deg, idx) => {
  const rad = (deg * Math.PI) / 180
  const rad2 = ((deg + 36) * Math.PI) / 180
  const r = 352
  const rm = 382
  const x1 = (Math.cos(rad) * r).toFixed(1)
  const y1 = (Math.sin(rad) * r).toFixed(1)
  const mx = (Math.cos((rad + rad2) * 0.5) * rm).toFixed(1)
  const my = (Math.sin((rad + rad2) * 0.5) * rm).toFixed(1)
  const x2 = (Math.cos(rad2) * r).toFixed(1)
  const y2 = (Math.sin(rad2) * r).toFixed(1)
  return { idx, d: `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}` }
})

const buildPetalSet = (count: number, r0: number, rTip: number, spanDeg: number, offsetDeg: number) => {
  const colors = ['#ef3c86', '#38dec6', '#ffe066', '#6bc8ff', '#9f72f8', '#ff9e75']
  return Array.from({ length: count }, (_, idx) => {
    const mid = (idx * (360 / count) + offsetDeg) * (Math.PI / 180)
    const span = spanDeg * (Math.PI / 180)
    const rCtrl = r0 + (rTip - r0) * 0.62
    const x1 = Math.cos(mid - span) * r0
    const y1 = Math.sin(mid - span) * r0
    const x2 = Math.cos(mid + span) * r0
    const y2 = Math.sin(mid + span) * r0
    const c1x = Math.cos(mid - span * 0.9) * rCtrl
    const c1y = Math.sin(mid - span * 0.9) * rCtrl
    const c2x = Math.cos(mid + span * 0.9) * rCtrl
    const c2y = Math.sin(mid + span * 0.9) * rCtrl
    const tx = Math.cos(mid) * rTip
    const ty = Math.sin(mid) * rTip
    return {
      idx,
      d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)} Z`,
      color: colors[idx % colors.length]
    }
  })
}

const candyRoseOuterPetals = buildPetalSet(12, 14, 48, 12.2, -90)
const candyRoseInnerPetals = buildPetalSet(12, 13, 30, 9.2, -75)
const roseWindowBeads = buildCirclePoints(24, 52)

const ferrisSpokes = buildCirclePoints(16, 196, -Math.PI / 2)
const ferrisInnerStarPoints = Array.from({ length: 16 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 8
  const r = i % 2 === 0 ? 128 : 76
  return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`
}).join(' ')

const ferrisBulbColors = ['#ef3c86', '#ffe066', '#38dec6', '#9f72f8']
const ferrisBulbs = buildCirclePoints(32, FERRIS_BULB_RADIUS, -Math.PI / 2).map((pt) => ({
  ...pt,
  color: ferrisBulbColors[pt.idx % ferrisBulbColors.length]
}))

const gondolaColors = ['#ff85ba', '#6ee8d5', '#ffe172', '#bfa0ff', '#ffb892', '#82d4ff']
const ferrisGondolas = buildCirclePoints(12, 196, -Math.PI / 2).map((pt) => ({
  ...pt,
  color: gondolaColors[pt.idx % gondolaColors.length],
  style: pt.idx % 3
}))

const carouselColumns = [-130, -82, -32, 32, 82, 130]
const carouselHorses = [
  { idx: 0, x: -102, y: 74, dir: 1, color: '#fff8fb' },
  { idx: 1, x: -50, y: 56, dir: 1, color: '#ffbdd9' },
  { idx: 2, x: 50, y: 72, dir: -1, color: '#baf5ea' },
  { idx: 3, x: 102, y: 54, dir: -1, color: '#ffe694' },
  { idx: 4, x: -78, y: 2, dir: 1, color: '#d8c2ff' },
  { idx: 5, x: 78, y: -4, dir: -1, color: '#ffd0e6' }
]

const trainCarriages = [
  { body: '#4ee0ca', roof: '#fff8de' },
  { body: '#c2a2ff', roof: '#ff9cc8' },
  { body: '#ffe078', roof: '#8ef5e4' }
]

const outerOnionTowers = [
  { cx: 664, body: 'towerMint', roof: 'roofLav', finial: '#ef3c86' },
  { cx: 1256, body: 'towerLav', roof: 'roofMint', finial: '#ffe066' }
]

const macaronFortTowers = [
  { cx: 754, roof: 'roofBerry' },
  { cx: 1166, roof: 'roofMint' }
]

const innerCrownSpires = [
  { cx: 848, body: 'towerMint', roof: 'roofMint', drip: '#ff8ec0', band: '#ff9cc8', flagDir: 1, flagColor: '#ef3c86' },
  { cx: 1072, body: 'towerLav', roof: 'roofLav', drip: '#6ee8d5', band: '#7be8d6', flagDir: -1, flagColor: '#38dec6' }
]

const distantCandyTrees = [
  { idx: 0, x: 54, y: 650, s: 0.92, color: '#ff8cc0' },
  { idx: 1, x: 106, y: 638, s: 0.72, color: '#6ee8d5' },
  { idx: 2, x: 432, y: 658, s: 0.78, color: '#ffe078' },
  { idx: 3, x: 598, y: 656, s: 0.84, color: '#c2a2ff' },
  { idx: 4, x: 1326, y: 658, s: 0.76, color: '#6ee8d5' },
  { idx: 5, x: 1384, y: 650, s: 0.92, color: '#ff8cc0' },
  { idx: 6, x: 1852, y: 644, s: 0.88, color: '#c2a2ff' },
  { idx: 7, x: 1898, y: 658, s: 0.72, color: '#ffb892' }
]

// 单条 fill-rule="evenodd" 五孔镂空皇家拱桥复合路径（零 SVG <mask>）
const fiveArchBridgePath = (() => {
  const outer = 'M 608 790 Q 960 726 1312 790 L 1312 828 L 608 828 Z'
  const holes = [714, 836, 960, 1084, 1206].map((cx) => {
    const r = cx === 960 ? 38 : 30
    const yBase = 828
    const ySpring = cx === 960 ? 792 : 802
    return `M ${cx - r} ${yBase} L ${cx - r} ${ySpring} A ${r} ${r * 0.82} 0 0 1 ${cx + r} ${ySpring} L ${cx + r} ${yBase} Z`
  })
  return [outer, ...holes].join(' ')
})()

const bridgeLamps = [
  { x: 774, y: 746, stripe: '#ef3c86' },
  { x: 896, y: 734, stripe: '#38dec6' },
  { x: 1024, y: 734, stripe: '#9f72f8' },
  { x: 1146, y: 746, stripe: '#ef3c86' }
]

const swanBoats = [
  { x: 534, y: 842, dir: 1 },
  { x: 1390, y: 848, dir: -1 }
]

const lakeLotusLanterns = [
  { idx: 0, x: 642, y: 888, color: '#ff8ec0' },
  { idx: 1, x: 764, y: 944, color: '#ffe172' },
  { idx: 2, x: 886, y: 896, color: '#c2a2ff' },
  { idx: 3, x: 1044, y: 904, color: '#ff8ec0' },
  { idx: 4, x: 1168, y: 948, color: '#7be8d6' },
  { idx: 5, x: 1284, y: 886, color: '#ffe172' }
]

// 几何螺旋波板糖路径生成器
const buildSpiralPath = (turns: number, maxR: number, angleOffset = 0): string => {
  const steps = 64
  const parts: string[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const angle = angleOffset + t * turns * Math.PI * 2
    const r = t * maxR
    const x = (Math.cos(angle) * r).toFixed(1)
    const y = (Math.sin(angle) * r).toFixed(1)
    parts.push(i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`)
  }
  return parts.join(' ')
}

const lollipopSpiralPath = buildSpiralPath(2.45, 50, 0)
const lollipopSpiralAccentPath = buildSpiralPath(2.25, 48, Math.PI)

const leftLollipops = [
  { idx: 0, x: 52, y: 720, s: 0.98, rot: -16, baseColor: '#ff7cb4', stripeColor: '#ffe982', bowColor: '#5ae4cf' },
  { idx: 1, x: 264, y: 804, s: 0.78, rot: 14, baseColor: '#66e6d2', stripeColor: '#ff7cb4', bowColor: '#c2a2ff' },
  { idx: 2, x: 392, y: 896, s: 0.56, rot: 22, baseColor: '#b992ff', stripeColor: '#fff08c', bowColor: '#ff8cc0' }
]

const rightLollipops = [
  { idx: 0, x: 1872, y: 712, s: 0.96, rot: 18, baseColor: '#a87cf8', stripeColor: '#75f0de', bowColor: '#ff85ba' },
  { idx: 1, x: 1646, y: 802, s: 0.76, rot: -14, baseColor: '#ff8ec0', stripeColor: '#6ee8d5', bowColor: '#ffe172' }
]

const sampleQuadBezier = (
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  t: number
) => {
  const mt = 1 - t
  const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1
  const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1
  const dx = 2 * mt * (cx - x0) + 2 * t * (x1 - cx)
  const dy = 2 * mt * (cy - y0) + 2 * t * (y1 - cy)
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), deg: Number(deg.toFixed(1)) }
}

const buntingPalette = ['#ef3c86', '#38dec6', '#ffe066', '#9f72f8', '#ff9e75']

const buntingLeft = Array.from({ length: 8 }, (_, idx) => {
  const t = 0.08 + idx * 0.118
  const pt = sampleQuadBezier(-20, 56, 260, 144, 590, 8, t)
  return { idx, ...pt, color: buntingPalette[idx % buntingPalette.length] }
})

const buntingRight = Array.from({ length: 8 }, (_, idx) => {
  const t = 0.08 + idx * 0.118
  const pt = sampleQuadBezier(1330, 8, 1660, 144, 1940, 56, t)
  return { idx, ...pt, color: buntingPalette[(idx + 2) % buntingPalette.length] }
})

const buntingBulbPositions = [
  ...Array.from({ length: 5 }, (_, idx) => {
    const pt = sampleQuadBezier(-20, 56, 260, 144, 590, 8, 0.14 + idx * 0.18)
    return { idx, x: pt.x, y: Number((pt.y + 4).toFixed(1)) }
  }),
  ...Array.from({ length: 5 }, (_, idx) => {
    const pt = sampleQuadBezier(1330, 8, 1660, 144, 1940, 56, 0.14 + idx * 0.18)
    return { idx: idx + 5, x: pt.x, y: Number((pt.y + 4).toFixed(1)) }
  })
]

const hangingSugarChandeliers = [
  { x: 118, y: 122, bow: '#38dec6', gem: '#ff8cc0' },
  { x: 286, y: 138, bow: '#ff8cc0', gem: '#c2a2ff' },
  { x: 1634, y: 138, bow: '#ffe172', gem: '#7be8d6' },
  { x: 1802, y: 122, bow: '#c2a2ff', gem: '#ff8cc0' }
]

// ==================== Canvas 光点锚点与结构 ====================
interface LightAnchor {
  x: number
  y: number
  parallax: number
  haloRadius: number
  coreRadius: number
  haloIdx: number
  phase: number
  freq: number
  compactKeep: boolean
}

const LIGHT_ANCHORS: readonly LightAnchor[] = [
  // 7 塔城堡星芒、大钟与玫瑰花窗
  { x: 960, y: 76, parallax: PARALLAX_FAR, haloRadius: 52, coreRadius: 24, haloIdx: 0, phase: 0.2, freq: 1.8, compactKeep: true },
  { x: 960, y: 312, parallax: PARALLAX_FAR, haloRadius: 42, coreRadius: 18, haloIdx: 0, phase: 0.9, freq: 1.4, compactKeep: false },
  { x: 848, y: 150, parallax: PARALLAX_FAR, haloRadius: 36, coreRadius: 16, haloIdx: 2, phase: 1.4, freq: 1.9, compactKeep: true },
  { x: 1072, y: 150, parallax: PARALLAX_FAR, haloRadius: 36, coreRadius: 16, haloIdx: 3, phase: 2.3, freq: 1.7, compactKeep: true },
  { x: 754, y: 322, parallax: PARALLAX_FAR, haloRadius: 30, coreRadius: 13, haloIdx: 1, phase: 3.1, freq: 2.1, compactKeep: false },
  { x: 1166, y: 322, parallax: PARALLAX_FAR, haloRadius: 30, coreRadius: 13, haloIdx: 2, phase: 4.0, freq: 2.0, compactKeep: false },
  { x: 664, y: 426, parallax: PARALLAX_FAR, haloRadius: 26, coreRadius: 11, haloIdx: 1, phase: 0.7, freq: 2.2, compactKeep: false },
  { x: 1256, y: 426, parallax: PARALLAX_FAR, haloRadius: 26, coreRadius: 11, haloIdx: 0, phase: 2.8, freq: 2.1, compactKeep: false },
  { x: 960, y: 444, parallax: PARALLAX_FAR, haloRadius: 82, coreRadius: 38, haloIdx: 0, phase: 0.5, freq: 1.2, compactKeep: true },
  { x: 960, y: 556, parallax: PARALLAX_FAR, haloRadius: 34, coreRadius: 15, haloIdx: 1, phase: 1.9, freq: 1.8, compactKeep: true },
  // 摩天轮轮毂、姜饼钟楼与旋转木马
  { x: 290, y: 456, parallax: PARALLAX_FAR, haloRadius: 62, coreRadius: 26, haloIdx: 0, phase: 0.4, freq: 1.4, compactKeep: true },
  { x: 518, y: 616, parallax: PARALLAX_FAR, haloRadius: 28, coreRadius: 12, haloIdx: 2, phase: 1.5, freq: 1.6, compactKeep: false },
  { x: 1618, y: 344, parallax: PARALLAX_FAR, haloRadius: 46, coreRadius: 20, haloIdx: 0, phase: 1.8, freq: 1.8, compactKeep: true },
  { x: 1554, y: 538, parallax: PARALLAX_FAR, haloRadius: 22, coreRadius: 9, haloIdx: 1, phase: 0.5, freq: 2.4, compactKeep: false },
  { x: 1618, y: 540, parallax: PARALLAX_FAR, haloRadius: 24, coreRadius: 10, haloIdx: 0, phase: 2.0, freq: 2.3, compactKeep: false },
  { x: 1682, y: 538, parallax: PARALLAX_FAR, haloRadius: 22, coreRadius: 9, haloIdx: 2, phase: 3.6, freq: 2.4, compactKeep: false },
  // 4 盏桥畔灯与 6 盏水面软糖荷花灯
  ...bridgeLamps.map((b, i) => ({
    x: b.x,
    y: b.y - 16,
    parallax: PARALLAX_FAR,
    haloRadius: 24,
    coreRadius: 10,
    haloIdx: 0,
    phase: i * 0.9,
    freq: 2.1,
    compactKeep: false
  })),
  ...lakeLotusLanterns.map((l, i) => ({
    x: l.x,
    y: l.y - 2,
    parallax: PARALLAX_FAR,
    haloRadius: 26,
    coreRadius: 11,
    haloIdx: i % 3,
    phase: i * 1.1,
    freq: 1.6,
    compactKeep: i % 2 === 0
  })),
  // 4 盏前景拐杖糖路灯 + 4 盏垂吊糖晶吊灯
  { x: 166, y: 722, parallax: PARALLAX_MID, haloRadius: 56, coreRadius: 22, haloIdx: 0, phase: 0.8, freq: 1.7, compactKeep: true },
  { x: 370, y: 800, parallax: PARALLAX_MID, haloRadius: 48, coreRadius: 19, haloIdx: 2, phase: 2.2, freq: 1.8, compactKeep: false },
  { x: 1550, y: 800, parallax: PARALLAX_MID, haloRadius: 48, coreRadius: 19, haloIdx: 3, phase: 1.3, freq: 1.9, compactKeep: false },
  { x: 1754, y: 722, parallax: PARALLAX_MID, haloRadius: 56, coreRadius: 22, haloIdx: 0, phase: 2.9, freq: 1.7, compactKeep: true },
  ...hangingSugarChandeliers.map((c, i) => ({
    x: c.x,
    y: c.y + 4,
    parallax: PARALLAX_MID,
    haloRadius: 34,
    coreRadius: 14,
    haloIdx: i % 4,
    phase: i * 1.2,
    freq: 2.0,
    compactKeep: i % 3 === 0
  }))
]

interface ViewportMetrics {
  width: number
  height: number
  dpr: number
  isCompact: boolean
  svgScale: number
  svgOriginX: number
  svgOriginY: number
}

interface FloatingPiece {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  rotSpeed: number
  swayPhase: number
  swayFreq: number
  tumblePhase: number
  tumbleSpeed: number
  alpha: number
  life: number
  maxLife: number
  spriteIdx: number
  kind: 0 | 1 | 2 // 0 candy, 1 sprinkle, 2 metallic ribbon
}

interface IridescentBubble {
  x: number
  y: number
  vy: number
  size: number
  swayPhase: number
  swaySpeed: number
  swayAmp: number
  alpha: number
  spriteIdx: number
}

interface CandyBalloon {
  x: number
  y: number
  vx: number
  bobPhase: number
  bobSpeed: number
  bobAmp: number
  scale: number
  alpha: number
  spriteIdx: number
}

interface CandyAirship {
  x: number
  y: number
  vx: number
  bobPhase: number
  bobSpeed: number
  scale: number
}

interface SugarButterfly {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  wingPhase: number
  wingSpeed: number
  swayPhase: number
  swayFreq: number
  heading: number
  alpha: number
  spriteIdx: number
}

interface SparkleStar {
  x: number
  y: number
  size: number
  phase: number
  freq: number
  spriteIdx: number
  alpha: number
}

interface TrailPoint {
  x: number
  y: number
}

interface SugarWisp {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  phase: number
  pulseSpeed: number
  haloIdx: number
  head: number
  count: number
  trail: TrailPoint[]
}

interface SkyBloom {
  cx: number
  cy: number
  age: number
  life: number
  cooldown: number
  haloIdx: number
  sparkIdx: number
  angles: number[]
  radii: number[]
}

const metrics: ViewportMetrics = {
  width: 1280,
  height: 800,
  dpr: 1,
  isCompact: false,
  svgScale: 1,
  svgOriginX: 0,
  svgOriginY: 0
}

// 复用投影结构，零每帧堆分配
const proj = { x: 0, y: 0 }
const projCastle = { x: 0, y: 0 }
const projFerris = { x: 0, y: 0 }

let mainCtx: CanvasRenderingContext2D | null = null
let cottonVeilCanvas: HTMLCanvasElement | null = null
let beamSprites: HTMLCanvasElement[] = []
let haloSprites: HTMLCanvasElement[] = []
let sparkleSprites: HTMLCanvasElement[] = []
let candySprites: HTMLCanvasElement[] = []
let sprinkleSprites: HTMLCanvasElement[] = []
let ribbonSprites: HTMLCanvasElement[] = []
let bubbleSprites: HTMLCanvasElement[] = []
let balloonSprites: HTMLCanvasElement[] = []
let airshipSprite: HTMLCanvasElement | null = null
let butterflySprites: HTMLCanvasElement[] = []

let floatingPieces: FloatingPiece[] = []
let bubbles: IridescentBubble[] = []
let balloons: CandyBalloon[] = []
const airship: CandyAirship = { x: 240, y: 128, vx: 7.5, bobPhase: 0, bobSpeed: 0.55, scale: 0.92 }
let butterflies: SugarButterfly[] = []
let sparkles: SparkleStar[] = []
let wisps: SugarWisp[] = []
const skyBlooms: SkyBloom[] = Array.from({ length: BLOOM_SLOT_COUNT }, (_, i) => ({
  cx: i === 0 ? 480 : 1440,
  cy: 168,
  age: 0,
  life: 2.8,
  cooldown: 1.5 + i * 3.2,
  haloIdx: i === 0 ? 1 : 2,
  sparkIdx: i === 0 ? 0 : 3,
  angles: Array.from({ length: BLOOM_SPARK_COUNT }, (_, k) => (k * Math.PI * 2) / BLOOM_SPARK_COUNT),
  radii: Array.from({ length: BLOOM_SPARK_COUNT }, (_, k) => 42 + (k % 2) * 24)
}))

let targetPx = 0
let targetPy = 0
let currentPx = 0
let currentPy = 0
let lastWrittenPx = 999
let lastWrittenPy = 999
let currentMotionFactor = 1.0

let animationFrameId = 0
let lastDrawTime = 0
let lastTickTime = 0
let resizeObserver: ResizeObserver | null = null
let veilRebuildTimer: number | null = null
let reducedMotionMedia: MediaQueryList | null = null
let isDisposed = false

const releaseCanvas = (canvas: HTMLCanvasElement | null) => {
  if (!canvas) return
  canvas.width = 0
  canvas.height = 0
}

const buildSugarGrainDataUrl = (): string => {
  const size = 128
  const off = document.createElement('canvas')
  off.width = size
  off.height = size
  const ctx = off.getContext('2d')
  if (!ctx) return ''

  const img = ctx.createImageData(size, size)
  const data = img.data
  const rng = createRng(935241)
  for (let i = 0; i < data.length; i += 4) {
    const v = 228 + Math.floor((rng() - 0.5) * 44)
    data[i] = Math.min(255, v + 8)
    data[i + 1] = Math.max(180, v - 6)
    data[i + 2] = Math.min(255, v + 6)
    data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const url = off.toDataURL('image/png')
  releaseCanvas(off)
  return url
}

const makeHaloSprite = (rgb: string, size = 128): HTMLCanvasElement => {
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) return c
  const r = size / 2
  const g = ctx.createRadialGradient(r, r, 0, r, r, r)
  g.addColorStop(0, `rgba(${rgb}, 0.96)`)
  g.addColorStop(0.28, `rgba(${rgb}, 0.56)`)
  g.addColorStop(0.62, `rgba(${rgb}, 0.18)`)
  g.addColorStop(1, `rgba(${rgb}, 0)`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return c
}

const makeBeamSprite = (topRgb: string, midRgb: string): HTMLCanvasElement => {
  const w = 160
  const h = 360
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return c

  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, `rgba(${topRgb}, 0.72)`)
  grad.addColorStop(0.38, `rgba(${midRgb}, 0.34)`)
  grad.addColorStop(1, `rgba(${midRgb}, 0)`)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.moveTo(w * 0.44, 0)
  ctx.lineTo(w * 0.56, 0)
  ctx.lineTo(w * 0.96, h)
  ctx.lineTo(w * 0.04, h)
  ctx.closePath()
  ctx.fill()
  return c
}

const makeSparkleSprite = (coreRgb: string, glowRgb: string, size = 48): HTMLCanvasElement => {
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) return c
  const half = size / 2
  const g = ctx.createRadialGradient(half, half, 0, half, half, half * 0.72)
  g.addColorStop(0, `rgba(${coreRgb}, 0.95)`)
  g.addColorStop(0.35, `rgba(${glowRgb}, 0.48)`)
  g.addColorStop(1, `rgba(${glowRgb}, 0)`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)

  ctx.fillStyle = `rgba(${coreRgb}, 0.98)`
  ctx.beginPath()
  ctx.moveTo(half, 2)
  ctx.quadraticCurveTo(half + 2.4, half - 2.4, size - 2, half)
  ctx.quadraticCurveTo(half + 2.4, half + 2.4, half, size - 2)
  ctx.quadraticCurveTo(half - 2.4, half + 2.4, 2, half)
  ctx.quadraticCurveTo(half - 2.4, half - 2.4, half, 2)
  ctx.closePath()
  ctx.fill()
  return c
}

// 预烘焙 10 款独立立体糖果甜品精灵
const buildCandySprites = (): HTMLCanvasElement[] => {
  const size = 48
  const half = size / 2
  const makers: Array<(ctx: CanvasRenderingContext2D) => void> = [
    // 0: 草莓爱心软糖
    (ctx) => {
      const g = ctx.createRadialGradient(half - 5, half - 7, 2, half, half, 20)
      g.addColorStop(0, '#ffd4e6')
      g.addColorStop(0.5, '#ff5ca3')
      g.addColorStop(1, '#b81f5e')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(half, half + 15)
      ctx.bezierCurveTo(half - 20, half + 2, half - 20, half - 17, half, half - 6)
      ctx.bezierCurveTo(half + 20, half - 17, half + 20, half + 2, half, half + 15)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.82)'
      ctx.lineWidth = 1.6
      ctx.stroke()
    },
    // 1: 柠檬五角星糖
    (ctx) => {
      const g = ctx.createRadialGradient(half - 4, half - 5, 2, half, half, 19)
      g.addColorStop(0, '#fffce0')
      g.addColorStop(0.55, '#ffe066')
      g.addColorStop(1, '#e0921c')
      ctx.fillStyle = g
      ctx.beginPath()
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2
        const r = i % 2 === 0 ? 18 : 8.5
        if (i === 0) ctx.moveTo(half + Math.cos(a) * r, half + Math.sin(a) * r)
        else ctx.lineTo(half + Math.cos(a) * r, half + Math.sin(a) * r)
      }
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'
      ctx.lineWidth = 1.4
      ctx.stroke()
    },
    // 2: 薄荷糖纸包裹硬糖
    (ctx) => {
      ctx.fillStyle = '#8ef5e4'
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 1.3
      ctx.beginPath()
      ctx.moveTo(half - 9, half)
      ctx.lineTo(half - 20, half - 9)
      ctx.lineTo(half - 18, half + 9)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(half + 9, half)
      ctx.lineTo(half + 20, half - 9)
      ctx.lineTo(half + 18, half + 9)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      const g = ctx.createRadialGradient(half - 3, half - 4, 1, half, half, 11)
      g.addColorStop(0, '#e8fffb')
      g.addColorStop(0.55, '#38dec6')
      g.addColorStop(1, '#0d8c7b')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.ellipse(half, half, 11, 9, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    },
    // 3: 紫晶马卡龙
    (ctx) => {
      ctx.fillStyle = '#c2a2ff'
      ctx.beginPath()
      ctx.ellipse(half, half - 3, 15, 7, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fff5fb'
      ctx.fillRect(half - 14, half - 2, 28, 5)
      ctx.fillStyle = '#8a5cf0'
      ctx.beginPath()
      ctx.ellipse(half, half + 5, 14, 6.5, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.ellipse(half, half - 3, 15, 7, 0, Math.PI, Math.PI * 2)
      ctx.stroke()
    },
    // 4: 迷你草莓甜甜圈
    (ctx) => {
      ctx.fillStyle = '#e8b07a'
      ctx.beginPath()
      ctx.arc(half, half, 14, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ff6aa8'
      ctx.beginPath()
      ctx.arc(half, half, 13, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.arc(half, half, 5.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = '#fff2f8'
      ctx.lineWidth = 1.3
      ctx.beginPath()
      ctx.arc(half, half, 13, Math.PI * 1.1, Math.PI * 1.7)
      ctx.stroke()
    },
    // 5: 红白薄荷螺旋圆糖
    (ctx) => {
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(half, half, 13, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#ef3c86'
      ctx.lineWidth = 3.2
      for (let i = 0; i < 4; i++) {
        ctx.beginPath()
        ctx.arc(half, half, 11, i * Math.PI * 0.5, i * Math.PI * 0.5 + 0.72)
        ctx.stroke()
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.arc(half, half, 13, 0, Math.PI * 2)
      ctx.stroke()
    },
    // 6: 蜜桃多面体水晶糖
    (ctx) => {
      const g = ctx.createLinearGradient(half - 14, half - 18, half + 14, half + 18)
      g.addColorStop(0, '#ffe8d6')
      g.addColorStop(0.5, '#ff9e75')
      g.addColorStop(1, '#dc5638')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(half, half - 17)
      ctx.lineTo(half + 13, half)
      ctx.lineTo(half, half + 17)
      ctx.lineTo(half - 13, half)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.86)'
      ctx.lineWidth = 1.5
      ctx.stroke()
    },
    // 7: 樱桃纸杯小糖
    (ctx) => {
      ctx.fillStyle = '#d99a62'
      ctx.beginPath()
      ctx.moveTo(half - 11, half + 1)
      ctx.lineTo(half + 11, half + 1)
      ctx.lineTo(half + 7, half + 14)
      ctx.lineTo(half - 7, half + 14)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#fff5fa'
      ctx.beginPath()
      ctx.arc(half, half - 2, 11, Math.PI, 0)
      ctx.fill()
      ctx.fillStyle = '#ef2d6e'
      ctx.beginPath()
      ctx.arc(half, half - 11, 4.5, 0, Math.PI * 2)
      ctx.fill()
    },
    // 8: 糖霜小圆球珠糖
    (ctx) => {
      const g = ctx.createRadialGradient(half - 5, half - 6, 2, half, half, 14)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(0.35, '#ffdae8')
      g.addColorStop(0.76, '#f29bc0')
      g.addColorStop(1, '#cc5a8a')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(half, half, 13, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.84)'
      ctx.beginPath()
      ctx.arc(half - 4.5, half - 4.5, 3.6, 0, Math.PI * 2)
      ctx.fill()
    },
    // 9: 彩虹小糖菱
    (ctx) => {
      const g = ctx.createLinearGradient(half - 14, half - 14, half + 14, half + 14)
      g.addColorStop(0, '#ff7ab4')
      g.addColorStop(0.35, '#ffe066')
      g.addColorStop(0.7, '#38dec6')
      g.addColorStop(1, '#9f72f8')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.roundRect(half - 11, half - 11, 22, 22, 6)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'
      ctx.lineWidth = 1.4
      ctx.stroke()
    }
  ]

  return makers.map((draw) => {
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (ctx) draw(ctx)
    return c
  })
}

const buildSprinkleSprites = (): HTMLCanvasElement[] => {
  const palette = [
    ['#ff9ec8', '#ef3c86'],
    ['#8ef5e4', '#14a894'],
    ['#fff09e', '#e59a24'],
    ['#d7baff', '#7c46dc'],
    ['#b2e4ff', '#2e9be8'],
    ['#ffd0ad', '#f06e48']
  ]
  return palette.map(([hi, lo]) => {
    const w = 36
    const h = 16
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')
    if (!ctx) return c
    const g = ctx.createLinearGradient(0, 2, 0, h - 2)
    g.addColorStop(0, hi)
    g.addColorStop(1, lo)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.roundRect(4, 4, w - 8, h - 8, 4)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.62)'
    ctx.beginPath()
    ctx.roundRect(7, 5.2, w - 16, 2.2, 1.1)
    ctx.fill()
    return c
  })
}

const buildRibbonSprites = (): HTMLCanvasElement[] => {
  const palette = [
    ['#fff4cc', '#f4b64c'],
    ['#ffd0e6', '#ef3c86'],
    ['#d6fff7', '#38dec6'],
    ['#e8d8ff', '#9f72f8']
  ]
  return palette.map(([hi, lo]) => {
    const w = 32
    const h = 12
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')
    if (!ctx) return c
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, hi)
    g.addColorStop(0.5, lo)
    g.addColorStop(1, hi)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(2, 6)
    ctx.quadraticCurveTo(10, 1, 16, 6)
    ctx.quadraticCurveTo(22, 11, 30, 6)
    ctx.lineTo(28, 10)
    ctx.quadraticCurveTo(20, 13, 14, 9)
    ctx.quadraticCurveTo(8, 5, 2, 10)
    ctx.closePath()
    ctx.fill()
    return c
  })
}

const buildBubbleSprites = (): HTMLCanvasElement[] => {
  const themes = [
    ['rgba(255, 114, 178, 0.58)', 'rgba(80, 232, 214, 0.54)'],
    ['rgba(168, 128, 255, 0.54)', 'rgba(255, 220, 118, 0.5)'],
    ['rgba(108, 206, 255, 0.54)', 'rgba(255, 150, 204, 0.5)']
  ]
  return themes.map(([c1, c2]) => {
    const size = 64
    const half = size / 2
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (!ctx) return c
    const body = ctx.createRadialGradient(half - 8, half - 10, 2, half, half, 26)
    body.addColorStop(0, 'rgba(255, 255, 255, 0.6)')
    body.addColorStop(0.58, 'rgba(255, 248, 255, 0.14)')
    body.addColorStop(0.86, c1)
    body.addColorStop(1, c2)
    ctx.fillStyle = body
    ctx.beginPath()
    ctx.arc(half, half, 25, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'
    ctx.lineWidth = 1.6
    ctx.stroke()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)'
    ctx.beginPath()
    ctx.ellipse(half - 9, half - 9, 6.5, 3.6, -0.7, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(half - 4, half - 15, 2.2, 0, Math.PI * 2)
    ctx.fill()
    return c
  })
}

const buildBalloonSprites = (): HTMLCanvasElement[] => {
  const configs = [
    { main: '#ef3c86', alt: '#fff9fb', trim: '#f4b64c' },
    { main: '#38dec6', alt: '#efe7ff', trim: '#ff7cb4' },
    { main: '#9f72f8', alt: '#ffe48c', trim: '#ffffff' }
  ]
  return configs.map((cfg) => {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 86
    const ctx = c.getContext('2d')
    if (!ctx) return c
    ctx.strokeStyle = 'rgba(180, 112, 68, 0.8)'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(24, 56)
    ctx.lineTo(26, 68)
    ctx.moveTo(40, 56)
    ctx.lineTo(38, 68)
    ctx.stroke()
    ctx.fillStyle = '#d99864'
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.roundRect(24, 68, 16, 12, 3)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(24, 56)
    ctx.bezierCurveTo(6, 40, 6, 8, 32, 8)
    ctx.bezierCurveTo(58, 8, 58, 40, 40, 56)
    ctx.closePath()
    ctx.fillStyle = cfg.main
    ctx.fill()
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 1.6
    ctx.stroke()
    ctx.fillStyle = cfg.alt
    ctx.beginPath()
    ctx.ellipse(32, 30, 10, 22, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = cfg.trim
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.moveTo(12, 32)
    ctx.quadraticCurveTo(32, 38, 52, 32)
    ctx.stroke()
    ctx.fillStyle = 'rgba(255,255,255,0.68)'
    ctx.beginPath()
    ctx.ellipse(21, 20, 4, 7, 0.4, 0, Math.PI * 2)
    ctx.fill()
    return c
  })
}

// 预烘焙皇家糖果条纹飞艇 (104x62)
const buildAirshipSprite = (): HTMLCanvasElement => {
  const c = document.createElement('canvas')
  c.width = 104
  c.height = 62
  const ctx = c.getContext('2d')
  if (!ctx) return c

  // 吊篮与缆绳
  ctx.strokeStyle = 'rgba(180, 112, 68, 0.78)'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(42, 36)
  ctx.lineTo(44, 46)
  ctx.moveTo(62, 36)
  ctx.lineTo(60, 46)
  ctx.stroke()
  ctx.fillStyle = '#d99864'
  ctx.strokeStyle = '#fff5da'
  ctx.lineWidth = 1.1
  ctx.beginPath()
  ctx.roundRect(40, 46, 24, 10, 3)
  ctx.fill()
  ctx.stroke()

  // 尾翼
  ctx.fillStyle = '#f4b64c'
  ctx.beginPath()
  ctx.moveTo(18, 22)
  ctx.lineTo(6, 12)
  ctx.lineTo(14, 24)
  ctx.lineTo(6, 36)
  ctx.lineTo(18, 28)
  ctx.closePath()
  ctx.fill()

  // 条纹气囊
  const g = ctx.createLinearGradient(52, 6, 52, 42)
  g.addColorStop(0, '#ff9cc8')
  g.addColorStop(0.5, '#ef3c86')
  g.addColorStop(1, '#a81956')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(54, 24, 38, 17, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#fff7e0'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // 香槟金装饰纵带
  ctx.strokeStyle = '#ffe280'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.ellipse(54, 24, 36, 7, 0, 0, Math.PI * 2)
  ctx.stroke()

  // 顶部奶油高光
  ctx.fillStyle = 'rgba(255,255,255,0.68)'
  ctx.beginPath()
  ctx.ellipse(46, 14, 18, 4, -0.1, 0, Math.PI * 2)
  ctx.fill()
  return c
}

const buildButterflySprites = (): HTMLCanvasElement[] => {
  const palettes = [
    ['rgba(255, 252, 240, 0.96)', 'rgba(239, 60, 134, 0.9)', 'rgba(56, 222, 198, 0.86)'],
    ['rgba(255, 255, 248, 0.96)', 'rgba(159, 114, 248, 0.88)', 'rgba(255, 224, 114, 0.86)']
  ]
  return palettes.map(([c0, c1, c2]) => {
    const c = document.createElement('canvas')
    c.width = 48
    c.height = 40
    const ctx = c.getContext('2d')
    if (!ctx) return c
    const drawWing = (sign: number) => {
      const g = ctx.createLinearGradient(24, 6, 24 + sign * 20, 32)
      g.addColorStop(0, c0)
      g.addColorStop(0.5, c1)
      g.addColorStop(1, c2)
      ctx.fillStyle = g
      ctx.strokeStyle = 'rgba(244, 182, 76, 0.9)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(24, 18)
      ctx.bezierCurveTo(24 + sign * 12, 4, 24 + sign * 23, 6, 24 + sign * 19, 20)
      ctx.bezierCurveTo(24 + sign * 15, 26, 24 + sign * 6, 22, 24, 20)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(24, 21)
      ctx.bezierCurveTo(24 + sign * 15, 23, 24 + sign * 14, 36, 24 + sign * 5, 33)
      ctx.bezierCurveTo(24 + sign * 2, 31, 24 + sign * 1, 25, 24, 21)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
    drawWing(-1)
    drawWing(1)
    ctx.fillStyle = '#ce7926'
    ctx.beginPath()
    ctx.ellipse(24, 20, 1.8, 7, 0, 0, Math.PI * 2)
    ctx.fill()
    return c
  })
}

const buildSpriteAtlas = () => {
  beamSprites = [
    makeBeamSprite('255, 244, 198', '255, 192, 220'),
    makeBeamSprite('255, 252, 232', '184, 246, 236')
  ]
  haloSprites = [
    makeHaloSprite('255, 218, 118'), // 0: 香槟金
    makeHaloSprite('246, 90, 158'), // 1: 覆盆子粉
    makeHaloSprite('62, 224, 202'), // 2: 薄荷青
    makeHaloSprite('166, 122, 250'), // 3: 紫晶
    makeHaloSprite('108, 202, 255'), // 4: 冰天蓝
    makeHaloSprite('255, 255, 255') // 5: 珍珠白
  ]
  sparkleSprites = [
    makeSparkleSprite('255, 252, 220', '244, 182, 76'),
    makeSparkleSprite('255, 240, 248', '239, 60, 134'),
    makeSparkleSprite('232, 255, 250', '44, 202, 180'),
    makeSparkleSprite('246, 238, 255', '159, 114, 248')
  ]
  candySprites = buildCandySprites()
  sprinkleSprites = buildSprinkleSprites()
  ribbonSprites = buildRibbonSprites()
  bubbleSprites = buildBubbleSprites()
  balloonSprites = buildBalloonSprites()
  airshipSprite = buildAirshipSprite()
  butterflySprites = buildButterflySprites()
}

// 320x196 低分辨率粉彩棉花雾幕（更低带宽开销）
const buildCottonVeilBuffer = () => {
  if (!cottonVeilCanvas) {
    cottonVeilCanvas = document.createElement('canvas')
  }
  const vw = 320
  const vh = 196
  cottonVeilCanvas.width = vw
  cottonVeilCanvas.height = vh
  const ctx = cottonVeilCanvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, vw, vh)

  const paintPuff = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    rgb: string,
    alpha: number
  ) => {
    ctx.setTransform(1, 0, 0, ry / rx, cx, cy)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
    g.addColorStop(0, `rgba(${rgb}, ${alpha})`)
    g.addColorStop(0.55, `rgba(${rgb}, ${alpha * 0.42})`)
    g.addColorStop(1, `rgba(${rgb}, 0)`)
    ctx.fillStyle = g
    ctx.fillRect(-rx, -rx, rx * 2, rx * 2)
  }

  paintPuff(vw * 0.2, vh * 0.34, vw * 0.26, vh * 0.28, '255, 204, 228', 0.48)
  paintPuff(vw * 0.5, vh * 0.28, vw * 0.28, vh * 0.26, '255, 236, 188', 0.44)
  paintPuff(vw * 0.8, vh * 0.36, vw * 0.24, vh * 0.26, '212, 194, 255', 0.42)
  paintPuff(vw * 0.32, vh * 0.72, vw * 0.28, vh * 0.26, '182, 246, 236', 0.38)
  paintPuff(vw * 0.72, vh * 0.74, vw * 0.28, vh * 0.24, '255, 206, 228', 0.4)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
}

// ==================== 粒子池初始化 ====================
const respawnPiece = (p: FloatingPiece, randomY: boolean) => {
  const roll = Math.random()
  const kind: 0 | 1 | 2 = roll < 0.44 ? 0 : roll < 0.78 ? 1 : 2
  p.kind = kind
  p.x = Math.random() * metrics.width
  p.y = randomY ? Math.random() * metrics.height : -36 - Math.random() * 60
  p.vx = (Math.random() - 0.5) * 18
  p.vy = kind === 0 ? 8 + Math.random() * 14 : 13 + Math.random() * 20
  p.size = kind === 0 ? 18 + Math.random() * 18 : 20 + Math.random() * 14
  p.rot = Math.random() * Math.PI * 2
  p.rotSpeed = (Math.random() - 0.5) * (kind === 0 ? 0.85 : 1.7)
  p.swayPhase = Math.random() * Math.PI * 2
  p.swayFreq = 0.9 + Math.random() * 1.1
  p.tumblePhase = Math.random() * Math.PI * 2
  p.tumbleSpeed = 1.0 + Math.random() * 1.6
  p.alpha = kind === 0 ? 0.72 + Math.random() * 0.24 : 0.62 + Math.random() * 0.28
  p.life = randomY ? Math.random() * 8 : 0
  p.maxLife = 16 + Math.random() * 12
  p.spriteIdx = Math.floor(
    Math.random() *
      (kind === 0 ? candySprites.length : kind === 1 ? sprinkleSprites.length : ribbonSprites.length)
  )
}

const initParticlePools = () => {
  const pieceCount = metrics.isCompact ? 18 : 48
  floatingPieces = Array.from({ length: pieceCount }, () => {
    const p: FloatingPiece = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 12,
      size: 22,
      rot: 0,
      rotSpeed: 0.4,
      swayPhase: 0,
      swayFreq: 1,
      tumblePhase: 0,
      tumbleSpeed: 1,
      alpha: 0.72,
      life: 0,
      maxLife: 20,
      spriteIdx: 0,
      kind: 0
    }
    respawnPiece(p, true)
    return p
  })

  const bubbleCount = metrics.isCompact ? 5 : 14
  const rng = createRng(624819)
  bubbles = Array.from({ length: bubbleCount }, (_, i) => ({
    x: rng() * metrics.width,
    y: rng() * metrics.height,
    vy: 10 + rng() * 14,
    size: 16 + rng() * 24,
    swayPhase: rng() * Math.PI * 2,
    swaySpeed: 0.6 + rng() * 0.8,
    swayAmp: 10 + rng() * 16,
    alpha: 0.5 + rng() * 0.34,
    spriteIdx: i % 3
  }))

  const balloonCount = metrics.isCompact ? 2 : 4
  balloons = Array.from({ length: balloonCount }, (_, i) => ({
    x: metrics.width * (0.12 + (i / balloonCount) * 0.78 + rng() * 0.08),
    y: metrics.height * (0.12 + rng() * 0.24),
    vx: (i % 2 === 0 ? 1 : -1) * (4 + rng() * 4.5),
    bobPhase: rng() * Math.PI * 2,
    bobSpeed: 0.48 + rng() * 0.36,
    bobAmp: 8 + rng() * 10,
    scale: 0.58 + rng() * 0.34,
    alpha: 0.8 + rng() * 0.16,
    spriteIdx: i % 3
  }))

  airship.x = metrics.width * 0.26
  airship.y = metrics.height * 0.16

  const bfCount = metrics.isCompact ? 1 : 4
  butterflies = Array.from({ length: bfCount }, (_, i) => {
    const fromLeft = i % 2 === 0
    const vx = (fromLeft ? 1 : -1) * (18 + rng() * 16)
    const vy = -5 + (rng() - 0.5) * 14
    return {
      x: rng() * metrics.width,
      y: metrics.height * (0.2 + rng() * 0.58),
      vx,
      vy,
      size: 22 + rng() * 10,
      wingPhase: rng() * Math.PI * 2,
      wingSpeed: 9 + rng() * 4,
      swayPhase: rng() * Math.PI * 2,
      swayFreq: 1.5 + rng() * 1.1,
      heading: Math.atan2(vy, vx) * 0.25 + (fromLeft ? 0.15 : -0.15),
      alpha: 0.82 + rng() * 0.16,
      spriteIdx: i % 2
    }
  })

  const sparkleCount = metrics.isCompact ? 8 : 22
  sparkles = Array.from({ length: sparkleCount }, (_, i) => ({
    x: rng() * metrics.width,
    y: metrics.height * (0.06 + rng() * 0.84),
    size: 11 + rng() * 13,
    phase: rng() * Math.PI * 2,
    freq: 1.3 + rng() * 1.8,
    spriteIdx: i % 4,
    alpha: 0.62 + rng() * 0.36
  }))

  const wispCount = metrics.isCompact ? 2 : 5
  wisps = Array.from({ length: wispCount }, (_, i) => {
    const fromLeft = i % 2 === 0
    const sx = metrics.width * (0.08 + rng() * 0.84)
    const sy = metrics.height * (0.18 + rng() * 0.62)
    const speed = 16 + rng() * 16
    const dir = fromLeft ? 1 : -1
    const trail: TrailPoint[] = Array.from({ length: WISP_TRAIL_LENGTH }, () => ({ x: sx, y: sy }))
    return {
      x: sx,
      y: sy,
      vx: dir * speed * (0.75 + rng() * 0.35),
      vy: -speed * (0.18 + rng() * 0.26),
      size: 4.4 + rng() * 2.8,
      phase: rng() * Math.PI * 2,
      pulseSpeed: 1.8 + rng() * 1.5,
      haloIdx: i % 4,
      head: 0,
      count: 1,
      trail
    }
  })
}

// 复用已缓存的投影基准参数，零重复 Math.max/除法
const projectSvgPointInto = (
  vx: number,
  vy: number,
  parallaxFactor: number,
  out: { x: number; y: number }
) => {
  out.x = metrics.svgOriginX + vx * metrics.svgScale + currentPx * parallaxFactor
  out.y = metrics.svgOriginY + vy * metrics.svgScale + currentPy * parallaxFactor
}

const syncCanvasSize = (rebuildVeilNow = false) => {
  const el = containerRef.value
  const canvas = wonderlandCanvas.value
  if (!el || !canvas) return

  const rect = el.getBoundingClientRect()
  const w = Math.max(160, Math.round(rect.width))
  const h = Math.max(120, Math.round(rect.height))

  // DPR 封顶 1.25 且像素总面积封顶 1920x1080
  const rawDpr = Math.min(window.devicePixelRatio || 1, 1.25)
  const maxPixels = 1920 * 1080
  const rawPixels = w * rawDpr * h * rawDpr
  const dpr = rawPixels > maxPixels ? rawDpr * Math.sqrt(maxPixels / rawPixels) : rawDpr
  const nextCompact = w < 520 || h < 420
  const compactChanged = nextCompact !== metrics.isCompact

  const svgW = w + SVG_BLEED * 2
  const svgH = h + SVG_BLEED * 2
  const svgScale = Math.max(svgW / SVG_WIDTH, svgH / SVG_HEIGHT)

  metrics.width = w
  metrics.height = h
  metrics.dpr = dpr
  metrics.isCompact = nextCompact
  metrics.svgScale = svgScale
  metrics.svgOriginX = -SVG_BLEED + (svgW - SVG_WIDTH * svgScale) * 0.5
  metrics.svgOriginY = -SVG_BLEED + (svgH - SVG_HEIGHT * svgScale) * 0.5

  canvas.width = Math.max(1, Math.round(w * dpr))
  canvas.height = Math.max(1, Math.round(h * dpr))
  mainCtx = canvas.getContext('2d', { alpha: true })
  if (mainCtx) {
    mainCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  if (compactChanged) {
    initParticlePools()
  }

  if (rebuildVeilNow) {
    buildCottonVeilBuffer()
  } else {
    if (veilRebuildTimer !== null) {
      window.clearTimeout(veilRebuildTimer)
    }
    veilRebuildTimer = window.setTimeout(() => {
      veilRebuildTimer = null
      if (!isDisposed) {
        buildCottonVeilBuffer()
        if (isAnimationPaused.value) {
          renderFrame(performance.now() * 0.001, 0)
        }
      }
    }, 120)
  }
}

// ==================== 三段式合批零分配渲染 ====================
const renderFrame = (timeSec: number, dt: number) => {
  const ctx = mainCtx
  if (!ctx) return

  const w = metrics.width
  const h = metrics.height
  const dpr = metrics.dpr
  const sc = metrics.svgScale

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
  ctx.clearRect(0, 0, w, h)

  const targetMotion = playerStore.isPlaying ? 1.18 : 0.76
  if (dt > 0) {
    currentMotionFactor += (targetMotion - currentMotionFactor) * Math.min(1, dt * 2.4)
  }

  // ================= Pass 1：棉花糖薄雾、柔和日光束、飞艇/热气球与湖面星波 =================
  if (cottonVeilCanvas) {
    ctx.globalCompositeOperation = 'screen'
    const drift1 = Math.sin(timeSec * 0.12) * 36 + currentPx * 0.16
    ctx.globalAlpha = 0.24 + Math.sin(timeSec * 0.18) * 0.04
    ctx.drawImage(cottonVeilCanvas, -44 + drift1, h * 0.04, w + 88, h * 0.84)

    const drift2 = Math.cos(timeSec * 0.1 + 1.2) * 44 + currentPx * 0.28
    ctx.globalAlpha = 0.18 + Math.cos(timeSec * 0.16) * 0.04
    ctx.drawImage(cottonVeilCanvas, -52 + drift2, h * 0.26, w + 104, h * 0.72)
  }

  projectSvgPointInto(960, 324, PARALLAX_FAR, projCastle)
  if (!metrics.isCompact && beamSprites.length === 2) {
    ctx.globalCompositeOperation = 'screen'
    for (let i = 0; i < 3; i++) {
      const ang = i === 0 ? -0.36 : i === 2 ? 0.36 : 0
      const bx = projCastle.x + (i === 0 ? -44 : i === 2 ? 44 : 0) * sc
      const by = projCastle.y - 26 * sc
      const bw = (i === 1 ? 300 : 230) * sc
      const bh = (i === 1 ? 700 : 660) * sc
      const cos = Math.cos(ang)
      const sin = Math.sin(ang)
      ctx.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, bx * dpr, by * dpr)
      ctx.globalAlpha = 0.18 + Math.sin(timeSec * 0.36 + i * 1.4) * 0.04
      ctx.drawImage(beamSprites[i === 1 ? 0 : 1], -bw / 2, 0, bw, bh)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // 皇家糖果条纹飞艇与 3 款热气球
  ctx.globalCompositeOperation = 'source-over'
  if (airshipSprite && !metrics.isCompact) {
    if (dt > 0) {
      airship.bobPhase += dt * airship.bobSpeed
      airship.x += airship.vx * dt * currentMotionFactor
      if (airship.x > w + 120) airship.x = -120
    }
    const ax = airship.x + currentPx * 0.22
    const ay = airship.y + Math.sin(airship.bobPhase) * 8 + currentPy * 0.18
    const aw = 104 * airship.scale
    const ah = 62 * airship.scale
    ctx.globalAlpha = 0.88
    ctx.drawImage(airshipSprite, ax - aw / 2, ay - ah / 2, aw, ah)
  }

  if (balloonSprites.length === 3) {
    for (let i = 0; i < balloons.length; i++) {
      const bl = balloons[i]
      if (dt > 0) {
        bl.bobPhase += dt * bl.bobSpeed
        bl.x += bl.vx * dt * currentMotionFactor
        if (bl.x < -80) bl.x = w + 70
        else if (bl.x > w + 80) bl.x = -70
      }
      const bx = bl.x + currentPx * 0.24
      const by = bl.y + Math.sin(bl.bobPhase) * bl.bobAmp + currentPy * 0.2
      const bw = 64 * bl.scale
      const bh = 86 * bl.scale
      ctx.globalAlpha = bl.alpha
      ctx.drawImage(balloonSprites[bl.spriteIdx], bx - bw / 2, by - bh / 2, bw, bh)
    }
  }

  // 镜面奶昔湖动态星波倒影
  if (haloSprites[0]) {
    projectSvgPointInto(960, 796, PARALLAX_FAR, proj)
    ctx.globalCompositeOperation = 'screen'
    for (let i = 0; i < 6; i++) {
      const wave = 0.65 + 0.35 * Math.sin(timeSec * 1.3 + i * 1.1)
      const rx = proj.x + Math.sin(timeSec * 0.4 + i * 1.8) * 20 * sc
      const ry = proj.y + i * 26 * sc
      const rw = (182 - i * 14) * sc * wave
      const rh = (14 + i * 2) * sc
      ctx.globalAlpha = 0.3 * wave
      ctx.drawImage(haloSprites[0], rx - rw / 2, ry - rh / 2, rw, rh)
    }
  }

  // ================= Pass 2 (source-over)：3D 糖果/糖针/金属丝带、虹彩泡泡、双款仙蝶 =================
  ctx.globalCompositeOperation = 'source-over'

  for (let i = 0; i < floatingPieces.length; i++) {
    const p = floatingPieces[i]
    if (dt > 0) {
      p.life += dt
      p.swayPhase += dt * p.swayFreq
      p.tumblePhase += dt * p.tumbleSpeed
      p.x += (p.vx + Math.sin(p.swayPhase) * 18) * dt * currentMotionFactor
      p.y += p.vy * dt * currentMotionFactor
      p.rot += p.rotSpeed * dt * currentMotionFactor
      if (p.life >= p.maxLife || p.y > h + 46 || p.x < -56 || p.x > w + 56) {
        respawnPiece(p, false)
      }
    }

    const sprite =
      p.kind === 0
        ? candySprites[p.spriteIdx]
        : p.kind === 1
          ? sprinkleSprites[p.spriteIdx]
          : ribbonSprites[p.spriteIdx]
    if (!sprite) continue
    const lifeFade = p.life < 1 ? p.life : p.y > h - 90 ? Math.max(0, (h + 46 - p.y) / 136) : 1
    const tumbleScale = 0.28 + Math.abs(Math.cos(p.tumblePhase)) * 0.72
    const cos = Math.cos(p.rot)
    const sin = Math.sin(p.rot)
    const dw = p.size
    const dh = p.kind === 0 ? p.size : p.size * 0.42

    ctx.setTransform(
      cos * dpr,
      sin * dpr,
      -sin * tumbleScale * dpr,
      cos * tumbleScale * dpr,
      p.x * dpr,
      p.y * dpr
    )
    ctx.globalAlpha = p.alpha * lifeFade
    ctx.drawImage(sprite, -dw / 2, -dh / 2, dw, dh)
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  if (bubbleSprites.length === 3) {
    for (let i = 0; i < bubbles.length; i++) {
      const bb = bubbles[i]
      if (dt > 0) {
        bb.swayPhase += dt * bb.swaySpeed
        bb.y -= bb.vy * dt * currentMotionFactor
        if (bb.y < -52) {
          bb.y = h + 40
          bb.x = Math.random() * w
        }
      }
      const bx = bb.x + Math.sin(bb.swayPhase) * bb.swayAmp + currentPx * 0.35
      const by = bb.y + currentPy * 0.3
      const fadeTop = bb.y < h * 0.14 ? Math.max(0, (bb.y + 52) / (h * 0.14 + 52)) : 1
      ctx.globalAlpha = bb.alpha * fadeTop
      ctx.drawImage(bubbleSprites[bb.spriteIdx], bx - bb.size / 2, by - bb.size / 2, bb.size, bb.size)
    }
  }

  if (butterflySprites.length === 2) {
    for (let i = 0; i < butterflies.length; i++) {
      const bf = butterflies[i]
      if (dt > 0) {
        bf.wingPhase += dt * bf.wingSpeed
        bf.swayPhase += dt * bf.swayFreq
        bf.x += bf.vx * dt * currentMotionFactor
        bf.y += (bf.vy + Math.sin(bf.swayPhase) * 20) * dt * currentMotionFactor
        if (bf.x < -56 || bf.x > w + 56 || bf.y < -48 || bf.y > h + 48) {
          const fromLeft = Math.random() < 0.5
          bf.x = fromLeft ? -36 : w + 36
          bf.y = h * (0.2 + Math.random() * 0.58)
          bf.vx = (fromLeft ? 1 : -1) * (18 + Math.random() * 16)
          bf.vy = -5 + (Math.random() - 0.5) * 14
          bf.heading = Math.atan2(bf.vy, bf.vx) * 0.25 + (fromLeft ? 0.15 : -0.15)
        }
      }
      const flapX = 0.26 + Math.abs(Math.cos(bf.wingPhase)) * 0.74
      const cos = Math.cos(bf.heading)
      const sin = Math.sin(bf.heading)
      const bw = bf.size * 1.2
      const bh = bf.size
      ctx.setTransform(
        cos * flapX * dpr,
        sin * flapX * dpr,
        -sin * dpr,
        cos * dpr,
        bf.x * dpr,
        bf.y * dpr
      )
      ctx.globalAlpha = bf.alpha
      ctx.drawImage(butterflySprites[bf.spriteIdx], -bw / 2, -bh / 2, bw, bh)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // ================= Pass 3：灯火呼吸、摩天轮 16 珠追光、柔美星糖烟花与流光尾迹 =================
  if (haloSprites.length >= 6) {
    for (let i = 0; i < LIGHT_ANCHORS.length; i++) {
      const a = LIGHT_ANCHORS[i]
      if (metrics.isCompact && !a.compactKeep) continue
      const pulse = 0.78 + 0.22 * Math.sin(timeSec * a.freq + a.phase)
      projectSvgPointInto(a.x, a.y, a.parallax, proj)
      const outerR = a.haloRadius * sc * pulse
      const innerR = a.coreRadius * sc * pulse
      ctx.globalAlpha = 0.44 * pulse
      ctx.drawImage(haloSprites[a.haloIdx], proj.x - outerR, proj.y - outerR, outerR * 2, outerR * 2)
      ctx.globalAlpha = 0.62 * pulse
      ctx.drawImage(haloSprites[5], proj.x - innerR, proj.y - innerR, innerR * 2, innerR * 2)
    }

    // 摩天轮 16 珠双色顺时针追光跑马灯（零 Math.pow）
    projectSvgPointInto(FERRIS_CX, FERRIS_CY, PARALLAX_FAR, projFerris)
    const bulbOrbit = FERRIS_BULB_RADIUS * sc
    for (let i = 0; i < 16; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / 16
      const bx = projFerris.x + Math.cos(angle) * bulbOrbit
      const by = projFerris.y + Math.sin(angle) * bulbOrbit
      const wave = 0.5 + 0.5 * Math.sin(timeSec * 3.0 - i * 0.4)
      const chase = wave * wave * wave
      if (chase < 0.09) continue
      const br = (14 + chase * 12) * sc
      ctx.globalAlpha = 0.54 * chase
      ctx.drawImage(haloSprites[i % 4], bx - br, by - br, br * 2, br * 2)
      if (chase > 0.68 && sparkleSprites[i % 4]) {
        const sr = 20 * sc * chase
        ctx.globalAlpha = 0.88 * chase
        ctx.drawImage(sparkleSprites[i % 4], bx - sr / 2, by - sr / 2, sr, sr)
      }
    }
  }

  // 2 组零分配高空柔美星糖烟花绽放（仅非紧凑模式）
  if (!metrics.isCompact && haloSprites.length >= 6 && sparkleSprites.length === 4) {
    for (let b = 0; b < BLOOM_SLOT_COUNT; b++) {
      const bm = skyBlooms[b]
      if (dt > 0) {
        if (bm.cooldown > 0) {
          bm.cooldown -= dt
          if (bm.cooldown <= 0) {
            bm.age = 0
            bm.cx = b === 0 ? w * (0.2 + Math.random() * 0.2) : w * (0.6 + Math.random() * 0.2)
            bm.cy = h * (0.12 + Math.random() * 0.16)
            bm.haloIdx = Math.floor(Math.random() * 4)
            bm.sparkIdx = Math.floor(Math.random() * 4)
          }
        } else {
          bm.age += dt
          if (bm.age >= bm.life) {
            bm.cooldown = 3.2 + Math.random() * 3.0
          }
        }
      }
      if (bm.cooldown > 0) continue
      const t = bm.age / bm.life
      const easeOut = 1 - (1 - t) * (1 - t)
      const fade = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8)
      const haloR = (28 + easeOut * 52) * sc
      ctx.globalAlpha = fade * 0.28
      ctx.drawImage(haloSprites[bm.haloIdx], bm.cx - haloR, bm.cy - haloR, haloR * 2, haloR * 2)

      for (let k = 0; k < BLOOM_SPARK_COUNT; k++) {
        const dist = bm.radii[k] * easeOut
        const sx = bm.cx + Math.cos(bm.angles[k]) * dist
        const sy = bm.cy + Math.sin(bm.angles[k]) * dist + t * t * 14
        const sz = (12 + (1 - t) * 8) * sc
        ctx.globalAlpha = fade * 0.78
        ctx.drawImage(sparkleSprites[bm.sparkIdx], sx - sz / 2, sy - sz / 2, sz, sz)
      }
    }
  }

  // 四芒糖晶闪烁星芒（零 Math.pow）
  if (sparkleSprites.length === 4) {
    for (let i = 0; i < sparkles.length; i++) {
      const sp = sparkles[i]
      const wv = 0.5 + 0.5 * Math.sin(timeSec * sp.freq + sp.phase)
      const twinkle = wv * wv
      if (twinkle < 0.08) continue
      const sz = sp.size * (0.62 + twinkle * 0.55)
      ctx.globalAlpha = sp.alpha * twinkle
      ctx.drawImage(sparkleSprites[sp.spriteIdx], sp.x - sz / 2, sp.y - sz / 2, sz, sz)
    }
  }

  // 流光精灵尾迹
  if (haloSprites.length >= 6) {
    for (let i = 0; i < wisps.length; i++) {
      const wf = wisps[i]
      if (dt > 0) {
        wf.phase += dt * wf.pulseSpeed
        wf.x += (wf.vx + Math.sin(wf.phase * 0.62) * 14) * dt * currentMotionFactor
        wf.y += (wf.vy + Math.cos(wf.phase * 0.48) * 12) * dt * currentMotionFactor
        wf.head = (wf.head + 1) % WISP_TRAIL_LENGTH
        wf.trail[wf.head].x = wf.x
        wf.trail[wf.head].y = wf.y
        if (wf.count < WISP_TRAIL_LENGTH) wf.count++

        if (wf.x < -80 || wf.x > w + 80 || wf.y < -80 || wf.y > h + 80) {
          const fromLeft = Math.random() < 0.5
          wf.x = fromLeft ? -28 : w + 28
          wf.y = h * (0.18 + Math.random() * 0.62)
          const speed = 16 + Math.random() * 16
          wf.vx = (fromLeft ? 1 : -1) * speed
          wf.vy = -speed * (0.18 + Math.random() * 0.26)
          wf.head = 0
          wf.count = 1
          wf.trail[0].x = wf.x
          wf.trail[0].y = wf.y
        }
      }

      const pulse = 0.66 + Math.sin(wf.phase) * 0.34
      for (let t = 0; t < wf.count; t++) {
        const idx = (wf.head - t + WISP_TRAIL_LENGTH) % WISP_TRAIL_LENGTH
        const pt = wf.trail[idx]
        const falloff = 1 - t / WISP_TRAIL_LENGTH
        const sz = wf.size * (t === 0 ? 5.2 : 3.4 * falloff + 1.2)
        ctx.globalAlpha = pulse * falloff * (t === 0 ? 0.68 : 0.34)
        ctx.drawImage(haloSprites[wf.haloIdx], pt.x - sz / 2, pt.y - sz / 2, sz, sz)
      }
      const coreSz = wf.size * 2.1
      ctx.globalAlpha = pulse * 0.92
      ctx.drawImage(haloSprites[5], wf.x - coreSz / 2, wf.y - coreSz / 2, coreSz, coreSz)
    }
  }

  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}

const stopLoop = () => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = 0
  }
}

const tick = (now: number) => {
  if (isDisposed || isAnimationPaused.value) {
    animationFrameId = 0
    return
  }

  animationFrameId = requestAnimationFrame(tick)

  const fps = settingsStore.visualizationFrameRate || 60
  const frameInterval = 1000 / fps
  if (now - lastDrawTime < frameInterval) {
    return
  }

  const dt = lastTickTime > 0 ? Math.min((now - lastTickTime) / 1000, 0.05) : 0.016
  lastDrawTime = now
  lastTickTime = now

  const lerp = Math.min(1, dt * 6)
  currentPx += (targetPx - currentPx) * lerp
  currentPy += (targetPy - currentPy) * lerp
  if (
    containerRef.value &&
    (Math.abs(currentPx - lastWrittenPx) > 0.05 || Math.abs(currentPy - lastWrittenPy) > 0.05)
  ) {
    lastWrittenPx = currentPx
    lastWrittenPy = currentPy
    containerRef.value.style.setProperty('--px', `${currentPx.toFixed(2)}px`)
    containerRef.value.style.setProperty('--py', `${currentPy.toFixed(2)}px`)
  }

  renderFrame(now * 0.001, dt)
}

const startLoop = () => {
  if (isDisposed || isAnimationPaused.value || animationFrameId) return
  lastDrawTime = 0
  lastTickTime = 0
  animationFrameId = requestAnimationFrame(tick)
}

watch(isAnimationPaused, (paused) => {
  if (paused) {
    stopLoop()
  } else {
    startLoop()
  }
})

const handleWindowMouseMove = (event: MouseEvent) => {
  if (isAnimationPaused.value) return
  const el = containerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return

  const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
  const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
  targetPx = (nx - 0.5) * -20
  targetPy = (ny - 0.5) * -12
}

const handleVisibilityChange = () => {
  isDocumentHidden.value = document.hidden
}

const handleReducedMotionChange = (event: MediaQueryListEvent) => {
  prefersReducedMotion.value = event.matches
}

onMounted(() => {
  isDisposed = false

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
    prefersReducedMotion.value = reducedMotionMedia.matches
    reducedMotionMedia.addEventListener('change', handleReducedMotionChange)
  }

  grainTextureUrl.value = buildSugarGrainDataUrl()
  buildSpriteAtlas()
  syncCanvasSize(true)
  initParticlePools()

  renderFrame(performance.now() * 0.001, 0)

  window.addEventListener('mousemove', handleWindowMouseMove, { passive: true })
  document.addEventListener('visibilitychange', handleVisibilityChange)

  if (containerRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      syncCanvasSize(false)
    })
    resizeObserver.observe(containerRef.value)
  }

  if (!isAnimationPaused.value) {
    startLoop()
  }
})

onUnmounted(() => {
  isDisposed = true
  stopLoop()

  if (veilRebuildTimer !== null) {
    window.clearTimeout(veilRebuildTimer)
    veilRebuildTimer = null
  }

  resizeObserver?.disconnect()
  resizeObserver = null
  window.removeEventListener('mousemove', handleWindowMouseMove)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  reducedMotionMedia?.removeEventListener('change', handleReducedMotionChange)
  reducedMotionMedia = null

  releaseCanvas(wonderlandCanvas.value)
  releaseCanvas(cottonVeilCanvas)
  beamSprites.forEach(releaseCanvas)
  haloSprites.forEach(releaseCanvas)
  sparkleSprites.forEach(releaseCanvas)
  candySprites.forEach(releaseCanvas)
  sprinkleSprites.forEach(releaseCanvas)
  ribbonSprites.forEach(releaseCanvas)
  bubbleSprites.forEach(releaseCanvas)
  balloonSprites.forEach(releaseCanvas)
  releaseCanvas(airshipSprite)
  butterflySprites.forEach(releaseCanvas)

  mainCtx = null
  cottonVeilCanvas = null
  beamSprites = []
  haloSprites = []
  sparkleSprites = []
  candySprites = []
  sprinkleSprites = []
  ribbonSprites = []
  bubbleSprites = []
  balloonSprites = []
  airshipSprite = null
  butterflySprites = []
  floatingPieces = []
  bubbles = []
  balloons = []
  butterflies = []
  sparkles = []
  wisps = []
})
</script>

<style lang="scss" scoped>
.sugarland-background {
  --px: 0px;
  --py: 0px;

  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: -1;
  pointer-events: none;
  background: #fff0f7;
  contain: strict;

  &.embedded {
    position: absolute;
    z-index: 0;
  }

  &.is-paused {
    *,
    *::before,
    *::after {
      animation-play-state: paused !important;
    }
  }
}

.sugarland-backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  background:
    radial-gradient(
      ellipse 56% 48% at 50% 36%,
      rgba(255, 250, 214, 0.8) 0%,
      rgba(255, 192, 224, 0.36) 44%,
      transparent 78%
    ),
    radial-gradient(
      ellipse 44% 38% at 14% 20%,
      rgba(206, 182, 255, 0.46) 0%,
      transparent 72%
    ),
    radial-gradient(
      ellipse 44% 38% at 86% 20%,
      rgba(255, 202, 228, 0.48) 0%,
      transparent 72%
    ),
    radial-gradient(
      ellipse 52% 40% at 18% 88%,
      rgba(154, 244, 232, 0.42) 0%,
      transparent 76%
    ),
    radial-gradient(
      ellipse 52% 40% at 82% 88%,
      rgba(190, 224, 255, 0.44) 0%,
      transparent 76%
    ),
    linear-gradient(
      180deg,
      #dfd0ff 0%,
      #f3d5fa 22%,
      #ffd4eb 46%,
      #ffebd6 68%,
      #d9f7f2 88%,
      #e5f2ff 100%
    );
}

.scene-svg {
  position: absolute;
  inset: -24px;
  width: calc(100% + 48px);
  height: calc(100% + 48px);
  pointer-events: none;
  will-change: transform;

  &.layer-far {
    z-index: 1;
    transform: translate3d(calc(var(--px) * 0.18), calc(var(--py) * 0.18), 0);
  }

  &.layer-mid {
    z-index: 2;
    transform: translate3d(calc(var(--px) * 0.44), calc(var(--py) * 0.44), 0);
  }
}

.wonderland-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 3;
  pointer-events: none;
}

.sugarland-frame {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}

.frame-corner {
  position: absolute;
  width: 144px;
  height: 144px;

  &.top-left {
    top: 8px;
    left: 8px;
  }

  &.top-right {
    top: 8px;
    right: 8px;
  }

  &.bottom-left {
    bottom: 8px;
    left: 8px;
  }

  &.bottom-right {
    bottom: 8px;
    right: 8px;
  }
}

.frame-divider {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: min(328px, 38vw);
  height: 1.5px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(206, 121, 38, 0.36) 22%,
    rgba(239, 60, 134, 0.62) 50%,
    rgba(206, 121, 38, 0.36) 78%,
    transparent 100%
  );

  &::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 8px;
    height: 8px;
    transform: translate(-50%, -50%) rotate(45deg);
    background: linear-gradient(135deg, #ff7cb4, #38dec6);
    border: 1.2px solid #fff7e2;
    opacity: 0.94;
  }

  &.divider-top {
    top: 18px;
  }

  &.divider-bottom {
    bottom: 18px;
  }
}

@media (max-width: 520px), (max-height: 420px) {
  .sugarland-frame {
    display: none;
  }
}

.sugar-grain {
  position: absolute;
  inset: 0;
  z-index: 5;
  opacity: 0.024;
  background-repeat: repeat;
  background-size: 128px 128px;
  pointer-events: none;
}

.sugarland-vignette {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  background:
    radial-gradient(
      ellipse 88% 84% at 50% 48%,
      transparent 52%,
      rgba(234, 186, 218, 0.16) 82%,
      rgba(206, 158, 212, 0.28) 100%
    ),
    linear-gradient(
      180deg,
      rgba(216, 188, 244, 0.16) 0%,
      transparent 16%,
      transparent 84%,
      rgba(198, 228, 248, 0.18) 100%
    );
}
</style>
