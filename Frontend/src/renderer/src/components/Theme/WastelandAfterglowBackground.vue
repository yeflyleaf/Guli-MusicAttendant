<template>
  <div
    ref="containerRef"
    class="wasteland-background"
    :class="{ embedded, 'is-paused': isAnimationPaused }"
    aria-hidden="true"
  >
    <!-- 第0层：炙热落日火烧云与黑曜锈铁暮色天幕（GPU 一次光栅化） -->
    <div class="dusk-backdrop"></div>

    <!-- 第1层：100% 静态远景（火烧云巨幕、双破轨环、焚陨残月、倾覆打捞母舰、落日、120刻青铜星盘、废城、砂车队、断风车与炼油火炬） -->
    <svg
      class="scene-svg layer-far"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient :id="`${uid}-eclipseCorona`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff8e0" stop-opacity="0.88" />
          <stop offset="16%" stop-color="#ffcb72" stop-opacity="0.64" />
          <stop offset="34%" stop-color="#ff6e2a" stop-opacity="0.44" />
          <stop offset="56%" stop-color="#b8341c" stop-opacity="0.22" />
          <stop offset="78%" stop-color="#421514" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#0d060a" stop-opacity="0" />
        </radialGradient>

        <linearGradient :id="`${uid}-solarDisc`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#fffdec" stop-opacity="0.99" />
          <stop offset="30%" stop-color="#ffd580" stop-opacity="0.96" />
          <stop offset="62%" stop-color="#ff7a30" stop-opacity="0.9" />
          <stop offset="88%" stop-color="#c23618" stop-opacity="0.68" />
          <stop offset="100%" stop-color="#661c12" stop-opacity="0.34" />
        </linearGradient>

        <radialGradient :id="`${uid}-solarInnerRim`" cx="50%" cy="48%" r="50%">
          <stop offset="68%" stop-color="#fff4d6" stop-opacity="0" />
          <stop offset="91%" stop-color="#ffe4a8" stop-opacity="0.58" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.92" />
        </radialGradient>

        <clipPath :id="`${uid}-sunClip`">
          <circle cx="960" cy="428" r="198" />
        </clipPath>

        <!-- 三层火烧云卷云渐变（顶部暮紫褐，底部灼烧橙金） -->
        <linearGradient :id="`${uid}-burnCloudTop`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#2c101b" stop-opacity="0.82" />
          <stop offset="56%" stop-color="#6b1f1e" stop-opacity="0.68" />
          <stop offset="86%" stop-color="#c2471d" stop-opacity="0.52" />
          <stop offset="100%" stop-color="#f08c3a" stop-opacity="0.38" />
        </linearGradient>

        <linearGradient :id="`${uid}-burnCloudMid`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#48171c" stop-opacity="0.72" />
          <stop offset="52%" stop-color="#9e341c" stop-opacity="0.56" />
          <stop offset="86%" stop-color="#e8722c" stop-opacity="0.44" />
          <stop offset="100%" stop-color="#ffd082" stop-opacity="0.3" />
        </linearGradient>

        <linearGradient :id="`${uid}-burnCloudLow`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#62201b" stop-opacity="0.56" />
          <stop offset="60%" stop-color="#cc5220" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#ffe49e" stop-opacity="0.22" />
        </linearGradient>

        <linearGradient :id="`${uid}-burnRim`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#c4321c" stop-opacity="0.16" />
          <stop offset="30%" stop-color="#ff8534" stop-opacity="0.56" />
          <stop offset="50%" stop-color="#ffe49e" stop-opacity="0.84" />
          <stop offset="70%" stop-color="#ff8534" stop-opacity="0.56" />
          <stop offset="100%" stop-color="#c4321c" stop-opacity="0.16" />
        </linearGradient>

        <!-- 焚陨残月 -->
        <radialGradient :id="`${uid}-moonHalo`" cx="58%" cy="48%" r="56%">
          <stop offset="0%" stop-color="#ff863c" stop-opacity="0.46" />
          <stop offset="34%" stop-color="#b4341c" stop-opacity="0.26" />
          <stop offset="68%" stop-color="#421622" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#0d060a" stop-opacity="0" />
        </radialGradient>

        <radialGradient :id="`${uid}-moonBody`" cx="76%" cy="44%" r="82%" fx="84%" fy="40%">
          <stop offset="0%" stop-color="#87422a" />
          <stop offset="28%" stop-color="#441c1a" />
          <stop offset="62%" stop-color="#1b0c12" />
          <stop offset="100%" stop-color="#080407" />
        </radialGradient>

        <linearGradient :id="`${uid}-moonRim`" x1="100%" y1="22%" x2="12%" y2="86%">
          <stop offset="0%" stop-color="#fff4d2" stop-opacity="0.96" />
          <stop offset="28%" stop-color="#ff9447" stop-opacity="0.86" />
          <stop offset="62%" stop-color="#b8321c" stop-opacity="0.38" />
          <stop offset="90%" stop-color="#4c1816" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-moonRingBack`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#a84424" stop-opacity="0.12" />
          <stop offset="44%" stop-color="#e8a454" stop-opacity="0.36" />
          <stop offset="82%" stop-color="#ffd894" stop-opacity="0.46" />
          <stop offset="100%" stop-color="#ff7a38" stop-opacity="0.16" />
        </linearGradient>

        <linearGradient :id="`${uid}-moonRingFront`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#b84824" stop-opacity="0.2" />
          <stop offset="30%" stop-color="#ff964d" stop-opacity="0.58" />
          <stop offset="64%" stop-color="#ffe4aa" stop-opacity="0.76" />
          <stop offset="88%" stop-color="#ff9e58" stop-opacity="0.44" />
          <stop offset="100%" stop-color="#ffd484" stop-opacity="0.18" />
        </linearGradient>

        <clipPath :id="`${uid}-moonClip`">
          <circle cx="0" cy="0" r="84" />
        </clipPath>

        <!-- 轨道环、古铜星盘与锈蚀战舰 -->
        <linearGradient :id="`${uid}-ringMetal`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#2c1617" />
          <stop offset="48%" stop-color="#44231d" />
          <stop offset="100%" stop-color="#170c0d" />
        </linearGradient>

        <linearGradient :id="`${uid}-ringRim`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ff8c42" stop-opacity="0.16" />
          <stop offset="28%" stop-color="#ffc478" stop-opacity="0.52" />
          <stop offset="50%" stop-color="#fff0c8" stop-opacity="0.88" />
          <stop offset="72%" stop-color="#ffc478" stop-opacity="0.52" />
          <stop offset="100%" stop-color="#ff7a38" stop-opacity="0.22" />
        </linearGradient>

        <linearGradient :id="`${uid}-astrolabeGold`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffe6b2" stop-opacity="0.74" />
          <stop offset="44%" stop-color="#e8a84c" stop-opacity="0.52" />
          <stop offset="78%" stop-color="#ff7a38" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#3ec9bc" stop-opacity="0.34" />
        </linearGradient>

        <linearGradient :id="`${uid}-shipHullRust`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#5c3426" />
          <stop offset="52%" stop-color="#2a1514" />
          <stop offset="100%" stop-color="#100809" />
        </linearGradient>

        <linearGradient :id="`${uid}-cityFar`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#48201e" stop-opacity="0.9" />
          <stop offset="54%" stop-color="#231012" stop-opacity="0.96" />
          <stop offset="100%" stop-color="#0e0608" stop-opacity="1" />
        </linearGradient>

        <linearGradient :id="`${uid}-cityMid`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#381816" stop-opacity="0.97" />
          <stop offset="58%" stop-color="#1a0c0d" stop-opacity="0.99" />
          <stop offset="100%" stop-color="#0a0506" stop-opacity="1" />
        </linearGradient>

        <linearGradient :id="`${uid}-mesaBack`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#61281d" stop-opacity="0.82" />
          <stop offset="46%" stop-color="#2f1512" stop-opacity="0.95" />
          <stop offset="100%" stop-color="#110808" stop-opacity="1" />
        </linearGradient>

        <linearGradient :id="`${uid}-mesaFront`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#3f1b15" stop-opacity="0.98" />
          <stop offset="52%" stop-color="#1d0d0d" stop-opacity="0.99" />
          <stop offset="100%" stop-color="#0a0506" stop-opacity="1" />
        </linearGradient>

        <linearGradient :id="`${uid}-rimWarmL`" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffde96" stop-opacity="0.82" />
          <stop offset="50%" stop-color="#ff7a38" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#7a2c14" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-rimWarmR`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffde96" stop-opacity="0.82" />
          <stop offset="50%" stop-color="#ff7a38" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#7a2c14" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-basinFog`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#ff9c4e" stop-opacity="0" />
          <stop offset="48%" stop-color="#df6428" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#1c0d0b" stop-opacity="0" />
        </linearGradient>

        <radialGradient :id="`${uid}-reactorDomeGlow`" cx="50%" cy="62%" r="52%">
          <stop offset="0%" stop-color="#ffa454" stop-opacity="0.54" />
          <stop offset="54%" stop-color="#b8341c" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#12080a" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- 1. 高空稀星与三层巴洛克火烧云巨幕（底缘被炽热落日烤成橙金） -->
      <path :d="farStarsWarmPath" fill="#ffe6b8" fill-opacity="0.48" />
      <path :d="farStarsTealPath" fill="#9ef0e6" fill-opacity="0.22" />

      <!-- 顶层暮紫赤红火烧云 -->
      <path
        :fill="`url(#${uid}-burnCloudTop)`"
        d="M -60 -10 L 1980 -10 L 1980 202 Q 1800 226 1640 176 Q 1470 218 1280 162 Q 1120 204 960 156 Q 780 208 610 158 Q 420 214 230 170 Q 80 218 -60 194 Z"
      />
      <path
        fill="none"
        :stroke="`url(#${uid}-burnRim)`"
        stroke-width="2"
        d="M -60 194 Q 80 218 230 170 Q 420 214 610 158 Q 780 208 960 156 Q 1120 204 1280 162 Q 1470 218 1640 176 Q 1800 226 1980 202"
      />

      <!-- 中层滚烫橘金积雨火烧云 -->
      <path
        :fill="`url(#${uid}-burnCloudMid)`"
        d="M -60 286 Q 120 218 290 258 Q 470 196 660 248 Q 830 224 960 252 Q 1110 214 1300 252 Q 1490 194 1680 246 Q 1830 212 1980 264 L 1980 356 Q 1780 374 1590 342 Q 1340 376 1120 338 Q 960 362 790 336 Q 540 378 310 338 Q 120 372 -60 348 Z"
      />
      <path
        fill="none"
        :stroke="`url(#${uid}-burnRim)`"
        stroke-width="1.6"
        opacity="0.82"
        d="M -60 348 Q 120 372 310 338 Q 540 378 790 336 Q 960 362 1120 338 Q 1340 376 1590 342 Q 1780 374 1980 356"
      />

      <!-- 低层余晖金霞长云 -->
      <path
        :fill="`url(#${uid}-burnCloudLow)`"
        d="M -60 422 Q 240 378 520 416 Q 760 384 960 404 Q 1190 378 1440 414 Q 1710 382 1980 418 L 1980 486 L -60 486 Z"
      />

      <!-- 2. 断裂太空电梯残缆 + 双层破碎殖民地轨道巨环 -->
      <g class="orbital-ring-ruin">
        <path fill="none" stroke="#4f2924" stroke-opacity="0.62" stroke-width="2.4" d="M 1492 548 L 1662 -40 M 1502 548 L 1672 -40" />
        <path fill="none" stroke="#ffc078" stroke-opacity="0.4" stroke-width="1" stroke-dasharray="10 14" d="M 1497 548 L 1667 -40" />
        <path fill="none" stroke="#301818" stroke-width="24" stroke-opacity="0.58" d="M -80 284 Q 960 -66 2000 250" />
        <path :fill="`url(#${uid}-ringMetal)`" stroke="#66372b" stroke-width="1.1" d="M -80 268 Q 320 128 704 88 L 714 106 L 698 118 L 710 130 Q 320 172 -80 308 Z" />
        <path :fill="`url(#${uid}-ringMetal)`" stroke="#703d30" stroke-width="1" opacity="0.92" d="M 760 82 Q 944 66 1128 80 L 1120 96 L 1134 106 Q 944 94 754 102 L 766 93 Z" />
        <path :fill="`url(#${uid}-ringMetal)`" stroke="#66372b" stroke-width="1.1" d="M 1184 84 Q 1564 118 2000 236 L 2000 272 Q 1564 152 1178 118 L 1192 104 Z" />
        <path :d="orbitalSpireStubsPath" stroke="#703d30" stroke-width="2.2" />
        <path :d="orbitalBeaconsPath" fill="#ffbe68" fill-opacity="0.8" />
        <path fill="none" :stroke="`url(#${uid}-ringRim)`" stroke-width="2.3" d="M -80 308 Q 320 172 710 130 M 754 102 Q 944 94 1134 106 M 1178 118 Q 1564 152 2000 272" />
        <path fill="none" :stroke="`url(#${uid}-ringRim)`" stroke-width="1" stroke-dasharray="30 14 4 14" opacity="0.72" d="M -60 356 Q 960 6 1980 326" />
        <polygon v-for="frag in ringFragments" :key="`rf-${frag.idx}`" :points="frag.pts" fill="#2a1516" :stroke="frag.rim" stroke-opacity="0.78" stroke-width="0.95" />
      </g>

      <!-- 3. 左上焚陨残月（裂谷熔岩脉与暖金碎尘环，306, 174） -->
      <g class="shattered-moon" transform="translate(306 174)">
        <circle cx="0" cy="0" r="172" :fill="`url(#${uid}-moonHalo)`" />
        <ellipse cx="0" cy="0" rx="148" ry="34" transform="rotate(-18)" fill="none" :stroke="`url(#${uid}-moonRingBack)`" stroke-width="14" />
        <circle cx="0" cy="0" r="84" :fill="`url(#${uid}-moonBody)`" />
        <g :clip-path="`url(#${uid}-moonClip)`">
          <ellipse cx="-26" cy="-18" rx="18" ry="12" fill="#0d060a" fill-opacity="0.54" />
          <ellipse cx="-38" cy="24" rx="22" ry="15" fill="#0d060a" fill-opacity="0.46" />
          <ellipse cx="14" cy="36" rx="16" ry="10" fill="#180a0d" fill-opacity="0.42" />
          <path fill="none" stroke="#ff6e2c" stroke-opacity="0.88" stroke-width="3.2" d="M 84 -10 L 42 -4 L 18 14 L -6 4 L -32 22 M 42 -4 L 30 -32 L 10 -46 M 18 14 L 34 42" />
          <path fill="none" stroke="#fff2c8" stroke-opacity="0.95" stroke-width="1.2" d="M 84 -10 L 42 -4 L 18 14 L -6 4 M 42 -4 L 30 -32" />
        </g>
        <circle cx="0" cy="0" r="84" fill="none" :stroke="`url(#${uid}-moonRim)`" stroke-width="2.5" />
        <path d="M -148 0 A 148 34 0 0 0 148 0" transform="rotate(-18)" fill="none" :stroke="`url(#${uid}-moonRingFront)`" stroke-width="9" />
        <path d="M -172 0 A 172 40 0 0 0 172 0" transform="rotate(-18)" fill="none" stroke="#ffe4aa" stroke-opacity="0.46" stroke-width="1.2" stroke-dasharray="22 10" />
        <polygon v-for="rock in moonTidalRocks" :key="`mr-${rock.idx}`" :points="rock.pts" :transform="`translate(${rock.x} ${rock.y}) rotate(${rock.rot})`" fill="#261212" :stroke="rock.rim" stroke-opacity="0.76" stroke-width="0.9" />
      </g>

      <!-- 4. 右上倾覆战损打捞母舰残骸与伴飞艇 -->
      <g class="sky-dreadnought-fleet">
        <g transform="translate(1574 152) rotate(-6)">
          <polygon points="-156,12 -98,-12 72,-14 148,4 128,18 -118,22" :fill="`url(#${uid}-shipHullRust)`" stroke="#7d4c36" stroke-width="1.2" />
          <polygon points="-46,-12 -28,-38 36,-38 56,-14" fill="#361b18" stroke="#965e44" stroke-width="1" />
          <polygon points="-16,-38 -6,-56 14,-56 24,-38" fill="#261212" stroke="#e8a84c" stroke-opacity="0.62" stroke-width="0.9" />
          <line x1="4" y1="-56" x2="4" y2="-82" stroke="#ffe2a8" stroke-opacity="0.76" stroke-width="1.2" />
          <line x1="-18" y1="-44" x2="-38" y2="-66" stroke="#e8a84c" stroke-opacity="0.54" stroke-width="1" />
          <path fill="none" stroke="#96634b" stroke-width="2.2" d="M 74 -14 L 112 -28 M -72 -12 L -102 -26" />
          <!-- 破损下垂尾舱与暖橙引擎微光 -->
          <polygon points="-96,20 -58,34 62,32 108,18" fill="#180c0d" stroke="#64382a" stroke-width="1" />
          <path fill="none" stroke="#ffd88e" stroke-opacity="0.82" stroke-width="1.6" d="M -98 -12 L 72 -14 L 148 4" />
          <rect x="-78" y="28" width="22" height="4" rx="1.5" fill="#ff8c3a" fill-opacity="0.86" />
          <rect x="-12" y="30" width="28" height="4" rx="1.5" fill="#ffd27a" fill-opacity="0.84" />
          <rect x="46" y="28" width="22" height="4" rx="1.5" fill="#ff6e2c" fill-opacity="0.82" />
          <circle cx="-118" cy="2" r="2" fill="#ffd28a" />
          <circle cx="104" cy="0" r="2" fill="#ffd28a" />
        </g>

        <g transform="translate(1412 232) rotate(-3)">
          <polygon points="-86,6 -44,-9 46,-8 88,4 66,14 -68,14" :fill="`url(#${uid}-shipHullRust)`" stroke="#754632" stroke-width="1" />
          <polygon points="-18,-8 -6,-26 22,-26 32,-8" fill="#301816" stroke="#e8a84c" stroke-opacity="0.56" stroke-width="0.9" />
          <line x1="8" y1="-26" x2="8" y2="-44" stroke="#ffd88e" stroke-opacity="0.68" stroke-width="1" />
          <path fill="none" stroke="#ffd28a" stroke-opacity="0.7" stroke-width="1.35" d="M -44 -9 L 46 -8 L 88 4" />
          <rect x="-42" y="13" width="16" height="3.2" rx="1" fill="#ff964f" fill-opacity="0.84" />
          <rect x="18" y="13" width="16" height="3.2" rx="1" fill="#ffbe68" fill-opacity="0.78" />
        </g>
      </g>

      <!-- 5. 低垂炙热落日 -->
      <g class="molten-eclipse">
        <circle cx="960" cy="428" r="620" :fill="`url(#${uid}-eclipseCorona)`" />
        <circle cx="960" cy="428" r="198" :fill="`url(#${uid}-solarDisc)`" />
        <circle cx="960" cy="428" r="198" :fill="`url(#${uid}-solarInnerRim)`" />
        <g :clip-path="`url(#${uid}-sunClip)`">
          <rect x="758" y="458" width="404" height="8" fill="#6b2414" fill-opacity="0.24" />
          <rect x="758" y="484" width="404" height="12" fill="#5a1c12" fill-opacity="0.3" />
          <rect x="758" y="514" width="404" height="16" fill="#46150e" fill-opacity="0.36" />
          <rect x="758" y="548" width="404" height="22" fill="#300f0b" fill-opacity="0.46" />
          <rect x="758" y="586" width="404" height="44" fill="#1e0a09" fill-opacity="0.6" />
        </g>
        <circle cx="960" cy="428" r="206" fill="none" stroke="#ffe09e" stroke-opacity="0.4" stroke-width="1.3" stroke-dasharray="48 18 12 18" />
      </g>

      <!-- 6. 120 刻古铜遗迹战术同步星盘 -->
      <g class="mecha-astrolabe" transform="translate(960 428)" fill="none">
        <path :d="astrolabeRaysPath" stroke="#e8a84c" stroke-opacity="0.2" stroke-width="0.95" stroke-dasharray="10 12" />
        <circle r="228" stroke="#ffe4a8" stroke-opacity="0.42" stroke-width="1" stroke-dasharray="6 6" />
        <circle r="256" :stroke="`url(#${uid}-astrolabeGold)`" stroke-width="1.6" />
        <circle r="274" stroke="#ff9e58" stroke-opacity="0.36" stroke-width="0.95" stroke-dasharray="4 8" />
        <circle r="330" stroke="#e8a84c" stroke-opacity="0.42" stroke-width="1.2" stroke-dasharray="42 14 6 14" />
        <circle r="396" stroke="#ff8c42" stroke-opacity="0.24" stroke-width="0.95" stroke-dasharray="16 10" />
        <circle r="418" :stroke="`url(#${uid}-astrolabeGold)`" stroke-width="1.35" stroke-dasharray="84 22 14 22" opacity="0.84" />
        <circle r="484" stroke="#c84022" stroke-opacity="0.22" stroke-width="0.95" stroke-dasharray="3 11" />
        <path :d="astrolabeFineTicksPath" stroke="#e8a84c" stroke-opacity="0.42" stroke-width="0.85" />
        <path :d="astrolabeMajorTicksPath" stroke="#ffe4a8" stroke-opacity="0.76" stroke-width="1.5" />
        <path v-for="arc in quadrantBrackets" :key="`qb-${arc.idx}`" :d="arc.d" :stroke="arc.stroke" stroke-opacity="0.66" stroke-width="2.2" />
        <g v-for="node in telemetryNodes12" :key="`tn-${node.idx}`" :transform="`translate(${node.x} ${node.y})`">
          <polygon points="0,-10 8.6,-5 8.6,5 0,10 -8.6,5 -8.6,-5" fill="#180d0c" fill-opacity="0.86" :stroke="node.stroke" stroke-opacity="0.86" stroke-width="1.2" />
          <circle cx="0" cy="0" r="2.4" :fill="node.stroke" fill-opacity="0.92" />
        </g>
        <line x1="-740" y1="0" x2="-424" y2="0" stroke="#e8a84c" stroke-opacity="0.3" stroke-width="1" />
        <line x1="424" y1="0" x2="740" y2="0" stroke="#e8a84c" stroke-opacity="0.3" stroke-width="1" />
      </g>

      <!-- 7. 全景废城天际线、炼油火炬塔、荒漠断叶风车、砂车队、水渠桥、地热穹顶与火山裂隙 -->
      <path :d="ruinedCityFarPath" :fill="`url(#${uid}-cityFar)`" stroke="#592820" stroke-opacity="0.54" stroke-width="0.9" />
      <path :d="ruinedCityMidPath" :fill="`url(#${uid}-cityMid)`" stroke="#663022" stroke-opacity="0.64" stroke-width="1" />
      <path :d="cityLightsAmberPath" fill="#ffbe68" fill-opacity="0.74" />
      <path :d="cityLightsTealPath" fill="#4de0d2" fill-opacity="0.46" />

      <!-- 左侧炼油火炬塔 (口 492, 576) -->
      <g class="refinery-flare-left">
        <path fill="none" stroke="#361816" stroke-width="3.6" d="M 484 740 L 490 578 M 500 740 L 494 578" />
        <path fill="none" stroke="#592c22" stroke-width="1.2" d="M 486 700 L 498 670 L 487 640 L 497 610 L 489 586" />
        <rect x="486" y="574" width="12" height="5" fill="#1c0d0d" />
      </g>

      <path
        :fill="`url(#${uid}-mesaBack)`"
        d="M -40 1080 L -40 584 L 96 562 L 210 578 L 328 544 L 456 560 L 564 606 L 686 644 L 820 684 L 960 698 L 1100 684 L 1236 642 L 1362 598 L 1492 560 L 1630 536 L 1764 552 L 1882 532 L 1960 524 L 1960 1080 Z"
      />
      <rect x="-40" y="590" width="2000" height="206" :fill="`url(#${uid}-basinFog)`" />

      <!-- 左侧：坍塌多拱哥特水渠桥 -->
      <g class="collapsed-aqueduct">
        <path :d="aqueductBridgePath" fill="#211011" stroke="#613124" stroke-width="1.1" />
        <path fill="none" :stroke="`url(#${uid}-rimWarmL)`" stroke-width="1.6" d="M 340 668 L 622 680 M 678 682 L 814 688" />
        <path fill="none" stroke="#4f261d" stroke-width="1.2" d="M 622 682 L 642 712 M 618 692 L 636 728 M 678 684 L 664 714" />
      </g>

      <!-- 远景沙漠重装履带砂车队（建立史诗废土比例尺） -->
      <g class="wasteland-convoy" fill="#180b0b" stroke="#ff9e54" stroke-opacity="0.45" stroke-width="0.9">
        <polygon points="562,732 570,718 614,718 626,728 622,736 560,736" />
        <polygon points="582,718 588,708 606,708 610,718" />
        <circle cx="624" cy="728" r="2.1" fill="#ffe09e" stroke="none" />
        <polygon points="642,734 648,722 678,722 684,732 680,736 640,736" />
        <circle cx="682" cy="729" r="1.8" fill="#ffe09e" stroke="none" />
        <polygon points="698,735 704,727 724,727 728,735" />
      </g>

      <!-- 右侧：地热反应堆破损穹顶、双冷却塔、火炬塔 (1632, 534)、轨道炮要塞与断叶荒漠风车塔 (1734, 610) -->
      <g class="right-fortress-horizon">
        <ellipse cx="1364" cy="710" rx="112" ry="74" :fill="`url(#${uid}-reactorDomeGlow)`" />
        <path d="M 1276 786 L 1276 688 Q 1276 602 1364 584 Q 1452 602 1452 688 L 1452 786 Z" fill="#1f0f10" stroke="#663729" stroke-width="1.3" />
        <path fill="none" stroke="#ffa054" stroke-opacity="0.58" stroke-width="1.3" d="M 1276 688 Q 1364 662 1452 688 M 1318 604 Q 1312 690 1312 780 M 1410 604 Q 1416 690 1416 780 M 1364 584 L 1364 780" />

        <path d="M 1574 548 L 1590 564 L 1608 546 L 1626 566 L 1644 552 L 1654 560 Q 1638 648 1666 824 L 1554 824 Q 1584 648 1574 548 Z" fill="#221111" stroke="#5d3024" stroke-width="1.1" />
        <path d="M 1678 584 Q 1686 646 1672 720 L 1664 824 L 1736 824 L 1726 720 Q 1712 646 1720 584 Z" fill="#1b0d0e" stroke="#4f271f" stroke-width="1" />
        <path fill="none" stroke="#44221a" stroke-width="3.2" d="M 1642 664 L 1684 664 M 1642 676 L 1684 676" />
        <path fill="none" :stroke="`url(#${uid}-rimWarmR)`" stroke-width="1.6" d="M 1574 548 Q 1584 648 1560 794" />

        <!-- 右侧炼油火炬烟囱 (口 1632, 534) -->
        <rect x="1627" y="534" width="10" height="82" fill="#241212" stroke="#5c3024" stroke-width="0.9" />
        <rect x="1624" y="531" width="16" height="5" fill="#180a0a" />

        <!-- 荒漠断叶巨大风车塔（静态塔筒 + 机舱，断叶风轮由 Canvas 精灵旋转） -->
        <g class="desert-wind-turbine">
          <path fill="#201010" stroke="#683828" stroke-width="1" d="M 1728 610 L 1742 610 L 1754 820 L 1716 820 Z" />
          <path fill="none" :stroke="`url(#${uid}-rimWarmR)`" stroke-width="1.6" d="M 1728 610 L 1716 814" />
          <path fill="#1b0d0d" stroke="#75412f" stroke-width="1" d="M 1722 602 L 1756 604 Q 1762 610 1756 618 L 1724 618 Z" />
        </g>

        <polygon points="1428,790 1456,642 1524,642 1552,790" fill="#241212" stroke="#613428" stroke-width="1.2" />
        <polygon points="1474,646 1396,496 1412,486 1498,632" fill="#2d1715" stroke="#6e3c2d" stroke-width="1.1" />
        <polygon points="1498,640 1418,478 1432,470 1518,626" fill="#221111" stroke="#643628" stroke-width="1" />
        <path fill="none" :stroke="`url(#${uid}-rimWarmR)`" stroke-width="1.6" d="M 1396 496 L 1474 646 M 1418 478 L 1498 640" />
        <path fill="none" stroke="#301816" stroke-width="2" d="M 1812 544 L 1794 790 M 1812 544 L 1830 790 M 1776 602 L 1848 602 M 1766 652 L 1858 652" />
        <path fill="none" stroke="#3d1e1a" stroke-width="1.1" d="M 1776 602 Q 1868 648 1960 622 M 1766 652 Q 1872 700 1960 676" />
      </g>

      <path
        :fill="`url(#${uid}-mesaFront)`"
        d="M -40 1080 L -40 644 L 78 624 L 194 636 L 318 612 L 442 628 L 552 672 L 672 708 L 814 744 L 960 758 L 1110 744 L 1246 706 L 1370 668 L 1494 632 L 1624 612 L 1756 626 L 1874 608 L 1960 600 L 1960 1080 Z"
      />
      <path fill="none" :stroke="`url(#${uid}-rimWarmL)`" stroke-width="2.1" d="M 194 636 L 318 612 L 442 628 L 552 672 L 672 708" />
      <path fill="none" :stroke="`url(#${uid}-rimWarmR)`" stroke-width="2.1" d="M 1246 706 L 1370 668 L 1494 632 L 1624 612 L 1756 626" />
      <path :d="magmaFissuresPath" fill="none" stroke="#ff6629" stroke-opacity="0.62" stroke-width="2.8" />
      <path :d="magmaFissuresPath" fill="none" stroke="#ffe4a4" stroke-opacity="0.68" stroke-width="0.95" />

      <!-- 远景左侧：陨落古机甲骸骨 -->
      <g class="fallen-mecha-wreck">
        <path fill="#211010" stroke="#643628" stroke-width="1.1" d="M 148 796 L 164 686 L 214 636 L 288 622 L 332 652 L 352 796 Z" />
        <path fill="none" :stroke="`url(#${uid}-rimWarmL)`" stroke-width="1.7" d="M 214 636 L 288 622 L 332 652" />
        <path fill="none" stroke="#422119" stroke-width="4" d="M 232 654 L 258 760 M 266 644 L 288 760 M 298 648 L 316 742" />
        <g fill="#241111" stroke="#643628" stroke-width="1">
          <polygon points="366,794 374,698 414,692 426,794" />
          <polygon points="354,694 348,642 406,632 420,686" />
          <polygon points="350,676 322,642 332,630 356,658" />
          <polygon points="322,642 308,606 320,602 334,632" />
          <polygon points="350,642 336,592 348,588 364,638" />
          <polygon points="336,592 328,554 340,552 348,588" />
          <polygon points="366,638 362,578 376,576 382,636" />
          <polygon points="362,578 360,536 372,536 376,576" />
          <polygon points="384,636 392,584 406,588 398,638" />
          <polygon points="392,584 402,548 414,552 406,588" />
          <polygon points="402,642 418,604 430,610 414,650" />
          <polygon points="418,604 436,580 444,588 428,612" />
          <path fill="none" stroke="#ffc47a" stroke-opacity="0.68" stroke-width="1.35" d="M 376 576 L 372 536 M 348 588 L 340 552 M 406 588 L 414 552 M 420 686 L 406 632" />
        </g>
        <circle cx="378" cy="664" r="3" fill="#ff6e36" fill-opacity="0.88" />
      </g>
    </svg>

    <!-- 第2层：100% 静态中景（锈蚀拱顶机库、破败风旗、余烬披风巨神遗机、火焰铁盆、风沙侵蚀裂纹浅水镜面发射台） -->
    <svg
      class="scene-svg layer-mid"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="`${uid}-armorObsidian`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#4e3936" />
          <stop offset="46%" stop-color="#261918" />
          <stop offset="100%" stop-color="#0d0809" />
        </linearGradient>

        <linearGradient :id="`${uid}-armorChampagne`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#bda28b" />
          <stop offset="48%" stop-color="#705646" />
          <stop offset="100%" stop-color="#2c1e1a" />
        </linearGradient>

        <linearGradient :id="`${uid}-armorCrimson`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#d44726" />
          <stop offset="52%" stop-color="#7c2014" />
          <stop offset="100%" stop-color="#2d0c09" />
        </linearGradient>

        <!-- 猎猎风吹残破绯红赭石战地披风 -->
        <linearGradient :id="`${uid}-cloakFabric`" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#a8341c" stop-opacity="0.96" />
          <stop offset="38%" stop-color="#691f15" stop-opacity="0.94" />
          <stop offset="76%" stop-color="#361310" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#1a0b0a" stop-opacity="0.72" />
        </linearGradient>

        <linearGradient :id="`${uid}-cloakRim`" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffe2a0" stop-opacity="0.9" />
          <stop offset="46%" stop-color="#ff8a3d" stop-opacity="0.62" />
          <stop offset="100%" stop-color="#a8341c" stop-opacity="0.18" />
        </linearGradient>

        <linearGradient :id="`${uid}-armorChest`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#614236" />
          <stop offset="40%" stop-color="#2b1b18" />
          <stop offset="100%" stop-color="#0e090a" />
        </linearGradient>

        <linearGradient :id="`${uid}-wingOuter`" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#643f32" />
          <stop offset="44%" stop-color="#2b1817" />
          <stop offset="100%" stop-color="#0f0809" />
        </linearGradient>

        <linearGradient :id="`${uid}-wingInner`" x1="100%" y1="50%" x2="0%" y2="50%">
          <stop offset="0%" stop-color="#8c3b24" />
          <stop offset="48%" stop-color="#341a18" />
          <stop offset="100%" stop-color="#120a0b" />
        </linearGradient>

        <linearGradient :id="`${uid}-titanium`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#8c6e5c" />
          <stop offset="50%" stop-color="#47322c" />
          <stop offset="100%" stop-color="#1a1010" />
        </linearGradient>

        <linearGradient :id="`${uid}-brassTrim`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fff4cc" />
          <stop offset="44%" stop-color="#e8a84c" />
          <stop offset="100%" stop-color="#7d4416" />
        </linearGradient>

        <linearGradient :id="`${uid}-sunsetRim`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#ffeab8" stop-opacity="0.98" />
          <stop offset="42%" stop-color="#ff8c42" stop-opacity="0.78" />
          <stop offset="100%" stop-color="#b83c18" stop-opacity="0.18" />
        </linearGradient>

        <linearGradient :id="`${uid}-relicTeal`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#d8fffb" />
          <stop offset="48%" stop-color="#3ec9bc" />
          <stop offset="100%" stop-color="#115e59" />
        </linearGradient>

        <radialGradient :id="`${uid}-reactorWell`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#eafffc" stop-opacity="0.99" />
          <stop offset="32%" stop-color="#4ae0d2" stop-opacity="0.9" />
          <stop offset="66%" stop-color="#136a68" stop-opacity="0.56" />
          <stop offset="100%" stop-color="#0b1617" stop-opacity="0.98" />
        </radialGradient>

        <linearGradient :id="`${uid}-vaultSteel`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2b1716" />
          <stop offset="56%" stop-color="#160c0d" />
          <stop offset="100%" stop-color="#090506" />
        </linearGradient>

        <linearGradient :id="`${uid}-controlWindowAmber`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffe29c" stop-opacity="0.9" />
          <stop offset="58%" stop-color="#ff8234" stop-opacity="0.66" />
          <stop offset="100%" stop-color="#7a2a12" stop-opacity="0.34" />
        </linearGradient>

        <linearGradient :id="`${uid}-controlWindowEmber`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffc47a" stop-opacity="0.72" />
          <stop offset="56%" stop-color="#c4401c" stop-opacity="0.48" />
          <stop offset="100%" stop-color="#4a1610" stop-opacity="0.24" />
        </linearGradient>

        <linearGradient :id="`${uid}-deckSurface`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#291512" />
          <stop offset="32%" stop-color="#140a0a" />
          <stop offset="100%" stop-color="#060304" />
        </linearGradient>

        <linearGradient :id="`${uid}-deckRim`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ff7a38" stop-opacity="0.14" />
          <stop offset="28%" stop-color="#e8a84c" stop-opacity="0.58" />
          <stop offset="50%" stop-color="#ffebb8" stop-opacity="0.92" />
          <stop offset="72%" stop-color="#e8a84c" stop-opacity="0.58" />
          <stop offset="100%" stop-color="#ff7a38" stop-opacity="0.18" />
        </linearGradient>

        <linearGradient :id="`${uid}-duneSand`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#381913" />
          <stop offset="48%" stop-color="#1c0d0b" />
          <stop offset="100%" stop-color="#090405" />
        </linearGradient>

        <linearGradient :id="`${uid}-swordSteelLight`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f2e4d2" />
          <stop offset="28%" stop-color="#9e826e" />
          <stop offset="68%" stop-color="#422d26" />
          <stop offset="100%" stop-color="#180f0f" />
        </linearGradient>

        <linearGradient :id="`${uid}-swordSteelDark`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#563d34" />
          <stop offset="48%" stop-color="#261716" />
          <stop offset="100%" stop-color="#0d0808" />
        </linearGradient>

        <linearGradient :id="`${uid}-swordPlasmaEdge`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="18%" stop-color="#9efcff" />
          <stop offset="50%" stop-color="#4ae0d2" />
          <stop offset="82%" stop-color="#1ea69d" />
          <stop offset="100%" stop-color="#ff9e4d" />
        </linearGradient>

        <linearGradient :id="`${uid}-swordPlasmaSpine`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#f2ffff" />
          <stop offset="36%" stop-color="#64f6ea" />
          <stop offset="76%" stop-color="#29b3a8" />
          <stop offset="100%" stop-color="#ffaa58" />
        </linearGradient>

        <linearGradient :id="`${uid}-swordGoldCrown`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fff4cc" />
          <stop offset="24%" stop-color="#f2b856" />
          <stop offset="54%" stop-color="#9c5c20" />
          <stop offset="80%" stop-color="#ffe29a" />
          <stop offset="100%" stop-color="#6e3c14" />
        </linearGradient>

        <radialGradient :id="`${uid}-swordReactorOrb`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="24%" stop-color="#b0fff9" />
          <stop offset="54%" stop-color="#4ae0d2" />
          <stop offset="84%" stop-color="#104e4c" />
          <stop offset="100%" stop-color="#080d0e" />
        </radialGradient>

        <clipPath :id="`${uid}-swordGroundClip`">
          <polygon points="0,0 1920,0 1920,972 644,968 578,960 512,968 0,972" />
        </clipPath>
      </defs>

      <!-- ================= A. 锈蚀拱顶钢桁机库穹顶与悬吊轨道校对冠环 ================= -->
      <g class="hangar-ceiling-vault">
        <path :fill="`url(#${uid}-vaultSteel)`" stroke="#5e3628" stroke-width="1.2" d="M -30 -30 L 680 -30 L 620 42 Q 300 72 -30 228 Z" />
        <path :fill="`url(#${uid}-vaultSteel)`" stroke="#5e3628" stroke-width="1.2" d="M 1950 -30 L 1240 -30 L 1300 42 Q 1620 72 1950 228 Z" />
        <path fill="none" stroke="#e8a84c" stroke-opacity="0.54" stroke-width="1.8" d="M -30 228 Q 300 72 620 42 M 1950 228 Q 1620 72 1300 42" />
        <path fill="none" stroke="#ff964d" stroke-opacity="0.34" stroke-width="1.1" stroke-dasharray="16 10" d="M 60 156 Q 360 54 712 24 M 1860 156 Q 1560 54 1208 24" />
        <path :d="vaultTrussPath" fill="none" stroke="#4c2d23" stroke-width="1.6" />
        <rect x="218" y="36" width="54" height="5" rx="2" fill="#ffc878" fill-opacity="0.72" />
        <rect x="358" y="18" width="54" height="5" rx="2" fill="#ff8538" fill-opacity="0.62" />
        <rect x="1648" y="36" width="54" height="5" rx="2" fill="#ffc878" fill-opacity="0.72" />
        <rect x="1508" y="18" width="54" height="5" rx="2" fill="#ff8538" fill-opacity="0.62" />

        <g transform="translate(960 0)">
          <line x1="-132" y1="-20" x2="-74" y2="56" stroke="#855b46" stroke-width="2.4" />
          <line x1="132" y1="-20" x2="74" y2="56" stroke="#855b46" stroke-width="2.4" />
          <line x1="0" y1="-20" x2="0" y2="86" stroke="#ffaa58" stroke-opacity="0.64" stroke-width="1.8" stroke-dasharray="6 4" />
          <polygon points="-122,22 122,22 98,54 -98,54" :fill="`url(#${uid}-armorObsidian)`" stroke="#e8a84c" stroke-opacity="0.68" stroke-width="1.3" />
          <ellipse cx="0" cy="68" rx="92" ry="18" fill="none" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1.8" />
          <ellipse cx="0" cy="68" rx="68" ry="12" fill="none" stroke="#ff964d" stroke-opacity="0.68" stroke-width="1.4" />
          <polygon points="-98,54 -84,96 -72,88 -82,54" :fill="`url(#${uid}-armorChampagne)`" stroke="#5c3e33" stroke-width="1" />
          <polygon points="98,54 84,96 72,88 82,54" :fill="`url(#${uid}-armorChampagne)`" stroke="#5c3e33" stroke-width="1" />
          <polygon points="0,84 12,102 0,118 -12,102" fill="#1a1110" stroke="#e8a84c" stroke-width="1.2" />
          <circle cx="0" cy="102" r="4" fill="#ffbe68" />
        </g>
      </g>

      <!-- ================= C. 锈蚀机库堡垒、破败风旗、三层琥珀指挥窗与废土烈焰铁盆 ================= -->
      <g class="hangar-fortress-bastions">
        <polygon points="-24,-24 114,-24 146,164 146,842 198,872 198,1104 -24,1104" :fill="`url(#${uid}-armorObsidian)`" stroke="#5e3628" stroke-width="1.3" />
        <polygon points="1944,-24 1806,-24 1774,164 1774,842 1722,872 1722,1104 1944,1104" :fill="`url(#${uid}-armorObsidian)`" stroke="#5e3628" stroke-width="1.3" />

        <!-- 暖琥珀与暗余烬三层应急指挥窗 -->
        <g class="command-bay-windows">
          <rect x="14" y="422" width="88" height="42" rx="3" :fill="`url(#${uid}-controlWindowAmber)`" stroke="#e8a84c" stroke-opacity="0.74" stroke-width="1.2" />
          <rect x="14" y="476" width="88" height="32" rx="3" :fill="`url(#${uid}-controlWindowEmber)`" stroke="#d97036" stroke-opacity="0.62" stroke-width="1.1" />
          <rect x="14" y="520" width="88" height="26" rx="3" :fill="`url(#${uid}-controlWindowAmber)`" stroke="#e8a84c" stroke-opacity="0.64" stroke-width="1" />
          <rect x="1818" y="422" width="88" height="42" rx="3" :fill="`url(#${uid}-controlWindowAmber)`" stroke="#e8a84c" stroke-opacity="0.74" stroke-width="1.2" />
          <rect x="1818" y="476" width="88" height="32" rx="3" :fill="`url(#${uid}-controlWindowEmber)`" stroke="#d97036" stroke-opacity="0.62" stroke-width="1.1" />
          <rect x="1818" y="520" width="88" height="26" rx="3" :fill="`url(#${uid}-controlWindowAmber)`" stroke="#e8a84c" stroke-opacity="0.64" stroke-width="1" />
          <path :d="commandWindowMullionsPath" stroke="#180e0e" stroke-width="2" />
        </g>

        <path fill="none" stroke="#1c100f" stroke-width="8" d="M 118 0 L 118 1080 M 248 64 L 248 1080 M 1802 0 L 1802 1080 M 1672 64 L 1672 1080" />
        <path :d="gantryTrussesPath" fill="none" stroke="#3d211b" stroke-width="2.8" />
        <path :d="gantryHandrailsPath" fill="none" stroke="#6c4334" stroke-width="1.15" />

        <rect x="76" y="294" width="212" height="14" fill="#180e0d" stroke="#5c3528" stroke-width="1" />
        <rect x="76" y="544" width="206" height="14" fill="#180e0d" stroke="#5c3528" stroke-width="1" />
        <rect x="76" y="768" width="218" height="16" fill="#180e0d" stroke="#5c3528" stroke-width="1" />
        <rect x="1632" y="294" width="212" height="14" fill="#180e0d" stroke="#5c3528" stroke-width="1" />
        <rect x="1638" y="544" width="206" height="14" fill="#180e0d" stroke="#5c3528" stroke-width="1" />
        <rect x="1626" y="768" width="218" height="16" fill="#180e0d" stroke="#5c3528" stroke-width="1" />

        <!-- 悬臂吊机与随风猎猎招展的残破警戒旗帜 (408, 144) & (1512, 144) -->
        <polygon points="88,118 418,128 418,144 88,154" :fill="`url(#${uid}-armorObsidian)`" stroke="#64392c" stroke-width="1.2" />
        <polygon points="1832,118 1502,128 1502,144 1832,154" :fill="`url(#${uid}-armorObsidian)`" stroke="#64392c" stroke-width="1.2" />
        <path fill="none" stroke="#e8a84c" stroke-opacity="0.62" stroke-width="1.4" d="M 88 118 L 418 128 M 1832 118 L 1502 128" />
        <path fill="none" stroke="#3c201a" stroke-width="2" d="M 248 76 L 410 128 M 248 76 L 118 118 M 1672 76 L 1510 128 M 1672 76 L 1802 118" />
        <path fill="none" stroke="#472a22" stroke-width="1.6" d="M 392 144 L 392 268 M 1528 144 L 1528 286" />
        <polygon points="408,144 408,184 374,174 340,186 356,162 328,150" :fill="`url(#${uid}-cloakFabric)`" stroke="#ffad62" stroke-opacity="0.46" stroke-width="0.9" />
        <polygon points="1512,144 1512,184 1478,174 1442,186 1460,162 1432,150" :fill="`url(#${uid}-cloakFabric)`" stroke="#ffad62" stroke-opacity="0.46" stroke-width="0.9" />

        <g stroke="#754d3b" stroke-width="1.15" :fill="`url(#${uid}-titanium)`">
          <polygon points="248,370 318,358 326,374 248,390" />
          <polygon points="318,358 378,418 368,428 310,370" />
          <circle cx="322" cy="366" r="8" fill="#18100f" stroke="#e8a84c" />
          <polygon points="1672,370 1602,358 1594,374 1672,390" />
          <polygon points="1602,358 1542,418 1552,428 1610,370" />
          <circle cx="1598" cy="366" r="8" fill="#18100f" stroke="#e8a84c" />
        </g>
        <circle cx="376" cy="424" r="3.6" fill="#ffd28a" />
        <circle cx="1544" cy="424" r="3.6" fill="#ffd28a" />

        <rect x="178" y="246" width="36" height="162" :fill="`url(#${uid}-armorChampagne)`" stroke="#5c3528" stroke-width="1.1" />
        <rect x="174" y="242" width="44" height="8" fill="#140c0c" />
        <rect x="1706" y="246" width="36" height="162" :fill="`url(#${uid}-armorChampagne)`" stroke="#5c3528" stroke-width="1.1" />
        <rect x="1702" y="242" width="44" height="8" fill="#140c0c" />
        <polygon points="248,476 326,480 326,498 248,504" :fill="`url(#${uid}-titanium)`" stroke="#e8a84c" stroke-opacity="0.62" stroke-width="1" />
        <polygon points="1672,476 1594,480 1594,498 1672,504" :fill="`url(#${uid}-titanium)`" stroke="#e8a84c" stroke-opacity="0.62" stroke-width="1" />
        <rect x="236" y="212" width="26" height="22" rx="3" fill="#1c110f" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1.1" />
        <circle cx="252" cy="224" r="5" fill="#ffbe68" />
        <rect x="1658" y="212" width="26" height="22" rx="3" fill="#1c110f" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1.1" />
        <circle cx="1668" cy="224" r="5" fill="#ffbe68" />
        <path fill="none" stroke="#e8a84c" stroke-opacity="0.74" stroke-width="5" stroke-dasharray="8 8" d="M 118 324 L 118 468 M 1802 324 L 1802 468" />
        <line x1="256" y1="76" x2="256" y2="122" stroke="#5c3528" stroke-width="2.6" />
        <circle cx="256" cy="76" r="4" fill="#ff7a38" />
        <line x1="1664" y1="76" x2="1664" y2="122" stroke="#5c3528" stroke-width="2.6" />
        <circle cx="1664" cy="76" r="4" fill="#ff7a38" />
        <path fill="none" :stroke="`url(#${uid}-sunsetRim)`" stroke-width="1.8" opacity="0.76" d="M 248 64 L 248 1080 M 1672 64 L 1672 1080" />
        <path :d="gantryMicroRivetsPath" fill="#ffe6b2" fill-opacity="0.66" />

        <!-- 前景左右对称：废土重铁烈焰火盆圣塔 (火盆口 264, 804 & 1656, 804) -->
        <g v-for="brazier in fgForgeBraziers" :key="`fb-${brazier.id}`" :transform="`translate(${brazier.x} 836)`">
          <polygon points="-40,244 -28,36 0,24 28,36 40,244" :fill="`url(#${uid}-armorObsidian)`" stroke="#e8a84c" stroke-opacity="0.58" stroke-width="1.3" />
          <line x1="0" y1="36" x2="0" y2="210" stroke="#ff7a38" stroke-opacity="0.46" stroke-width="2" />
          <!-- 铸铁炭火盆篮与铁栅 -->
          <polygon points="-42,-32 42,-32 28,12 -28,12" fill="#180c0b" :stroke="`url(#${uid}-brassTrim)`" stroke-width="1.8" />
          <path fill="none" stroke="#4a281e" stroke-width="2.4" d="M -24 -32 L -16 12 M 0 -32 L 0 12 M 24 -32 L 16 12" />
          <ellipse cx="0" cy="-32" rx="38" ry="8" fill="#4e180e" stroke="#ff964d" stroke-opacity="0.82" stroke-width="1.3" />
          <ellipse cx="0" cy="-32" rx="26" ry="4.5" fill="#ffd27a" fill-opacity="0.88" />
        </g>
      </g>

      <!-- ================= D. 黄沙侵蚀龟裂发射台与余晖倒影浅水盆（置于机甲之下承托跪姿与剑坑） ================= -->
      <g class="launch-bay-deck">
        <polygon points="-40,922 320,860 1600,860 1960,922 1960,1104 -40,1104" :fill="`url(#${uid}-deckSurface)`" />
        <line x1="320" y1="860" x2="1600" y2="860" :stroke="`url(#${uid}-deckRim)`" stroke-width="2.2" />
        <path :d="deckGridPath" fill="none" stroke="#e8a84c" stroke-opacity="0.18" stroke-width="1" />
        <path :d="deckAmberRailsPath" fill="none" stroke="#ff964d" stroke-opacity="0.34" stroke-width="1.4" />
        <!-- 干涸龟裂地面与碎裂钢筋 -->
        <path :d="floorCracksPath" fill="none" stroke="#080405" stroke-width="1.6" />
        <path :d="floorCracksPath" fill="none" stroke="#ff964d" stroke-opacity="0.18" stroke-width="0.7" />

        <!-- 中央下沉式锈铜古阵与暗镜雨水倒影池 (960, 968) -->
        <g transform="translate(960 968)">
          <ellipse cx="0" cy="0" rx="344" ry="88" fill="#0d0707" fill-opacity="0.68" stroke="#e8a84c" stroke-opacity="0.52" stroke-width="1.6" />
          <ellipse cx="0" cy="0" rx="284" ry="72" fill="none" stroke="#ff964d" stroke-opacity="0.38" stroke-width="1.2" stroke-dasharray="16 10" />
          <ellipse cx="0" cy="0" rx="198" ry="50" fill="none" stroke="#e8a84c" stroke-opacity="0.46" stroke-width="1.15" />
          <ellipse cx="0" cy="0" rx="112" ry="28" fill="none" stroke="#3ec9bc" stroke-opacity="0.42" stroke-width="1.15" />
          <path :d="floorMandalaPath" fill="none" stroke="#e8a84c" stroke-opacity="0.42" stroke-width="1.2" />
          <path :d="floorMandalaClampsPath" fill="#18100f" stroke="#e8a84c" stroke-opacity="0.64" stroke-width="1.1" />
        </g>

        <path :d="boardingCausewayPath" fill="#1b100e" stroke="#e8a84c" stroke-opacity="0.44" stroke-width="1.15" />
      </g>

      <!-- ================= B. 中央英雄主体：AEGIS-IX SERAPHIM 余烬遗机（单膝跪地反剑支撑） ================= -->
      <g class="colossal-mecha">
        <!-- 0. 世界坐标单膝跪地双腿（左腿高屈前弓踩地，右腿膝盖砸裂甲板并后折） -->
        <g class="mecha-kneeling-legs">
          <!-- 双腿与甲板接地投影与右膝冲击裂纹 -->
          <ellipse cx="820" cy="984" rx="74" ry="15" fill="#050203" fill-opacity="0.72" />
          <ellipse cx="1126" cy="970" rx="112" ry="16" fill="#050203" fill-opacity="0.74" />
          <path fill="none" stroke="#080405" stroke-width="2" d="M 1012 968 L 1054 974 L 1102 966 M 1054 974 L 1044 994 M 1068 972 L 1086 988" />
          <path fill="none" stroke="#ff964d" stroke-opacity="0.28" stroke-width="0.9" d="M 1012 968 L 1054 974 L 1102 966 M 1054 974 L 1044 994" />

          <!-- 观者右腿：下坠跪膝 (1054, 946) + 向右后水平折叠胫甲与抵地战靴 -->
          <g class="mecha-leg-kneeling-right">
            <path fill="none" stroke="#684a3d" stroke-width="8" d="M 1012 742 L 1046 922 M 1044 748 L 1068 916" />
            <path fill="none" stroke="#c8a088" stroke-opacity="0.45" stroke-width="2" d="M 1012 742 L 1046 922 M 1044 748 L 1068 916" />
            <polygon points="984,740 1058,736 1088,912 1022,916" :fill="`url(#${uid}-armorObsidian)`" stroke="#5e3c2e" stroke-width="1.3" />
            <polygon points="1014,752 1052,750 1074,894 1036,898" :fill="`url(#${uid}-armorChampagne)`" stroke="#855a47" stroke-width="1.15" />
            <polygon points="1028,798 1062,794 1068,846 1034,852" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="0.95" />
            <!-- 水平后折小腿与喷口 -->
            <polygon points="1084,918 1196,912 1202,956 1086,964" :fill="`url(#${uid}-armorObsidian)`" stroke="#644133" stroke-width="1.25" />
            <polygon points="1096,910 1188,904 1194,940 1098,948" :fill="`url(#${uid}-armorChampagne)`" stroke="#855a47" stroke-width="1.15" />
            <polygon points="1134,904 1168,900 1170,922 1136,924" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.7" stroke-width="0.9" />
            <polygon points="1166,936 1192,932 1194,954 1168,956" fill="#180d0b" stroke="#ff964d" stroke-opacity="0.7" stroke-width="1" />
            <!-- 抵地战靴（脚尖承重后折） -->
            <polygon points="1192,906 1236,920 1228,968 1188,964" :fill="`url(#${uid}-armorObsidian)`" stroke="#855a47" stroke-width="1.25" />
            <polygon points="1198,918 1232,930 1226,960 1194,958" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.68" stroke-width="1.05" />
            <polygon points="1190,906 1212,912 1208,926 1188,922" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.74" stroke-width="0.9" />
            <!-- 砸裂甲板的重装跪膝护甲 -->
            <polygon points="1018,898 1086,902 1096,956 1054,972 1014,954" :fill="`url(#${uid}-armorChampagne)`" :stroke="`url(#${uid}-brassTrim)`" stroke-width="1.45" />
            <polygon points="1028,912 1076,914 1080,948 1054,960 1024,946" :fill="`url(#${uid}-armorObsidian)`" stroke="#855a47" stroke-width="1" />
            <circle cx="1054" cy="936" r="18" fill="#140d0c" stroke="#e8a84c" stroke-opacity="0.82" stroke-width="1.2" />
            <circle cx="1054" cy="936" r="5.5" fill="#1e1410" stroke="#ff964d" stroke-width="1.2" />
          </g>

          <!-- 观者左腿：高屈前弓战膝 (788, 786) + 垂直支撑胫甲 + 阔趾稳踏战靴 -->
          <g class="mecha-leg-braced-left">
            <!-- 大腿内骨架与受压双液压杆 -->
            <path fill="none" stroke="#6d4c3e" stroke-width="9" d="M 896 766 L 806 792 M 888 796 L 814 812" />
            <path fill="none" stroke="#dab89c" stroke-opacity="0.48" stroke-width="2" d="M 896 766 L 806 792" />
            <polygon points="892,732 802,736 756,778 796,826 898,804" :fill="`url(#${uid}-armorObsidian)`" stroke="#5e3c2e" stroke-width="1.35" />
            <polygon points="878,738 806,742 770,776 802,808 882,788" :fill="`url(#${uid}-armorChampagne)`" stroke="#855a47" stroke-width="1.2" />
            <polygon points="846,742 808,746 796,768 836,768" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.78" stroke-width="0.95" />
            <path fill="none" :stroke="`url(#${uid}-sunsetRim)`" stroke-width="1.8" d="M 756 778 L 802 736 L 892 732" />
            <!-- 垂直支撑小腿与后液压减震器 -->
            <polygon points="784,812 838,810 858,948 796,950" :fill="`url(#${uid}-armorObsidian)`" stroke="#5e3c2e" stroke-width="1.3" />
            <path fill="none" stroke="#9e7862" stroke-width="6.5" d="M 848 824 L 866 932" />
            <polygon points="766,812 826,812 852,946 792,946" :fill="`url(#${uid}-armorChampagne)`" stroke="#855a47" stroke-width="1.25" />
            <polygon points="790,828 814,828 830,930 806,930" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.76" stroke-width="1" />
            <!-- 踝侧护翼 -->
            <polygon points="778,926 798,922 796,956 774,952" :fill="`url(#${uid}-armorObsidian)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1" />
            <polygon points="846,924 866,928 864,958 844,954" :fill="`url(#${uid}-armorObsidian)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1" />
            <!-- 高耸雕刻战膝盾甲 (788, 786) -->
            <polygon points="782,730 830,752 832,818 784,836 744,798" :fill="`url(#${uid}-armorChampagne)`" :stroke="`url(#${uid}-brassTrim)`" stroke-width="1.5" />
            <polygon points="784,744 820,762 822,808 786,822 758,794" :fill="`url(#${uid}-armorObsidian)`" stroke="#855a47" stroke-width="1.05" />
            <polygon points="782,740 802,750 798,764 776,756" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-width="0.9" />
            <circle cx="788" cy="786" r="19" fill="#140d0c" stroke="#e8a84c" stroke-opacity="0.86" stroke-width="1.25" />
            <circle cx="788" cy="786" r="6" fill="#101c1b" stroke="#3ec9bc" stroke-width="1.3" />
            <line x1="756" y1="786" x2="766" y2="786" stroke="#3ec9bc" stroke-opacity="0.88" stroke-width="1.8" />
            <!-- 阔趾平踏重装战靴 (y=968..982) -->
            <polygon points="750,968 886,968 892,982 744,982" :fill="`url(#${uid}-armorObsidian)`" stroke="#644133" stroke-width="1.25" />
            <polygon points="752,968 796,938 852,944 878,968" :fill="`url(#${uid}-armorChampagne)`" stroke="#855a47" stroke-width="1.25" />
            <polygon points="786,942 822,942 832,968 776,968" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.78" stroke-width="1" />
            <line x1="750" y1="974" x2="886" y2="974" stroke="#e8a84c" stroke-opacity="0.6" stroke-width="1.2" />
          </g>

          <!-- 跪姿双腿精密复合批处理细节 -->
          <path :d="kneelingLegsGearsPath" fill="#1c1412" stroke="#e8a84c" stroke-opacity="0.84" stroke-width="1.05" />
          <path :d="kneelingLegsPanelLinesPath" fill="none" stroke="#9e6d56" stroke-opacity="0.72" stroke-width="0.9" />
          <path :d="kneelingLegsGoldFiligreePath" fill="none" :stroke="`url(#${uid}-brassTrim)`" stroke-opacity="0.86" stroke-width="1.35" />
          <path :d="kneelingLegsRivetsPath" fill="#ffe6b2" fill-opacity="0.72" />
        </g>

        <!-- 1~6. 下沉并前倾承力的机甲上半身总成（右臂圣堂盾随整体下压抵地） -->
        <g class="mecha-upper-rig" :transform="mechaUpperTransform">
        <!-- 1. 十二翼炽天使机械翼装 + 8 枚悬浮 DRAGOON 遗迹翼炮 -->
        <g v-for="side in wingSides" :key="`wing-${side.id}`" :transform="side.transform" class="mecha-wing-binder">
          <polygon points="-112,350 -164,282 -218,302 -232,394 -144,432" :fill="`url(#${uid}-armorObsidian)`" stroke="#754c3a" stroke-width="1.4" />
          <polygon points="-148,292 -192,258 -216,272 -204,314 -162,316" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.66" stroke-width="1.1" />
          <polygon points="-164,296 -174,108 -168,86 -160,112 -144,288" :fill="`url(#${uid}-titanium)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1" />
          <line x1="-168" y1="86" x2="-168" y2="68" stroke="#ffe7b5" stroke-opacity="0.9" stroke-width="1.6" />
          <circle cx="-168" cy="68" r="2.8" fill="#ffb868" />
          <circle cx="-202" cy="344" r="26" fill="#181010" stroke="#94664f" stroke-width="1.5" />
          <circle cx="-202" cy="344" r="10" fill="#1e1410" stroke="#ff964d" stroke-width="1.3" />

          <polygon points="-192,300 -318,136 -514,88 -736,118 -682,158 -546,162 -418,202 -236,336" :fill="`url(#${uid}-wingOuter)`" stroke="#8f5d46" stroke-width="1.4" />
          <polygon points="-328,150 -506,108 -684,132 -654,150 -506,134 -350,174" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.52" stroke-width="0.9" />
          <path fill="none" :stroke="`url(#${uid}-sunsetRim)`" stroke-width="2.2" d="M -192 300 L -318 136 L -514 88 L -736 118" />

          <polygon points="-204,328 -366,184 -576,174 -770,220 -702,254 -562,238 -414,264 -248,366" :fill="`url(#${uid}-wingInner)`" stroke="#82503a" stroke-width="1.3" />
          <polygon points="-382,196 -552,188 -664,214 -544,216 -394,228" :fill="`url(#${uid}-armorCrimson)`" fill-opacity="0.9" stroke="#e8a84c" stroke-opacity="0.58" stroke-width="0.9" />
          <path fill="none" stroke="#ffca84" stroke-opacity="0.84" stroke-width="1.8" d="M -204 328 L -366 184 L -576 174 L -770 220" />

          <polygon points="-210,362 -394,268 -712,332 -642,366 -496,356 -266,408" :fill="`url(#${uid}-armorChampagne)`" stroke="#704a38" stroke-width="1.25" />
          <polygon points="-262,364 -412,296 -638,334 -492,340 -298,378" :fill="`url(#${uid}-armorObsidian)`" stroke="#ff964d" stroke-opacity="0.5" stroke-width="0.9" />
          <path fill="none" stroke="#ffb268" stroke-opacity="0.72" stroke-width="1.5" d="M -210 362 L -394 268 L -712 332" />

          <polygon points="-208,398 -384,354 -624,440 -554,464 -412,434 -244,448" :fill="`url(#${uid}-wingOuter)`" stroke="#6c4434" stroke-width="1.2" />
          <path fill="none" stroke="#ff9450" stroke-opacity="0.6" stroke-width="1.4" d="M -208 398 L -384 354 L -624 440" />

          <polygon points="-196,432 -324,424 -496,554 -434,568 -314,494 -212,482" :fill="`url(#${uid}-armorObsidian)`" stroke="#613a2c" stroke-width="1.15" />
          <path fill="none" stroke="#e8a84c" stroke-opacity="0.6" stroke-width="1.35" d="M -324 424 L -496 554" />
          <polygon points="-352,462 -394,452 -398,472 -358,484" fill="#140c0c" stroke="#8c6048" stroke-width="1" />
          <line x1="-388" y1="458" x2="-366" y2="474" stroke="#ff964f" stroke-opacity="0.92" stroke-width="2.2" />

          <polygon points="-174,456 -248,494 -376,634 -328,638 -230,542 -168,504" :fill="`url(#${uid}-armorObsidian)`" stroke="#573528" stroke-width="1.1" />
          <path fill="none" stroke="#e8a84c" stroke-opacity="0.5" stroke-width="1.2" d="M -248 494 L -376 634" />

          <!-- 8 枚悬浮 DRAGOON 遗迹浮游翼炮（熔金橙火槽） -->
          <g class="dragoon-funnels">
            <g transform="translate(-654 72) rotate(-18)">
              <polygon points="-44,0 -10,-14 48,-6 32,4 -10,14" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.76" stroke-width="1.1" />
              <polygon points="-28,0 -6,-7 28,-2 -6,7" fill="#1f100e" stroke="#ff964d" stroke-width="0.9" />
              <circle cx="0" cy="0" r="2.6" fill="#ffefc4" />
            </g>
            <g transform="translate(-504 58) rotate(-8)">
              <polygon points="-40,0 -8,-13 44,-5 28,4 -8,13" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.76" stroke-width="1.1" />
              <polygon points="-24,0 -5,-6 24,-2 -5,6" fill="#1f100e" stroke="#ff964d" stroke-width="0.9" />
              <circle cx="0" cy="0" r="2.5" fill="#ffefc4" />
            </g>
            <g transform="translate(-352 82) rotate(12)">
              <polygon points="-36,0 -8,-12 38,-4 24,3 -8,12" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.76" stroke-width="1.1" />
              <polygon points="-22,0 -4,-6 22,-2 -4,6" fill="#1f100e" stroke="#ff964d" stroke-width="0.9" />
              <circle cx="0" cy="0" r="2.4" fill="#ffefc4" />
            </g>
            <g transform="translate(-748 376) rotate(-32)">
              <polygon points="-42,0 -10,-14 46,-6 30,4 -10,14" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.76" stroke-width="1.1" />
              <polygon points="-26,0 -6,-7 26,-2 -6,7" fill="#1f100e" stroke="#ff964d" stroke-width="0.9" />
              <circle cx="0" cy="0" r="2.6" fill="#ffefc4" />
            </g>
          </g>

          <path :d="wingPanelLinesPath" fill="none" stroke="#966852" stroke-opacity="0.7" stroke-width="0.9" />
          <path :d="wingLouversPath" fill="none" stroke="#ffab62" stroke-opacity="0.64" stroke-width="1.35" />
          <path :d="wingGoldFiligreePath" fill="none" :stroke="`url(#${uid}-brassTrim)`" stroke-opacity="0.86" stroke-width="1.4" />
          <path :d="wingEmberCircuitsPath" fill="none" stroke="#ff9e4d" stroke-opacity="0.9" stroke-width="1.75" />
        </g>

        <!-- 2. 逆风狂舞的残破绯红赭石荒漠战地披风（悬于左肩 (678, 336) 向西风席卷） -->
        <g class="tattered-battle-cloak">
          <!-- 后层宽幅风卷披风主布 -->
          <path
            :fill="`url(#${uid}-cloakFabric)`"
            stroke="#592018"
            stroke-width="1.2"
            d="M 678 336 Q 584 368 492 430 Q 436 472 396 520 L 424 532 L 386 588 L 434 596 L 404 662 L 458 648 L 448 728 L 504 694 L 516 778 L 568 720 L 598 796 L 642 732 Q 704 612 752 468 Z"
          />
          <!-- 褶皱深影与灼烧残金底纹 -->
          <path
            fill="none"
            stroke="#2a0c0a"
            stroke-opacity="0.76"
            stroke-width="2.4"
            d="M 664 362 Q 558 438 456 544 M 692 384 Q 586 484 504 620 M 716 420 Q 624 544 568 690"
          />
          <path
            fill="none"
            stroke="#e8a84c"
            stroke-opacity="0.48"
            stroke-width="1.4"
            stroke-dasharray="14 8"
            d="M 644 378 Q 528 468 434 584 M 684 410 Q 576 526 488 672"
          />
          <!-- 披风上沿灼烧金边 -->
          <path
            fill="none"
            :stroke="`url(#${uid}-cloakRim)`"
            stroke-width="2.1"
            d="M 678 336 Q 584 368 492 430 Q 436 472 396 520"
          />
          <!-- 左肩第二条撕裂飘带 -->
          <path
            :fill="`url(#${uid}-cloakFabric)`"
            opacity="0.9"
            d="M 716 322 Q 618 336 534 368 L 548 386 L 518 408 L 574 402 Q 648 378 724 352 Z"
          />
        </g>

        <!-- 3. 暴露液压腹腔、五片式帝皇裙甲与双腰副臂（站立腿已由世界坐标单膝跪腿取代） -->
        <g class="mecha-lower-torso">
          <g stroke="#754d3b" stroke-width="1.1" :fill="`url(#${uid}-titanium)`">
            <polygon points="814,672 764,652 752,664 804,686" />
            <polygon points="752,664 736,722 748,728 764,670" />
            <polygon points="1106,672 1156,652 1168,664 1116,686" />
            <polygon points="1168,664 1184,722 1172,728 1156,670" />
          </g>
          <polygon points="802,650 818,644 794,734 780,730" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1" />
          <polygon points="1118,650 1102,644 1126,734 1140,730" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1" />

          <polygon points="890,548 1030,548 1014,644 906,644" fill="#120b0b" stroke="#52362c" stroke-width="1.25" />
          <path fill="none" stroke="#876656" stroke-width="7" d="M 906 554 L 924 638 M 1014 554 L 996 638" />
          <path fill="none" stroke="#dab89c" stroke-opacity="0.56" stroke-width="1.8" d="M 906 554 L 924 638 M 1014 554 L 996 638" />
          <polygon points="922,550 998,550 992,566 928,566" :fill="`url(#${uid}-armorChampagne)`" stroke="#644133" stroke-width="0.95" />
          <polygon points="924,570 996,570 990,586 930,586" :fill="`url(#${uid}-armorObsidian)`" stroke="#644133" stroke-width="0.95" />
          <polygon points="927,590 993,590 988,606 932,606" :fill="`url(#${uid}-armorChampagne)`" stroke="#644133" stroke-width="0.95" />
          <polygon points="931,610 989,610 984,626 936,626" :fill="`url(#${uid}-armorObsidian)`" stroke="#644133" stroke-width="0.95" />
          <polygon points="936,629 984,629 980,643 940,643" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.66" stroke-width="0.9" />

          <polygon points="884,634 940,644 930,782 806,742 824,658" :fill="`url(#${uid}-armorChampagne)`" stroke="#754d3b" stroke-width="1.25" />
          <polygon points="1036,634 980,644 990,782 1114,742 1096,658" :fill="`url(#${uid}-armorChampagne)`" stroke="#754d3b" stroke-width="1.25" />
          <polygon points="824,658 776,688 756,796 810,778" :fill="`url(#${uid}-armorObsidian)`" stroke="#5e3c2e" stroke-width="1.15" />
          <polygon points="1096,658 1144,688 1164,796 1110,778" :fill="`url(#${uid}-armorObsidian)`" stroke="#5e3c2e" stroke-width="1.15" />
          <polygon points="938,634 982,634 996,742 960,788 924,742" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.86" stroke-width="1.35" />
          <polygon points="948,666 972,666 968,686 960,696 952,686" fill="#ffe4ad" fill-opacity="0.9" />
          <circle cx="960" cy="676" r="3.2" fill="#3ec9bc" />
        </g>

        <!-- 4. 五色胸甲与珍贵氧化青核三环弧反应堆 -->
        <g class="mecha-torso">
          <polygon points="814,356 1106,356 1068,556 852,556" fill="#140c0c" stroke="#52362c" stroke-width="1.4" />
          <polygon points="804,362 924,350 940,414 912,488 852,548 818,460" :fill="`url(#${uid}-armorChest)`" stroke="#8c5f48" stroke-width="1.45" />
          <polygon points="1116,362 996,350 980,414 1008,488 1068,548 1102,460" :fill="`url(#${uid}-armorChest)`" stroke="#8c5f48" stroke-width="1.45" />
          <polygon points="828,374 912,366 922,404 866,428 836,410" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1.1" />
          <polygon points="1092,374 1008,366 998,404 1054,428 1084,410" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1.1" />
          <polygon points="878,338 932,336 936,368 882,368" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.78" stroke-width="1.15" />
          <polygon points="1042,338 988,336 984,368 1038,368" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.78" stroke-width="1.15" />
          <line x1="890" y1="352" x2="926" y2="352" stroke="#ffc072" stroke-width="2.5" />
          <line x1="1030" y1="352" x2="994" y2="352" stroke="#ffc072" stroke-width="2.5" />
          <path fill="none" stroke="#362320" stroke-width="5.5" d="M 870 524 L 916 474 M 1050 524 L 1004 474" />
          <path fill="none" stroke="#3ec9bc" stroke-opacity="0.78" stroke-width="1.8" d="M 870 524 L 916 474 M 1050 524 L 1004 474" />
          <g stroke="#3ec9bc" stroke-opacity="0.82" stroke-width="1.85">
            <line x1="846" y1="448" x2="896" y2="438" />
            <line x1="850" y1="460" x2="894" y2="452" />
            <line x1="1074" y1="448" x2="1024" y2="438" />
            <line x1="1070" y1="460" x2="1026" y2="452" />
          </g>
          <path fill="none" :stroke="`url(#${uid}-sunsetRim)`" stroke-width="2.1" d="M 804 362 L 924 350 M 1116 362 L 996 350 M 852 548 L 818 460 M 1068 548 L 1102 460" />

          <g transform="translate(960 446)">
            <polygon points="0,-64 50,-40 64,0 50,40 0,64 -50,40 -64,0 -50,-40" fill="#120b0b" :stroke="`url(#${uid}-brassTrim)`" stroke-width="2.4" />
            <circle cx="0" cy="0" r="54" fill="#0f0b0b" stroke="#855a47" stroke-width="1.3" />
            <circle cx="0" cy="0" r="38" :fill="`url(#${uid}-reactorWell)`" />
            <path :d="reactorIrisPath" fill="#1b2221" fill-opacity="0.84" stroke="#e8a84c" stroke-opacity="0.86" stroke-width="1" />
            <circle cx="0" cy="0" r="18" fill="none" stroke="#c8fff9" stroke-opacity="0.94" stroke-width="1.4" />
            <polygon points="0,-11 10,0 0,11 -10,0" fill="#eafffc" />
            <circle cx="0" cy="0" r="4.4" fill="#ffffff" />
          </g>
        </g>

        <!-- 5. 三层叠装肩甲（12 联装导弹堡垒 + 攻城电磁炮） -->
        <g class="mecha-shoulders">
          <g class="shoulder-left">
            <polygon points="694,296 680,192 698,184 720,294" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1" />
            <polygon points="718,288 712,216 728,210 740,286" :fill="`url(#${uid}-armorCrimson)`" stroke="#ff964d" stroke-opacity="0.62" stroke-width="0.9" />
            <polygon points="728,296 728,228 818,244 818,308" :fill="`url(#${uid}-armorObsidian)`" stroke="#855a47" stroke-width="1.25" />
            <path :d="missileCellsPath" fill="#ff7434" fill-opacity="0.92" stroke="#180d0d" stroke-width="0.8" />
            <polygon points="846,348 812,282 722,286 654,344 642,434 704,478 806,462 838,408" :fill="`url(#${uid}-armorChampagne)`" stroke="#855a47" stroke-width="1.5" />
            <polygon points="798,304 726,308 678,354 698,434 780,420 812,366" :fill="`url(#${uid}-armorObsidian)`" stroke="#e8a84c" stroke-opacity="0.66" stroke-width="1.1" />
            <polygon points="728,312 786,308 776,326 718,334" :fill="`url(#${uid}-armorCrimson)`" />
            <polygon points="658,368 632,390 638,448 684,468 672,418" :fill="`url(#${uid}-titanium)`" stroke="#754d3b" stroke-width="1.1" />
            <path fill="none" :stroke="`url(#${uid}-sunsetRim)`" stroke-width="2.2" d="M 654 344 L 722 286 L 812 282" />
            <path fill="none" stroke="#e8a84c" stroke-opacity="0.8" stroke-width="4" stroke-dasharray="6 6" d="M 702 448 L 788 436" />
            <rect x="758" y="312" width="42" height="14" rx="2" fill="#180f0e" stroke="#644133" stroke-width="1" />
            <line x1="764" y1="319" x2="794" y2="319" stroke="#ff964d" stroke-opacity="0.92" stroke-width="2.4" />
          </g>

          <g class="shoulder-right">
            <g class="shoulder-railgun">
              <polygon points="1108,332 1134,264 1196,272 1178,340" :fill="`url(#${uid}-armorObsidian)`" stroke="#754d3b" stroke-width="1.3" />
              <circle cx="1164" cy="296" r="18" fill="#181010" stroke="#e8a84c" stroke-opacity="0.66" stroke-width="1.1" />
              <polygon points="1146,294 1344,158 1360,170 1168,314" :fill="`url(#${uid}-armorChampagne)`" stroke="#8f6750" stroke-width="1.15" />
              <polygon points="1134,274 1330,138 1346,150 1154,294" :fill="`url(#${uid}-armorObsidian)`" stroke="#e8a84c" stroke-opacity="0.76" stroke-width="1.15" />
              <polygon points="1178,242 1226,208 1232,218 1184,252" fill="#18100e" stroke="#ff9e58" stroke-opacity="0.76" stroke-width="1" />
              <path fill="none" stroke="#ffaa58" stroke-opacity="0.92" stroke-width="2.2" d="M 1182 268 L 1194 282 M 1206 251 L 1218 265 M 1230 234 L 1242 248 M 1254 217 L 1266 231 M 1278 200 L 1290 214 M 1302 183 L 1314 197 M 1326 166 L 1338 180 M 1340 144 L 1358 166" />
            </g>
            <polygon points="1074,348 1108,282 1198,286 1266,344 1278,434 1216,478 1114,462 1082,408" :fill="`url(#${uid}-armorChampagne)`" stroke="#855a47" stroke-width="1.5" />
            <polygon points="1122,304 1194,308 1242,354 1222,434 1140,420 1108,366" :fill="`url(#${uid}-armorObsidian)`" stroke="#e8a84c" stroke-opacity="0.66" stroke-width="1.1" />
            <polygon points="1192,312 1134,308 1144,326 1202,334" :fill="`url(#${uid}-armorCrimson)`" />
            <polygon points="1262,368 1288,390 1282,448 1236,468 1248,418" :fill="`url(#${uid}-titanium)`" stroke="#754d3b" stroke-width="1.1" />
            <path fill="none" :stroke="`url(#${uid}-sunsetRim)`" stroke-width="2.2" d="M 1266 344 L 1198 286 L 1108 282" />
            <path fill="none" stroke="#e8a84c" stroke-opacity="0.8" stroke-width="4" stroke-dasharray="6 6" d="M 1218 448 L 1132 436" />
            <rect x="1120" y="312" width="42" height="14" rx="2" fill="#180f0e" stroke="#644133" stroke-width="1" />
            <line x1="1126" y1="319" x2="1156" y2="319" stroke="#ff964d" stroke-opacity="0.92" stroke-width="2.4" />
          </g>
        </g>

        <!-- 6. 帝皇三层 V 形金冠头部（抵消上身倾角保持笔直端正，珍贵氧化青双眸与额晶） -->
        <g class="mecha-head" :transform="mechaHeadTransform">
          <circle cx="960" cy="242" r="78" fill="none" stroke="#e8a84c" stroke-opacity="0.36" stroke-width="1.2" stroke-dasharray="14 8" />
          <polygon points="900,350 932,302 988,302 1020,350 996,364 924,364" fill="#181010" stroke="#754d3b" stroke-width="1.3" />
          <path fill="none" stroke="#9e7a64" stroke-width="4.2" d="M 940 348 L 946 312 M 980 348 L 974 312" />
          <polygon points="960,214 998,242 1014,284 998,324 960,338 922,324 906,284 922,242" :fill="`url(#${uid}-armorChampagne)`" stroke="#8c5f48" stroke-width="1.4" />
          <polygon points="906,270 886,256 890,310 912,314" :fill="`url(#${uid}-titanium)`" stroke="#e8a84c" stroke-opacity="0.66" stroke-width="0.95" />
          <polygon points="1014,270 1034,256 1030,310 1008,314" :fill="`url(#${uid}-titanium)`" stroke="#e8a84c" stroke-opacity="0.66" stroke-width="0.95" />
          <circle cx="928" cy="252" r="2.8" fill="#181010" stroke="#e8a84c" stroke-width="0.9" />
          <circle cx="992" cy="252" r="2.8" fill="#181010" stroke="#e8a84c" stroke-width="0.9" />
          <polygon points="950,210 960,152 970,210 974,258 960,268 946,258" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-width="1.25" />
          <polygon points="954,226 966,226 964,254 960,258 956,254" :fill="`url(#${uid}-relicTeal)`" />
          <polygon points="920,278 960,284 1000,278 994,298 960,294 926,298" fill="#060808" stroke="#644133" stroke-width="1" />
          <polygon points="928,283 953,287 950,292 931,290" fill="#4ae0d2" />
          <polygon points="992,283 967,287 970,292 989,290" fill="#4ae0d2" />
          <circle cx="943" cy="287" r="2" fill="#ffffff" />
          <circle cx="977" cy="287" r="2" fill="#ffffff" />
          <polygon points="932,298 960,294 988,298 982,324 960,334 938,324" :fill="`url(#${uid}-armorObsidian)`" stroke="#855a47" stroke-width="1.1" />
          <polygon points="952,322 968,322 964,335 956,335" :fill="`url(#${uid}-armorCrimson)`" stroke="#ffe4ad" stroke-width="0.95" />
          <polygon points="954,262 818,178 838,202 948,274" :fill="`url(#${uid}-brassTrim)`" stroke="#fff4d2" stroke-opacity="0.68" stroke-width="0.9" />
          <polygon points="966,262 1102,178 1082,202 972,274" :fill="`url(#${uid}-brassTrim)`" stroke="#fff4d2" stroke-opacity="0.68" stroke-width="0.9" />
          <polygon points="954,254 854,200 872,222 948,266" fill="#e8a84c" stroke="#7d4a1e" stroke-width="0.85" />
          <polygon points="966,254 1066,200 1048,222 972,266" fill="#e8a84c" stroke="#7d4a1e" stroke-width="0.85" />
          <polygon points="956,246 896,220 912,238 952,258" fill="#ffe2a0" stroke="#8a521f" stroke-width="0.8" />
          <polygon points="964,246 1024,220 1008,238 968,258" fill="#ffe2a0" stroke="#8a521f" stroke-width="0.8" />
          <polygon points="960,248 972,262 960,278 948,262" fill="#ff7a38" stroke="#ffe9ba" stroke-width="1.35" />
          <path d="M 944 226 L 932 276 M 976 226 L 988 276 M 940 306 L 954 308 M 980 306 L 966 308 M 942 314 L 954 316 M 978 314 L 966 316" fill="none" stroke="#9e6d56" stroke-opacity="0.7" stroke-width="0.9" />
          <path d="M 960 156 L 960 218" fill="none" :stroke="`url(#${uid}-brassTrim)`" stroke-opacity="0.88" stroke-width="1.4" />
        </g>

        <!-- 7. 右臂与余烬三层圣堂反应盾（随上半身下沉抵地支撑） -->
        <g class="mecha-right-arm-and-shield">
          <polygon points="1136,442 1192,442 1212,542 1150,534" :fill="`url(#${uid}-armorObsidian)`" stroke="#644133" stroke-width="1.2" />
          <circle cx="1212" cy="544" r="25" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.68" stroke-width="1.35" />
          <circle cx="1212" cy="544" r="9.5" fill="#18100f" stroke="#ff9e58" stroke-opacity="0.84" stroke-width="1" />
          <polygon points="1228,554 1286,644 1244,660 1194,570" :fill="`url(#${uid}-armorChampagne)`" stroke="#754d3b" stroke-width="1.2" />

          <g class="aegis-seraph-shield" transform="translate(1306 612)">
            <!-- 1. 外层高压 I-Field 六边形电浆屏障光环与锐利内电锋 -->
            <polygon
              points="0,-288 64,-274 128,-178 164,-114 146,16 154,144 106,184 38,314 -38,314 -106,184 -136,128 -126,-20 -138,-144 -64,-274"
              :fill="`url(#${uid}-swordPlasmaEdge)`"
              fill-opacity="0.2"
              stroke="#7efcff"
              stroke-opacity="0.56"
              stroke-width="1.25"
            />
            <polygon
              points="0,-278 58,-266 118,-172 152,-110 134,12 144,134 98,170 34,306 -34,306 -98,170 -124,118 -116,-18 -126,-136 -58,-266"
              :fill="`url(#${uid}-swordPlasmaEdge)`"
              fill-opacity="0.46"
              stroke="#eaffff"
              stroke-opacity="0.86"
              stroke-width="1.15"
            />

            <!-- 2. 左右可展开式分翼特斯拉放电翼板与铜金高压弧角 -->
            <g class="shield-emitter-wings">
              <!-- 液压连接臂 -->
              <g stroke="#8a624e" stroke-width="4.4">
                <line x1="-88" y1="-112" x2="-112" y2="-112" />
                <line x1="-86" y1="108" x2="-110" y2="108" />
                <line x1="88" y1="-112" x2="118" y2="-112" />
                <line x1="86" y1="108" x2="114" y2="108" />
              </g>
              <!-- 左分翼（锯齿暗钢 + 香槟金 + 绯红散热条） -->
              <polygon points="-98,-154 -126,-132 -120,-8 -118,128 -86,162 -76,120 -78,-126" :fill="`url(#${uid}-armorObsidian)`" stroke="#855a47" stroke-width="1.2" />
              <polygon points="-96,-138 -118,-120 -114,-16 -110,114 -88,142 -84,-118" :fill="`url(#${uid}-armorChampagne)`" fill-opacity="0.82" stroke="#e8a84c" stroke-opacity="0.68" stroke-width="0.95" />
              <polygon points="-108,-112 -118,-102 -116,-36 -106,-44" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="0.85" />
              <rect x="-92" y="-128" width="3.4" height="256" rx="1.4" fill="#66f7eb" />
              <!-- 右展翼（三层炽天使飞翼结构 + 幽青内射电极条） -->
              <polygon points="96,-172 152,-156 138,-22 146,126 102,166 78,128 80,-136" :fill="`url(#${uid}-swordSteelDark)`" stroke="#855a47" stroke-width="1.25" />
              <polygon points="104,-154 146,-142 132,-30 138,110 100,146 88,-130" :fill="`url(#${uid}-armorChampagne)`" stroke="#9e6d56" stroke-width="1.05" />
              <polygon points="108,-132 138,-124 128,-54 104,-66" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.78" stroke-width="0.95" />
              <polygon points="106,30 132,38 130,104 102,126" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.78" stroke-width="0.95" />
              <rect x="92" y="-142" width="3.6" height="284" rx="1.5" fill="#66f7eb" />

              <!-- 四只对称铜金特斯拉放电弧角 + 幽青绝缘环与放电尖端 -->
              <path fill="none" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="3.6" stroke-linecap="round" d="M -112 -120 Q -132 -134 -124 -138 M -108 112 Q -126 124 -118 126 M 128 -134 Q 156 -144 148 -152 M 122 118 Q 144 128 136 134" />
              <circle cx="-122" cy="-129" r="3.4" fill="#182828" stroke="#64f6ea" stroke-width="1.2" />
              <circle cx="-124" cy="-138" r="3.2" fill="#eaffff" stroke="#5cf5e8" stroke-width="1.2" />
              <circle cx="-117" cy="118" r="3.2" fill="#182828" stroke="#64f6ea" stroke-width="1.15" />
              <circle cx="-118" cy="126" r="3" fill="#eaffff" stroke="#5cf5e8" stroke-width="1.15" />
              <circle cx="144" cy="-142" r="3.5" fill="#182828" stroke="#64f6ea" stroke-width="1.25" />
              <circle cx="148" cy="-152" r="3.4" fill="#eaffff" stroke="#5cf5e8" stroke-width="1.25" />
              <circle cx="132" cy="125" r="3.4" fill="#182828" stroke="#64f6ea" stroke-width="1.2" />
              <circle cx="136" cy="134" r="3.2" fill="#eaffff" stroke="#5cf5e8" stroke-width="1.2" />
            </g>

            <!-- 3. 多层巴洛克圣堂盾体（向光/背光分面斜甲、绯红哥特罩面、皇冠门楣与接地锚喙） -->
            <g class="shield-cathedral-hull">
              <!-- 主体暗钢骨架轮廓 -->
              <polygon points="-54,-268 54,-268 112,-172 96,156 34,306 -34,306 -96,156 -112,-172" fill="#140c0c" stroke="#94644e" stroke-width="1.75" />
              <!-- 左半向光与右半背光立体斜甲 -->
              <polygon points="0,-266 -52,-266 -108,-170 -92,154 -32,304 0,304" :fill="`url(#${uid}-swordSteelLight)`" fill-opacity="0.72" stroke="#a68068" stroke-width="1.15" />
              <polygon points="0,-266 52,-266 108,-170 92,154 32,304 0,304" :fill="`url(#${uid}-swordSteelDark)`" fill-opacity="0.92" stroke="#7c523f" stroke-width="1.15" />
              <!-- 内层香槟金加强框肋 -->
              <polygon points="-46,-250 46,-250 96,-160 82,142 28,274 -28,274 -82,142 -96,-160" :fill="`url(#${uid}-armorChampagne)`" stroke="#855a47" stroke-width="1.35" />
              <!-- 帝王绯红哥特珐琅内盾面 -->
              <polygon points="-40,-234 40,-234 82,-152 68,128 22,254 -22,254 -68,128 -82,-152" :fill="`url(#${uid}-armorCrimson)`" fill-opacity="0.88" stroke="#e8a84c" stroke-opacity="0.84" stroke-width="1.3" />
              <!-- 四象限凹陷暗钢散热舱 -->
              <polygon points="-72,-142 -24,-154 -24,-96 -68,-88" fill="#160f0f" stroke="#855a47" stroke-width="0.95" />
              <polygon points="72,-142 24,-154 24,-96 68,-88" fill="#160f0f" stroke="#855a47" stroke-width="0.95" />
              <polygon points="-64,88 -24,96 -24,152 -58,136" fill="#160f0f" stroke="#855a47" stroke-width="0.95" />
              <polygon points="64,88 24,96 24,152 58,136" fill="#160f0f" stroke="#855a47" stroke-width="0.95" />
              <!-- 落日余晖左肩高光边 -->
              <path fill="none" :stroke="`url(#${uid}-sunsetRim)`" stroke-width="2.1" d="M -96 156 L -112 -172 L -54 -268 L 54 -268" />

              <!-- 顶部三层 24K 拉丝金皇冠门楣与双避雷尖角 -->
              <path fill="none" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="3.4" stroke-linecap="round" d="M -38 -254 L -42 -274 M 38 -254 L 42 -274" />
              <circle cx="-42" cy="-274" r="3" fill="#eaffff" stroke="#5cf5e8" stroke-width="1.1" />
              <circle cx="42" cy="-274" r="3" fill="#eaffff" stroke="#5cf5e8" stroke-width="1.1" />
              <polygon points="-58,-242 0,-276 58,-242 42,-220 0,-244 -42,-220" :fill="`url(#${uid}-swordGoldCrown)`" stroke="#6e3c14" stroke-width="1.1" />
              <polygon points="-24,-214 0,-244 24,-214 0,-184" fill="#120c0c" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.7" />
              <circle cx="0" cy="-214" r="11" :fill="`url(#${uid}-swordReactorOrb)`" />
              <polygon points="0,-220 5,-214 0,-208 -5,-214" fill="#eaffff" />

              <!-- 底部重型破地撞锚喙与辅助电容核 -->
              <polygon points="-38,196 38,196 28,284 0,308 -28,284" :fill="`url(#${uid}-swordSteelDark)`" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.45" />
              <polygon points="-22,218 0,188 22,218 0,248" fill="#120c0c" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.7" />
              <circle cx="0" cy="218" r="11" :fill="`url(#${uid}-swordReactorOrb)`" />
              <polygon points="0,212 5,218 0,224 -5,218" fill="#eaffff" />
              <line x1="-18" y1="262" x2="-12" y2="302" stroke="#ffe29a" stroke-width="2" />
              <line x1="18" y1="262" x2="12" y2="302" stroke="#ffe29a" stroke-width="2" />
            </g>

            <!-- 4. 中央十字特斯拉高压导槽、双哥特拱金横梁与四象限电容宝珠 -->
            <g class="shield-tesla-spine">
              <rect x="-11" y="-194" width="22" height="388" rx="4" fill="#0b1214" stroke="#e8a84c" stroke-opacity="0.86" stroke-width="1.2" />
              <line x1="-8" y1="-188" x2="-8" y2="188" stroke="#e8a84c" stroke-opacity="0.84" stroke-width="1.3" />
              <line x1="8" y1="-188" x2="8" y2="188" stroke="#e8a84c" stroke-opacity="0.84" stroke-width="1.3" />
              <line x1="0" y1="-190" x2="0" y2="190" :stroke="`url(#${uid}-swordPlasmaSpine)`" stroke-width="6.2" stroke-linecap="round" />
              <line x1="0" y1="-186" x2="0" y2="186" stroke="#ffffff" stroke-opacity="0.96" stroke-width="1.8" stroke-linecap="round" />

              <path fill="none" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="2.6" d="M -88 -94 Q 0 -132 88 -94 M -88 94 Q 0 132 88 94" />
              <path fill="none" :stroke="`url(#${uid}-brassTrim)`" stroke-width="1.8" d="M -82 -76 L 82 -76 M -80 76 L 80 76" />

              <!-- 四象限电容节点 -->
              <g transform="translate(-66 -118)">
                <circle cx="0" cy="0" r="10.5" fill="#120c0c" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.4" />
                <circle cx="0" cy="0" r="5" fill="#52f0e4" stroke="#eaffff" stroke-width="0.9" />
              </g>
              <g transform="translate(66 -118)">
                <circle cx="0" cy="0" r="10.5" fill="#120c0c" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.4" />
                <circle cx="0" cy="0" r="5" fill="#52f0e4" stroke="#eaffff" stroke-width="0.9" />
              </g>
              <g transform="translate(-64 118)">
                <circle cx="0" cy="0" r="10.5" fill="#120c0c" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.4" />
                <circle cx="0" cy="0" r="5" fill="#52f0e4" stroke="#eaffff" stroke-width="0.9" />
              </g>
              <g transform="translate(64 118)">
                <circle cx="0" cy="0" r="10.5" fill="#120c0c" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.4" />
                <circle cx="0" cy="0" r="5" fill="#52f0e4" stroke="#eaffff" stroke-width="0.9" />
              </g>
            </g>

            <!-- 5. 盾心哥特玫瑰窗 I-Field 雷霆反应核 (r=64) -->
            <g class="shield-rose-core">
              <polygon
                points="0,-64 20,-50 45,-45 50,-20 64,0 50,20 45,45 20,50 0,64 -20,50 -45,45 -50,20 -64,0 -50,-20 -45,-45 -20,-50"
                fill="#120b0b"
                :stroke="`url(#${uid}-swordGoldCrown)`"
                stroke-width="2.2"
              />
              <polygon points="0,-52 45,-26 45,26 0,52 -45,26 -45,-26" fill="#0d1415" stroke="#4ae0d2" stroke-opacity="0.82" stroke-width="1.4" />
              <circle cx="0" cy="-52" r="2.6" fill="#eaffff" />
              <circle cx="45" cy="-26" r="2.6" fill="#eaffff" />
              <circle cx="45" cy="26" r="2.6" fill="#eaffff" />
              <circle cx="0" cy="52" r="2.6" fill="#eaffff" />
              <circle cx="-45" cy="26" r="2.6" fill="#eaffff" />
              <circle cx="-45" cy="-26" r="2.6" fill="#eaffff" />
              <circle cx="0" cy="0" r="38" :fill="`url(#${uid}-swordReactorOrb)`" />
              <path :d="shieldIrisPath" fill="#162222" fill-opacity="0.82" stroke="#e8a84c" stroke-opacity="0.84" stroke-width="0.95" />
              <polygon points="0,-20 17,-10 17,10 0,20 -17,10 -17,-10" fill="#0e2222" stroke="#b8fff9" stroke-width="1.5" />
              <polygon points="0,-10 8,0 0,10 -8,0" fill="#ffffff" />
            </g>

            <!-- 6. 六组复合批处理程序化精密微细节 -->
            <path :d="shieldGearsPath" fill="#181110" stroke="#e8a84c" stroke-opacity="0.86" stroke-width="1" />
            <path :d="shieldPanelLinesPath" fill="none" stroke="#9e745e" stroke-opacity="0.72" stroke-width="0.9" />
            <path :d="shieldLouversAndCoilsPath" fill="none" stroke="#ffbe68" stroke-opacity="0.88" stroke-width="1.55" />
            <path :d="shieldCircuitRunesPath" fill="none" stroke="#5cf5e8" stroke-opacity="0.92" stroke-width="1.35" />
            <path :d="shieldGoldFiligreePath" fill="none" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-opacity="0.92" stroke-width="1.45" />
            <path :d="shieldMicroRivetsPath" fill="#fff0c8" fill-opacity="0.78" />
          </g>
        </g>

        <!-- 8. 上半身装甲战损裂痕与批处理齿轮/刻线/百叶/金纹/微铆钉 -->
        <path :d="armorScarsPath" fill="none" stroke="#361a14" stroke-width="4.2" />
        <path :d="armorScarsPath" fill="none" stroke="#e8a84c" stroke-opacity="0.46" stroke-width="1.3" stroke-dasharray="8 8" />
        <path :d="mechaGearsPath" fill="#1c1412" stroke="#e8a84c" stroke-opacity="0.82" stroke-width="1.05" />
        <path :d="bodyPanelLinesPath" fill="none" stroke="#9e6d56" stroke-opacity="0.7" stroke-width="0.9" />
        <path :d="bodyLouversPath" fill="none" stroke="#ffab62" stroke-opacity="0.62" stroke-width="1.3" />
        <path :d="bodyGoldFiligreePath" fill="none" :stroke="`url(#${uid}-brassTrim)`" stroke-opacity="0.88" stroke-width="1.4" />
        <path :d="mechaMicroRivetsPath" fill="#ffe6b2" fill-opacity="0.66" />
        </g>

        <!-- 9. 世界坐标强力支撑左臂、倒插裂地电光巨剑（样式完全不变）与碎裂冲击坑 -->
        <g class="mecha-bracing-left-arm">
          <polygon points="742,516 746,568 684,514 676,470" :fill="`url(#${uid}-armorObsidian)`" stroke="#644133" stroke-width="1.25" />
          <circle cx="680" cy="488" r="25" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1.35" />
          <circle cx="680" cy="488" r="9.5" fill="#18100f" stroke="#ff9e58" stroke-opacity="0.86" stroke-width="1" />
          <path :d="leftElbowGearPath" fill="#1c1412" stroke="#e8a84c" stroke-opacity="0.84" stroke-width="1.05" />
          <polygon points="664,484 696,506 648,568 612,544" :fill="`url(#${uid}-armorChampagne)`" stroke="#754d3b" stroke-width="1.25" />
        </g>

        <g :clip-path="`url(#${uid}-swordGroundClip)`">
          <g class="fulgur-seraph-greatsword" transform="translate(626 548) rotate(186.5)">
            <!-- 1. 外层锯齿高压电浆剑刃包络（宽幅辉光 + 内层锐利电光锋刃） -->
            <polygon
              points="0,-578 34,-506 28,-486 44,-458 34,-438 50,-404 40,-384 54,-352 72,-324 68,-268 74,-226 56,-208 58,-126 -58,-126 -56,-208 -74,-226 -68,-268 -72,-324 -54,-352 -40,-384 -50,-404 -34,-438 -44,-458 -28,-486 -34,-506"
              :fill="`url(#${uid}-swordPlasmaEdge)`"
              fill-opacity="0.24"
              stroke="#7efcff"
              stroke-opacity="0.58"
              stroke-width="1.2"
            />
            <polygon
              points="0,-574 28,-504 24,-486 38,-456 30,-440 44,-404 36,-386 48,-350 66,-324 64,-256 68,-228 52,-212 52,-128 -52,-128 -52,-212 -68,-228 -64,-256 -66,-324 -48,-350 -36,-386 -44,-404 -30,-440 -38,-456 -24,-486 -28,-504"
              :fill="`url(#${uid}-swordPlasmaEdge)`"
              fill-opacity="0.72"
              stroke="#eaffff"
              stroke-opacity="0.92"
              stroke-width="1.35"
            />

            <!-- 2. 两侧悬浮电磁感应导轨翼舱（液压连杆 + 幽青内射电极 + 上稳流鳍） -->
            <g class="sword-floating-rails">
              <g stroke="#8a624e" stroke-width="4.2">
                <line x1="-40" y1="-238" x2="-60" y2="-238" />
                <line x1="-42" y1="-296" x2="-60" y2="-296" />
                <line x1="-38" y1="-358" x2="-58" y2="-358" />
                <line x1="40" y1="-238" x2="60" y2="-238" />
                <line x1="42" y1="-296" x2="60" y2="-296" />
                <line x1="38" y1="-358" x2="58" y2="-358" />
              </g>
              <g fill="none" stroke="#e8a84c" stroke-width="1.5">
                <line x1="-50" y1="-242" x2="-50" y2="-234" />
                <line x1="-52" y1="-300" x2="-52" y2="-292" />
                <line x1="-48" y1="-362" x2="-48" y2="-354" />
                <line x1="50" y1="-242" x2="50" y2="-234" />
                <line x1="52" y1="-300" x2="52" y2="-292" />
                <line x1="48" y1="-362" x2="48" y2="-354" />
              </g>
              <!-- 左悬浮导轨舱 -->
              <polygon points="-58,-206 -72,-220 -72,-382 -58,-392 -55,-364 -55,-226" :fill="`url(#${uid}-swordSteelDark)`" stroke="#855a47" stroke-width="1.15" />
              <polygon points="-60,-228 -70,-238 -70,-366 -60,-376" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="0.95" />
              <polygon points="-64,-386 -72,-392 -66,-454 -56,-430" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.78" stroke-width="1" />
              <rect x="-57" y="-374" width="3.2" height="148" rx="1.4" fill="#66f7eb" />
              <!-- 右悬浮导轨舱 -->
              <polygon points="58,-206 72,-220 72,-382 58,-392 55,-364 55,-226" :fill="`url(#${uid}-swordSteelDark)`" stroke="#855a47" stroke-width="1.15" />
              <polygon points="60,-228 70,-238 70,-366 60,-376" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="0.95" />
              <polygon points="64,-386 72,-392 66,-454 56,-430" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.78" stroke-width="1" />
              <rect x="53.8" y="-374" width="3.2" height="148" rx="1.4" fill="#66f7eb" />
            </g>

            <!-- 3. 巨型分体式阔剑主刃（向光/背光倒角、中段翼护、锯齿重刃、中央特斯拉槽、超载核心） -->
            <g class="sword-split-blade">
              <!-- 深色内脊底框 -->
              <polygon points="0,-566 22,-496 42,-342 48,-228 42,-112 -42,-112 -48,-228 -42,-342 -22,-496" fill="#120b0b" stroke="#644133" stroke-width="1.2" />

              <!-- 左分体剑翼（向光大马士革钛钢倒角） -->
              <polygon points="-9,-114 -42,-114 -50,-224 -64,-242 -62,-324 -48,-342 -36,-384 -46,-404 -32,-438 -40,-456 -26,-486 -30,-502 -10,-556 -8,-492 -8,-122" :fill="`url(#${uid}-swordSteelLight)`" stroke="#a68068" stroke-width="1.15" />
              <polygon points="-10,-124 -32,-124 -38,-220 -46,-244 -44,-318 -34,-338 -24,-394 -18,-484 -9,-540" :fill="`url(#${uid}-swordSteelDark)`" stroke="#52362c" stroke-width="0.95" />
              <!-- 左中段展翼护钩与绯红珐琅嵌板 -->
              <polygon points="-40,-234 -64,-242 -62,-324 -40,-340 -36,-296" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.88" stroke-width="1.15" />
              <polygon points="-38,-124 -48,-132 -52,-214 -40,-220" :fill="`url(#${uid}-armorCrimson)`" fill-opacity="0.86" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="0.9" />

              <!-- 右分体剑翼（背光暗枪钢 + 尖锐外棱高光） -->
              <polygon points="9,-114 42,-114 50,-224 64,-242 62,-324 48,-342 36,-384 46,-404 32,-438 40,-456 26,-486 30,-502 10,-556 8,-492 8,-122" :fill="`url(#${uid}-swordSteelDark)`" stroke="#855a47" stroke-width="1.15" />
              <polygon points="10,-124 32,-124 38,-220 46,-244 44,-318 34,-338 24,-394 18,-484 9,-540" :fill="`url(#${uid}-armorObsidian)`" stroke="#644133" stroke-width="0.95" />
              <!-- 右中段展翼护钩与绯红珐琅嵌板 -->
              <polygon points="40,-234 64,-242 62,-324 40,-340 36,-296" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.88" stroke-width="1.15" />
              <polygon points="38,-124 48,-132 52,-214 40,-220" :fill="`url(#${uid}-armorCrimson)`" fill-opacity="0.86" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="0.9" />

              <!-- 三面棱晶矛式剑尖 -->
              <polygon points="0,-568 -24,-492 -8,-492 -6,-544 0,-568" fill="#f5e9d8" stroke="#fff4d4" stroke-width="0.9" />
              <polygon points="0,-568 24,-492 8,-492 6,-544 0,-568" :fill="`url(#${uid}-swordSteelDark)`" stroke="#9e7a64" stroke-width="0.9" />
              <line x1="0" y1="-568" x2="0" y2="-492" stroke="#fff4d4" stroke-width="1.6" />

              <!-- 外刃高光斜线 -->
              <path fill="none" stroke="#fff4d4" stroke-opacity="0.82" stroke-width="1.2" d="M -50 -224 L -64 -242 L -62 -324 L -48 -342 M -30 -502 L 0 -568" />
              <path fill="none" stroke="#a6fff9" stroke-opacity="0.78" stroke-width="1.1" d="M 50 -224 L 64 -242 L 62 -324 L 48 -342 M 30 -502 L 0 -568" />

              <!-- 中央敞开式特斯拉电浆能量槽 -->
              <rect x="-8.5" y="-548" width="17" height="430" rx="2" fill="#091012" stroke="#644133" stroke-width="1" />
              <line x1="-6.8" y1="-542" x2="-6.8" y2="-120" stroke="#e8a84c" stroke-opacity="0.86" stroke-width="1.35" />
              <line x1="6.8" y1="-542" x2="6.8" y2="-120" stroke="#e8a84c" stroke-opacity="0.86" stroke-width="1.35" />
              <line x1="0" y1="-548" x2="0" y2="-118" :stroke="`url(#${uid}-swordPlasmaSpine)`" stroke-width="7" stroke-linecap="round" />
              <line x1="0" y1="-546" x2="0" y2="-120" stroke="#ffffff" stroke-opacity="0.96" stroke-width="2" stroke-linecap="round" />

              <!-- 剑身中段超载电容腔 (0, -305) -->
              <g transform="translate(0 -305)">
                <polygon points="0,-28 24,-14 24,14 0,28 -24,14 -24,-14" fill="#140c0c" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="2.1" />
                <polygon points="0,-21 18,-10 18,10 0,21 -18,10 -18,-10" fill="#0b1516" stroke="#4ae0d2" stroke-opacity="0.86" stroke-width="1.1" />
                <circle cx="0" cy="0" r="14" :fill="`url(#${uid}-swordReactorOrb)`" />
                <polygon points="0,-9 7.5,0 0,9 -7.5,0" fill="#0f2828" stroke="#7efcff" stroke-width="1.2" />
                <circle cx="0" cy="0" r="3.2" fill="#ffffff" />
              </g>
            </g>

            <!-- 4. 双手重装剑柄与外侧巴洛克护指弓（握柄位于 ly=-22..+26，被原有左拳自然握持） -->
            <g class="sword-grip-and-bow">
              <!-- 剑领阶梯套环与双迷你液压杆 -->
              <polygon points="-24,-46 24,-46 18,-24 -18,-24" :fill="`url(#${uid}-swordGoldCrown)`" stroke="#6e3c14" stroke-width="1.1" />
              <polygon points="-17,-26 17,-26 14,-16 -14,-16" :fill="`url(#${uid}-armorObsidian)`" stroke="#e8a84c" stroke-width="1" />
              <line x1="-15" y1="-48" x2="-15" y2="-22" stroke="#c8b09c" stroke-width="2.8" />
              <line x1="15" y1="-48" x2="15" y2="-22" stroke="#c8b09c" stroke-width="2.8" />

              <!-- 缠革暗钢握柄主体与双侧幽青输能导管 -->
              <rect x="-11" y="-24" width="22" height="98" rx="2.5" :fill="`url(#${uid}-swordSteelDark)`" stroke="#754d3b" stroke-width="1.15" />
              <line x1="-8.5" y1="-22" x2="-8.5" y2="72" stroke="#5cf5e8" stroke-opacity="0.78" stroke-width="1.4" />
              <line x1="8.5" y1="-22" x2="8.5" y2="72" stroke="#5cf5e8" stroke-opacity="0.78" stroke-width="1.4" />
              <path fill="none" stroke="#e8a84c" stroke-opacity="0.82" stroke-width="1.6" d="M -11 -10 L 11 -2 M -11 6 L 11 14 M -11 22 L 11 30 M -11 38 L 11 46 M -11 54 L 11 62" />
              <path fill="none" stroke="#a63822" stroke-opacity="0.78" stroke-width="1.5" d="M -11 -2 L 11 6 M -11 14 L 11 22 M -11 30 L 11 38 M -11 46 L 11 54" />

              <!-- 外左 D 型分节装甲护指弓 -->
              <path d="M -18 -52 L -46 -32 L -50 18 L -42 64 L -16 74 L -14 62 L -34 54 L -39 16 L -35 -24 L -16 -38 Z" :fill="`url(#${uid}-armorObsidian)`" stroke="#e8a84c" stroke-opacity="0.88" stroke-width="1.2" />
              <path fill="none" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.8" d="M -22 -48 L -44 -30 L -48 18 L -40 60 L -18 70" />
              <circle cx="-44" cy="-24" r="2.2" fill="#5cf5e8" />
              <circle cx="-46" cy="18" r="2.4" fill="#5cf5e8" />
              <circle cx="-39" cy="54" r="2.2" fill="#5cf5e8" />
            </g>

            <!-- 5. 重型特斯拉配重剑首与仪式接地尾枪 (ly=+76..+255) -->
            <g class="sword-pommel-and-tail">
              <polygon points="-22,74 22,74 30,96 24,132 0,146 -24,132 -30,96" :fill="`url(#${uid}-armorObsidian)`" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.5" />
              <polygon points="-26,90 -36,108 -28,136 -18,124" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-width="1" />
              <polygon points="26,90 36,108 28,136 18,124" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-width="1" />
              <!-- 特斯拉约束晶核 (0, +108) -->
              <g transform="translate(0 108)">
                <circle cx="0" cy="0" r="15" fill="#0d1414" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.6" />
                <circle cx="0" cy="0" r="12" :fill="`url(#${uid}-swordReactorOrb)`" />
                <path fill="none" stroke="#ffe29a" stroke-width="1.15" d="M 0 -13 Q -8 0 0 13 M 0 -13 Q 8 0 0 13" />
                <polygon points="0,-6 4.5,0 0,6 -4.5,0" fill="#eaffff" />
                <circle cx="0" cy="0" r="2.2" fill="#ffffff" />
              </g>
              <!-- 刻面配重接地尾枪 -->
              <polygon points="-14,142 14,142 8,214 0,255 -8,214" :fill="`url(#${uid}-swordSteelDark)`" stroke="#855a47" stroke-width="1.15" />
              <polygon points="-14,142 0,142 0,255 -8,214" :fill="`url(#${uid}-swordSteelLight)`" fill-opacity="0.6" />
              <polygon points="-17,156 0,166 17,156 15,165 0,175 -15,165" :fill="`url(#${uid}-swordGoldCrown)`" stroke="#6e3c14" stroke-width="0.9" />
              <polygon points="-12,190 0,198 12,190 10,197 0,205 -10,197" :fill="`url(#${uid}-swordGoldCrown)`" stroke="#6e3c14" stroke-width="0.85" />
              <line x1="0" y1="146" x2="0" y2="236" stroke="#5cf5e8" stroke-opacity="0.88" stroke-width="2.1" />
              <line x1="0" y1="148" x2="0" y2="230" stroke="#ffffff" stroke-opacity="0.9" stroke-width="0.8" />
            </g>

            <!-- 6. 史诗巴洛克机甲展翼护手（覆盖剑格与剑根，左翼尖(-110,-124)，右翼尖(+86,-112)） -->
            <g class="sword-winged-crossguard">
              <!-- Layer A: 暗黑钢翼骨架与分层羽齿 -->
              <polygon
                points="-110,-124 -88,-102 -96,-88 -70,-72 -62,-56 -22,-48 0,-42 22,-48 60,-56 68,-72 88,-86 78,-98 86,-112 58,-104 34,-118 18,-146 0,-126 -18,-146 -34,-118 -64,-104"
                :fill="`url(#${uid}-armorObsidian)`"
                stroke="#855a47"
                stroke-width="1.35"
              />
              <!-- Layer B: 帝王绯红珐琅护翼嵌板与向下护雨盾甲 -->
              <polygon points="-98,-118 -62,-96 -34,-106 -24,-74 -58,-68 -86,-92" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.86" stroke-width="1.15" />
              <polygon points="78,-108 54,-96 34,-106 24,-74 56,-68 74,-88" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.86" stroke-width="1.15" />
              <polygon points="-22,-64 22,-64 16,-40 0,-34 -16,-40" :fill="`url(#${uid}-armorCrimson)`" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.25" />

              <!-- Layer C: 多层 24K 拉丝金鹰爪 V 冠与哥特拱肋 -->
              <polygon points="-14,-102 -28,-152 -10,-128 -2,-104" :fill="`url(#${uid}-swordGoldCrown)`" stroke="#fff4cc" stroke-opacity="0.72" stroke-width="0.9" />
              <polygon points="14,-102 28,-152 10,-128 2,-104" :fill="`url(#${uid}-swordGoldCrown)`" stroke="#fff4cc" stroke-opacity="0.72" stroke-width="0.9" />
              <polygon points="-26,-92 -56,-126 -42,-98 -22,-84" :fill="`url(#${uid}-swordGoldCrown)`" stroke="#6e3c14" stroke-width="0.9" />
              <polygon points="26,-92 52,-124 40,-98 22,-84" :fill="`url(#${uid}-swordGoldCrown)`" stroke="#6e3c14" stroke-width="0.9" />
              <path fill="none" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="2.2" d="M -104 -118 Q -64 -84 -24 -76 M 82 -108 Q 52 -84 24 -76 M -62 -56 Q 0 -38 60 -56" />

              <!-- Layer D: 左右对称铜金高压放电弧角 + 幽青陶瓷绝缘环 -->
              <path fill="none" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="3.6" stroke-linecap="round" d="M -86 -108 Q -104 -118 -94 -124 M 72 -102 Q 86 -110 80 -114" />
              <circle cx="-93" cy="-115" r="3.4" fill="#182828" stroke="#64f6ea" stroke-width="1.2" />
              <circle cx="-94" cy="-124" r="3.2" fill="#eaffff" stroke="#5cf5e8" stroke-width="1.2" />
              <circle cx="79" cy="-107" r="3.4" fill="#182828" stroke="#64f6ea" stroke-width="1.2" />
              <circle cx="80" cy="-114" r="3.2" fill="#eaffff" stroke="#5cf5e8" stroke-width="1.2" />

              <!-- Layer F: 左右护翼电容宝珠 -->
              <g transform="translate(-48 -86)">
                <circle cx="0" cy="0" r="10.5" fill="#120c0c" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.4" />
                <circle cx="0" cy="0" r="5.4" fill="#52f0e4" stroke="#eaffff" stroke-width="0.9" />
              </g>
              <g transform="translate(44 -84)">
                <circle cx="0" cy="0" r="10.5" fill="#120c0c" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="1.4" />
                <circle cx="0" cy="0" r="5.4" fill="#52f0e4" stroke="#eaffff" stroke-width="0.9" />
              </g>

              <!-- Layer E: 护手中央迷你电弧反应堆心脏 (0, -82) -->
              <g transform="translate(0 -82)">
                <polygon points="0,-26 18,-18 26,0 18,18 0,26 -18,18 -26,0 -18,-18" fill="#120b0b" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-width="2.2" />
                <circle cx="0" cy="0" r="21" fill="#0b1010" stroke="#855a47" stroke-width="1.2" />
                <circle cx="0" cy="0" r="17" :fill="`url(#${uid}-swordReactorOrb)`" />
                <circle cx="0" cy="0" r="11" fill="none" stroke="#b8fff9" stroke-opacity="0.94" stroke-width="1.2" />
                <polygon points="0,-8 6,0 0,8 -6,0" fill="#eaffff" />
                <circle cx="0" cy="0" r="2.8" fill="#ffffff" />
              </g>
            </g>

            <!-- 7. 六层复合批处理程序化精密微细节 -->
            <path :d="swordGearsPath" fill="#181110" stroke="#e8a84c" stroke-opacity="0.86" stroke-width="1" />
            <path :d="swordPanelLinesPath" fill="none" stroke="#9e745e" stroke-opacity="0.72" stroke-width="0.9" />
            <path :d="swordLouversAndCoilsPath" fill="none" stroke="#ffbe68" stroke-opacity="0.88" stroke-width="1.65" />
            <path :d="swordCircuitRunesPath" fill="none" stroke="#5cf5e8" stroke-opacity="0.92" stroke-width="1.35" />
            <path :d="swordGoldFiligreePath" fill="none" :stroke="`url(#${uid}-swordGoldCrown)`" stroke-opacity="0.92" stroke-width="1.45" />
            <path :d="swordMicroRivetsPath" fill="#fff0c8" fill-opacity="0.78" />
          </g>
        </g>

        <!-- 左手重装拳甲反握并死死下压剑柄 -->
        <g class="mecha-bracing-left-gauntlet">
          <polygon points="602,526 650,522 656,570 606,574" :fill="`url(#${uid}-armorObsidian)`" stroke="#e8a84c" stroke-opacity="0.78" stroke-width="1.25" />
          <polygon points="606,530 644,527 645,536 607,539" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.7" stroke-width="0.9" />
          <polygon points="607,540 646,537 647,546 608,549" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.7" stroke-width="0.9" />
          <polygon points="608,550 647,547 648,556 609,559" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.7" stroke-width="0.9" />
          <polygon points="609,560 646,557 647,565 610,568" :fill="`url(#${uid}-armorChampagne)`" stroke="#e8a84c" stroke-opacity="0.7" stroke-width="0.9" />
          <polygon points="638,546 658,542 660,566 640,568" :fill="`url(#${uid}-armorCrimson)`" stroke="#e8a84c" stroke-opacity="0.82" stroke-width="1" />
        </g>

        <!-- 巨剑插地碎裂冲击坑 (中心 578.7, 963.3) -->
        <g class="sword-impact-crater">
          <ellipse cx="579" cy="966" rx="78" ry="16" fill="#050203" fill-opacity="0.86" />
          <path :d="swordCraterCracksPath" fill="none" stroke="#070304" stroke-width="2.2" />
          <path :d="swordCraterCracksPath" fill="none" stroke="#5cf5e8" stroke-opacity="0.72" stroke-width="1.05" />
          <polygon points="522,964 552,956 579,962 606,956 636,964 614,974 579,970 542,974" fill="#070406" stroke="#5cf5e8" stroke-opacity="0.56" stroke-width="1.1" />
          <!-- 6 块受力翘起的碎裂装甲混凝土板块 -->
          <polygon points="526,964 542,944 556,958 548,968" :fill="`url(#${uid}-armorObsidian)`" stroke="#ff964d" stroke-opacity="0.62" stroke-width="1" />
          <polygon points="546,968 558,938 568,962 558,972" :fill="`url(#${uid}-deckSurface)`" stroke="#5cf5e8" stroke-opacity="0.72" stroke-width="1" />
          <polygon points="592,962 604,936 616,964 600,972" :fill="`url(#${uid}-deckSurface)`" stroke="#5cf5e8" stroke-opacity="0.72" stroke-width="1" />
          <polygon points="612,964 628,944 638,962 622,970" :fill="`url(#${uid}-armorObsidian)`" stroke="#ff964d" stroke-opacity="0.62" stroke-width="1" />
          <polygon points="512,972 536,960 544,974 520,980" :fill="`url(#${uid}-armorObsidian)`" stroke="#e8a84c" stroke-opacity="0.48" stroke-width="0.95" />
          <polygon points="616,972 628,960 648,970 636,980" :fill="`url(#${uid}-armorObsidian)`" stroke="#e8a84c" stroke-opacity="0.48" stroke-width="0.95" />
        </g>

        <!-- 世界坐标战损重型打捞铁链与脐带电缆（随龙门架连接至下沉跪姿躯干） -->
        <path :d="relicChainsPath" fill="none" stroke="#361a14" stroke-width="4.2" />
        <path :d="relicChainsPath" fill="none" stroke="#e8a84c" stroke-opacity="0.46" stroke-width="1.3" stroke-dasharray="8 8" />
      </g>

      <!-- ================= E. 前景两侧沙丘（退让内收以完整展现剑坑、后靴与盾尖） ================= -->
      <g class="launch-bay-foreground-dunes">
        <path :fill="`url(#${uid}-duneSand)`" d="M -40 838 Q 180 806 360 896 Q 445 942 515 996 L 515 1104 L -40 1104 Z" />
        <path :fill="`url(#${uid}-duneSand)`" d="M 1960 838 Q 1740 806 1560 896 Q 1475 942 1405 996 L 1405 1104 L 1960 1104 Z" />
        <path fill="none" :stroke="`url(#${uid}-rimWarmL)`" stroke-width="1.8" opacity="0.82" d="M -40 838 Q 180 806 360 896 Q 445 942 515 996" />
        <path fill="none" :stroke="`url(#${uid}-rimWarmR)`" stroke-width="1.8" opacity="0.82" d="M 1960 838 Q 1740 806 1560 896 Q 1475 942 1405 996" />
        <path fill="none" stroke="#472318" stroke-width="2.4" d="M 352 912 L 374 868 M 374 924 L 394 888 M 1568 912 L 1546 868 M 1546 924 L 1526 888" />
        <rect x="426" y="870" width="52" height="4" rx="1.5" fill="#ffaa58" fill-opacity="0.62" />
        <rect x="1442" y="870" width="52" height="4" rx="1.5" fill="#ffaa58" fill-opacity="0.62" />
      </g>
    </svg>

    <!-- 第3层：单一统一合批预烘焙精灵动态画布（飞鸟、断叶风车、烈焰火盆、水面余晖波纹、12 光翼） -->
    <canvas ref="mechaCanvas" class="mecha-canvas"></canvas>

    <!-- 第4层：152x152 复古古铜切角装甲画框（小窗自动隐藏） -->
    <div class="mecha-frame">
      <svg class="frame-corner top-left" viewBox="0 0 152 152" fill="none">
        <path d="M 4 128 L 4 28 L 28 4 L 128 4" stroke="#e8a84c" stroke-opacity="0.68" stroke-width="1.8" />
        <path d="M 12 96 L 12 32 L 32 12 L 96 12" stroke="#ff8840" stroke-opacity="0.46" stroke-width="1.1" />
        <polygon points="4,28 28,4 42,4 4,42" fill="#e8a84c" fill-opacity="0.18" />
        <g transform="translate(32 32)">
          <polygon points="0,-12 10.4,-6 10.4,6 0,12 -10.4,6 -10.4,-6" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1.1" />
          <circle cx="0" cy="0" r="5.5" stroke="#42cfc2" stroke-opacity="0.74" stroke-width="1.1" />
          <circle cx="0" cy="0" r="2" fill="#fff2cf" />
        </g>
        <g stroke="#42cfc2" stroke-opacity="0.52" stroke-width="1">
          <line x1="60" y1="4" x2="60" y2="11" />
          <line x1="80" y1="4" x2="80" y2="9" />
          <line x1="100" y1="4" x2="100" y2="11" />
          <line x1="118" y1="4" x2="118" y2="8" />
          <line x1="4" y1="60" x2="11" y2="60" />
          <line x1="4" y1="80" x2="9" y2="80" />
          <line x1="4" y1="100" x2="11" y2="100" />
          <line x1="4" y1="118" x2="8" y2="118" />
        </g>
      </svg>

      <svg class="frame-corner top-right" viewBox="0 0 152 152" fill="none">
        <path d="M 148 128 L 148 28 L 124 4 L 24 4" stroke="#e8a84c" stroke-opacity="0.68" stroke-width="1.8" />
        <path d="M 140 96 L 140 32 L 120 12 L 56 12" stroke="#ff8840" stroke-opacity="0.46" stroke-width="1.1" />
        <polygon points="148,28 124,4 110,4 148,42" fill="#e8a84c" fill-opacity="0.18" />
        <g transform="translate(120 32)">
          <polygon points="0,-12 10.4,-6 10.4,6 0,12 -10.4,6 -10.4,-6" stroke="#e8a84c" stroke-opacity="0.72" stroke-width="1.1" />
          <circle cx="0" cy="0" r="5.5" stroke="#42cfc2" stroke-opacity="0.74" stroke-width="1.1" />
          <circle cx="0" cy="0" r="2" fill="#fff2cf" />
        </g>
        <g stroke="#42cfc2" stroke-opacity="0.52" stroke-width="1">
          <line x1="92" y1="4" x2="92" y2="11" />
          <line x1="72" y1="4" x2="72" y2="9" />
          <line x1="52" y1="4" x2="52" y2="11" />
          <line x1="34" y1="4" x2="34" y2="8" />
          <line x1="148" y1="60" x2="141" y2="60" />
          <line x1="148" y1="80" x2="143" y2="80" />
          <line x1="148" y1="100" x2="141" y2="100" />
          <line x1="148" y1="118" x2="144" y2="118" />
        </g>
      </svg>

      <svg class="frame-corner bottom-left" viewBox="0 0 152 152" fill="none">
        <path d="M 4 24 L 4 124 L 28 148 L 128 148" stroke="#e8a84c" stroke-opacity="0.64" stroke-width="1.8" />
        <path d="M 12 56 L 12 120 L 32 140 L 96 140" stroke="#ff8840" stroke-opacity="0.44" stroke-width="1.1" />
        <polygon points="4,124 28,148 42,148 4,110" fill="#e8a84c" fill-opacity="0.16" />
        <g transform="translate(32 120)">
          <polygon points="0,-12 10.4,-6 10.4,6 0,12 -10.4,6 -10.4,-6" stroke="#e8a84c" stroke-opacity="0.68" stroke-width="1.1" />
          <circle cx="0" cy="0" r="5.5" stroke="#42cfc2" stroke-opacity="0.72" stroke-width="1.1" />
          <circle cx="0" cy="0" r="2" fill="#fff2cf" />
        </g>
        <g stroke="#42cfc2" stroke-opacity="0.5" stroke-width="1">
          <line x1="60" y1="148" x2="60" y2="141" />
          <line x1="80" y1="148" x2="80" y2="143" />
          <line x1="100" y1="148" x2="100" y2="141" />
          <line x1="118" y1="148" x2="118" y2="144" />
          <line x1="4" y1="92" x2="11" y2="92" />
          <line x1="4" y1="72" x2="9" y2="72" />
          <line x1="4" y1="52" x2="11" y2="52" />
          <line x1="4" y1="34" x2="8" y2="34" />
        </g>
      </svg>

      <svg class="frame-corner bottom-right" viewBox="0 0 152 152" fill="none">
        <path d="M 148 24 L 148 124 L 124 148 L 24 148" stroke="#e8a84c" stroke-opacity="0.64" stroke-width="1.8" />
        <path d="M 140 56 L 140 120 L 120 140 L 56 140" stroke="#ff8840" stroke-opacity="0.44" stroke-width="1.1" />
        <polygon points="148,124 124,148 110,148 148,110" fill="#e8a84c" fill-opacity="0.16" />
        <g transform="translate(120 120)">
          <polygon points="0,-12 10.4,-6 10.4,6 0,12 -10.4,6 -10.4,-6" stroke="#e8a84c" stroke-opacity="0.68" stroke-width="1.1" />
          <circle cx="0" cy="0" r="5.5" stroke="#42cfc2" stroke-opacity="0.72" stroke-width="1.1" />
          <circle cx="0" cy="0" r="2" fill="#fff2cf" />
        </g>
        <g stroke="#42cfc2" stroke-opacity="0.5" stroke-width="1">
          <line x1="92" y1="148" x2="92" y2="141" />
          <line x1="72" y1="148" x2="72" y2="143" />
          <line x1="52" y1="148" x2="52" y2="141" />
          <line x1="34" y1="148" x2="34" y2="144" />
          <line x1="148" y1="92" x2="141" y2="92" />
          <line x1="148" y1="72" x2="143" y2="72" />
          <line x1="148" y1="52" x2="141" y2="52" />
          <line x1="148" y1="34" x2="144" y2="34" />
        </g>
      </svg>

      <div class="frame-divider divider-top"></div>
      <div class="frame-divider divider-bottom"></div>
    </div>

    <!-- 第5层：一次性离屏胶片颗粒层 -->
    <div
      v-if="grainTextureUrl"
      class="mecha-grain"
      :style="{ backgroundImage: `url(${grainTextureUrl})` }"
    ></div>

    <!-- 第6层：影院级暮色暖褐暗角 -->
    <div class="mecha-vignette"></div>
  </div>
</template>

<script setup lang="ts">
import { isLowMemoryMode } from '@/hooks/useMemoryOptimization'
import { usePlayerStore } from '@/store/player.store'
import { useSettingsStore } from '@/store/settings.store'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    embedded?: boolean
  }>(),
  {
    embedded: false
  }
)

const uid = `wl-${Math.random().toString(36).slice(2, 9)}`

const SVG_WIDTH = 1920
const SVG_HEIGHT = 1080
const SVG_BLEED = 24
const PARALLAX_FAR = 0.16
const PARALLAX_MID = 0.4
const SUN_X = 960
const SUN_Y = 428
const PAD_X = 960
const PAD_Y = 968
const TURBINE_HUB_X = 1734
const TURBINE_HUB_Y = 610
const LEFT_LIGHT_X = 252
const LEFT_LIGHT_Y = 224
const RIGHT_LIGHT_X = 1668
const RIGHT_LIGHT_Y = 224
const METEOR_SLOTS = 2
const ARC_SLOTS = 3
const ARC_POINTS = 7
const SWORD_ARC_SLOTS = 4
const SWORD_ARC_POINTS = 9
const SHIELD_ARC_SLOTS = 3
const SHIELD_ARC_POINTS = 8

// 单膝跪地机甲上半身与低首姿态变换矩阵（模块级预计算，零运行期分配）
const UPPER_TX = -10
const UPPER_TY = 92
const UPPER_PIVOT_X = 960
const UPPER_PIVOT_Y = 660
const UPPER_ROT_DEG = -4.5
const UPPER_ROT_RAD = (UPPER_ROT_DEG * Math.PI) / 180
const UPPER_COS = Math.cos(UPPER_ROT_RAD)
const UPPER_SIN = Math.sin(UPPER_ROT_RAD)
const mechaUpperTransform = `translate(${UPPER_TX} ${UPPER_TY}) rotate(${UPPER_ROT_DEG} ${UPPER_PIVOT_X} ${UPPER_PIVOT_Y})`

const upperToWorld = (x: number, y: number): readonly [number, number] => {
  const dx = x - UPPER_PIVOT_X
  const dy = y - UPPER_PIVOT_Y
  return [
    UPPER_PIVOT_X + UPPER_TX + dx * UPPER_COS - dy * UPPER_SIN,
    UPPER_PIVOT_Y + UPPER_TY + dx * UPPER_SIN + dy * UPPER_COS
  ]
}

const HEAD_PIVOT_X = 960
const HEAD_PIVOT_Y = 328
const HEAD_BOW_DEG = -UPPER_ROT_DEG
const HEAD_BOW_RAD = (HEAD_BOW_DEG * Math.PI) / 180
const HEAD_BOW_COS = Math.cos(HEAD_BOW_RAD)
const HEAD_BOW_SIN = Math.sin(HEAD_BOW_RAD)
const mechaHeadTransform = `rotate(${HEAD_BOW_DEG} ${HEAD_PIVOT_X} ${HEAD_PIVOT_Y})`
const headToWorld = (x: number, y: number): readonly [number, number] => {
  const dx = x - HEAD_PIVOT_X
  const dy = y - HEAD_PIVOT_Y
  return upperToWorld(
    HEAD_PIVOT_X + dx * HEAD_BOW_COS - dy * HEAD_BOW_SIN,
    HEAD_PIVOT_Y + dx * HEAD_BOW_SIN + dy * HEAD_BOW_COS
  )
}

const [CORE_X, CORE_Y] = upperToWorld(960, 446)
const [SHOULDER_L_X, SHOULDER_L_Y] = upperToWorld(758, 344)
const [SHOULDER_R_X, SHOULDER_R_Y] = upperToWorld(1162, 344)
const [RAILGUN_MUZZLE_X, RAILGUN_MUZZLE_Y] = upperToWorld(1348, 154)

// 雷霆炽天使电光巨剑反插裂地坐标系与世界锚点转换（零运行期分配）
const SWORD_ORIGIN_X = 626
const SWORD_ORIGIN_Y = 548
const SWORD_ANGLE_DEG = 186.5
const SWORD_ANGLE_RAD = (SWORD_ANGLE_DEG * Math.PI) / 180
const SWORD_COS = Math.cos(SWORD_ANGLE_RAD)
const SWORD_SIN = Math.sin(SWORD_ANGLE_RAD)
const swordToWorld = (lx: number, ly: number): readonly [number, number] => [
  SWORD_ORIGIN_X + lx * SWORD_COS - ly * SWORD_SIN,
  SWORD_ORIGIN_Y + lx * SWORD_SIN + ly * SWORD_COS
]
const [SWORD_GUARD_X, SWORD_GUARD_Y] = swordToWorld(0, -82)
const [SWORD_CORE_X, SWORD_CORE_Y] = swordToWorld(0, -305)
const [SWORD_IMPACT_X, SWORD_IMPACT_Y] = swordToWorld(0, -418)
const [SWORD_HORN_LX, SWORD_HORN_LY] = swordToWorld(-94, -124)
const [SWORD_HORN_RX, SWORD_HORN_RY] = swordToWorld(80, -114)
const [SWORD_POMMEL_X, SWORD_POMMEL_Y] = swordToWorld(0, 108)

const containerRef = ref<HTMLElement | null>(null)
const mechaCanvas = ref<HTMLCanvasElement | null>(null)
const grainTextureUrl = ref('')

const settingsStore = useSettingsStore()
const playerStore = usePlayerStore()

const isDocumentHidden = ref(typeof document !== 'undefined' ? document.hidden : false)
const prefersReducedMotion = ref(false)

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

// ---------- 程序化复合 <path> 生成器 ----------
const buildGearRingPath = (
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  teeth: number
): string => {
  const step = (Math.PI * 2) / teeth
  let d = ''
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step
    const a1 = a0 + step * 0.22
    const a2 = a0 + step * 0.5
    const a3 = a0 + step * 0.72
    const p0x = (cx + Math.cos(a0) * rInner).toFixed(1)
    const p0y = (cy + Math.sin(a0) * rInner).toFixed(1)
    const p1x = (cx + Math.cos(a1) * rOuter).toFixed(1)
    const p1y = (cy + Math.sin(a1) * rOuter).toFixed(1)
    const p2x = (cx + Math.cos(a2) * rOuter).toFixed(1)
    const p2y = (cy + Math.sin(a2) * rOuter).toFixed(1)
    const p3x = (cx + Math.cos(a3) * rInner).toFixed(1)
    const p3y = (cy + Math.sin(a3) * rInner).toFixed(1)
    d += `${i === 0 ? 'M' : 'L'} ${p0x} ${p0y} L ${p1x} ${p1y} L ${p2x} ${p2y} L ${p3x} ${p3y} `
  }
  return `${d}Z `
}

const buildRivetPath = (points: ReadonlyArray<readonly [number, number]>, r = 1.9): string => {
  let d = ''
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i]
    d += `M ${(x - r).toFixed(1)} ${y.toFixed(1)} L ${x.toFixed(1)} ${(y - r).toFixed(1)} L ${(x + r).toFixed(1)} ${y.toFixed(1)} L ${x.toFixed(1)} ${(y + r).toFixed(1)} Z `
  }
  return d
}

const buildLouverRow = (
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  dx: number,
  dy: number,
  count: number
): string => {
  let d = ''
  for (let i = 0; i < count; i++) {
    d += `M ${(x0 + i * dx).toFixed(1)} ${(y0 + i * dy).toFixed(1)} L ${(x1 + i * dx).toFixed(1)} ${(y1 + i * dy).toFixed(1)} `
  }
  return d
}

const buildBracketArc = (r: number, startDeg: number, endDeg: number): string => {
  const s = (startDeg * Math.PI) / 180
  const e = (endDeg * Math.PI) / 180
  return `M ${(Math.cos(s) * r).toFixed(1)} ${(Math.sin(s) * r).toFixed(1)} A ${r} ${r} 0 0 1 ${(Math.cos(e) * r).toFixed(1)} ${(Math.sin(e) * r).toFixed(1)}`
}

// ---------- 静态远景批处理几何 ----------
const wingSides = [
  { id: 'L', transform: 'translate(960 0)' },
  { id: 'R', transform: 'translate(960 0) scale(-1 1)' }
]

const fgForgeBraziers = [
  { id: 'L', x: 264 },
  { id: 'R', x: 1656 }
]

const [farStarsWarmPath, farStarsTealPath] = (() => {
  const rng = createRng(70421)
  let warm = ''
  let teal = ''
  for (let i = 0; i < 64; i++) {
    const x = rng() * 1920
    const y = rng() * 240
    const r = 0.8 + rng() * 1.25
    const seg = `M ${(x - r).toFixed(1)} ${y.toFixed(1)} L ${x.toFixed(1)} ${(y - r).toFixed(1)} L ${(x + r).toFixed(1)} ${y.toFixed(1)} L ${x.toFixed(1)} ${(y + r).toFixed(1)} Z `
    if (i % 6 === 0) teal += seg
    else warm += seg
  }
  return [warm, teal]
})()

const [orbitalSpireStubsPath, orbitalBeaconsPath] = (() => {
  let stubs = ''
  let beacons = ''
  for (let i = 0; i < 20; i++) {
    const t = i / 19
    if (t > 0.36 && t < 0.62) continue
    const x = -40 + t * 2000
    const inv = 1 - t
    const y = inv * inv * 284 + 2 * inv * t * -66 + t * t * 250
    const h = 14 + (i % 3) * 10
    stubs += `M ${x.toFixed(1)} ${(y - h).toFixed(1)} L ${x.toFixed(1)} ${(y + h * 0.7).toFixed(1)} `
    beacons += `M ${(x - 2).toFixed(1)} ${(y + h * 0.7).toFixed(1)} L ${x.toFixed(1)} ${(y + h * 0.7 - 2).toFixed(1)} L ${(x + 2).toFixed(1)} ${(y + h * 0.7).toFixed(1)} L ${x.toFixed(1)} ${(y + h * 0.7 + 2).toFixed(1)} Z `
  }
  return [stubs, beacons]
})()

const ringFragments = [
  { idx: 0, pts: '720,96 734,88 742,102 728,110', rim: '#ffb870' },
  { idx: 1, pts: '734,122 746,114 752,126 738,132', rim: '#ff7a38' },
  { idx: 2, pts: '746,74 758,68 760,80 748,84', rim: '#ffe09e' },
  { idx: 3, pts: '1142,88 1156,82 1164,98 1148,104', rim: '#ffb870' },
  { idx: 4, pts: '1156,114 1170,110 1174,122 1160,126', rim: '#ff7a38' },
  { idx: 5, pts: '1128,120 1140,114 1144,126 1132,128', rim: '#ffe09e' }
]

const moonTidalRocks = [
  { idx: 0, x: 108, y: -18, rot: 14, pts: '-11,-6 6,-9 12,2 3,9 -9,6', rim: '#ff9650' },
  { idx: 1, x: 136, y: 12, rot: -20, pts: '-8,-5 6,-7 10,3 -4,7', rim: '#ffe2a8' },
  { idx: 2, x: 168, y: -8, rot: 26, pts: '-7,-4 5,-6 8,2 -2,6', rim: '#ffbe68' },
  { idx: 3, x: 196, y: 18, rot: -12, pts: '-6,-4 4,-6 7,3 -3,5', rim: '#ff7a38' },
  { idx: 4, x: 226, y: 4, rot: 34, pts: '-7,-3 4,-6 7,2 -2,4', rim: '#ffe2a8' },
  { idx: 5, x: 258, y: 26, rot: -22, pts: '-5,-3 3,-4 6,2 -3,4', rim: '#ff9650' },
  { idx: 6, x: 288, y: 12, rot: 16, pts: '-5,-2 3,-4 5,2 -2,3', rim: '#ffbe68' },
  { idx: 7, x: 318, y: 34, rot: -16, pts: '-4,-2 3,-3 4,2 -2,3', rim: '#ff7a38' },
  { idx: 8, x: 348, y: 22, rot: 40, pts: '-4,-2 2,-3 4,2 -2,2', rim: '#ffe2a8' },
  { idx: 9, x: 378, y: 40, rot: -8, pts: '-3,-2 2,-3 3,1 -2,2', rim: '#ff9650' }
]

const [astrolabeFineTicksPath, astrolabeMajorTicksPath, astrolabeRaysPath] = (() => {
  let fine = ''
  let major = ''
  let rays = ''
  for (let i = 0; i < 120; i++) {
    const a = (i * 3 - 90) * (Math.PI / 180)
    const c = Math.cos(a)
    const s = Math.sin(a)
    if (i % 5 === 0) {
      major += `M ${(c * 282).toFixed(1)} ${(s * 282).toFixed(1)} L ${(c * 324).toFixed(1)} ${(s * 324).toFixed(1)} `
      if (i % 10 === 0) {
        major += `M ${(c * 402).toFixed(1)} ${(s * 402).toFixed(1)} L ${(c * 432).toFixed(1)} ${(s * 432).toFixed(1)} `
      }
    } else {
      fine += `M ${(c * 300).toFixed(1)} ${(s * 300).toFixed(1)} L ${(c * 314).toFixed(1)} ${(s * 314).toFixed(1)} `
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 + 15) * (Math.PI / 180)
    rays += `M ${(Math.cos(a) * 256).toFixed(1)} ${(Math.sin(a) * 256).toFixed(1)} L ${(Math.cos(a) * 860).toFixed(1)} ${(Math.sin(a) * 860).toFixed(1)} `
  }
  return [fine, major, rays]
})()

const quadrantBrackets = [
  { idx: 0, d: buildBracketArc(368, -148, -118), stroke: '#e8a84c' },
  { idx: 1, d: buildBracketArc(368, -62, -32), stroke: '#ff964d' },
  { idx: 2, d: buildBracketArc(368, 22, 52), stroke: '#e8a84c' },
  { idx: 3, d: buildBracketArc(368, 128, 158), stroke: '#ff964d' },
  { idx: 4, d: buildBracketArc(446, -162, -138), stroke: '#c84022' },
  { idx: 5, d: buildBracketArc(446, -42, -18), stroke: '#3ec9bc' },
  { idx: 6, d: buildBracketArc(446, 40, 64), stroke: '#c84022' },
  { idx: 7, d: buildBracketArc(446, 116, 140), stroke: '#3ec9bc' }
]

const telemetryNodes12 = Array.from({ length: 12 }, (_, i) => {
  const a = (i * 30 - 75) * (Math.PI / 180)
  return {
    idx: i,
    x: Number((Math.cos(a) * 418).toFixed(1)),
    y: Number((Math.sin(a) * 418).toFixed(1)),
    stroke: i % 4 === 0 ? '#3ec9bc' : i % 2 === 0 ? '#ffd484' : '#ff7a38'
  }
})

const [ruinedCityFarPath, ruinedCityMidPath, cityLightsAmberPath, cityLightsTealPath] = (() => {
  const rng = createRng(99317)
  let far = ''
  let mid = ''
  let amber = ''
  let teal = ''
  const addTower = (x: number, w: number, topY: number, isFar: boolean, broken: boolean) => {
    const baseY = 780
    const jag = broken
      ? `L ${(x + w * 0.35).toFixed(0)} ${(topY + 18).toFixed(0)} L ${(x + w * 0.62).toFixed(0)} ${(topY - 8).toFixed(0)} `
      : ''
    const poly = `M ${x.toFixed(0)} ${baseY} L ${x.toFixed(0)} ${topY.toFixed(0)} ${jag}L ${(x + w).toFixed(0)} ${(topY + (broken ? 14 : 0)).toFixed(0)} L ${(x + w).toFixed(0)} ${baseY} Z `
    if (isFar) far += poly
    else mid += poly
    const cols = Math.max(2, Math.floor(w / 11))
    const rows = Math.max(2, Math.floor((680 - topY) / 18))
    for (let r = 1; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (rng() > 0.24) continue
        const wx = x + 4 + c * ((w - 8) / cols)
        const wy = topY + 24 + r * 16
        const seg = `M ${wx.toFixed(1)} ${wy.toFixed(1)} h 4 v 2.6 h -4 Z `
        if (rng() > 0.16) amber += seg
        else teal += seg
      }
    }
  }
  const leftFar: readonly [number, number, number, boolean][] = [
    [52, 46, 462, true], [108, 62, 424, false], [182, 54, 488, true], [248, 72, 446, true],
    [332, 48, 502, false], [392, 64, 520, true], [472, 52, 544, true], [542, 42, 578, false]
  ]
  const leftMid: readonly [number, number, number, boolean][] = [
    [72, 52, 514, true], [138, 42, 536, false], [198, 66, 550, true], [280, 48, 568, true], [344, 58, 588, false]
  ]
  const rightFar: readonly [number, number, number, boolean][] = [
    [1360, 46, 568, true], [1422, 58, 524, false], [1492, 52, 496, true], [1564, 62, 448, true],
    [1642, 56, 468, false], [1714, 68, 434, true], [1798, 54, 482, true]
  ]
  const rightMid: readonly [number, number, number, boolean][] = [
    [1188, 44, 608, true], [1246, 50, 586, false], [1718, 52, 524, true], [1786, 62, 504, true]
  ]
  for (const [x, w, y, b] of [...leftFar, ...rightFar]) addTower(x, w, y, true, b)
  for (const [x, w, y, b] of [...leftMid, ...rightMid]) addTower(x, w, y, false, b)
  far += 'M 170 492 h 78 v 8 h -78 Z M 1546 516 h 96 v 8 h -96 Z '
  return [far, mid, amber, teal]
})()

const aqueductBridgePath = (() => {
  let d = 'M 340 668 L 624 680 L 620 698 L 340 688 Z M 678 682 L 814 688 L 814 704 L 674 698 Z '
  for (const px of [356, 422, 490, 558, 692, 758]) {
    d += `M ${px} 684 L ${px + 18} 684 L ${px + 22} 808 L ${px - 4} 808 Z `
  }
  return d
})()

const magmaFissuresPath =
  'M 120 794 Q 210 778 292 798 Q 370 818 462 796 M 540 806 Q 642 786 734 812 Q 800 830 854 814 M 1068 814 Q 1148 790 1236 812 Q 1326 832 1412 802 M 1490 800 Q 1584 776 1682 796 Q 1756 810 1824 790'

// ---------- 静态中景 RG/PG 级批处理路径 ----------
const wingPanelLinesPath = [
  'M -224 304 L -346 168 L -514 126 L -696 134 M -318 136 L -344 196 M -418 114 L -432 184 M -514 88 L -518 160 M -618 102 L -606 156',
  'M -242 332 L -392 216 L -572 204 L -722 228 M -366 184 L -384 252 M -474 178 L -478 248 M -576 174 L -568 238 M -664 196 L -648 246',
  'M -258 368 L -420 296 L -654 338 M -394 268 L -406 352 M -510 290 L -508 354 M -612 312 L -598 362',
  'M -244 410 L -402 384 L -576 436 M -384 354 L -394 426 M -492 394 L -488 446',
  'M -230 452 L -352 464 L -446 544 M -324 424 L -332 496 M -214 484 L -326 608',
  'M -198 320 L -296 238 M -210 352 L -314 294 M -208 390 L -304 378'
].join(' ')

const wingLouversPath = [
  buildLouverRow(-340, 174, -366, 156, 10, -2.2, 6),
  buildLouverRow(-486, 134, -504, 118, 11, -1.6, 6),
  buildLouverRow(-398, 224, -418, 206, 11, -0.8, 6),
  buildLouverRow(-546, 208, -562, 194, 11, 1.4, 5),
  buildLouverRow(-414, 304, -432, 290, 11, 2.2, 6),
  buildLouverRow(-408, 392, -424, 382, 10, 2.8, 5),
  buildLouverRow(-294, 444, -306, 434, 8, 4.5, 4)
].join(' ')

const wingGoldFiligreePath = [
  'M -204 296 L -328 148 L -516 100 L -624 114',
  'M -218 332 L -374 198 L -568 188',
  'M -226 370 L -402 284 L -598 322',
  'M -638 118 L -672 122 M -664 206 L -698 214 M -622 324 L -656 330',
  'M -182 146 L -158 146 M -178 192 L -154 192 M -172 246 L -148 246',
  'M -202 318 L -202 370 M -228 344 L -176 344'
].join(' ')

const wingEmberCircuitsPath = [
  'M -312 198 L -382 162 M -452 152 L -522 140 M -588 134 L -646 132',
  'M -362 248 L -436 226 M -516 218 L -596 220',
  'M -392 328 L -474 320 M -546 328 L -612 340',
  'M -388 408 L -466 418 M -338 468 L -392 508',
  'M -168 112 L -168 232'
].join(' ')

// 装甲战损裂痕刻线（随上半身总成变换）
const armorScarsPath = 'M 852 386 L 866 402 L 858 416 M 1068 468 L 1052 486 L 1060 502'

// 世界坐标悬垂打捞锁链与脐带电缆（适配单膝跪地后的肩胸锚点）
const relicChainsPath = [
  'M 272 488 Q 528 656 794 608 M 1648 488 Q 1492 648 1386 636',
  'M 262 328 Q 486 458 688 474 M 1658 328 Q 1428 456 1212 466'
].join(' ')

// 巨剑插地碎裂放射状裂纹（中心 579, 963）
const swordCraterCracksPath =
  'M 579 963 L 502 948 L 468 960 M 579 963 L 522 988 L 488 1006 M 579 963 L 568 1008 L 552 1032 M 579 963 L 618 994 L 656 1018 M 579 963 L 646 958 L 692 942 M 579 963 L 554 928 L 526 914'

// 支撑左臂肘关节世界坐标齿轮
const leftElbowGearPath = buildGearRingPath(680, 488, 15, 21, 12)

// 单膝跪姿双腿精密复合批处理细节（世界坐标）
const kneelingLegsGearsPath = [
  buildGearRingPath(788, 786, 13, 18, 12),
  buildGearRingPath(1054, 936, 12, 17, 12),
  buildGearRingPath(824, 944, 8, 12, 10)
].join('')

const kneelingLegsPanelLinesPath = [
  'M 806 742 L 802 808 M 846 746 L 836 794 M 782 826 L 814 934 M 816 818 L 838 934',
  'M 1024 756 L 1044 892 M 1048 754 L 1068 892 M 1106 922 L 1188 918 M 1106 938 L 1184 934',
  'M 1200 924 L 1226 936 M 764 960 L 866 960'
].join(' ')

const kneelingLegsGoldFiligreePath = [
  'M 762 798 L 784 744 L 820 762 M 772 820 L 832 820',
  'M 792 848 L 806 926 M 820 848 L 838 926',
  'M 1026 910 L 1078 912 L 1084 950 M 1100 914 L 1182 908',
  'M 756 966 L 796 942 L 850 946 L 874 966'
].join(' ')

const kneelingLegsRivetsPath = buildRivetPath(
  [
    [802, 748], [824, 746], [858, 744], [876, 744],
    [776, 824], [818, 824], [790, 886], [828, 886], [798, 938], [842, 938],
    [762, 974], [802, 974], [842, 974], [878, 974],
    [1020, 766], [1046, 764], [1032, 832], [1060, 830],
    [1028, 908], [1076, 910], [1116, 918], [1148, 916], [1180, 914], [1212, 928]
  ],
  1.75
)

const reactorIrisPath = Array.from({ length: 12 }, (_, i) => {
  const a0 = (i * 30 - 10) * (Math.PI / 180)
  const a1 = (i * 30 + 18) * (Math.PI / 180)
  const a2 = (i * 30 + 28) * (Math.PI / 180)
  const p = (ang: number, r: number) => `${(Math.cos(ang) * r).toFixed(1)} ${(Math.sin(ang) * r).toFixed(1)}`
  return `M ${p(a0, 19)} L ${p(a1, 37)} L ${p(a2, 23)} Z `
}).join('')

const missileCellsPath = (() => {
  let d = ''
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const cx = 742 + col * 20
      const cy = 248 + row * 18 + col * 2.2
      const r = 4.2
      d += `M ${(cx - r).toFixed(1)} ${cy.toFixed(1)} A ${r} ${r} 0 1 0 ${(cx + r).toFixed(1)} ${cy.toFixed(1)} A ${r} ${r} 0 1 0 ${(cx - r).toFixed(1)} ${cy.toFixed(1)} `
    }
  }
  return d
})()

// 雷霆炽天使电光巨剑程序化精密复合路径（巨剑局部坐标系）
const swordGearsPath = [
  buildGearRingPath(0, -82, 16, 21, 18),
  buildGearRingPath(-48, -86, 8, 12, 12),
  buildGearRingPath(44, -84, 8, 12, 12),
  buildGearRingPath(0, -305, 13, 17, 14),
  buildGearRingPath(0, 108, 11, 15, 12)
].join('')

const swordPanelLinesPath = [
  // 左/右分体剑翼装甲刻线与血槽棱线
  'M -14 -128 L -14 -270 M -14 -340 L -14 -486 M 14 -128 L 14 -270 M 14 -340 L 14 -486',
  'M -28 -126 L -34 -218 M 28 -126 L 34 -218 M -38 -172 L -50 -174 M 38 -172 L 50 -174',
  'M -42 -254 L -60 -260 M -40 -286 L -60 -290 M -38 -314 L -58 -316',
  'M 42 -254 L 60 -260 M 40 -286 L 60 -290 M 38 -314 L 58 -316',
  'M -22 -356 L -40 -366 M -20 -410 L -38 -418 M -16 -458 L -34 -464',
  'M 22 -356 L 40 -366 M 20 -410 L 38 -418 M 16 -458 L 34 -464',
  // 悬浮导轨舱分节接缝
  'M -68 -264 L -58 -264 M -68 -312 L -58 -312 M -68 -350 L -58 -350',
  'M 68 -264 L 58 -264 M 68 -312 L 58 -312 M 68 -350 L 58 -350',
  // 护翼分羽刻线与配重尾枪折线
  'M -76 -92 L -60 -86 M -84 -102 L -68 -94 M 64 -90 L 50 -84 M 70 -100 L 56 -92',
  'M -12 178 L 0 186 L 12 178 M -9 212 L 0 218 L 9 212'
].join(' ')

const swordLouversAndCoilsPath = (() => {
  // 9 组跨中央电浆槽的双杠特斯拉感应线圈钳环（避开 -305 超载核）
  let d = ''
  for (const y of [-152, -190, -228, -264, -346, -384, -422, -460, -496]) {
    d += `M -14 ${y} L 14 ${y} M -12 ${y - 4} L -12 ${y + 4} M 12 ${y - 4} L 12 ${y + 4} M -9 ${y - 3} L 9 ${y - 3} M -9 ${y + 3} L 9 ${y + 3} `
  }
  d += buildLouverRow(-34, -142, -20, -142, 0, 10, 6)
  d += buildLouverRow(20, -142, 34, -142, 0, 10, 6)
  d += buildLouverRow(-56, -266, -42, -268, 0, 8, 5)
  d += buildLouverRow(42, -268, 56, -266, 0, 8, 5)
  d += buildLouverRow(-67, -280, -61, -280, 0, 10, 6)
  d += buildLouverRow(61, -280, 67, -280, 0, 10, 6)
  d += buildLouverRow(-72, -78, -56, -74, -2, 6, 3)
  d += buildLouverRow(54, -74, 70, -78, 2, 6, 3)
  return d
})()

const swordCircuitRunesPath = [
  // 左/右剑翼对称幽青雷电回路与折角符文
  'M -19 -138 L -19 -196 L -28 -212 L -28 -248 L -20 -266 L -20 -286',
  'M 19 -138 L 19 -196 L 28 -212 L 28 -248 L 20 -266 L 20 -286',
  'M -20 -324 L -20 -354 L -30 -370 L -24 -404 L -20 -428 L -16 -476 L -8 -522',
  'M 20 -324 L 20 -354 L 30 -370 L 24 -404 L 20 -428 L 16 -476 L 8 -522',
  'M -30 -248 L -48 -248 M 30 -248 L 48 -248 M -30 -312 L -52 -312 M 30 -312 L 52 -312',
  // 护手与配重能量支路
  'M -24 -84 L -36 -86 M -60 -90 L -82 -106 M 24 -84 L 34 -84 M 54 -88 L 72 -100',
  'M -10 86 L -18 106 L -10 128 M 10 86 L 18 106 L 10 128'
].join(' ')

const swordGoldFiligreePath = [
  // 护手巴洛克藤卷、V 冠剑颈棱饰与中央棘梁包金
  'M -88 -108 Q -66 -104 -46 -116 M 74 -102 Q 56 -100 42 -114',
  'M -22 -114 L 0 -132 L 22 -114 M -14 -148 L 0 -116 L 14 -148',
  'M -11 -124 L -11 -532 M 11 -124 L 11 -532',
  // 中段护钩金人字纹与上刃卡环
  'M -42 -240 L -60 -246 L -58 -318 L -42 -334 M 42 -240 L 60 -246 L 58 -318 L 42 -334',
  'M -28 -396 L -12 -388 L 12 -388 L 28 -396 M -22 -468 L -10 -462 L 10 -462 L 22 -468',
  // 握柄交叉菱格金线与配重皇冠拱
  'M -9 4 L 9 -6 M -9 20 L 9 10 M -9 36 L 9 26 M -9 52 L 9 42',
  'M -24 88 Q 0 74 24 88 M -20 130 Q 0 144 20 130'
].join(' ')

const swordMicroRivetsPath = (() => {
  const pts: [number, number][] = []
  for (let i = 0; i < 10; i++) {
    const y = -136 - i * 38
    pts.push([-12.5, y], [12.5, y])
  }
  for (let i = 0; i < 5; i++) {
    const y = -138 - i * 18
    pts.push([-36, y], [36, y])
  }
  for (let i = 0; i < 5; i++) {
    const y = -248 - i * 18
    pts.push([-56, y], [56, y])
  }
  for (let i = 0; i < 6; i++) {
    const y = -236 - i * 26
    pts.push([-65, y], [65, y])
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 * Math.PI) / 180
    pts.push([Math.cos(a) * 23, -82 + Math.sin(a) * 23])
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 * Math.PI) / 180
    pts.push([Math.cos(a) * 20, -305 + Math.sin(a) * 20])
  }
  for (const [rx, ry] of [
    [-86, -104], [-72, -88], [-62, -74], [-34, -64], [34, -64], [60, -74], [70, -86], [76, -98],
    [-40, -18], [-44, 0], [-42, 34], [-36, 56],
    [-18, 86], [18, 86], [-22, 122], [22, 122], [-10, 150], [10, 150]
  ] as const) {
    pts.push([rx, ry])
  }
  return buildRivetPath(pts, 1.55)
})()

// 雷霆圣堂神盾程序化精密复合路径（盾牌局部坐标系，中心 1306, 612）
const shieldGearsPath = [
  buildGearRingPath(0, 0, 44, 52, 24),
  buildGearRingPath(0, 0, 22, 28, 12),
  buildGearRingPath(0, -214, 11, 15, 12),
  buildGearRingPath(0, 218, 11, 15, 12),
  buildGearRingPath(-66, -118, 8, 11, 10),
  buildGearRingPath(66, -118, 8, 11, 10),
  buildGearRingPath(-64, 118, 8, 11, 10),
  buildGearRingPath(64, 118, 8, 11, 10)
].join('')

const shieldIrisPath = Array.from({ length: 12 }, (_, i) => {
  const a0 = (i * 30 - 10) * (Math.PI / 180)
  const a1 = (i * 30 + 18) * (Math.PI / 180)
  const a2 = (i * 30 + 28) * (Math.PI / 180)
  const p = (ang: number, r: number) => `${(Math.cos(ang) * r).toFixed(1)} ${(Math.sin(ang) * r).toFixed(1)}`
  return `M ${p(a0, 17)} L ${p(a1, 35)} L ${p(a2, 21)} Z `
}).join('')

const shieldPanelLinesPath = [
  // 四象限装甲切缝与外翼分羽刻线
  'M -42 -236 L -84 -152 M 42 -236 L 84 -152 M -72 132 L -24 252 M 72 132 L 24 252',
  'M -52 -176 L -20 -184 M 52 -176 L 20 -184 M -46 176 L -18 184 M 46 176 L 18 184',
  'M -88 -54 L -52 -42 M 88 -54 L 52 -42 M -86 54 L -52 42 M 86 54 L 52 42',
  'M -122 -72 L -96 -72 M -120 42 L -96 42 M 136 -82 L 100 -82 M 134 18 L 100 18',
  'M -24 266 L 0 282 L 24 266 M -16 286 L 0 296 L 16 286'
].join(' ')

const shieldLouversAndCoilsPath = (() => {
  let d = ''
  // 6 组跨中央电浆导槽的双杠铜金特斯拉线圈桥
  for (const y of [-164, -132, -98, 98, 132, 164]) {
    d += `M -16 ${y} L 16 ${y} M -14 ${y - 4} L -14 ${y + 4} M 14 ${y - 4} L 14 ${y + 4} M -11 ${y - 3} L 11 ${y - 3} M -11 ${y + 3} L 11 ${y + 3} `
  }
  d += buildLouverRow(-64, -142, -32, -148, 0, 10, 5)
  d += buildLouverRow(32, -148, 64, -142, 0, 10, 5)
  d += buildLouverRow(-56, 102, -30, 106, 0, 9, 4)
  d += buildLouverRow(30, 106, 56, 102, 0, 9, 4)
  d += buildLouverRow(-116, -24, -100, -24, 0, 10, 5)
  d += buildLouverRow(104, -24, 124, -24, 0, 10, 5)
  return d
})()

const shieldCircuitRunesPath = [
  // 由中心玫瑰窗向外放射至四象限电容、上下圣物核及侧翼电极
  'M -38 -22 L -56 -56 L -66 -106 M 38 -22 L 56 -56 L 66 -106',
  'M -38 22 L -54 58 L -64 106 M 38 22 L 54 58 L 64 106',
  'M -76 -118 L -98 -118 L -116 -128 M 76 -118 L 106 -118 L 138 -142',
  'M -74 118 L -96 118 L -110 118 M 74 118 L 104 118 L 128 126',
  'M -18 -196 L -34 -240 L -42 -266 M 18 -196 L 34 -240 L 42 -266',
  'M -16 196 L -20 244 L 0 278 M 16 196 L 20 244 L 0 278'
].join(' ')

const shieldGoldFiligreePath = [
  // 哥特双尖券拱、皇冠藤卷与撞锚喙人字金饰
  'M -74 -152 Q -44 -202 0 -228 Q 44 -202 74 -152',
  'M -68 126 Q -38 176 0 202 Q 38 176 68 126',
  'M -92 -162 L -46 -250 L 0 -268 L 46 -250 L 92 -162',
  'M -80 144 L -28 274 L 0 296 L 28 274 L 80 144',
  'M -78 -34 Q -52 0 -78 34 M 78 -34 Q 52 0 78 34'
].join(' ')

const shieldMicroRivetsPath = (() => {
  const pts: [number, number][] = []
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180
    pts.push([Math.cos(a) * 57, Math.sin(a) * 57])
  }
  for (let i = 0; i < 9; i++) {
    const y = -138 + i * 32
    pts.push([-86, y], [86, y])
  }
  for (let i = 0; i < 6; i++) {
    const y = -124 + i * 44
    pts.push([-108, y], [116, y])
  }
  for (let i = 0; i < 5; i++) {
    pts.push([-64 + i * 32, -242], [-22 + i * 11, 256])
  }
  for (const [rx, ry] of [
    [-76, -158], [76, -158], [-64, 138], [64, 138],
    [-44, -76], [44, -76], [-44, 76], [44, 76],
    [-120, -104], [134, -120], [-112, 92], [126, 98]
  ] as const) {
    pts.push([rx, ry])
  }
  return buildRivetPath(pts, 1.55)
})()

const mechaGearsPath = [
  buildGearRingPath(960, 446, 44, 53, 24),
  buildGearRingPath(960, 446, 20, 26, 16),
  buildGearRingPath(758, 344, 18, 24, 14),
  buildGearRingPath(1162, 344, 18, 24, 14),
  buildGearRingPath(1212, 544, 15, 21, 12)
].join('')

const bodyPanelLinesPath = [
  'M 822 396 L 910 384 M 1098 396 L 1010 384 M 840 434 L 908 424 M 1080 434 L 1012 424 M 856 492 L 902 478 M 1064 492 L 1018 478',
  'M 868 370 L 848 528 M 1052 370 L 1072 528 M 884 522 L 928 536 M 1036 522 L 992 536',
  'M 692 332 L 796 322 M 672 396 L 788 380 M 734 308 L 718 424 M 764 306 L 748 422',
  'M 1228 332 L 1124 322 M 1248 396 L 1132 380 M 1186 308 L 1202 424 M 1156 306 L 1172 422',
  'M 838 684 L 928 696 M 828 714 L 926 728 M 1082 684 L 992 696 M 1092 714 L 994 728'
].join(' ')

const bodyGoldFiligreePath = [
  'M 912 346 L 936 314 L 984 314 L 1008 346',
  'M 826 376 L 908 368 L 916 398 M 1094 376 L 1012 368 L 1004 398',
  'M 838 474 L 898 504 M 1082 474 L 1022 504',
  'M 684 358 L 728 312 L 792 310 M 1236 358 L 1192 312 L 1128 310',
  'M 828 660 L 884 636 L 938 646 M 1092 660 L 1036 636 L 982 646',
  'M 944 646 L 960 774 L 976 646'
].join(' ')

const bodyLouversPath = [
  buildLouverRow(842, 408, 888, 398, 0, 6, 4),
  buildLouverRow(1078, 408, 1032, 398, 0, 6, 4),
  buildLouverRow(702, 376, 728, 372, 0, 8, 5),
  buildLouverRow(1218, 376, 1192, 372, 0, 8, 5),
  buildLouverRow(834, 718, 892, 726, 0, 7, 3),
  buildLouverRow(1086, 718, 1028, 726, 0, 7, 3)
].join(' ')

const mechaMicroRivetsPath = (() => {
  const pts: [number, number][] = []
  for (let i = 0; i < 16; i++) {
    const a = (i * 22.5) * (Math.PI / 180)
    pts.push([960 + Math.cos(a) * 58, 446 + Math.sin(a) * 58])
  }
  for (let i = 0; i < 6; i++) {
    pts.push([826 + i * 16, 366 - i * 1.6], [1094 - i * 16, 366 - i * 1.6])
    pts.push([694 + i * 18, 326 - i * 1.5], [1226 - i * 18, 326 - i * 1.5])
    pts.push([684 + i * 16, 444 - i * 2.2], [1236 - i * 16, 444 - i * 2.2])
  }
  for (let i = 0; i < 5; i++) {
    pts.push([836 + i * 20, 668 + i * 2.4], [1084 - i * 20, 668 + i * 2.4])
  }
  for (let i = 0; i < 6; i++) {
    pts.push([746, 306 + i * 16], [1174, 306 + i * 16])
  }
  return buildRivetPath(pts, 1.85)
})()

const gantryMicroRivetsPath = (() => {
  const pts: [number, number][] = []
  for (let i = 0; i < 12; i++) {
    pts.push([118, 120 + i * 76], [248, 120 + i * 76], [1672, 120 + i * 76], [1802, 120 + i * 76])
  }
  return buildRivetPath(pts, 1.85)
})()

const vaultTrussPath = (() => {
  let d = ''
  for (let i = 0; i < 7; i++) {
    const lx = 36 + i * 82
    const ly = 190 - i * 22
    const rx = 1884 - i * 82
    d += `M ${lx} ${ly} L ${lx + 42} -12 M ${lx + 42} -12 L ${lx + 82} ${ly - 22} `
    d += `M ${rx} ${ly} L ${rx - 42} -12 M ${rx - 42} -12 L ${rx - 82} ${ly - 22} `
  }
  d += 'M 192 104 V 214 M 448 54 V 142 M 1728 104 V 214 M 1472 54 V 142'
  return d
})()

const commandWindowMullionsPath = (() => {
  let d = ''
  for (const x of [36, 58, 80, 1840, 1862, 1884]) {
    d += `M ${x} 422 V 464 M ${x} 476 V 508 M ${x} 520 V 546 `
  }
  return d
})()

const [gantryTrussesPath, gantryHandrailsPath] = (() => {
  const tiers = [80, 184, 294, 412, 544, 656, 768, 888, 1004]
  let truss = ''
  let rail = ''
  for (const [xl, xr] of [[118, 248], [1672, 1802]] as const) {
    for (let i = 0; i < tiers.length - 1; i++) {
      const y0 = tiers[i]
      const y1 = tiers[i + 1]
      truss += `M ${xl} ${y0} L ${xr} ${y1} M ${xr} ${y0} L ${xl} ${y1} M ${xl} ${y1} L ${xr} ${y1} `
    }
    const ladderX = xl < 500 ? 142 : 1778
    for (let y = 96; y < 1040; y += 22) rail += `M ${ladderX} ${y} L ${ladderX + 12} ${y} `
  }
  for (const y of [294, 544, 768]) {
    rail += `M 76 ${y - 12} L 282 ${y - 12} M 1638 ${y - 12} L 1844 ${y - 12} `
    for (let x = 84; x <= 280; x += 24) rail += `M ${x} ${y - 12} L ${x} ${y} `
    for (let x = 1644; x <= 1840; x += 24) rail += `M ${x} ${y - 12} L ${x} ${y} `
  }
  return [truss, rail]
})()

const [deckGridPath, deckAmberRailsPath] = (() => {
  let grid = ''
  for (let i = 1; i <= 10; i++) {
    const t = i / 10
    const y = 860 + Math.pow(t, 1.38) * 230
    grid += `M -40 ${y.toFixed(1)} L 1960 ${y.toFixed(1)} `
  }
  for (let i = -10; i <= 10; i++) {
    const u = i / 10
    grid += `M ${(960 + u * 620).toFixed(1)} 860 L ${(960 + u * 1240).toFixed(1)} 1094 `
  }
  const amber =
    'M 640 860 L 380 1094 M 780 860 L 620 1094 M 1140 860 L 1300 1094 M 1280 860 L 1540 1094 '
  return [grid, amber]
})()

const floorCracksPath =
  'M 520 886 L 568 914 L 598 948 L 652 968 M 568 914 L 542 958 M 1396 888 L 1344 920 L 1312 956 L 1268 980 M 1344 920 L 1372 964 M 780 1018 L 832 998 L 876 1024 M 1146 1016 L 1092 994 L 1044 1026'

const [floorMandalaPath, floorMandalaClampsPath] = (() => {
  let star = ''
  let clamps = ''
  for (let i = 0; i < 8; i++) {
    const a = (i * 45) * (Math.PI / 180)
    star += `M ${(Math.cos(a) * 112).toFixed(1)} ${(Math.sin(a) * 28).toFixed(1)} L ${(Math.cos(a) * 340).toFixed(1)} ${(Math.sin(a) * 86).toFixed(1)} `
    const cx = Math.cos(a) * 314
    const cy = Math.sin(a) * 80
    clamps += `M ${(cx - 10).toFixed(1)} ${(cy - 4).toFixed(1)} h 20 v 8 h -20 Z `
  }
  return [star, clamps]
})()

const boardingCausewayPath = (() => {
  let d = ''
  for (const [x0, x1, y0, y1] of [[350, 412, 998, 1020], [426, 492, 972, 992], [508, 568, 948, 966], [582, 640, 930, 946]]) {
    d += `M ${x0} ${y0} L ${x1} ${y0} L ${x1 + 10} ${y1} L ${x0 + 10} ${y1} Z `
    d += `M ${1920 - x1} ${y0} L ${1920 - x0} ${y0} L ${1920 - x0 - 10} ${y1} L ${1920 - x1 - 10} ${y1} Z `
  }
  return d
})()

// ---------- 12 枚炽天使余烬光翼 ----------
interface WingFeatherDef {
  localX: number
  localY: number
  angleDeg: number
  length: number
  width: number
  phase: number
  primary: boolean
}

const WING_FEATHERS: readonly WingFeatherDef[] = [
  { localX: -222, localY: 294, angleDeg: -146, length: 340, width: 68, phase: 0.0, primary: true },
  { localX: -232, localY: 326, angleDeg: -162, length: 380, width: 72, phase: 0.7, primary: true },
  { localX: -236, localY: 360, angleDeg: -178, length: 350, width: 64, phase: 1.4, primary: true },
  { localX: -228, localY: 396, angleDeg: 164, length: 280, width: 56, phase: 2.1, primary: false },
  { localX: -214, localY: 432, angleDeg: 146, length: 220, width: 48, phase: 2.8, primary: false },
  { localX: -186, localY: 468, angleDeg: 126, length: 175, width: 42, phase: 3.5, primary: false }
]

const WING_FEATHER_CACHE = WING_FEATHERS.map((f) => {
  const [lxW, lyW] = upperToWorld(960 + f.localX, f.localY)
  const [rxW, ryW] = upperToWorld(960 - f.localX, f.localY)
  const baseRadL = (f.angleDeg * Math.PI) / 180
  return {
    lxW,
    lyW,
    rxW,
    ryW,
    baseRadL,
    length: f.length,
    width: f.width,
    phase: f.phase,
    primary: f.primary
  }
})

const DRAGOON_WORLD_POS: ReadonlyArray<readonly [number, number]> = [
  upperToWorld(306, 72),
  upperToWorld(456, 58),
  upperToWorld(608, 82),
  upperToWorld(212, 376),
  upperToWorld(1614, 72),
  upperToWorld(1464, 58),
  upperToWorld(1312, 82),
  upperToWorld(1708, 376)
]

// ---------- 43 处像素锁定 SVG 能量锚点（同步单膝跪地与反插巨剑姿态） ----------
interface EnergyAnchor {
  x: number
  y: number
  layer: 'far' | 'mid'
  haloIdx: number
  radius: number
  freq: number
  phase: number
  baseAlpha: number
  compactKeep: boolean
}

const [HEAD_CREST_X, HEAD_CREST_Y] = headToWorld(960, 152)
const [HEAD_CROWN_X, HEAD_CROWN_Y] = headToWorld(960, 240)
const [HEAD_EYE_LX, HEAD_EYE_LY] = headToWorld(943, 287)
const [HEAD_EYE_RX, HEAD_EYE_RY] = headToWorld(977, 287)
const [COLLAR_LX, COLLAR_LY] = upperToWorld(908, 352)
const [COLLAR_RX, COLLAR_RY] = upperToWorld(1012, 352)
const [THRUSTER_LX, THRUSTER_LY] = upperToWorld(779, 319)
const [THRUSTER_RX, THRUSTER_RY] = upperToWorld(1141, 319)
const [RAILGUN_MID_X, RAILGUN_MID_Y] = upperToWorld(1260, 224)
const [SPIRE_LX, SPIRE_LY] = upperToWorld(792, 68)
const [SPIRE_RX, SPIRE_RY] = upperToWorld(1128, 68)
const [WING_EMBER_LX, WING_EMBER_LY] = upperToWorld(562, 162)
const [WING_EMBER_RX, WING_EMBER_RY] = upperToWorld(1358, 162)
const SHIELD_LOCAL_CX = 1306
const SHIELD_LOCAL_CY = 612
const shieldToWorld = (lx: number, ly: number): readonly [number, number] =>
  upperToWorld(SHIELD_LOCAL_CX + lx, SHIELD_LOCAL_CY + ly)

const [SHIELD_CORE_X, SHIELD_CORE_Y] = shieldToWorld(0, 0)
const [SHIELD_TOP_X, SHIELD_TOP_Y] = shieldToWorld(0, -214)
const [SHIELD_BOT_X, SHIELD_BOT_Y] = shieldToWorld(0, 218)
const [SHIELD_HORN_URX, SHIELD_HORN_URY] = shieldToWorld(148, -152)
const [SHIELD_HORN_LRX, SHIELD_HORN_LRY] = shieldToWorld(136, 134)

const ENERGY_ANCHORS: readonly EnergyAnchor[] = [
  // 远景天体、倾覆战舰与火炬穹顶 (6, far)
  { x: 348, y: 170, layer: 'far', haloIdx: 1, radius: 56, freq: 1.4, phase: 0.4, baseAlpha: 0.62, compactKeep: true },
  { x: 1506, y: 184, layer: 'far', haloIdx: 1, radius: 28, freq: 2.1, phase: 1.0, baseAlpha: 0.66, compactKeep: false },
  { x: 1574, y: 184, layer: 'far', haloIdx: 4, radius: 34, freq: 1.9, phase: 2.0, baseAlpha: 0.62, compactKeep: false },
  { x: 492, y: 572, layer: 'far', haloIdx: 1, radius: 34, freq: 4.1, phase: 0.2, baseAlpha: 0.78, compactKeep: false },
  { x: 1632, y: 530, layer: 'far', haloIdx: 1, radius: 30, freq: 4.4, phase: 1.9, baseAlpha: 0.76, compactKeep: false },
  { x: 1364, y: 700, layer: 'far', haloIdx: 1, radius: 78, freq: 1.2, phase: 1.7, baseAlpha: 0.48, compactKeep: false },
  // 顶部吊装冠环与低首三层金冠 (5, mid) — 双眸与额晶保留氧化铜青
  { x: 960, y: 102, layer: 'mid', haloIdx: 4, radius: 32, freq: 1.8, phase: 0.2, baseAlpha: 0.66, compactKeep: false },
  { x: HEAD_CREST_X, y: HEAD_CREST_Y, layer: 'mid', haloIdx: 4, radius: 20, freq: 2.0, phase: 0.1, baseAlpha: 0.68, compactKeep: false },
  { x: HEAD_CROWN_X, y: HEAD_CROWN_Y, layer: 'mid', haloIdx: 3, radius: 24, freq: 2.2, phase: 0.3, baseAlpha: 0.78, compactKeep: true },
  { x: HEAD_EYE_LX, y: HEAD_EYE_LY, layer: 'mid', haloIdx: 3, radius: 18, freq: 2.8, phase: 1.1, baseAlpha: 0.92, compactKeep: true },
  { x: HEAD_EYE_RX, y: HEAD_EYE_RY, layer: 'mid', haloIdx: 3, radius: 18, freq: 2.8, phase: 1.4, baseAlpha: 0.92, compactKeep: true },
  // 胸腔核心（氧化铜青）与锁骨散热口 (3, mid)
  { x: CORE_X, y: CORE_Y, layer: 'mid', haloIdx: 3, radius: 78, freq: 1.9, phase: 0.0, baseAlpha: 0.86, compactKeep: true },
  { x: COLLAR_LX, y: COLLAR_LY, layer: 'mid', haloIdx: 1, radius: 22, freq: 2.1, phase: 0.8, baseAlpha: 0.64, compactKeep: false },
  { x: COLLAR_RX, y: COLLAR_RY, layer: 'mid', haloIdx: 1, radius: 22, freq: 2.1, phase: 1.6, baseAlpha: 0.64, compactKeep: false },
  // 双肩喷口、右肩电磁炮 (4, mid)
  { x: THRUSTER_LX, y: THRUSTER_LY, layer: 'mid', haloIdx: 1, radius: 28, freq: 2.5, phase: 2.2, baseAlpha: 0.66, compactKeep: false },
  { x: THRUSTER_RX, y: THRUSTER_RY, layer: 'mid', haloIdx: 1, radius: 28, freq: 2.5, phase: 2.8, baseAlpha: 0.66, compactKeep: false },
  { x: RAILGUN_MID_X, y: RAILGUN_MID_Y, layer: 'mid', haloIdx: 4, radius: 22, freq: 3.0, phase: 1.2, baseAlpha: 0.58, compactKeep: false },
  { x: RAILGUN_MUZZLE_X, y: RAILGUN_MUZZLE_Y, layer: 'mid', haloIdx: 4, radius: 38, freq: 3.2, phase: 0.5, baseAlpha: 0.76, compactKeep: true },
  // 背顶传感尖塔与翼内余烬点 (4, mid)
  { x: SPIRE_LX, y: SPIRE_LY, layer: 'mid', haloIdx: 4, radius: 20, freq: 1.6, phase: 0.4, baseAlpha: 0.66, compactKeep: false },
  { x: SPIRE_RX, y: SPIRE_RY, layer: 'mid', haloIdx: 4, radius: 20, freq: 1.6, phase: 2.0, baseAlpha: 0.66, compactKeep: false },
  { x: WING_EMBER_LX, y: WING_EMBER_LY, layer: 'mid', haloIdx: 1, radius: 28, freq: 2.0, phase: 1.3, baseAlpha: 0.54, compactKeep: false },
  { x: WING_EMBER_RX, y: WING_EMBER_RY, layer: 'mid', haloIdx: 1, radius: 28, freq: 2.0, phase: 2.9, baseAlpha: 0.54, compactKeep: false },
  // 8 枚悬浮 DRAGOON 翼炮 (8, mid)
  { x: DRAGOON_WORLD_POS[0][0], y: DRAGOON_WORLD_POS[0][1], layer: 'mid', haloIdx: 4, radius: 22, freq: 2.4, phase: 0.2, baseAlpha: 0.7, compactKeep: false },
  { x: DRAGOON_WORLD_POS[1][0], y: DRAGOON_WORLD_POS[1][1], layer: 'mid', haloIdx: 1, radius: 20, freq: 2.6, phase: 1.0, baseAlpha: 0.68, compactKeep: false },
  { x: DRAGOON_WORLD_POS[2][0], y: DRAGOON_WORLD_POS[2][1], layer: 'mid', haloIdx: 4, radius: 20, freq: 2.2, phase: 1.9, baseAlpha: 0.66, compactKeep: false },
  { x: DRAGOON_WORLD_POS[3][0], y: DRAGOON_WORLD_POS[3][1], layer: 'mid', haloIdx: 1, radius: 22, freq: 2.5, phase: 2.7, baseAlpha: 0.68, compactKeep: false },
  { x: DRAGOON_WORLD_POS[4][0], y: DRAGOON_WORLD_POS[4][1], layer: 'mid', haloIdx: 4, radius: 22, freq: 2.4, phase: 3.2, baseAlpha: 0.7, compactKeep: false },
  { x: DRAGOON_WORLD_POS[5][0], y: DRAGOON_WORLD_POS[5][1], layer: 'mid', haloIdx: 1, radius: 20, freq: 2.6, phase: 4.0, baseAlpha: 0.68, compactKeep: false },
  { x: DRAGOON_WORLD_POS[6][0], y: DRAGOON_WORLD_POS[6][1], layer: 'mid', haloIdx: 4, radius: 20, freq: 2.2, phase: 4.9, baseAlpha: 0.66, compactKeep: false },
  { x: DRAGOON_WORLD_POS[7][0], y: DRAGOON_WORLD_POS[7][1], layer: 'mid', haloIdx: 1, radius: 22, freq: 2.5, phase: 5.5, baseAlpha: 0.68, compactKeep: false },
  // 雷霆炽天使电光巨剑：护手核、剑身超载核、插地裂口爆光、双弧角、高举配重晶核 (6, mid) & 圣堂盾心 (1, mid)
  { x: SWORD_GUARD_X, y: SWORD_GUARD_Y, layer: 'mid', haloIdx: 3, radius: 46, freq: 2.6, phase: 0.4, baseAlpha: 0.88, compactKeep: true },
  { x: SWORD_CORE_X, y: SWORD_CORE_Y, layer: 'mid', haloIdx: 3, radius: 44, freq: 3.1, phase: 1.5, baseAlpha: 0.84, compactKeep: true },
  { x: SWORD_IMPACT_X, y: SWORD_IMPACT_Y, layer: 'mid', haloIdx: 3, radius: 48, freq: 4.2, phase: 2.7, baseAlpha: 0.9, compactKeep: true },
  { x: SWORD_HORN_LX, y: SWORD_HORN_LY, layer: 'mid', haloIdx: 4, radius: 24, freq: 4.5, phase: 0.9, baseAlpha: 0.72, compactKeep: false },
  { x: SWORD_HORN_RX, y: SWORD_HORN_RY, layer: 'mid', haloIdx: 4, radius: 24, freq: 4.5, phase: 2.3, baseAlpha: 0.72, compactKeep: false },
  { x: SWORD_POMMEL_X, y: SWORD_POMMEL_Y, layer: 'mid', haloIdx: 3, radius: 28, freq: 2.4, phase: 3.6, baseAlpha: 0.76, compactKeep: false },
  { x: SHIELD_CORE_X, y: SHIELD_CORE_Y, layer: 'mid', haloIdx: 3, radius: 62, freq: 1.8, phase: 3.2, baseAlpha: 0.88, compactKeep: true },
  { x: SHIELD_TOP_X, y: SHIELD_TOP_Y, layer: 'mid', haloIdx: 3, radius: 28, freq: 3.1, phase: 0.8, baseAlpha: 0.78, compactKeep: false },
  { x: SHIELD_BOT_X, y: SHIELD_BOT_Y, layer: 'mid', haloIdx: 3, radius: 28, freq: 2.9, phase: 2.4, baseAlpha: 0.78, compactKeep: false },
  { x: SHIELD_HORN_URX, y: SHIELD_HORN_URY, layer: 'mid', haloIdx: 4, radius: 22, freq: 4.4, phase: 1.2, baseAlpha: 0.72, compactKeep: false },
  { x: SHIELD_HORN_LRX, y: SHIELD_HORN_LRY, layer: 'mid', haloIdx: 4, radius: 22, freq: 4.4, phase: 3.1, baseAlpha: 0.72, compactKeep: false },
  // 前景烈焰火盆光晕、控制室暖光与航空信标 (6, mid)
  { x: 264, y: 792, layer: 'mid', haloIdx: 1, radius: 74, freq: 3.4, phase: 0.5, baseAlpha: 0.76, compactKeep: true },
  { x: 1656, y: 792, layer: 'mid', haloIdx: 1, radius: 74, freq: 3.4, phase: 2.8, baseAlpha: 0.76, compactKeep: true },
  { x: 58, y: 444, layer: 'mid', haloIdx: 4, radius: 52, freq: 1.1, phase: 0.8, baseAlpha: 0.48, compactKeep: false },
  { x: 1862, y: 444, layer: 'mid', haloIdx: 4, radius: 52, freq: 1.1, phase: 2.2, baseAlpha: 0.48, compactKeep: false },
  { x: 256, y: 76, layer: 'mid', haloIdx: 2, radius: 38, freq: 1.35, phase: 0.0, baseAlpha: 0.88, compactKeep: true },
  { x: 1664, y: 76, layer: 'mid', haloIdx: 2, radius: 38, freq: 1.35, phase: 3.14, baseAlpha: 0.88, compactKeep: true }
]

const FLAME_ANCHORS = [
  { x: 264, y: 804, layer: 'mid', scale: 1.28, phase: 0.0 },
  { x: 1656, y: 804, layer: 'mid', scale: 1.24, phase: 1.9 },
  { x: 492, y: 576, layer: 'far', scale: 0.82, phase: 0.7 },
  { x: 1632, y: 534, layer: 'far', scale: 0.76, phase: 2.4 }
] as const

const ARC_ORIGINS = [
  { x: 376, y: 424, tint: '#ffd28a' },
  { x: 1544, y: 424, tint: '#ffd28a' },
  { x: 324, y: 488, tint: '#ff964d' }
] as const

const SMOKE_ORIGINS = [
  { x: 196, y: 242, layer: 'mid', dir: 1, scale: 1.0 },
  { x: 1724, y: 242, layer: 'mid', dir: 0.65, scale: 0.92 },
  { x: 492, y: 562, layer: 'far', dir: 1.2, scale: 0.88 },
  { x: 1632, y: 522, layer: 'far', dir: 1.0, scale: 0.82 },
  { x: 1446, y: 162, layer: 'far', dir: -1.1, scale: 0.7 }
] as const

// ---------- Canvas 精灵与零分配粒子池 ----------
interface ViewportMetrics {
  width: number
  height: number
  dpr: number
  isCompact: boolean
}

interface ReentryMeteor {
  active: boolean
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  length: number
  cooldown: number
}

interface ArcPoint {
  x: number
  y: number
}

interface PlasmaArc {
  active: boolean
  originIdx: number
  age: number
  life: number
  cooldown: number
  points: ArcPoint[]
}

interface SwordLightningArc {
  active: boolean
  age: number
  life: number
  cooldown: number
  slotKind: 0 | 1 | 2 | 3
  tint: string
  coreTint: string
  points: ArcPoint[]
}

interface ShieldLightningArc {
  active: boolean
  age: number
  life: number
  cooldown: number
  slotKind: 0 | 1 | 2
  tint: string
  coreTint: string
  points: ArcPoint[]
}

interface SmokePuff {
  originIdx: number
  xOff: number
  yOff: number
  vx: number
  vy: number
  radius: number
  maxRadius: number
  age: number
  life: number
  seed: number
}

interface SandStreak {
  x: number
  yRatio: number
  length: number
  height: number
  speed: number
  alpha: number
  phase: number
}

interface DustMote {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  phase: number
  haloIdx: number
}

interface Ember {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  age: number
  life: number
  phase: number
}

interface AshShard {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  rotSpeed: number
  tumblePhase: number
  tumbleSpeed: number
  spriteIdx: number
  alpha: number
}

interface SunsetBird {
  u: number
  v: number
  speed: number
  scale: number
  flapSpeed: number
  phase: number
  bobAmp: number
}

const metrics: ViewportMetrics = {
  width: 1280,
  height: 800,
  dpr: 1,
  isCompact: false
}

let frameScale = 1
let frameOriginX = 0
let frameOriginY = 0
let farShiftX = 0
let farShiftY = 0
let midShiftX = 0
let midShiftY = 0

let mainCtx: CanvasRenderingContext2D | null = null
let duskVeilCanvas: HTMLCanvasElement | null = null
let haloSprites: HTMLCanvasElement[] = []
let sparkleSprites: HTMLCanvasElement[] = []
let beamSprites: HTMLCanvasElement[] = []
let reactorRingSprites: HTMLCanvasElement[] = []
let wingFeatherSprite: HTMLCanvasElement | null = null
let smokeSprite: HTMLCanvasElement | null = null
let sandStreakSprite: HTMLCanvasElement | null = null
let shardSprites: HTMLCanvasElement[] = []
let birdSprites: HTMLCanvasElement[] = []
let turbineRotorSprite: HTMLCanvasElement | null = null
let flameSprite: HTMLCanvasElement | null = null
let waterRippleSprite: HTMLCanvasElement | null = null
let swordBladeAuraSprite: HTMLCanvasElement | null = null
let shieldFieldAuraSprite: HTMLCanvasElement | null = null

const meteors: ReentryMeteor[] = Array.from({ length: METEOR_SLOTS }, (_, i) => ({
  active: false,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  age: 0,
  life: 1,
  length: 140,
  cooldown: 2.2 + i * 4.5
}))

const plasmaArcs: PlasmaArc[] = Array.from({ length: ARC_SLOTS }, (_, i) => ({
  active: false,
  originIdx: i,
  age: 0,
  life: 0.22,
  cooldown: 1.6 + i * 2.1,
  points: Array.from({ length: ARC_POINTS }, () => ({ x: 0, y: 0 }))
}))

const swordArcs: SwordLightningArc[] = Array.from({ length: SWORD_ARC_SLOTS }, (_, i) => ({
  active: false,
  age: 0,
  life: 0.16,
  cooldown: 0.16 + i * 0.12,
  slotKind: i as 0 | 1 | 2 | 3,
  tint: i === 3 ? '#ffcf78' : i === 1 ? '#86fcff' : '#5cf5e8',
  coreTint: i === 3 ? '#ffe8a8' : '#b8ffff',
  points: Array.from({ length: SWORD_ARC_POINTS }, () => ({ x: 0, y: 0 }))
}))

const shieldArcs: ShieldLightningArc[] = Array.from({ length: SHIELD_ARC_SLOTS }, (_, i) => ({
  active: false,
  age: 0,
  life: 0.16,
  cooldown: 0.2 + i * 0.18,
  slotKind: i as 0 | 1 | 2,
  tint: i === 2 ? '#ffd980' : i === 1 ? '#86fcff' : '#5cf5e8',
  coreTint: i === 2 ? '#fff2cc' : '#c8ffff',
  points: Array.from({ length: SHIELD_ARC_POINTS }, () => ({ x: 0, y: 0 }))
}))

let smokePuffs: SmokePuff[] = []
let sandStreaks: SandStreak[] = []
let dustMotes: DustMote[] = []
let embers: Ember[] = []
let ashShards: AshShard[] = []
let sunsetBirds: SunsetBird[] = []

let targetPx = 0
let targetPy = 0
let currentPx = 0
let currentPy = 0
let lastWrittenPx = 999
let lastWrittenPy = 999
let currentMotionFactor = 1.0
let haloOuterSpin = 0
let midFieldSpin = 0
let reactorInnerSpin = 0
let turbineSpin = 0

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

const buildGrainDataUrl = (): string => {
  const size = 128
  const offscreen = document.createElement('canvas')
  offscreen.width = size
  offscreen.height = size
  const ctx = offscreen.getContext('2d')
  if (!ctx) return ''

  const img = ctx.createImageData(size, size)
  const data = img.data
  for (let i = 0; i < data.length; i += 4) {
    const v = 114 + Math.floor((Math.random() - 0.5) * 86)
    data[i] = v
    data[i + 1] = v
    data[i + 2] = v
    data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  return offscreen.toDataURL('image/png')
}

const buildReactorRingSprite = (size: number, kind: 0 | 1 | 2): HTMLCanvasElement => {
  const half = size / 2
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) return c

  ctx.translate(half, half)
  const rng = createRng(kind === 0 ? 99123 : kind === 1 ? 66311 : 44567)

  if (kind === 0) {
    const segments = 16
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2 + 0.06
      const span = ((Math.PI * 2) / segments) * (0.34 + rng() * 0.42)
      ctx.beginPath()
      ctx.arc(0, 0, half * 0.89, a0, a0 + span)
      ctx.strokeStyle = i % 4 === 0 ? 'rgba(255, 134, 62, 0.62)' : 'rgba(255, 212, 128, 0.62)'
      ctx.lineWidth = i % 2 === 0 ? 2.6 : 1.4
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.arc(0, 0, half * 0.79, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(255, 146, 68, 0.34)'
    ctx.lineWidth = 1.4
    ctx.stroke()

    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2
      const r0 = i % 4 === 0 ? half * 0.81 : half * 0.85
      ctx.beginPath()
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0)
      ctx.lineTo(Math.cos(a) * half * 0.94, Math.sin(a) * half * 0.94)
      ctx.strokeStyle = i % 4 === 0 ? 'rgba(255, 236, 184, 0.72)' : 'rgba(232, 168, 76, 0.38)'
      ctx.lineWidth = i % 4 === 0 ? 2 : 1
      ctx.stroke()
    }
  } else if (kind === 1) {
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = (i * 60 - 90) * (Math.PI / 180)
      const x = Math.cos(a) * half * 0.86
      const y = Math.sin(a) * half * 0.86
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.strokeStyle = 'rgba(232, 168, 76, 0.56)'
    ctx.lineWidth = 2.2
    ctx.stroke()

    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = (i * 60 - 60) * (Math.PI / 180)
      const x = Math.cos(a) * half * 0.72
      const y = Math.sin(a) * half * 0.72
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.strokeStyle = 'rgba(62, 201, 188, 0.44)'
    ctx.lineWidth = 1.4
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(0, 0, half * 0.58, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(255, 198, 118, 0.36)'
    ctx.setLineDash([12, 8])
    ctx.lineWidth = 1.6
    ctx.stroke()
    ctx.setLineDash([])
  } else {
    const glow = ctx.createRadialGradient(0, 0, half * 0.14, 0, 0, half * 0.92)
    glow.addColorStop(0, 'rgba(234, 255, 252, 0.46)')
    glow.addColorStop(0.45, 'rgba(62, 201, 188, 0.42)')
    glow.addColorStop(0.76, 'rgba(17, 94, 89, 0.2)')
    glow.addColorStop(1, 'rgba(17, 94, 89, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(0, 0, half * 0.92, 0, Math.PI * 2)
    ctx.fill()

    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2 + 0.1
      ctx.beginPath()
      ctx.arc(0, 0, half * 0.62, a0, a0 + 0.62)
      ctx.strokeStyle = 'rgba(234, 255, 252, 0.88)'
      ctx.lineWidth = 4
      ctx.lineCap = 'round'
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(0, 0, half * 0.8, a0 - 0.18, a0 + 0.38)
      ctx.strokeStyle = 'rgba(62, 201, 188, 0.72)'
      ctx.lineWidth = 2.2
      ctx.stroke()
    }
  }

  return c
}

// 炽天使余烬光翼（象牙金羽轴 -> 熔橙夕红 -> 淡金余烬羽尖）
const buildWingFeatherSprite = (): HTMLCanvasElement => {
  const w = 220
  const h = 64
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return c

  const grad = ctx.createLinearGradient(0, h / 2, w, h / 2)
  grad.addColorStop(0, 'rgba(255, 248, 214, 0.9)')
  grad.addColorStop(0.24, 'rgba(255, 174, 78, 0.68)')
  grad.addColorStop(0.58, 'rgba(232, 84, 34, 0.42)')
  grad.addColorStop(0.84, 'rgba(255, 202, 122, 0.3)')
  grad.addColorStop(1, 'rgba(255, 148, 72, 0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.moveTo(0, h * 0.5)
  ctx.quadraticCurveTo(w * 0.32, h * 0.02, w, h * 0.5)
  ctx.quadraticCurveTo(w * 0.32, h * 0.98, 0, h * 0.5)
  ctx.closePath()
  ctx.fill()

  const spineGrad = ctx.createLinearGradient(0, h / 2, w * 0.92, h / 2)
  spineGrad.addColorStop(0, 'rgba(255, 255, 242, 0.96)')
  spineGrad.addColorStop(0.48, 'rgba(255, 224, 148, 0.74)')
  spineGrad.addColorStop(0.84, 'rgba(255, 152, 76, 0.42)')
  spineGrad.addColorStop(1, 'rgba(255, 118, 52, 0)')
  ctx.fillStyle = spineGrad
  ctx.beginPath()
  ctx.moveTo(0, h * 0.5 - 2.6)
  ctx.lineTo(w * 0.9, h * 0.5)
  ctx.lineTo(0, h * 0.5 + 2.6)
  ctx.closePath()
  ctx.fill()

  ctx.globalCompositeOperation = 'destination-in'
  const vMask = ctx.createLinearGradient(0, 0, 0, h)
  vMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
  vMask.addColorStop(0.24, 'rgba(0, 0, 0, 0.86)')
  vMask.addColorStop(0.5, 'rgba(0, 0, 0, 1)')
  vMask.addColorStop(0.76, 'rgba(0, 0, 0, 0.86)')
  vMask.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = vMask
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
  return c
}

// 4 帧拍翼黄昏飞鸟剪影精灵 (28x16)
const buildBirdSprites = (): HTMLCanvasElement[] => {
  const wingAngles = [-6.5, -2.5, 2.5, 6.2]
  return wingAngles.map((wy) => {
    const c = document.createElement('canvas')
    c.width = 28
    c.height = 16
    const ctx = c.getContext('2d')
    if (ctx) {
      ctx.strokeStyle = '#140809'
      ctx.lineWidth = 2.1
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(2, 8 + wy)
      ctx.quadraticCurveTo(9, 8 + wy * 0.35 - 2, 14, 8)
      ctx.quadraticCurveTo(19, 8 + wy * 0.35 - 2, 26, 8 + wy)
      ctx.stroke()
    }
    return c
  })
}

// 残缺三叶荒漠风车风轮精灵 (144x144，一叶参差折断)
const buildTurbineRotorSprite = (): HTMLCanvasElement => {
  const size = 144
  const half = size / 2
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) return c

  ctx.translate(half, half)
  ctx.fillStyle = '#1d0e0e'
  ctx.strokeStyle = '#e8a84c'
  ctx.lineWidth = 0.9

  // 叶片 1（完整）
  ctx.beginPath()
  ctx.moveTo(-2, -4)
  ctx.lineTo(-4, -64)
  ctx.lineTo(1, -66)
  ctx.lineTo(3, -4)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // 叶片 2（完整，120°）
  ctx.save()
  ctx.rotate((120 * Math.PI) / 180)
  ctx.beginPath()
  ctx.moveTo(-2, -4)
  ctx.lineTo(-4, -62)
  ctx.lineTo(1, -64)
  ctx.lineTo(3, -4)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()

  // 叶片 3（锯齿折断残叶，240°）
  ctx.save()
  ctx.rotate((240 * Math.PI) / 180)
  ctx.beginPath()
  ctx.moveTo(-2, -4)
  ctx.lineTo(-3.5, -28)
  ctx.lineTo(0, -24)
  ctx.lineTo(2.5, -30)
  ctx.lineTo(3, -4)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()

  ctx.fillStyle = '#2d1614'
  ctx.beginPath()
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  return c
}

// 烈焰火盆 / 炼油火炬火焰精灵 (48x72)
const buildFlameSprite = (): HTMLCanvasElement => {
  const w = 48
  const h = 72
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return c

  const grad = ctx.createRadialGradient(w * 0.5, h * 0.72, 2, w * 0.5, h * 0.5, h * 0.48)
  grad.addColorStop(0, 'rgba(255, 252, 224, 0.98)')
  grad.addColorStop(0.26, 'rgba(255, 206, 86, 0.88)')
  grad.addColorStop(0.58, 'rgba(255, 96, 30, 0.62)')
  grad.addColorStop(1, 'rgba(184, 34, 14, 0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.moveTo(w * 0.5, 2)
  ctx.quadraticCurveTo(w * 0.92, h * 0.44, w * 0.74, h * 0.86)
  ctx.quadraticCurveTo(w * 0.5, h, w * 0.26, h * 0.86)
  ctx.quadraticCurveTo(w * 0.08, h * 0.44, w * 0.5, 2)
  ctx.closePath()
  ctx.fill()
  return c
}

// 浅水镜面落日碎金波纹精灵 (180x16)
const buildWaterRippleSprite = (): HTMLCanvasElement => {
  const w = 180
  const h = 16
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return c

  const grad = ctx.createLinearGradient(0, h / 2, w, h / 2)
  grad.addColorStop(0, 'rgba(255, 168, 86, 0)')
  grad.addColorStop(0.32, 'rgba(255, 204, 118, 0.64)')
  grad.addColorStop(0.5, 'rgba(255, 244, 198, 0.88)')
  grad.addColorStop(0.68, 'rgba(255, 148, 68, 0.58)')
  grad.addColorStop(1, 'rgba(255, 108, 44, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, h * 0.35, w, h * 0.3)
  return c
}

// 巨剑电浆剑身柔光辉晕离线精灵 (160x540)
const buildSwordBladeAuraSprite = (): HTMLCanvasElement => {
  const w = 160
  const h = 540
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return c

  const cx = w * 0.5
  const outerGrad = ctx.createLinearGradient(cx, 12, cx, h - 18)
  outerGrad.addColorStop(0, 'rgba(224, 255, 255, 0.38)')
  outerGrad.addColorStop(0.18, 'rgba(92, 245, 232, 0.34)')
  outerGrad.addColorStop(0.55, 'rgba(62, 201, 188, 0.34)')
  outerGrad.addColorStop(0.86, 'rgba(42, 178, 170, 0.24)')
  outerGrad.addColorStop(1, 'rgba(255, 158, 77, 0.14)')
  ctx.fillStyle = outerGrad
  ctx.beginPath()
  ctx.moveTo(cx, 10)
  ctx.quadraticCurveTo(w * 0.9, h * 0.36, w * 0.96, h * 0.62)
  ctx.quadraticCurveTo(w * 0.88, h * 0.88, cx, h - 6)
  ctx.quadraticCurveTo(w * 0.12, h * 0.88, w * 0.04, h * 0.62)
  ctx.quadraticCurveTo(w * 0.1, h * 0.36, cx, 10)
  ctx.closePath()
  ctx.fill()

  const midGrad = ctx.createLinearGradient(cx, 16, cx, h - 30)
  midGrad.addColorStop(0, 'rgba(255, 255, 255, 0.56)')
  midGrad.addColorStop(0.28, 'rgba(126, 252, 255, 0.46)')
  midGrad.addColorStop(0.7, 'rgba(74, 224, 210, 0.36)')
  midGrad.addColorStop(1, 'rgba(255, 174, 96, 0.08)')
  ctx.fillStyle = midGrad
  ctx.beginPath()
  ctx.moveTo(cx, 16)
  ctx.quadraticCurveTo(w * 0.72, h * 0.36, w * 0.74, h * 0.64)
  ctx.quadraticCurveTo(w * 0.68, h * 0.88, cx, h - 18)
  ctx.quadraticCurveTo(w * 0.32, h * 0.88, w * 0.26, h * 0.64)
  ctx.quadraticCurveTo(w * 0.28, h * 0.36, cx, 16)
  ctx.closePath()
  ctx.fill()

  const coreGrad = ctx.createLinearGradient(cx, 24, cx, h - 36)
  coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.78)')
  coreGrad.addColorStop(0.32, 'rgba(240, 255, 255, 0.72)')
  coreGrad.addColorStop(0.8, 'rgba(120, 248, 240, 0.38)')
  coreGrad.addColorStop(1, 'rgba(120, 248, 240, 0)')
  ctx.fillStyle = coreGrad
  ctx.beginPath()
  ctx.moveTo(cx, 24)
  ctx.lineTo(cx + 12, h * 0.56)
  ctx.lineTo(cx + 10, h - 38)
  ctx.lineTo(cx - 10, h - 38)
  ctx.lineTo(cx - 12, h * 0.56)
  ctx.closePath()
  ctx.fill()

  ctx.globalCompositeOperation = 'destination-in'
  const vMask = ctx.createLinearGradient(0, 0, 0, h)
  vMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
  vMask.addColorStop(0.08, 'rgba(0, 0, 0, 0.92)')
  vMask.addColorStop(0.84, 'rgba(0, 0, 0, 0.95)')
  vMask.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = vMask
  ctx.fillRect(0, 0, w, h)

  const hMask = ctx.createLinearGradient(0, 0, w, 0)
  hMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
  hMask.addColorStop(0.18, 'rgba(0, 0, 0, 0.72)')
  hMask.addColorStop(0.5, 'rgba(0, 0, 0, 1)')
  hMask.addColorStop(0.82, 'rgba(0, 0, 0, 0.72)')
  hMask.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = hMask
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
  return c
}

// 巨剑局部坐标电弧原地生成（零数组/对象分配，随视差 100% 锁定剑身）
const seedSwordArc = (arc: SwordLightningArc) => {
  let x0 = 0
  let y0 = 0
  let x1 = 0
  let y1 = 0
  let jitterX = 12
  let jitterY = 8

  if (arc.slotKind === 0) {
    y0 = -135 - Math.random() * 90
    y1 = -355 - Math.random() * 70
    x0 = -48 - Math.random() * 16
    x1 = -20 - Math.random() * 18
    jitterX = 18
    jitterY = 7
    arc.tint = '#5cf5e8'
    arc.coreTint = '#b8ffff'
  } else if (arc.slotKind === 1) {
    y0 = -135 - Math.random() * 90
    y1 = -355 - Math.random() * 70
    x0 = 48 + Math.random() * 16
    x1 = 20 + Math.random() * 18
    jitterX = 18
    jitterY = 7
    arc.tint = '#86fcff'
    arc.coreTint = '#d8ffff'
  } else if (arc.slotKind === 2) {
    const rightSide = Math.random() > 0.5
    x0 = rightSide ? 80 : -94
    y0 = rightSide ? -114 : -124
    x1 = rightSide ? 62 : -62
    y1 = -295 + (Math.random() - 0.5) * 32
    jitterX = 18
    jitterY = 12
    const warm = Math.random() > 0.58
    arc.tint = warm ? '#ffd980' : '#9efcff'
    arc.coreTint = warm ? '#fff2cc' : '#e0ffff'
  } else {
    const targetMode = Math.random()
    x0 = (Math.random() - 0.5) * 8
    y0 = -82
    x1 = (Math.random() - 0.5) * 10
    y1 = targetMode < 0.34 ? 108 : targetMode < 0.68 ? -305 : -418
    jitterX = targetMode < 0.34 ? 14 : 16
    jitterY = 8
    arc.tint = '#ffcf78'
    arc.coreTint = '#fff0c8'
  }

  const pts = arc.points
  const lastIdx = SWORD_ARC_POINTS - 1
  pts[0].x = x0
  pts[0].y = y0
  pts[lastIdx].x = x1
  pts[lastIdx].y = y1

  for (let k = 1; k < lastIdx; k++) {
    const t = k / lastIdx
    const env = Math.sin(t * Math.PI)
    pts[k].x = x0 + (x1 - x0) * t + (Math.random() - 0.5) * 2 * jitterX * (0.45 + env * 0.55)
    pts[k].y = y0 + (y1 - y0) * t + (Math.random() - 0.5) * 2 * jitterY * env
  }
  arc.active = true
  arc.age = 0
  arc.life = 0.1 + Math.random() * 0.12
}

// 圣堂神盾六边形 I-Field 雷霆辉晕离线精灵 (240x480)
const buildShieldFieldAuraSprite = (): HTMLCanvasElement => {
  const w = 240
  const h = 480
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return c

  const cx = w * 0.5
  const cy = h * 0.5
  const outerGrad = ctx.createRadialGradient(cx, cy, 24, cx, cy, 195)
  outerGrad.addColorStop(0, 'rgba(196, 255, 252, 0.44)')
  outerGrad.addColorStop(0.45, 'rgba(62, 201, 188, 0.3)')
  outerGrad.addColorStop(0.84, 'rgba(42, 168, 164, 0.14)')
  outerGrad.addColorStop(1, 'rgba(42, 168, 164, 0)')
  ctx.fillStyle = outerGrad
  ctx.beginPath()
  ctx.moveTo(cx, 12)
  ctx.lineTo(w - 14, h * 0.24)
  ctx.lineTo(w - 18, h * 0.72)
  ctx.lineTo(cx, h - 14)
  ctx.lineTo(18, h * 0.72)
  ctx.lineTo(14, h * 0.24)
  ctx.closePath()
  ctx.fill()

  const midGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 128)
  midGrad.addColorStop(0, 'rgba(232, 255, 255, 0.62)')
  midGrad.addColorStop(0.42, 'rgba(126, 252, 255, 0.44)')
  midGrad.addColorStop(0.82, 'rgba(62, 201, 188, 0.14)')
  midGrad.addColorStop(1, 'rgba(62, 201, 188, 0)')
  ctx.fillStyle = midGrad
  ctx.fillRect(0, 0, w, h)

  ctx.globalCompositeOperation = 'destination-in'
  const vMask = ctx.createLinearGradient(0, 0, 0, h)
  vMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
  vMask.addColorStop(0.12, 'rgba(0, 0, 0, 0.9)')
  vMask.addColorStop(0.88, 'rgba(0, 0, 0, 0.9)')
  vMask.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = vMask
  ctx.fillRect(0, 0, w, h)

  const hMask = ctx.createLinearGradient(0, 0, w, 0)
  hMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
  hMask.addColorStop(0.16, 'rgba(0, 0, 0, 0.85)')
  hMask.addColorStop(0.5, 'rgba(0, 0, 0, 1)')
  hMask.addColorStop(0.84, 'rgba(0, 0, 0, 0.85)')
  hMask.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = hMask
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
  return c
}

// 圣堂神盾局部坐标电弧原地生成（零运行期分配，随上身倾斜与视差锁定盾面）
const SHIELD_HORN_POINTS: ReadonlyArray<readonly [number, number]> = [
  [-124, -138],
  [148, -152],
  [-118, 126],
  [136, 134]
]

const seedShieldArc = (arc: ShieldLightningArc) => {
  let x0 = 0
  let y0 = 0
  let x1 = 0
  let y1 = 0
  let jitterX = 16
  let jitterY = 12

  if (arc.slotKind === 0) {
    const horn = SHIELD_HORN_POINTS[Math.floor(Math.random() * SHIELD_HORN_POINTS.length)]
    x0 = 0
    y0 = 0
    x1 = horn[0]
    y1 = horn[1]
    jitterX = 18
    jitterY = 14
    arc.tint = '#5cf5e8'
    arc.coreTint = '#c8ffff'
  } else if (arc.slotKind === 1) {
    const rightSide = Math.random() > 0.35
    x0 = rightSide ? 148 : -124
    y0 = rightSide ? -152 : -138
    x1 = rightSide ? 136 : -118
    y1 = rightSide ? 134 : 126
    jitterX = 18
    jitterY = 9
    arc.tint = '#86fcff'
    arc.coreTint = '#e0ffff'
  } else {
    const downward = Math.random() > 0.56
    const crownX = Math.random() > 0.5 ? 42 : -42
    x0 = downward ? 0 : crownX
    y0 = downward ? 0 : -274
    x1 = 0
    y1 = downward ? 218 : -214
    jitterX = 14
    jitterY = 8
    const warm = Math.random() > 0.45
    arc.tint = warm ? '#ffd980' : '#9efcff'
    arc.coreTint = warm ? '#fff2cc' : '#e0ffff'
  }

  const pts = arc.points
  const lastIdx = SHIELD_ARC_POINTS - 1
  pts[0].x = x0
  pts[0].y = y0
  pts[lastIdx].x = x1
  pts[lastIdx].y = y1

  for (let k = 1; k < lastIdx; k++) {
    const t = k / lastIdx
    const env = Math.sin(t * Math.PI)
    pts[k].x = x0 + (x1 - x0) * t + (Math.random() - 0.5) * 2 * jitterX * (0.4 + env * 0.6)
    pts[k].y = y0 + (y1 - y0) * t + (Math.random() - 0.5) * 2 * jitterY * env
  }
  arc.active = true
  arc.age = 0
  arc.life = 0.12 + Math.random() * 0.14
}

const buildSpriteAtlas = () => {
  haloSprites.forEach(releaseCanvas)
  sparkleSprites.forEach(releaseCanvas)
  beamSprites.forEach(releaseCanvas)
  reactorRingSprites.forEach(releaseCanvas)
  releaseCanvas(wingFeatherSprite)
  releaseCanvas(smokeSprite)
  releaseCanvas(sandStreakSprite)
  shardSprites.forEach(releaseCanvas)
  birdSprites.forEach(releaseCanvas)
  releaseCanvas(turbineRotorSprite)
  releaseCanvas(flameSprite)
  releaseCanvas(waterRippleSprite)
  releaseCanvas(swordBladeAuraSprite)
  releaseCanvas(shieldFieldAuraSprite)

  const haloPalette: ReadonlyArray<readonly [number, number, number]> = [
    [255, 242, 204],
    [255, 122, 56],
    [224, 52, 28],
    [62, 201, 188],
    [245, 188, 92],
    [184, 68, 30]
  ]
  haloSprites = haloPalette.map(([r, g, b]) => {
    const size = 64
    const half = size / 2
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (ctx) {
      const grad = ctx.createRadialGradient(half, half, 0, half, half, half)
      grad.addColorStop(
        0,
        `rgba(${Math.min(255, r + 32)}, ${Math.min(255, g + 32)}, ${Math.min(255, b + 32)}, 0.98)`
      )
      grad.addColorStop(0.24, `rgba(${r}, ${g}, ${b}, 0.66)`)
      grad.addColorStop(0.56, `rgba(${r}, ${g}, ${b}, 0.2)`)
      grad.addColorStop(0.84, `rgba(${r}, ${g}, ${b}, 0.04)`)
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, size, size)
    }
    return c
  })

  const sparklePalette: ReadonlyArray<readonly [number, number, number]> = [
    [62, 201, 188],
    [255, 192, 92],
    [255, 240, 202]
  ]
  sparkleSprites = sparklePalette.map(([r, g, b]) => {
    const size = 48
    const half = size / 2
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (ctx) {
      const glow = ctx.createRadialGradient(half, half, 0, half, half, half * 0.56)
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.98)')
      glow.addColorStop(0.26, `rgba(${r}, ${g}, ${b}, 0.72)`)
      glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, size, size)

      const hGrad = ctx.createLinearGradient(0, half, size, half)
      hGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
      hGrad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.52)`)
      hGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)')
      hGrad.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.52)`)
      hGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = hGrad
      ctx.fillRect(0, half - 0.9, size, 1.8)

      const vGrad = ctx.createLinearGradient(half, 0, half, size)
      vGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
      vGrad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.52)`)
      vGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)')
      vGrad.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.52)`)
      vGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = vGrad
      ctx.fillRect(half - 0.9, 0, 1.8, size)
    }
    return c
  })

  // [0] 夕阳暖金耶稣光，[1] 暖琥珀沙尘泛光探照灯
  const beamPalette: ReadonlyArray<readonly [number, number, number, number]> = [
    [255, 182, 92, 0.58],
    [255, 198, 114, 0.36]
  ]
  beamSprites = beamPalette.map(([r, g, b, peak]) => {
    const bw = 160
    const bh = 380
    const c = document.createElement('canvas')
    c.width = bw
    c.height = bh
    const ctx = c.getContext('2d')
    if (ctx) {
      const vGrad = ctx.createLinearGradient(0, bh, 0, 0)
      vGrad.addColorStop(0, `rgba(255, 244, 214, ${peak})`)
      vGrad.addColorStop(0.24, `rgba(${r}, ${g}, ${b}, ${peak * 0.72})`)
      vGrad.addColorStop(0.64, `rgba(${r}, ${g}, ${b}, ${peak * 0.24})`)
      vGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.beginPath()
      ctx.moveTo(bw * 0.42, bh)
      ctx.lineTo(bw * 0.58, bh)
      ctx.lineTo(bw * 0.98, 0)
      ctx.lineTo(bw * 0.02, 0)
      ctx.closePath()
      ctx.fillStyle = vGrad
      ctx.fill()

      ctx.globalCompositeOperation = 'destination-in'
      const hMask = ctx.createLinearGradient(0, 0, bw, 0)
      hMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
      hMask.addColorStop(0.26, 'rgba(0, 0, 0, 0.68)')
      hMask.addColorStop(0.5, 'rgba(0, 0, 0, 1)')
      hMask.addColorStop(0.74, 'rgba(0, 0, 0, 0.68)')
      hMask.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = hMask
      ctx.fillRect(0, 0, bw, bh)
      ctx.globalCompositeOperation = 'source-over'
    }
    return c
  })

  reactorRingSprites = [
    buildReactorRingSprite(384, 0),
    buildReactorRingSprite(256, 1),
    buildReactorRingSprite(192, 2)
  ]
  wingFeatherSprite = buildWingFeatherSprite()
  birdSprites = buildBirdSprites()
  turbineRotorSprite = buildTurbineRotorSprite()
  flameSprite = buildFlameSprite()
  waterRippleSprite = buildWaterRippleSprite()
  swordBladeAuraSprite = buildSwordBladeAuraSprite()
  shieldFieldAuraSprite = buildShieldFieldAuraSprite()

  {
    const size = 96
    const half = size / 2
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (ctx) {
      const grad = ctx.createRadialGradient(half + 10, half - 4, 4, half, half, half)
      grad.addColorStop(0, 'rgba(232, 146, 82, 0.76)')
      grad.addColorStop(0.42, 'rgba(78, 42, 34, 0.6)')
      grad.addColorStop(0.78, 'rgba(34, 18, 18, 0.22)')
      grad.addColorStop(1, 'rgba(20, 10, 10, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, size, size)
    }
    smokeSprite = c
  }

  {
    const sw = 160
    const sh = 24
    const c = document.createElement('canvas')
    c.width = sw
    c.height = sh
    const ctx = c.getContext('2d')
    if (ctx) {
      const hGrad = ctx.createLinearGradient(0, sh / 2, sw, sh / 2)
      hGrad.addColorStop(0, 'rgba(230, 160, 96, 0)')
      hGrad.addColorStop(0.4, 'rgba(255, 188, 114, 0.78)')
      hGrad.addColorStop(0.78, 'rgba(224, 134, 72, 0.48)')
      hGrad.addColorStop(1, 'rgba(184, 96, 48, 0)')
      ctx.fillStyle = hGrad
      ctx.beginPath()
      ctx.moveTo(0, sh / 2)
      ctx.quadraticCurveTo(sw * 0.48, sh * 0.08, sw, sh / 2)
      ctx.quadraticCurveTo(sw * 0.52, sh * 0.92, 0, sh / 2)
      ctx.closePath()
      ctx.fill()
    }
    sandStreakSprite = c
  }

  const shardRims: readonly string[] = ['#ff964d', '#e8a84c', '#ffcb7a']
  shardSprites = shardRims.map((rim, idx) => {
    const size = 32
    const half = size / 2
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (ctx) {
      ctx.translate(half, half)
      ctx.fillStyle = idx === 0 ? '#1e0f0e' : '#160c0c'
      ctx.strokeStyle = rim
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(0, -10)
      ctx.lineTo(9, -2)
      ctx.lineTo(4, 10)
      ctx.lineTo(-8, 6)
      ctx.lineTo(-9, -4)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
    return c
  })
}

const paintVeilPuff = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  r: number,
  g: number,
  b: number,
  alpha: number
) => {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1, ry / rx)
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`)
  grad.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, ${alpha * 0.42})`)
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

const buildDuskVeilBuffer = () => {
  const vw = Math.max(160, Math.min(540, Math.round(metrics.width * 0.25)))
  const vh = Math.max(100, Math.min(304, Math.round(metrics.height * 0.25)))

  if (!duskVeilCanvas) duskVeilCanvas = document.createElement('canvas')
  duskVeilCanvas.width = vw
  duskVeilCanvas.height = vh
  const ctx = duskVeilCanvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, vw, vh)
  paintVeilPuff(ctx, vw * 0.16, vh * 0.24, vw * 0.28, vh * 0.18, 178, 56, 36, 0.28)
  paintVeilPuff(ctx, vw * 0.42, vh * 0.16, vw * 0.24, vh * 0.14, 134, 42, 46, 0.24)
  paintVeilPuff(ctx, vw * 0.72, vh * 0.22, vw * 0.26, vh * 0.16, 192, 68, 32, 0.26)
  paintVeilPuff(ctx, vw * 0.5, vh * 0.4, vw * 0.36, vh * 0.26, 255, 148, 58, 0.32)
  paintVeilPuff(ctx, vw * 0.28, vh * 0.52, vw * 0.28, vh * 0.16, 218, 92, 38, 0.26)
  paintVeilPuff(ctx, vw * 0.74, vh * 0.5, vw * 0.28, vh * 0.16, 218, 92, 38, 0.26)
  paintVeilPuff(ctx, vw * 0.12, vh * 0.36, vw * 0.2, vh * 0.18, 224, 108, 48, 0.18)
  paintVeilPuff(ctx, vw * 0.88, vh * 0.34, vw * 0.2, vh * 0.18, 224, 108, 48, 0.18)
  paintVeilPuff(ctx, vw * 0.38, vh * 0.74, vw * 0.32, vh * 0.16, 196, 86, 36, 0.24)
  paintVeilPuff(ctx, vw * 0.64, vh * 0.76, vw * 0.3, vh * 0.16, 196, 86, 36, 0.24)
}

const respawnSmokePuff = (p: SmokePuff, randomProgress: boolean) => {
  const originIdx = Math.floor(Math.random() * SMOKE_ORIGINS.length)
  const origin = SMOKE_ORIGINS[originIdx]
  const life = 5.5 + Math.random() * 3.5
  const age = randomProgress ? Math.random() * life : 0
  const prog = age / life
  p.originIdx = originIdx
  p.life = life
  p.age = age
  p.vx = origin.dir * (16 + Math.random() * 14) * origin.scale
  p.vy = -(16 + Math.random() * 14) * origin.scale
  p.maxRadius = (42 + Math.random() * 30) * origin.scale
  p.radius = (8 + prog * 36) * origin.scale
  p.xOff = age * p.vx + (Math.random() - 0.5) * 6
  p.yOff = age * p.vy + (Math.random() - 0.5) * 4
  p.seed = Math.random() * Math.PI * 2
}

const respawnEmber = (e: Ember, randomProgress: boolean) => {
  const fromLeft = Math.random() < 0.55
  const baseX = fromLeft
    ? metrics.width * (0.04 + Math.random() * 0.34)
    : metrics.width * (0.62 + Math.random() * 0.34)
  const baseY = metrics.height * (0.72 + Math.random() * 0.28)
  const life = 3.8 + Math.random() * 3.2
  const age = randomProgress ? Math.random() * life : 0
  e.vx = (fromLeft ? 1 : -0.45) * (20 + Math.random() * 36)
  e.vy = -(28 + Math.random() * 42)
  e.x = baseX + age * e.vx
  e.y = baseY + age * e.vy
  e.size = 1.4 + Math.random() * 2.1
  e.age = age
  e.life = life
  e.phase = Math.random() * Math.PI * 2
}

const respawnAshShard = (sh: AshShard, randomPos: boolean) => {
  const onLeft = Math.random() < 0.5
  sh.x = randomPos
    ? onLeft
      ? Math.random() * metrics.width * 0.32
      : metrics.width * (0.68 + Math.random() * 0.32)
    : onLeft
      ? -24
      : metrics.width + 24
  sh.y = randomPos ? Math.random() * metrics.height : metrics.height * (0.14 + Math.random() * 0.72)
  sh.vx = (onLeft ? 1 : -1) * (12 + Math.random() * 20)
  sh.vy = -(6 + Math.random() * 14)
  sh.size = 10 + Math.random() * 12
  sh.rot = Math.random() * Math.PI * 2
  sh.rotSpeed = (Math.random() - 0.5) * 1.4
  sh.tumblePhase = Math.random() * Math.PI * 2
  sh.tumbleSpeed = 1 + Math.random() * 1.8
  sh.spriteIdx = Math.floor(Math.random() * 3)
  sh.alpha = 0.44 + Math.random() * 0.38
}

const initPools = () => {
  const rng = createRng(528491)

  const smokeCount = metrics.isCompact ? 10 : 28
  smokePuffs = Array.from({ length: smokeCount }, () => {
    const p: SmokePuff = { originIdx: 0, xOff: 0, yOff: 0, vx: 0, vy: 0, radius: 10, maxRadius: 48, age: 0, life: 6, seed: 0 }
    respawnSmokePuff(p, true)
    return p
  })

  const sandCount = metrics.isCompact ? 7 : 16
  sandStreaks = Array.from({ length: sandCount }, () => ({
    x: rng() * (metrics.width + 240) - 120,
    yRatio: 0.68 + rng() * 0.3,
    length: 110 + rng() * 165,
    height: 2.4 + rng() * 4.2,
    speed: 170 + rng() * 210,
    alpha: 0.16 + rng() * 0.24,
    phase: rng() * Math.PI * 2
  }))

  const dustCount = metrics.isCompact ? 18 : 44
  dustMotes = Array.from({ length: dustCount }, (_, i) => ({
    x: rng() * metrics.width,
    y: rng() * metrics.height,
    vx: 16 + rng() * 26,
    vy: (rng() - 0.5) * 10,
    size: 1.2 + rng() * 2.1,
    alpha: 0.24 + rng() * 0.42,
    phase: rng() * Math.PI * 2,
    haloIdx: i % 4 === 0 ? 4 : i % 3 === 0 ? 1 : 0
  }))

  const emberCount = metrics.isCompact ? 10 : 26
  embers = Array.from({ length: emberCount }, () => {
    const e: Ember = { x: 0, y: 0, vx: 0, vy: 0, size: 1.8, age: 0, life: 5, phase: 0 }
    respawnEmber(e, true)
    return e
  })

  const shardCount = metrics.isCompact ? 6 : 16
  ashShards = Array.from({ length: shardCount }, () => {
    const sh: AshShard = { x: 0, y: 0, vx: 0, vy: 0, size: 14, rot: 0, rotSpeed: 0.5, tumblePhase: 0, tumbleSpeed: 1.2, spriteIdx: 0, alpha: 0.6 }
    respawnAshShard(sh, true)
    return sh
  })

  const birdCount = metrics.isCompact ? 5 : 10
  sunsetBirds = Array.from({ length: birdCount }, (_, i) => ({
    u: rng(),
    v: 0.18 + (i % 5) * 0.055 + rng() * 0.04,
    speed: 0.018 + rng() * 0.016,
    scale: 0.56 + rng() * 0.48,
    flapSpeed: 4.8 + rng() * 2.6,
    phase: rng() * Math.PI * 2,
    bobAmp: 4 + rng() * 6
  }))

  // 预激活巨剑与神盾电弧，确保首帧与暂停态仍呈锐利电光
  seedSwordArc(swordArcs[0])
  swordArcs[0].age = 0.04
  seedSwordArc(swordArcs[2])
  swordArcs[2].age = 0.04
  seedShieldArc(shieldArcs[0])
  shieldArcs[0].age = 0.04
  seedShieldArc(shieldArcs[1])
  shieldArcs[1].age = 0.04
}

const syncProjectionCache = () => {
  const svgW = metrics.width + SVG_BLEED * 2
  const svgH = metrics.height + SVG_BLEED * 2
  frameScale = Math.max(svgW / SVG_WIDTH, svgH / SVG_HEIGHT)
  frameOriginX = -SVG_BLEED + (svgW - SVG_WIDTH * frameScale) / 2
  frameOriginY = -SVG_BLEED + (svgH - SVG_HEIGHT * frameScale) / 2
  farShiftX = frameOriginX + currentPx * PARALLAX_FAR
  farShiftY = frameOriginY + currentPy * PARALLAX_FAR
  midShiftX = frameOriginX + currentPx * PARALLAX_MID
  midShiftY = frameOriginY + currentPy * PARALLAX_MID
}

const syncCanvasSize = (rebuildVeilNow = false) => {
  const el = containerRef.value
  const canvas = mechaCanvas.value
  if (!el || !canvas) return

  const rect = el.getBoundingClientRect()
  const w = Math.max(160, Math.round(rect.width))
  const h = Math.max(120, Math.round(rect.height))

  const rawDpr = Math.min(window.devicePixelRatio || 1, 1.35)
  const maxPixels = 1920 * 1080
  const rawPixels = w * rawDpr * h * rawDpr
  const dpr = rawPixels > maxPixels ? rawDpr * Math.sqrt(maxPixels / rawPixels) : rawDpr
  const nextCompact = w < 520 || h < 420
  const compactChanged = nextCompact !== metrics.isCompact

  metrics.width = w
  metrics.height = h
  metrics.dpr = dpr
  metrics.isCompact = nextCompact

  canvas.width = Math.max(1, Math.round(w * dpr))
  canvas.height = Math.max(1, Math.round(h * dpr))
  mainCtx = canvas.getContext('2d', { alpha: true })
  if (mainCtx) {
    mainCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  if (compactChanged) {
    initPools()
  }

  if (rebuildVeilNow) {
    buildDuskVeilBuffer()
  } else {
    if (veilRebuildTimer !== null) {
      window.clearTimeout(veilRebuildTimer)
    }
    veilRebuildTimer = window.setTimeout(() => {
      veilRebuildTimer = null
      if (!isDisposed) {
        buildDuskVeilBuffer()
        if (isAnimationPaused.value) {
          renderFrame(performance.now() * 0.001, 0)
        }
      }
    }, 120)
  }
}

const renderFrame = (timeSec: number, dt: number) => {
  const ctx = mainCtx
  if (!ctx) return

  const w = metrics.width
  const h = metrics.height
  const dpr = metrics.dpr

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
  ctx.clearRect(0, 0, w, h)

  const targetMotion = playerStore.isPlaying ? 1.26 : 0.72
  if (dt > 0) {
    currentMotionFactor += (targetMotion - currentMotionFactor) * Math.min(1, dt * 2.4)
    haloOuterSpin += dt * 0.14 * currentMotionFactor
    midFieldSpin -= dt * 0.24 * currentMotionFactor
    reactorInnerSpin -= dt * 0.68 * currentMotionFactor
    turbineSpin += dt * 0.22 * currentMotionFactor
  }

  syncProjectionCache()
  const s = frameScale
  const sunX = farShiftX + SUN_X * s
  const sunY = farShiftY + SUN_Y * s
  const coreX = midShiftX + CORE_X * s
  const coreY = midShiftY + CORE_Y * s
  const windGust = 1 + Math.sin(timeSec * 0.52) * 0.26 + Math.sin(timeSec * 0.19 + 1.1) * 0.16

  // ================= Pass 1 (screen)：双层慢漂火烧云与晚霞雾幕 =================
  if (duskVeilCanvas) {
    ctx.globalCompositeOperation = 'screen'
    const d1 = Math.sin(timeSec * 0.11) * 38 + currentPx * 0.12
    ctx.globalAlpha = 0.4 + Math.sin(timeSec * 0.2) * 0.05
    ctx.drawImage(duskVeilCanvas, -44 + d1, -18, w + 88, h + 36)

    const d2 = Math.cos(timeSec * 0.08 + 1.5) * 46 + currentPx * 0.24
    ctx.globalAlpha = 0.28 + Math.cos(timeSec * 0.16) * 0.04
    ctx.drawImage(duskVeilCanvas, -52 + d2, h * 0.05, w + 104, h * 0.96)
  }

  // ================= Pass 1.5 (source-over)：远景断叶风车轮与掠过落日的黄昏飞鸟 =================
  ctx.globalCompositeOperation = 'source-over'
  if (!metrics.isCompact && turbineRotorSprite) {
    const tx = farShiftX + TURBINE_HUB_X * s
    const ty = farShiftY + TURBINE_HUB_Y * s
    const rSize = 144 * s
    const cos = Math.cos(turbineSpin)
    const sin = Math.sin(turbineSpin)
    ctx.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, tx * dpr, ty * dpr)
    ctx.globalAlpha = 0.94
    ctx.drawImage(turbineRotorSprite, -rSize / 2, -rSize / 2, rSize, rSize)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  if (birdSprites.length === 4) {
    for (let i = 0; i < sunsetBirds.length; i++) {
      const b = sunsetBirds[i]
      if (dt > 0) {
        b.u += b.speed * dt * (0.85 + windGust * 0.15)
        if (b.u > 1.08) b.u = -0.08
      }
      const bx = b.u * w + currentPx * 0.14
      const by = b.v * h + Math.sin(timeSec * 1.4 + b.phase) * b.bobAmp + currentPy * 0.14
      const frameIdx = Math.floor((timeSec * b.flapSpeed + b.phase) % 4)
      const bw = 28 * b.scale
      const bh = 16 * b.scale
      ctx.globalAlpha = 0.72
      ctx.drawImage(birdSprites[frameIdx], bx - bw / 2, by - bh / 2, bw, bh)
    }
  }

  // ================= Pass 2 (lighter)：再入陨石、耶稣光、暖金探照灯、12 光翼、三重星环、镜面碎金波纹 =================
  ctx.globalCompositeOperation = 'lighter'

  if (!metrics.isCompact && dt > 0) {
    for (let i = 0; i < meteors.length; i++) {
      const m = meteors[i]
      if (!m.active) {
        m.cooldown -= dt
        if (m.cooldown <= 0) {
          m.active = true
          m.age = 0
          m.life = 1.1 + Math.random() * 0.7
          m.length = 120 + Math.random() * 110
          const fromRight = Math.random() < 0.5
          const spd = Math.max(w, h) * (0.28 + Math.random() * 0.14)
          m.x = fromRight ? w * (0.64 + Math.random() * 0.3) : w * (0.06 + Math.random() * 0.34)
          m.y = h * (0.03 + Math.random() * 0.16)
          m.vx = (fromRight ? -1 : 1) * spd * 0.92
          m.vy = spd * 0.34
        }
        continue
      }

      m.age += dt * currentMotionFactor
      m.x += m.vx * dt * currentMotionFactor
      m.y += m.vy * dt * currentMotionFactor
      const prog = m.age / m.life
      if (prog >= 1 || m.x < -200 || m.x > w + 200 || m.y > h * 0.65) {
        m.active = false
        m.cooldown = 4.5 + Math.random() * 6.5
        continue
      }

      const fade = Math.sin(prog * Math.PI)
      const mag = Math.hypot(m.vx, m.vy) || 1
      const ux = m.vx / mag
      const uy = m.vy / mag
      ctx.lineCap = 'round'
      ctx.strokeStyle = '#ff7a38'
      ctx.globalAlpha = fade * 0.28
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(m.x, m.y)
      ctx.lineTo(m.x - ux * m.length, m.y - uy * m.length)
      ctx.stroke()

      ctx.strokeStyle = '#ffe09e'
      ctx.globalAlpha = fade * 0.78
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(m.x, m.y)
      ctx.lineTo(m.x - ux * m.length * 0.45, m.y - uy * m.length * 0.45)
      ctx.stroke()

      const sp = sparkleSprites[1]
      if (sp) {
        const hs = 22 * (0.7 + fade * 0.4)
        ctx.globalAlpha = fade * 0.92
        ctx.drawImage(sp, m.x - hs / 2, m.y - hs / 2, hs, hs)
      }
    }
  }

  if (beamSprites[0]) {
    const rayLen = (metrics.isCompact ? 480 : 780) * s
    const rayWid = (metrics.isCompact ? 132 : 200) * s
    for (let i = 0; i < 6; i++) {
      const baseAngle = -1.12 + i * 0.448 + Math.sin(timeSec * (0.18 + i * 0.03) + i * 1.4) * 0.045
      const breathe = 0.65 + Math.sin(timeSec * (0.34 + i * 0.05) + i * 1.9) * 0.35
      const cos = Math.cos(baseAngle)
      const sin = Math.sin(baseAngle)
      ctx.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, sunX * dpr, sunY * dpr)
      ctx.globalAlpha = 0.28 * breathe
      ctx.drawImage(beamSprites[0], -rayWid * 0.5, -rayLen, rayWid, rayLen)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  if (!metrics.isCompact && beamSprites[1]) {
    const len = 560 * s
    const wid = 132 * s
    const lx = midShiftX + LEFT_LIGHT_X * s
    const ly = midShiftY + LEFT_LIGHT_Y * s
    const sweepL = 1.92 + Math.sin(timeSec * 0.28) * 0.24
    let cos = Math.cos(sweepL)
    let sin = Math.sin(sweepL)
    ctx.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, lx * dpr, ly * dpr)
    ctx.globalAlpha = 0.2
    ctx.drawImage(beamSprites[1], -wid * 0.5, -len, wid, len)

    const rx = midShiftX + RIGHT_LIGHT_X * s
    const ry = midShiftY + RIGHT_LIGHT_Y * s
    const sweepR = -1.92 + Math.cos(timeSec * 0.24 + 1.1) * 0.24
    cos = Math.cos(sweepR)
    sin = Math.sin(sweepR)
    ctx.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, rx * dpr, ry * dpr)
    ctx.globalAlpha = 0.2
    ctx.drawImage(beamSprites[1], -wid * 0.5, -len, wid, len)

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  if (wingFeatherSprite) {
    const breathBase = 0.44 + (currentMotionFactor - 0.72) * 0.24
    for (let i = 0; i < WING_FEATHER_CACHE.length; i++) {
      const f = WING_FEATHER_CACHE[i]
      if (metrics.isCompact && !f.primary) continue
      const pulse = 0.72 + Math.sin(timeSec * 2.1 + f.phase) * 0.28
      const fLen = f.length * s * (0.94 + pulse * 0.14)
      const fWid = f.width * s * (0.92 + pulse * 0.1)
      const sway = Math.sin(timeSec * 0.9 + f.phase) * 0.024
      const radL = f.baseRadL + sway + UPPER_ROT_RAD
      const lx = midShiftX + f.lxW * s
      const ly = midShiftY + f.lyW * s
      const cosL = Math.cos(radL)
      const sinL = Math.sin(radL)
      ctx.setTransform(cosL * dpr, sinL * dpr, -sinL * dpr, cosL * dpr, lx * dpr, ly * dpr)
      ctx.globalAlpha = breathBase * pulse
      ctx.drawImage(wingFeatherSprite, 0, -fWid / 2, fLen, fWid)

      const radR = Math.PI - (f.baseRadL + sway) + UPPER_ROT_RAD
      const rx = midShiftX + f.rxW * s
      const ry = midShiftY + f.ryW * s
      const cosR = Math.cos(radR)
      const sinR = Math.sin(radR)
      ctx.setTransform(cosR * dpr, sinR * dpr, -sinR * dpr, cosR * dpr, rx * dpr, ry * dpr)
      ctx.drawImage(wingFeatherSprite, 0, -fWid / 2, fLen, fWid)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  if (reactorRingSprites.length === 3) {
    const rOuter = 636 * s
    let cos = Math.cos(haloOuterSpin)
    let sin = Math.sin(haloOuterSpin)
    ctx.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, sunX * dpr, sunY * dpr)
    ctx.globalAlpha = 0.64 + Math.sin(timeSec * 0.8) * 0.1
    ctx.drawImage(reactorRingSprites[0], -rOuter / 2, -rOuter / 2, rOuter, rOuter)

    const rMid = 340 * s
    cos = Math.cos(midFieldSpin)
    sin = Math.sin(midFieldSpin)
    ctx.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, coreX * dpr, coreY * dpr)
    ctx.globalAlpha = 0.34 + Math.sin(timeSec * 1.4) * 0.08
    ctx.drawImage(reactorRingSprites[1], -rMid / 2, -rMid / 2, rMid, rMid)

    const corePulse = 0.94 + Math.sin(timeSec * 2.5) * 0.06
    const rInner = 86 * s * corePulse
    cos = Math.cos(reactorInnerSpin)
    sin = Math.sin(reactorInnerSpin)
    ctx.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, coreX * dpr, coreY * dpr)
    ctx.globalAlpha = 0.94
    ctx.drawImage(reactorRingSprites[2], -rInner / 2, -rInner / 2, rInner, rInner)

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // 反插电光巨剑剑身柔光辉晕（截断至裂地冲击口）、护手自转电弧环与裂地冲击光晕
  if (swordBladeAuraSprite) {
    const auraPulse = 0.44 + 0.14 * Math.sin(timeSec * 4.8) + 0.06 * Math.sin(timeSec * 12.3)
    ctx.setTransform(
      SWORD_COS * dpr,
      SWORD_SIN * dpr,
      -SWORD_SIN * dpr,
      SWORD_COS * dpr,
      (midShiftX + SWORD_ORIGIN_X * s) * dpr,
      (midShiftY + SWORD_ORIGIN_Y * s) * dpr
    )
    ctx.globalAlpha = auraPulse
    ctx.drawImage(swordBladeAuraSprite, -88 * s, -432 * s, 176 * s, 376 * s)

    if (reactorRingSprites[2]) {
      const gx = midShiftX + SWORD_GUARD_X * s
      const gy = midShiftY + SWORD_GUARD_Y * s
      const gRot = -reactorInnerSpin * 1.45
      const gCos = Math.cos(gRot)
      const gSin = Math.sin(gRot)
      const gSz = 44 * s
      ctx.setTransform(gCos * dpr, gSin * dpr, -gSin * dpr, gCos * dpr, gx * dpr, gy * dpr)
      ctx.globalAlpha = 0.88
      ctx.drawImage(reactorRingSprites[2], -gSz / 2, -gSz / 2, gSz, gSz)
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  if (haloSprites[3]) {
    const ix = midShiftX + SWORD_IMPACT_X * s
    const iy = midShiftY + SWORD_IMPACT_Y * s
    ctx.globalAlpha = 0.42 + 0.16 * Math.sin(timeSec * 5.4)
    ctx.drawImage(haloSprites[3], ix - 88 * s, iy - 21 * s, 176 * s, 42 * s)
  }

  // 圣堂神盾六边形 I-Field 雷霆场光与双层反转玫瑰窗星环
  if (shieldFieldAuraSprite) {
    const shX = midShiftX + SHIELD_CORE_X * s
    const shY = midShiftY + SHIELD_CORE_Y * s
    ctx.setTransform(
      UPPER_COS * dpr,
      UPPER_SIN * dpr,
      -UPPER_SIN * dpr,
      UPPER_COS * dpr,
      shX * dpr,
      shY * dpr
    )
    ctx.globalAlpha = 0.34 + 0.12 * Math.sin(timeSec * 4.2 + 1.2)
    ctx.drawImage(shieldFieldAuraSprite, -148 * s, -292 * s, 296 * s, 584 * s)

    if (reactorRingSprites[1] && reactorRingSprites[2]) {
      const r1Ang = -midFieldSpin * 0.9
      const r1Cos = Math.cos(r1Ang)
      const r1Sin = Math.sin(r1Ang)
      const r1Sz = 142 * s
      ctx.setTransform(r1Cos * dpr, r1Sin * dpr, -r1Sin * dpr, r1Cos * dpr, shX * dpr, shY * dpr)
      ctx.globalAlpha = 0.44 + 0.1 * Math.sin(timeSec * 2.1)
      ctx.drawImage(reactorRingSprites[1], -r1Sz / 2, -r1Sz / 2, r1Sz, r1Sz)

      const r2Ang = reactorInnerSpin * 1.35
      const r2Cos = Math.cos(r2Ang)
      const r2Sin = Math.sin(r2Ang)
      const r2Sz = 78 * s
      ctx.setTransform(r2Cos * dpr, r2Sin * dpr, -r2Sin * dpr, r2Cos * dpr, shX * dpr, shY * dpr)
      ctx.globalAlpha = 0.92
      ctx.drawImage(reactorRingSprites[2], -r2Sz / 2, -r2Sz / 2, r2Sz, r2Sz)
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // 底部圆形浅水镜面落日余晖倒影光池与 14 条碎金波纹
  const padX = midShiftX + PAD_X * s
  const padY = midShiftY + PAD_Y * s
  const padPulse = 0.78 + Math.sin(timeSec * 1.15) * 0.22
  ctx.globalAlpha = 0.26 * padPulse
  ctx.drawImage(haloSprites[1], padX - 280 * s, padY - 72 * s, 560 * s, 144 * s)
  ctx.globalAlpha = 0.18 * padPulse
  ctx.drawImage(haloSprites[3], padX - 150 * s, padY - 38 * s, 300 * s, 76 * s)
  ctx.globalAlpha = 0.28 * padPulse
  ctx.drawImage(haloSprites[0], padX - 96 * s, padY - 26 * s, 192 * s, 52 * s)

  if (!metrics.isCompact && waterRippleSprite) {
    for (let i = 0; i < 14; i++) {
      const ry = 900 + i * 10.5
      const drift = Math.sin(timeSec * (0.9 + (i % 4) * 0.2) + i * 1.7) * 28
      const rw = (150 + (i % 5) * 42) * s
      const rh = (5 + (i % 3) * 2.5) * s
      const wx = padX + drift * s
      const wy = midShiftY + ry * s
      ctx.globalAlpha = 0.12 + 0.12 * (0.5 + 0.5 * Math.sin(timeSec * 1.8 + i))
      ctx.drawImage(waterRippleSprite, wx - rw / 2, wy - rh / 2, rw, rh)
    }
  }

  // DRAGOON 浮游翼炮共振余烬流
  if (!metrics.isCompact) {
    for (let i = 0; i < DRAGOON_WORLD_POS.length; i++) {
      const [fx, fy] = DRAGOON_WORLD_POS[i]
      const hx = i < 4 ? SHOULDER_L_X : SHOULDER_R_X
      const hy = i < 4 ? SHOULDER_L_Y : SHOULDER_R_Y
      const t = (timeSec * 0.52 + i * 0.125) % 1
      const px = midShiftX + (hx + (fx - hx) * t) * s
      const py = midShiftY + (hy + (fy - hy) * t) * s
      const fade = Math.sin(t * Math.PI)
      const sz = (14 + fade * 8) * s
      ctx.globalAlpha = fade * 0.64
      ctx.drawImage(haloSprites[i % 2 === 0 ? 4 : 1], px - sz / 2, py - sz / 2, sz, sz)
    }
  }

  // ================= Pass 3 (source-over)：炼油火炬/母舰残骸/龙门塔暖边烟羽 =================
  if (smokeSprite) {
    ctx.globalCompositeOperation = 'source-over'
    for (let i = 0; i < smokePuffs.length; i++) {
      const p = smokePuffs[i]
      if (dt > 0) {
        p.age += dt * currentMotionFactor
        if (p.age >= p.life) {
          respawnSmokePuff(p, false)
          continue
        }
        const t = p.age / p.life
        p.xOff += (p.vx * windGust * (0.8 + t * 0.5) + Math.sin(timeSec * 0.9 + p.seed) * 10) * dt
        p.yOff += p.vy * (1 - t * 0.4) * dt
        p.radius += (p.maxRadius - p.radius) * Math.min(1, dt * 0.65)
      }
      const origin = SMOKE_ORIGINS[p.originIdx]
      const sx = origin.layer === 'far' ? farShiftX : midShiftX
      const sy = origin.layer === 'far' ? farShiftY : midShiftY
      const t = p.age / p.life
      const fade = Math.min(1, p.age / 0.5) * (1 - Math.pow(t, 1.3))
      const drawR = p.radius * s
      ctx.globalAlpha = fade * 0.36
      ctx.drawImage(
        smokeSprite,
        sx + (origin.x + p.xOff) * s - drawR,
        sy + (origin.y + p.yOff) * s - drawR,
        drawR * 2,
        drawR * 2
      )
    }
  }

  // ================= Pass 4 (lighter)：烈焰火盆/炼油火炬、38 能量锚点、电弧、风沙、微尘与炽热余烬 =================
  ctx.globalCompositeOperation = 'lighter'

  if (flameSprite) {
    for (let i = 0; i < FLAME_ANCHORS.length; i++) {
      const fl = FLAME_ANCHORS[i]
      const sx = fl.layer === 'far' ? farShiftX : midShiftX
      const sy = fl.layer === 'far' ? farShiftY : midShiftY
      const flick = 0.88 + Math.sin(timeSec * 11 + fl.phase) * 0.12 + Math.cos(timeSec * 7.3 + fl.phase) * 0.08
      const fw = 48 * fl.scale * s
      const fh = 72 * fl.scale * s * flick
      const sway = Math.sin(timeSec * 4.5 + fl.phase) * 0.08
      const cos = Math.cos(sway)
      const sin = Math.sin(sway)
      ctx.setTransform(
        cos * dpr,
        sin * dpr,
        -sin * dpr,
        cos * dpr,
        (sx + fl.x * s) * dpr,
        (sy + fl.y * s) * dpr
      )
      ctx.globalAlpha = 0.92
      ctx.drawImage(flameSprite, -fw / 2, -fh * 0.86, fw, fh)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  for (let i = 0; i < ENERGY_ANCHORS.length; i++) {
    const a = ENERGY_ANCHORS[i]
    if (metrics.isCompact && !a.compactKeep) continue
    const shiftX = a.layer === 'far' ? farShiftX : midShiftX
    const shiftY = a.layer === 'far' ? farShiftY : midShiftY
    const ax = shiftX + a.x * s
    const ay = shiftY + a.y * s
    const isBeacon = i >= ENERGY_ANCHORS.length - 2
    const pulse = isBeacon
      ? 0.24 + 0.76 * Math.pow(Math.max(0, Math.sin(timeSec * a.freq + a.phase)), 4)
      : 0.7 + 0.3 * Math.sin(timeSec * a.freq + a.phase)
    const sz = a.radius * 2 * s * (0.9 + pulse * 0.16)
    ctx.globalAlpha = a.baseAlpha * pulse
    ctx.drawImage(haloSprites[a.haloIdx], ax - sz / 2, ay - sz / 2, sz, sz)
  }

  if (sparkleSprites[0] && sparkleSprites[1]) {
    const spSz = (54 + Math.sin(timeSec * 2.6) * 8) * s
    ctx.globalAlpha = 0.92
    ctx.drawImage(sparkleSprites[0], coreX - spSz / 2, coreY - spSz / 2, spSz, spSz)

    const mx = midShiftX + RAILGUN_MUZZLE_X * s
    const my = midShiftY + RAILGUN_MUZZLE_Y * s
    const mSz = (28 + Math.sin(timeSec * 4.2) * 8) * s
    ctx.globalAlpha = 0.72
    ctx.drawImage(sparkleSprites[1], mx - mSz / 2, my - mSz / 2, mSz, mSz)
  }

  if (!metrics.isCompact && dt > 0) {
    for (let i = 0; i < plasmaArcs.length; i++) {
      const arc = plasmaArcs[i]
      if (!arc.active) {
        arc.cooldown -= dt
        if (arc.cooldown <= 0) {
          arc.active = true
          arc.age = 0
          arc.life = 0.16 + Math.random() * 0.16
          arc.originIdx = i % ARC_ORIGINS.length
          const origin = ARC_ORIGINS[arc.originIdx]
          let cx = midShiftX + origin.x * s
          let cy = midShiftY + origin.y * s
          arc.points[0].x = cx
          arc.points[0].y = cy
          const baseAng = i === 0 ? 0.35 : i === 1 ? Math.PI - 0.35 : 0.6
          for (let k = 1; k < ARC_POINTS; k++) {
            const step = (10 + Math.random() * 14) * s
            const ang = baseAng + (Math.random() - 0.5) * 1.4
            cx += Math.cos(ang) * step
            cy += Math.sin(ang) * step
            arc.points[k].x = cx
            arc.points[k].y = cy
          }
        }
        continue
      }

      arc.age += dt
      if (arc.age >= arc.life) {
        arc.active = false
        arc.cooldown = 2.4 + Math.random() * 4.2
        continue
      }

      const fade = 1 - arc.age / arc.life
      const origin = ARC_ORIGINS[arc.originIdx]
      ctx.strokeStyle = origin.tint
      ctx.lineWidth = 2.6
      ctx.globalAlpha = fade * 0.55
      ctx.beginPath()
      ctx.moveTo(arc.points[0].x, arc.points[0].y)
      for (let k = 1; k < ARC_POINTS; k++) ctx.lineTo(arc.points[k].x, arc.points[k].y)
      ctx.stroke()

      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 1.1
      ctx.globalAlpha = fade * 0.92
      ctx.stroke()

      const hSz = 38 * s
      ctx.globalAlpha = fade * 0.85
      ctx.drawImage(haloSprites[i === 2 ? 1 : 4], arc.points[0].x - hSz / 2, arc.points[0].y - hSz / 2, hSz, hSz)
    }
  }

  // 反插巨剑护手心、裂地冲击爆点与高举配重晶核十字电芒星闪
  if (sparkleSprites[0]) {
    const ix = midShiftX + SWORD_IMPACT_X * s
    const iy = midShiftY + SWORD_IMPACT_Y * s
    const iSz = (44 + Math.sin(timeSec * 6.4) * 10) * s
    ctx.globalAlpha = 0.94
    ctx.drawImage(sparkleSprites[0], ix - iSz / 2, iy - iSz / 2, iSz, iSz)

    const gx = midShiftX + SWORD_GUARD_X * s
    const gy = midShiftY + SWORD_GUARD_Y * s
    const gSz = (38 + Math.sin(timeSec * 3.1 + 1.1) * 6) * s
    ctx.globalAlpha = 0.86
    ctx.drawImage(sparkleSprites[0], gx - gSz / 2, gy - gSz / 2, gSz, gSz)

    const px = midShiftX + SWORD_POMMEL_X * s
    const py = midShiftY + SWORD_POMMEL_Y * s
    const pSz = (28 + Math.sin(timeSec * 4.2 + 0.8) * 6) * s
    ctx.globalAlpha = 0.82
    ctx.drawImage(sparkleSprites[0], px - pSz / 2, py - pSz / 2, pSz, pSz)
  }

  // 巨剑四通道高频闪电电弧（三层描边 + 端点头闪）
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (let i = 0; i < swordArcs.length; i++) {
    if (metrics.isCompact && i > 0) continue
    const arc = swordArcs[i]
    if (!arc.active) {
      if (dt > 0) {
        arc.cooldown -= dt
        if (arc.cooldown <= 0) seedSwordArc(arc)
      }
      continue
    }

    if (dt > 0) {
      arc.age += dt
      if (arc.age >= arc.life) {
        arc.active = false
        arc.cooldown = 0.16 + Math.random() * 0.38
        continue
      }
    }

    const fade = Math.max(0.15, 1 - arc.age / arc.life)
    const pts = arc.points
    ctx.beginPath()
    const lx0 = pts[0].x
    const ly0 = pts[0].y
    const sx0 = midShiftX + (SWORD_ORIGIN_X + lx0 * SWORD_COS - ly0 * SWORD_SIN) * s
    const sy0 = midShiftY + (SWORD_ORIGIN_Y + lx0 * SWORD_SIN + ly0 * SWORD_COS) * s
    ctx.moveTo(sx0, sy0)
    let sxLast = sx0
    let syLast = sy0
    for (let k = 1; k < SWORD_ARC_POINTS; k++) {
      const lx = pts[k].x
      const ly = pts[k].y
      sxLast = midShiftX + (SWORD_ORIGIN_X + lx * SWORD_COS - ly * SWORD_SIN) * s
      syLast = midShiftY + (SWORD_ORIGIN_Y + lx * SWORD_SIN + ly * SWORD_COS) * s
      ctx.lineTo(sxLast, syLast)
    }

    ctx.strokeStyle = arc.tint
    ctx.lineWidth = 4.8 * s
    ctx.globalAlpha = fade * 0.34
    ctx.stroke()

    ctx.strokeStyle = arc.coreTint
    ctx.lineWidth = 2 * s
    ctx.globalAlpha = fade * 0.8
    ctx.stroke()

    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 0.95 * s
    ctx.globalAlpha = fade * 0.96
    ctx.stroke()

    const endHalo = haloSprites[arc.slotKind === 3 ? 4 : 3]
    if (endHalo) {
      const eSz = 26 * s
      ctx.globalAlpha = fade * 0.82
      ctx.drawImage(endHalo, sx0 - eSz / 2, sy0 - eSz / 2, eSz, eSz)
      ctx.drawImage(endHalo, sxLast - eSz / 2, syLast - eSz / 2, eSz, eSz)
    }
  }

  // 圣堂神盾核心与顶部圣物核十字电芒星闪
  if (sparkleSprites[0]) {
    const scX = midShiftX + SHIELD_CORE_X * s
    const scY = midShiftY + SHIELD_CORE_Y * s
    const scSz = (44 + Math.sin(timeSec * 3.4 + 2.0) * 7) * s
    ctx.globalAlpha = 0.9
    ctx.drawImage(sparkleSprites[0], scX - scSz / 2, scY - scSz / 2, scSz, scSz)

    const stX = midShiftX + SHIELD_TOP_X * s
    const stY = midShiftY + SHIELD_TOP_Y * s
    const stSz = (24 + Math.sin(timeSec * 4.6) * 5) * s
    ctx.globalAlpha = 0.78
    ctx.drawImage(sparkleSprites[0], stX - stSz / 2, stY - stSz / 2, stSz, stSz)
  }

  // 圣堂神盾三通道高频闪电电弧（三层描边 + 端点头闪）
  for (let i = 0; i < shieldArcs.length; i++) {
    if (metrics.isCompact && i > 0) continue
    const arc = shieldArcs[i]
    if (!arc.active) {
      if (dt > 0) {
        arc.cooldown -= dt
        if (arc.cooldown <= 0) seedShieldArc(arc)
      }
      continue
    }

    if (dt > 0) {
      arc.age += dt
      if (arc.age >= arc.life) {
        arc.active = false
        arc.cooldown = 0.2 + Math.random() * 0.42
        continue
      }
    }

    const fade = Math.max(0.15, 1 - arc.age / arc.life)
    const pts = arc.points
    ctx.beginPath()
    const lx0 = pts[0].x
    const ly0 = pts[0].y
    const sx0 = midShiftX + (SHIELD_CORE_X + lx0 * UPPER_COS - ly0 * UPPER_SIN) * s
    const sy0 = midShiftY + (SHIELD_CORE_Y + lx0 * UPPER_SIN + ly0 * UPPER_COS) * s
    ctx.moveTo(sx0, sy0)
    let sxLast = sx0
    let syLast = sy0
    for (let k = 1; k < SHIELD_ARC_POINTS; k++) {
      const lx = pts[k].x
      const ly = pts[k].y
      sxLast = midShiftX + (SHIELD_CORE_X + lx * UPPER_COS - ly * UPPER_SIN) * s
      syLast = midShiftY + (SHIELD_CORE_Y + lx * UPPER_SIN + ly * UPPER_COS) * s
      ctx.lineTo(sxLast, syLast)
    }

    ctx.strokeStyle = arc.tint
    ctx.lineWidth = 4.4 * s
    ctx.globalAlpha = fade * 0.34
    ctx.stroke()

    ctx.strokeStyle = arc.coreTint
    ctx.lineWidth = 1.9 * s
    ctx.globalAlpha = fade * 0.8
    ctx.stroke()

    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 0.9 * s
    ctx.globalAlpha = fade * 0.96
    ctx.stroke()

    const endHalo = haloSprites[arc.slotKind === 2 ? 4 : 3]
    if (endHalo) {
      const eSz = 24 * s
      ctx.globalAlpha = fade * 0.82
      ctx.drawImage(endHalo, sx0 - eSz / 2, sy0 - eSz / 2, eSz, eSz)
      ctx.drawImage(endHalo, sxLast - eSz / 2, syLast - eSz / 2, eSz, eSz)
    }
  }

  if (sandStreakSprite) {
    for (let i = 0; i < sandStreaks.length; i++) {
      const st = sandStreaks[i]
      if (dt > 0) {
        st.x += st.speed * windGust * dt * currentMotionFactor
        if (st.x - st.length > w + 120) {
          st.x = -st.length - Math.random() * 140
          st.yRatio = 0.68 + Math.random() * 0.3
        }
      }
      const sy = st.yRatio * h + Math.sin(timeSec * 1.4 + st.phase) * 5 + currentPy * 0.95
      const sx = st.x + currentPx * 0.95
      ctx.globalAlpha = st.alpha
      ctx.drawImage(sandStreakSprite, sx, sy, st.length, st.height)
    }
  }

  for (let i = 0; i < dustMotes.length; i++) {
    const m = dustMotes[i]
    if (dt > 0) {
      m.x += m.vx * (0.7 + windGust * 0.3) * dt * currentMotionFactor
      m.y += (m.vy + Math.sin(timeSec * 0.95 + m.phase) * 6) * dt * currentMotionFactor
      if (m.x > w + 20) {
        m.x = -20
        m.y = Math.random() * h
      }
      if (m.y < -12) m.y = h + 12
      if (m.y > h + 12) m.y = -12
    }
    const dist = Math.hypot(m.x - sunX, m.y - sunY)
    const boost = Math.max(0, 1 - dist / (w * 0.4))
    const sz = m.size * (5 + boost * 3.2)
    ctx.globalAlpha = m.alpha * (0.55 + boost * 0.9) * (0.75 + Math.sin(timeSec * 2 + m.phase) * 0.25)
    ctx.drawImage(haloSprites[m.haloIdx], m.x - sz / 2, m.y - sz / 2, sz, sz)
  }

  ctx.lineCap = 'round'
  for (let i = 0; i < embers.length; i++) {
    const e = embers[i]
    const vx = e.vx * windGust + Math.sin(timeSec * 2.1 + e.phase) * 14
    const vy = e.vy + Math.cos(timeSec * 1.7 + e.phase) * 8
    if (dt > 0) {
      e.age += dt * currentMotionFactor
      if (e.age >= e.life || e.y < -28 || e.x < -36 || e.x > w + 36) {
        respawnEmber(e, false)
        continue
      }
      e.x += vx * dt * currentMotionFactor
      e.y += vy * dt * currentMotionFactor
    }

    const t = e.age / e.life
    const fade = Math.min(1, e.age / 0.35) * (t > 0.68 ? 1 - (t - 0.68) / 0.32 : 1)
    const flicker = 0.72 + Math.sin(timeSec * 9.2 + e.phase) * 0.28
    const alpha = fade * flicker

    ctx.strokeStyle = '#ff6a2b'
    ctx.lineWidth = e.size * 1.05
    ctx.globalAlpha = alpha * 0.45
    ctx.beginPath()
    ctx.moveTo(e.x, e.y)
    ctx.lineTo(e.x - vx * 0.11, e.y - vy * 0.11)
    ctx.stroke()

    ctx.strokeStyle = '#ffd28a'
    ctx.lineWidth = e.size * 0.55
    ctx.globalAlpha = alpha * 0.86
    ctx.beginPath()
    ctx.moveTo(e.x, e.y)
    ctx.lineTo(e.x - vx * 0.05, e.y - vy * 0.05)
    ctx.stroke()

    const hSz = e.size * 6.4
    ctx.globalAlpha = alpha * 0.92
    ctx.drawImage(haloSprites[i % 4 === 0 ? 0 : 1], e.x - hSz / 2, e.y - hSz / 2, hSz, hSz)
  }

  // ================= Pass 5 (source-over)：两侧 3D 翻飞余烬灰片与金属碎屑 =================
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < ashShards.length; i++) {
    const sh = ashShards[i]
    if (dt > 0) {
      sh.x += sh.vx * windGust * dt * currentMotionFactor
      sh.y += (sh.vy + Math.sin(sh.tumblePhase) * 8) * dt * currentMotionFactor
      sh.rot += sh.rotSpeed * dt * currentMotionFactor
      sh.tumblePhase += sh.tumbleSpeed * dt * currentMotionFactor
      if (sh.y < -36 || sh.x < -40 || sh.x > w + 40) {
        respawnAshShard(sh, false)
      }
    }
    const sprite = shardSprites[sh.spriteIdx]
    if (!sprite) continue
    const tumbleScale = 0.32 + Math.abs(Math.cos(sh.tumblePhase)) * 0.68
    const cos = Math.cos(sh.rot)
    const sin = Math.sin(sh.rot)
    const half = sh.size * 0.5
    ctx.setTransform(
      cos * dpr,
      sin * dpr,
      -sin * tumbleScale * dpr,
      cos * tumbleScale * dpr,
      sh.x * dpr,
      sh.y * dpr
    )
    ctx.globalAlpha = sh.alpha
    ctx.drawImage(sprite, -half, -half, sh.size, sh.size)
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.globalAlpha = 1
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

  grainTextureUrl.value = buildGrainDataUrl()
  buildSpriteAtlas()
  syncCanvasSize(true)
  initPools()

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

  releaseCanvas(mechaCanvas.value)
  releaseCanvas(duskVeilCanvas)
  haloSprites.forEach(releaseCanvas)
  sparkleSprites.forEach(releaseCanvas)
  beamSprites.forEach(releaseCanvas)
  reactorRingSprites.forEach(releaseCanvas)
  releaseCanvas(wingFeatherSprite)
  releaseCanvas(smokeSprite)
  releaseCanvas(sandStreakSprite)
  shardSprites.forEach(releaseCanvas)
  birdSprites.forEach(releaseCanvas)
  releaseCanvas(turbineRotorSprite)
  releaseCanvas(flameSprite)
  releaseCanvas(waterRippleSprite)
  releaseCanvas(swordBladeAuraSprite)
  releaseCanvas(shieldFieldAuraSprite)

  mainCtx = null
  duskVeilCanvas = null
  haloSprites = []
  sparkleSprites = []
  beamSprites = []
  reactorRingSprites = []
  wingFeatherSprite = null
  smokeSprite = null
  sandStreakSprite = null
  shardSprites = []
  birdSprites = []
  turbineRotorSprite = null
  flameSprite = null
  waterRippleSprite = null
  swordBladeAuraSprite = null
  shieldFieldAuraSprite = null
  smokePuffs = []
  sandStreaks = []
  dustMotes = []
  embers = []
  ashShards = []
  sunsetBirds = []
})
</script>

<style lang="scss" scoped>
.wasteland-background {
  --px: 0px;
  --py: 0px;

  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: -1;
  pointer-events: none;
  background: #0d060a;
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

.dusk-backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  background:
    radial-gradient(ellipse 46% 32% at 22% 18%, rgba(255, 118, 56, 0.2) 0%, transparent 70%),
    radial-gradient(ellipse 46% 32% at 78% 18%, rgba(255, 152, 68, 0.18) 0%, transparent 70%),
    radial-gradient(ellipse 68% 46% at 50% 42%, rgba(255, 148, 58, 0.48) 0%, rgba(194, 71, 29, 0.28) 46%, transparent 78%),
    radial-gradient(ellipse 98% 36% at 50% 60%, rgba(240, 140, 58, 0.36) 0%, rgba(138, 44, 24, 0.2) 56%, transparent 86%),
    linear-gradient(
      180deg,
      #0d060a 0%,
      #2c101b 22%,
      #6b1f1e 38%,
      #c2471d 52%,
      #7c2918 64%,
      #240f0f 82%,
      #090406 100%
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
    transform: translate3d(calc(var(--px) * 0.16), calc(var(--py) * 0.16), 0);
  }

  &.layer-mid {
    z-index: 2;
    transform: translate3d(calc(var(--px) * 0.4), calc(var(--py) * 0.4), 0);
  }
}

.mecha-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 3;
  pointer-events: none;
}

.mecha-frame {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}

.frame-corner {
  position: absolute;
  width: 152px;
  height: 152px;

  &.top-left {
    top: 10px;
    left: 10px;
  }

  &.top-right {
    top: 10px;
    right: 10px;
  }

  &.bottom-left {
    bottom: 10px;
    left: 10px;
  }

  &.bottom-right {
    bottom: 10px;
    right: 10px;
  }
}

.frame-divider {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: min(332px, 38vw);
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(232, 168, 76, 0.48) 24%,
    rgba(255, 136, 64, 0.72) 50%,
    rgba(232, 168, 76, 0.48) 76%,
    transparent 100%
  );

  &::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 7px;
    height: 7px;
    transform: translate(-50%, -50%) rotate(45deg);
    background: #ff7a38;
    border: 1px solid rgba(255, 224, 154, 0.92);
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
  .mecha-frame {
    display: none;
  }
}

.mecha-grain {
  position: absolute;
  inset: 0;
  z-index: 5;
  opacity: 0.028;
  mix-blend-mode: overlay;
  background-repeat: repeat;
  background-size: 128px 128px;
  pointer-events: none;
}

.mecha-vignette {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  background:
    radial-gradient(
      ellipse 88% 82% at 50% 46%,
      transparent 44%,
      rgba(14, 7, 7, 0.34) 76%,
      rgba(6, 3, 4, 0.78) 100%
    ),
    linear-gradient(
      180deg,
      rgba(10, 5, 6, 0.32) 0%,
      transparent 16%,
      transparent 82%,
      rgba(6, 3, 4, 0.48) 100%
    );
}
</style>
