<template>
  <div
    ref="containerRef"
    class="quantum-background"
    :class="{ embedded, 'is-paused': isAnimationPaused }"
    aria-hidden="true"
  >
    <!-- 第0层：静态瑰丽黑曜紫宝石星云天幕（GPU 一次光栅化） -->
    <div class="void-backdrop"></div>

    <!-- 第1层：100% 静态远景全视口宏大架构（零内部动画、零 filter/mask） -->
    <svg
      class="scene-svg layer-far"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <!-- 奇点宽幅星冕光晕 -->
        <radialGradient :id="`${uid}-singCorona`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff4ff" stop-opacity="0.42" />
          <stop offset="18%" stop-color="#e0b8ff" stop-opacity="0.32" />
          <stop offset="38%" stop-color="#b86bff" stop-opacity="0.24" />
          <stop offset="58%" stop-color="#f038a8" stop-opacity="0.14" />
          <stop offset="78%" stop-color="#22e6ff" stop-opacity="0.06" />
          <stop offset="100%" stop-color="#05020d" stop-opacity="0" />
        </radialGradient>

        <!-- 静态外层吸积薄纱椭圆晕（确保首帧与暂停态依然震撼） -->
        <radialGradient :id="`${uid}-staticDiskHalo`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f5e6ff" stop-opacity="0" />
          <stop offset="22%" stop-color="#ffd9c2" stop-opacity="0.22" />
          <stop offset="38%" stop-color="#f038a8" stop-opacity="0.3" />
          <stop offset="56%" stop-color="#b86bff" stop-opacity="0.28" />
          <stop offset="76%" stop-color="#22e6ff" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#22e6ff" stop-opacity="0" />
        </radialGradient>

        <!-- 底部镜面深渊底幕 -->
        <linearGradient :id="`${uid}-sanctumFloor`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#0f0624" stop-opacity="0.28" />
          <stop offset="34%" stop-color="#14072d" stop-opacity="0.72" />
          <stop offset="72%" stop-color="#0a031a" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#030108" stop-opacity="0.98" />
        </linearGradient>

        <!-- 弯曲时空网格渐变 -->
        <linearGradient :id="`${uid}-gridLat`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#6340f5" stop-opacity="0" />
          <stop offset="16%" stop-color="#b86bff" stop-opacity="0.22" />
          <stop offset="50%" stop-color="#22e6ff" stop-opacity="0.38" />
          <stop offset="84%" stop-color="#f038a8" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#6340f5" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-gridLon`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#22e6ff" stop-opacity="0.34" />
          <stop offset="44%" stop-color="#b86bff" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#f038a8" stop-opacity="0.06" />
        </linearGradient>

        <!-- 顶部穹顶星弧与高维星盘渐变 -->
        <linearGradient :id="`${uid}-topArc`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#b86bff" stop-opacity="0" />
          <stop offset="28%" stop-color="#22e6ff" stop-opacity="0.28" />
          <stop offset="50%" stop-color="#f5e6ff" stop-opacity="0.46" />
          <stop offset="72%" stop-color="#f038a8" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#b86bff" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-astrolabeRing`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#22e6ff" stop-opacity="0.54" />
          <stop offset="34%" stop-color="#e0b8ff" stop-opacity="0.44" />
          <stop offset="68%" stop-color="#f038a8" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#6340f5" stop-opacity="0.2" />
        </linearGradient>

        <linearGradient :id="`${uid}-vaultStone`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1e0d3a" />
          <stop offset="55%" stop-color="#0e0620" />
          <stop offset="100%" stop-color="#05020d" />
        </linearGradient>

        <!-- 曼荼罗光池倒影渐变 -->
        <radialGradient :id="`${uid}-mandalaGlow`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#22e6ff" stop-opacity="0.26" />
          <stop offset="38%" stop-color="#b86bff" stop-opacity="0.2" />
          <stop offset="72%" stop-color="#f038a8" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#05020d" stop-opacity="0" />
        </radialGradient>

        <linearGradient :id="`${uid}-mirrorLadder`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#f5e6ff" stop-opacity="0.24" />
          <stop offset="35%" stop-color="#b86bff" stop-opacity="0.18" />
          <stop offset="75%" stop-color="#22e6ff" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#05020d" stop-opacity="0" />
        </linearGradient>

        <!-- 左上崩塌星环母星 -->
        <radialGradient :id="`${uid}-moonHalo`" cx="58%" cy="48%" r="54%">
          <stop offset="0%" stop-color="#f038a8" stop-opacity="0.34" />
          <stop offset="36%" stop-color="#8b3dff" stop-opacity="0.22" />
          <stop offset="72%" stop-color="#22e6ff" stop-opacity="0.09" />
          <stop offset="100%" stop-color="#05020d" stop-opacity="0" />
        </radialGradient>

        <radialGradient :id="`${uid}-moonBody`" cx="74%" cy="44%" r="80%" fx="82%" fy="42%">
          <stop offset="0%" stop-color="#4e1f7e" />
          <stop offset="28%" stop-color="#280f48" />
          <stop offset="60%" stop-color="#110623" />
          <stop offset="100%" stop-color="#04020a" />
        </radialGradient>

        <radialGradient :id="`${uid}-moonShadow`" cx="86%" cy="42%" r="92%">
          <stop offset="0%" stop-color="#05020c" stop-opacity="0" />
          <stop offset="44%" stop-color="#080316" stop-opacity="0.2" />
          <stop offset="74%" stop-color="#04010c" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#020006" stop-opacity="0.96" />
        </radialGradient>

        <linearGradient :id="`${uid}-moonRim`" x1="100%" y1="24%" x2="10%" y2="86%">
          <stop offset="0%" stop-color="#fff4ff" stop-opacity="0.96" />
          <stop offset="26%" stop-color="#22e6ff" stop-opacity="0.82" />
          <stop offset="56%" stop-color="#b86bff" stop-opacity="0.4" />
          <stop offset="86%" stop-color="#8b3dff" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-moonRingFront`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#6340f5" stop-opacity="0.18" />
          <stop offset="28%" stop-color="#b86bff" stop-opacity="0.56" />
          <stop offset="58%" stop-color="#f038a8" stop-opacity="0.64" />
          <stop offset="82%" stop-color="#22e6ff" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#f5e6ff" stop-opacity="0.32" />
        </linearGradient>

        <linearGradient :id="`${uid}-moonRingBack`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#6340f5" stop-opacity="0.12" />
          <stop offset="40%" stop-color="#b86bff" stop-opacity="0.36" />
          <stop offset="76%" stop-color="#22e6ff" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#f038a8" stop-opacity="0.16" />
        </linearGradient>

        <linearGradient :id="`${uid}-magmaVein`" x1="100%" y1="50%" x2="0%" y2="50%">
          <stop offset="0%" stop-color="#fff4ff" stop-opacity="0.96" />
          <stop offset="28%" stop-color="#f038a8" stop-opacity="0.84" />
          <stop offset="66%" stop-color="#22e6ff" stop-opacity="0.62" />
          <stop offset="100%" stop-color="#8b3dff" stop-opacity="0.18" />
        </linearGradient>

        <linearGradient :id="`${uid}-tidalDust`" x1="0%" y1="45%" x2="100%" y2="55%">
          <stop offset="0%" stop-color="#f038a8" stop-opacity="0.4" />
          <stop offset="32%" stop-color="#b86bff" stop-opacity="0.28" />
          <stop offset="70%" stop-color="#22e6ff" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#e0b8ff" stop-opacity="0" />
        </linearGradient>

        <clipPath :id="`${uid}-moonClip`">
          <circle cx="0" cy="0" r="104" />
        </clipPath>

        <!-- 中左量子星门残环 -->
        <radialGradient :id="`${uid}-gateCore`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#e0faff" stop-opacity="0.34" />
          <stop offset="34%" stop-color="#22e6ff" stop-opacity="0.24" />
          <stop offset="68%" stop-color="#8b3dff" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#05020d" stop-opacity="0" />
        </radialGradient>

        <linearGradient :id="`${uid}-gateRing`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f0faff" stop-opacity="0.72" />
          <stop offset="36%" stop-color="#22e6ff" stop-opacity="0.52" />
          <stop offset="74%" stop-color="#b86bff" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#f038a8" stop-opacity="0.2" />
        </linearGradient>

        <!-- 右上巨型高维时空裂隙 -->
        <radialGradient :id="`${uid}-riftAura`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.52" />
          <stop offset="22%" stop-color="#22e6ff" stop-opacity="0.32" />
          <stop offset="48%" stop-color="#f038a8" stop-opacity="0.24" />
          <stop offset="76%" stop-color="#6340f5" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#05020d" stop-opacity="0" />
        </radialGradient>

        <linearGradient :id="`${uid}-riftCore`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#22e6ff" stop-opacity="0" />
          <stop offset="16%" stop-color="#22e6ff" stop-opacity="0.88" />
          <stop offset="48%" stop-color="#ffffff" stop-opacity="1" />
          <stop offset="70%" stop-color="#f038a8" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#8b3dff" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-riftEdge`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#22e6ff" stop-opacity="0.9" />
          <stop offset="50%" stop-color="#f5e6ff" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#f038a8" stop-opacity="0.86" />
        </linearGradient>

        <!-- 中下黑曜晶石碎带尘弧 -->
        <linearGradient :id="`${uid}-beltDust`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#b86bff" stop-opacity="0" />
          <stop offset="24%" stop-color="#b86bff" stop-opacity="0.18" />
          <stop offset="50%" stop-color="#22e6ff" stop-opacity="0.2" />
          <stop offset="76%" stop-color="#f038a8" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#b86bff" stop-opacity="0" />
        </linearGradient>

        <!-- 远景多层黑曜晶簇山脊 -->
        <linearGradient :id="`${uid}-ridgeFar`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#231044" />
          <stop offset="48%" stop-color="#110727" />
          <stop offset="100%" stop-color="#05020d" />
        </linearGradient>

        <linearGradient :id="`${uid}-ridgeBack`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#180a30" />
          <stop offset="55%" stop-color="#0b041c" />
          <stop offset="100%" stop-color="#04010a" />
        </linearGradient>

        <linearGradient :id="`${uid}-ridgeHighlightL`" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#22e6ff" stop-opacity="0.68" />
          <stop offset="48%" stop-color="#b86bff" stop-opacity="0.46" />
          <stop offset="100%" stop-color="#6340f5" stop-opacity="0.1" />
        </linearGradient>

        <linearGradient :id="`${uid}-ridgeHighlightR`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f038a8" stop-opacity="0.66" />
          <stop offset="48%" stop-color="#b86bff" stop-opacity="0.44" />
          <stop offset="100%" stop-color="#22e6ff" stop-opacity="0.1" />
        </linearGradient>
      </defs>

      <!-- 1. 顶部破碎苍穹・高维星冠拱顶与左右约束浮塔 -->
      <g class="sky-crown-vault">
        <!-- 巨型破碎黑曜几何肋拱骨架 -->
        <path
          d="M -40 220 Q 260 66 560 44 L 560 -24 L -40 -24 Z"
          :fill="`url(#${uid}-vaultStone)`"
          opacity="0.58"
        />
        <path
          d="M 1960 220 Q 1660 66 1360 44 L 1360 -24 L 1960 -24 Z"
          :fill="`url(#${uid}-vaultStone)`"
          opacity="0.58"
        />
        <g fill="none">
          <path d="M -40 214 Q 320 42 740 8 Q 960 -12 1180 8 Q 1600 42 1960 214" :stroke="`url(#${uid}-topArc)`" stroke-width="2" />
          <path d="M 120 -18 Q 960 198 1800 -18" :stroke="`url(#${uid}-topArc)`" stroke-width="1.35" opacity="0.82" />
          <path d="M 290 -14 Q 960 144 1630 -14" stroke="#b86bff" stroke-opacity="0.32" stroke-width="1.1" stroke-dasharray="18 12" />
          <path d="M 480 -10 Q 960 98 1440 -10" stroke="#22e6ff" stroke-opacity="0.32" stroke-width="0.95" stroke-dasharray="5 11" />
          <!-- 贯穿顶部与双浮塔的量子牵引线 -->
          <path d="M 560 102 Q 758 142 960 92 Q 1162 142 1360 102" stroke="#22e6ff" stroke-opacity="0.32" stroke-width="1.15" stroke-dasharray="10 8" />
          <path d="M 560 102 Q 758 76 960 132 Q 1162 76 1360 102" stroke="#f038a8" stroke-opacity="0.24" stroke-width="0.95" stroke-dasharray="4 10" />
        </g>

        <!-- 中央悬吊倒置虚空星冠 / 高维浑仪吊饰 (960, 0..150) -->
        <g class="void-star-crown" transform="translate(960 0)">
          <line x1="-112" y1="-16" x2="-46" y2="54" stroke="#b86bff" stroke-opacity="0.48" stroke-width="1.2" />
          <line x1="112" y1="-16" x2="46" y2="54" stroke="#b86bff" stroke-opacity="0.48" stroke-width="1.2" />
          <line x1="0" y1="-16" x2="0" y2="146" stroke="#22e6ff" stroke-opacity="0.54" stroke-width="1.4" stroke-dasharray="6 4" />
          <!-- 交叉浑仪环 -->
          <ellipse cx="0" cy="72" rx="76" ry="22" fill="none" stroke="#e0b8ff" stroke-opacity="0.58" stroke-width="1.4" />
          <ellipse cx="0" cy="72" rx="56" ry="18" transform="rotate(-18 0 72)" fill="none" stroke="#22e6ff" stroke-opacity="0.6" stroke-width="1.2" />
          <ellipse cx="0" cy="72" rx="56" ry="18" transform="rotate(18 0 72)" fill="none" stroke="#f038a8" stroke-opacity="0.56" stroke-width="1.2" />
          <!-- 冠尖菱晶 -->
          <polygon points="0,34 16,72 0,110 -16,72" fill="#170830" stroke="#e0b8ff" stroke-opacity="0.82" stroke-width="1.4" />
          <polygon points="0,48 9,72 0,96 -9,72" fill="#22e6ff" fill-opacity="0.72" />
          <circle cx="0" cy="72" r="4.2" fill="#ffffff" />
          <polygon points="0,126 6,138 0,150 -6,138" fill="#f038a8" stroke="#f5e6ff" stroke-width="0.9" />
          <!-- 左右翼尖饰 -->
          <polygon points="-76,72 -94,64 -102,72 -94,80" fill="#1a0a36" stroke="#22e6ff" stroke-opacity="0.66" stroke-width="1" />
          <polygon points="76,72 94,64 102,72 94,80" fill="#1a0a36" stroke="#f038a8" stroke-opacity="0.66" stroke-width="1" />
        </g>

        <!-- 左右悬空量子约束浮塔 (560, 102) 与 (1360, 102) -->
        <g v-for="pylon in floatingPylons" :key="`pylon-${pylon.id}`" :transform="`translate(${pylon.x} ${pylon.y})`">
          <line x1="0" y1="-120" x2="0" y2="-46" stroke="#b86bff" stroke-opacity="0.34" stroke-width="1.1" stroke-dasharray="6 6" />
          <ellipse cx="0" cy="0" rx="34" ry="10" fill="none" :stroke="pylon.accent" stroke-opacity="0.58" stroke-width="1.2" />
          <polygon points="0,-46 18,-8 10,32 0,46 -10,32 -18,-8" :fill="`url(#${uid}-vaultStone)`" :stroke="pylon.accent" stroke-opacity="0.72" stroke-width="1.3" />
          <line x1="0" y1="-34" x2="0" y2="34" :stroke="pylon.accent" stroke-opacity="0.56" stroke-width="1.2" />
          <polygon points="0,-10 7,0 0,10 -7,0" fill="#f5e6ff" />
          <circle cx="0" cy="0" r="3" :fill="pylon.accent" />
          <!-- 浮塔下方细小碎块 -->
          <polygon points="-14,48 -6,58 -18,62" fill="#14072b" stroke="#b86bff" stroke-opacity="0.5" stroke-width="0.9" />
          <polygon points="12,52 18,64 8,66" fill="#14072b" :stroke="pylon.accent" stroke-opacity="0.5" stroke-width="0.9" />
        </g>
      </g>

      <!-- 2. 底部虚空视界圣坛・深渊镜面、透视弯曲网格、八芒湮灭曼荼罗与浮空断桥 -->
      <g class="void-sanctum-floor">
        <rect x="-40" y="772" width="2000" height="330" :fill="`url(#${uid}-sanctumFloor)`" />

        <!-- 奇点水镜倒影光梯 -->
        <polygon points="780,772 1140,772 1320,1080 600,1080" :fill="`url(#${uid}-mirrorLadder)`" />

        <!-- 11 条弯曲纬线 + 21 条透视经线 -->
        <g fill="none">
          <path
            v-for="lat in spacetimeLatitudes"
            :key="`lat-${lat.idx}`"
            :d="lat.d"
            :stroke="`url(#${uid}-gridLat)`"
            :stroke-width="lat.width"
            :opacity="lat.opacity"
          />
          <path
            v-for="lon in spacetimeLongitudes"
            :key="`lon-${lon.idx}`"
            :d="lon.d"
            :stroke="`url(#${uid}-gridLon)`"
            stroke-width="1"
            :opacity="lon.opacity"
          />
        </g>

        <!-- 左右对称通往中央地徽的悬浮破碎黑曜引桥石阶 -->
        <g class="floating-causeways">
          <g v-for="step in causewayStepsLeft" :key="`csl-${step.idx}`">
            <polygon :points="step.pts" :fill="`url(#${uid}-vaultStone)`" stroke="#b86bff" stroke-opacity="0.46" stroke-width="1.15" />
            <polyline :points="step.rim" fill="none" stroke="#22e6ff" stroke-opacity="0.62" stroke-width="1.2" />
          </g>
          <g v-for="step in causewayStepsRight" :key="`csr-${step.idx}`">
            <polygon :points="step.pts" :fill="`url(#${uid}-vaultStone)`" stroke="#f038a8" stroke-opacity="0.46" stroke-width="1.15" />
            <polyline :points="step.rim" fill="none" stroke="#f038a8" stroke-opacity="0.62" stroke-width="1.2" />
          </g>
        </g>

        <!-- 中央透视八芒虚空湮灭曼荼罗地徽 (960, 952) -->
        <g class="annihilation-mandala" transform="translate(960 952)">
          <ellipse cx="0" cy="0" rx="348" ry="96" :fill="`url(#${uid}-mandalaGlow)`" />
          <g fill="none">
            <ellipse cx="0" cy="0" rx="310" ry="84" :stroke="`url(#${uid}-astrolabeRing)`" stroke-width="2" />
            <ellipse cx="0" cy="0" rx="284" ry="76" stroke="#22e6ff" stroke-opacity="0.44" stroke-width="1.2" stroke-dasharray="18 8 4 8" />
            <ellipse cx="0" cy="0" rx="236" ry="62" stroke="#e0b8ff" stroke-opacity="0.42" stroke-width="1.3" />
            <ellipse cx="0" cy="0" rx="184" ry="48" stroke="#f038a8" stroke-opacity="0.46" stroke-width="1.1" stroke-dasharray="10 8" />
            <ellipse cx="0" cy="0" rx="126" ry="33" stroke="#22e6ff" stroke-opacity="0.54" stroke-width="1.2" />
            <ellipse cx="0" cy="0" rx="64" ry="17" stroke="#f5e6ff" stroke-opacity="0.7" stroke-width="1.2" />
          </g>
          <!-- 8 道透视辐射星芒 -->
          <g stroke-linecap="round">
            <line
              v-for="ray in mandalaRays"
              :key="`mr-${ray.idx}`"
              :x1="ray.x1"
              :y1="ray.y1"
              :x2="ray.x2"
              :y2="ray.y2"
              :stroke="ray.color"
              :stroke-opacity="ray.major ? 0.62 : 0.34"
              :stroke-width="ray.major ? 1.5 : 1"
            />
          </g>
          <!-- 透视内嵌八芒星多边形 -->
          <polygon :points="mandalaStarA" fill="none" stroke="#b86bff" stroke-opacity="0.48" stroke-width="1.2" />
          <polygon :points="mandalaStarB" fill="none" stroke="#22e6ff" stroke-opacity="0.48" stroke-width="1.2" />
          <!-- 16 枚几何星钉 -->
          <g v-for="stud in mandalaStuds" :key="`ms-${stud.idx}`" :transform="`translate(${stud.x} ${stud.y})`">
            <polygon points="0,-3.5 4.8,0 0,3.5 -4.8,0" :fill="stud.fill" />
          </g>
        </g>
      </g>

      <!-- 3. 扩容太初湮灭奇点底层星冕、神圣几何星盘与双螺旋磁场弧 -->
      <g class="singularity-astrolabe" transform="translate(960 412)">
        <!-- 宽幅星冕 (r = 640) -->
        <circle cx="0" cy="0" r="640" :fill="`url(#${uid}-singCorona)`" />

        <!-- 8 道贯穿全屏的细微测地辐射光丝 -->
        <g stroke="#c4b5fd" stroke-width="0.9" stroke-opacity="0.16" stroke-dasharray="14 22">
          <line v-for="gr in geodesicRays" :key="`geo-${gr.idx}`" :x1="gr.x1" :y1="gr.y1" :x2="gr.x2" :y2="gr.y2" />
        </g>

        <!-- 串联全境远景天体的远距大星轨弧线 (r = 532) -->
        <g fill="none">
          <circle cx="0" cy="0" r="532" :stroke="`url(#${uid}-astrolabeRing)`" stroke-width="1.15" stroke-dasharray="40 16 6 16" opacity="0.72" />
          <circle cx="0" cy="0" r="478" stroke="#b86bff" stroke-opacity="0.18" stroke-width="0.95" stroke-dasharray="6 18" />
          <circle cx="0" cy="0" r="414" :stroke="`url(#${uid}-astrolabeRing)`" stroke-width="1.5" stroke-dasharray="28 10 4 10" opacity="0.92" />
          <circle cx="0" cy="0" r="392" stroke="#22e6ff" stroke-opacity="0.2" stroke-width="0.9" />
          <circle cx="0" cy="0" r="312" stroke="#e0b8ff" stroke-opacity="0.34" stroke-width="1.2" />
          <circle cx="0" cy="0" r="238" stroke="#f038a8" stroke-opacity="0.28" stroke-width="1.1" stroke-dasharray="12 8" />
        </g>

        <!-- r = 238 十二瓣高维相位共振花瓣环与菱形星钉 -->
        <g fill="none">
          <path
            v-for="petal in phasePetals"
            :key="`pp-${petal.idx}`"
            :d="petal.d"
            :stroke="petal.stroke"
            stroke-opacity="0.34"
            stroke-width="1.2"
          />
        </g>
        <g v-for="petal in phasePetals" :key="`ps-${petal.idx}`" :transform="`translate(${petal.sx} ${petal.sy})`">
          <polygon points="0,-4 4,0 0,4 -4,0" :fill="petal.stroke" fill-opacity="0.82" />
        </g>

        <!-- r = 312 四十八道精密分度刻度环 + 4 象限能量括弧 -->
        <g stroke="#d8b4fe" stroke-linecap="round">
          <line
            v-for="tick in astrolabeTicks48"
            :key="`at48-${tick.idx}`"
            :x1="tick.x1"
            :y1="tick.y1"
            :x2="tick.x2"
            :y2="tick.y2"
            :stroke-width="tick.major ? 1.6 : 0.85"
            :stroke-opacity="tick.major ? 0.56 : 0.24"
          />
        </g>
        <g fill="none" stroke-width="2.4" stroke-linecap="round">
          <path d="M -228 -228 A 322 322 0 0 1 -134 -292" stroke="#22e6ff" stroke-opacity="0.54" />
          <path d="M 134 -292 A 322 322 0 0 1 228 -228" stroke="#f038a8" stroke-opacity="0.54" />
          <path d="M 228 228 A 322 322 0 0 1 134 292" stroke="#22e6ff" stroke-opacity="0.5" />
          <path d="M -134 292 A 322 322 0 0 1 -228 228" stroke="#f038a8" stroke-opacity="0.5" />
        </g>

        <!-- r = 414 十二枚几何符文圆徽（交替四芒星印与嵌套轨道） -->
        <g v-for="med in runeMedallions" :key="`rm-${med.idx}`" :transform="`translate(${med.x} ${med.y})`">
          <circle cx="0" cy="0" r="14" fill="#0d051f" :stroke="med.stroke" stroke-opacity="0.62" stroke-width="1.2" />
          <template v-if="med.kind === 0">
            <path d="M 0 -9 L 2.2 -2.2 L 9 0 L 2.2 2.2 L 0 9 L -2.2 2.2 L -9 0 L -2.2 -2.2 Z" fill="#f5e6ff" fill-opacity="0.88" />
          </template>
          <template v-else>
            <ellipse cx="0" cy="0" rx="9" ry="4" transform="rotate(-30)" fill="none" stroke="#22e6ff" stroke-opacity="0.84" stroke-width="1.1" />
            <ellipse cx="0" cy="0" rx="9" ry="4" transform="rotate(30)" fill="none" stroke="#f038a8" stroke-opacity="0.84" stroke-width="1.1" />
            <circle cx="0" cy="0" r="2.2" fill="#f5e6ff" />
          </template>
        </g>

        <!-- 沿两极喷流轴 (-14deg 法线) 的双螺旋磁场能量缠绕弧 -->
        <g transform="rotate(-14)" fill="none" stroke-linecap="round">
          <path d="M 0 -132 C -54 -200 54 -268 0 -344 C -42 -404 42 -460 0 -520" stroke="#22e6ff" stroke-opacity="0.34" stroke-width="1.8" />
          <path d="M 0 -132 C 54 -200 -54 -268 0 -344 C 42 -404 -42 -460 0 -520" stroke="#f038a8" stroke-opacity="0.32" stroke-width="1.6" />
          <path d="M 0 132 C -46 196 46 258 0 326 C -38 380 38 432 0 478" stroke="#22e6ff" stroke-opacity="0.3" stroke-width="1.6" />
          <path d="M 0 132 C 46 196 -46 258 0 326 C 38 380 -38 432 0 478" stroke="#f038a8" stroke-opacity="0.28" stroke-width="1.5" />
        </g>

        <!-- 静态爱因斯坦光弧支撑 -->
        <g fill="none">
          <path d="M -184 -32 A 188 214 0 0 1 184 -32" stroke="#e0b8ff" stroke-opacity="0.28" stroke-width="2" />
          <path d="M -218 -20 A 222 246 0 0 1 218 -20" stroke="#22e6ff" stroke-opacity="0.18" stroke-width="1.2" stroke-dasharray="16 10" />
          <path d="M -184 32 A 188 214 0 0 0 184 32" stroke="#f038a8" stroke-opacity="0.24" stroke-width="1.8" />
        </g>

        <!-- 静态扩容外层薄纱吸积光晕 (rx=580, ry=136) 含卡西尼共振暗缝 -->
        <g transform="rotate(-14)">
          <ellipse cx="0" cy="0" rx="580" ry="136" :fill="`url(#${uid}-staticDiskHalo)`" />
          <ellipse cx="0" cy="0" rx="532" ry="124" fill="none" stroke="#22e6ff" stroke-opacity="0.22" stroke-width="1.3" stroke-dasharray="60 22 10 22" />
          <ellipse cx="0" cy="0" rx="456" ry="104" fill="none" stroke="#f038a8" stroke-opacity="0.26" stroke-width="1.5" stroke-dasharray="84 18" />
          <ellipse cx="0" cy="0" rx="392" ry="88" fill="none" stroke="#05020d" stroke-opacity="0.48" stroke-width="6" />
          <ellipse cx="0" cy="0" rx="338" ry="76" fill="none" stroke="#e0b8ff" stroke-opacity="0.34" stroke-width="1.3" />
          <ellipse cx="0" cy="0" rx="268" ry="58" fill="none" stroke="#22e6ff" stroke-opacity="0.38" stroke-width="1.1" />
        </g>
      </g>

      <!-- 4. 左上扩容：崩塌的星环母星与壮观潮汐虹吸洪流 (translate(232 252)) -->
      <g class="disrupted-mother-planet" transform="translate(232 252)">
        <circle cx="14" cy="-6" r="196" :fill="`url(#${uid}-moonHalo)`" />

        <!-- 宽阔潮汐物质虹吸洪流直指中心吸积盘 -->
        <path
          d="M 68 -42 Q 210 -24 388 38 Q 496 76 588 124 Q 466 96 346 68 Q 198 34 72 44 Z"
          :fill="`url(#${uid}-tidalDust)`"
        />
        <path d="M 80 -22 Q 238 0 468 82" fill="none" stroke="#f5e6ff" stroke-opacity="0.3" stroke-width="1.4" stroke-dasharray="14 12" />
        <path d="M 76 14 Q 232 32 426 92" fill="none" stroke="#22e6ff" stroke-opacity="0.24" stroke-width="1.1" stroke-dasharray="6 10" />
        <path d="M 82 32 Q 212 52 368 96" fill="none" stroke="#f038a8" stroke-opacity="0.26" stroke-width="1.2" stroke-dasharray="10 14" />

        <!-- 后半破碎双层星环 -->
        <g transform="rotate(18)">
          <path d="M -154 0 A 154 36 0 0 1 154 0" fill="none" stroke="#f038a8" stroke-opacity="0.2" stroke-width="12" />
          <path d="M -186 0 A 186 44 0 0 1 186 0" fill="none" :stroke="`url(#${uid}-moonRingBack)`" stroke-width="18" />
          <path d="M -178 0 A 178 42 0 0 1 178 0" fill="none" stroke="#e0b8ff" stroke-opacity="0.26" stroke-width="1.2" stroke-dasharray="36 16" />
          <!-- 行星投射在左后星环的暗影 -->
          <path d="M -198 -6 L -78 -28 L -84 8 L -198 20 Z" fill="#05020d" fill-opacity="0.72" />
        </g>

        <!-- 母星球体本体 (r = 104) -->
        <circle cx="0" cy="0" r="104" :fill="`url(#${uid}-moonBody)`" />
        <g :clip-path="`url(#${uid}-moonClip)`">
          <!-- 弧形暗紫气旋云纹 -->
          <g transform="rotate(14)">
            <path d="M -120 -58 Q -8 -78 120 -50 L 120 -36 Q -8 -62 -120 -42 Z" fill="#b86bff" fill-opacity="0.22" />
            <path d="M -122 -14 Q 0 -34 122 -6 L 122 8 Q 0 -20 -122 0 Z" fill="#22e6ff" fill-opacity="0.16" />
            <path d="M -116 28 Q -4 14 116 36 L 116 50 Q -4 26 -116 42 Z" fill="#f038a8" fill-opacity="0.18" />
          </g>
          <circle cx="-38" cy="-28" r="22" fill="#090314" fill-opacity="0.44" />
          <circle cx="-18" cy="44" r="30" fill="#080212" fill-opacity="0.4" />
          <!-- 炽亮紫红/冰青熔岩裂谷脉络 -->
          <g fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 102 -14 L 72 -18 L 50 6 L 22 -4 L -4 22 L -36 16 L -74 36" :stroke="`url(#${uid}-magmaVein)`" stroke-width="5" opacity="0.92" />
            <path d="M 102 -14 L 72 -18 L 50 6 L 22 -4 L -4 22 L -36 16 L -74 36" stroke="#fff6ff" stroke-width="1.35" opacity="0.94" />
            <path d="M 72 -18 L 62 -48 L 36 -68" :stroke="`url(#${uid}-magmaVein)`" stroke-width="3.2" opacity="0.8" />
            <path d="M 50 6 L 68 38 L 44 68" :stroke="`url(#${uid}-magmaVein)`" stroke-width="3.2" opacity="0.8" />
            <path d="M 22 -4 L 6 -38 L -24 -54" stroke="#22e6ff" stroke-opacity="0.68" stroke-width="2" />
            <path d="M -4 22 L 10 56 L -14 82" stroke="#f038a8" stroke-opacity="0.62" stroke-width="1.8" />
          </g>
          <circle cx="0" cy="0" r="104" :fill="`url(#${uid}-moonShadow)`" />
        </g>

        <!-- 面向奇点的冰青-白紫菲涅尔亮边 -->
        <path d="M 44 -94 A 104 104 0 0 1 54 88" fill="none" :stroke="`url(#${uid}-moonRim)`" stroke-width="3.4" stroke-linecap="round" />
        <circle cx="0" cy="0" r="104" fill="none" stroke="#b86bff" stroke-opacity="0.28" stroke-width="1.1" />

        <!-- 前半破碎双层星环 -->
        <g transform="rotate(18)">
          <path d="M -154 0 A 154 36 0 0 0 154 0" fill="none" stroke="#22e6ff" stroke-opacity="0.34" stroke-width="12" />
          <path d="M -186 0 A 186 44 0 0 0 186 0" fill="none" :stroke="`url(#${uid}-moonRingFront)`" stroke-width="18" />
          <path d="M -176 0 A 176 41.5 0 0 0 176 0" fill="none" stroke="#f5e6ff" stroke-opacity="0.54" stroke-width="1.4" stroke-dasharray="48 14 8 18" />
        </g>

        <!-- 14 块渐远碎裂潮汐岩块直指中心吸积盘 -->
        <g v-for="frag in moonFragments14" :key="`mf-${frag.idx}`" :transform="`translate(${frag.x} ${frag.y}) rotate(${frag.rot})`">
          <polygon :points="frag.pts" fill="#14072b" :stroke="frag.rim" stroke-opacity="0.72" stroke-width="1" />
          <line :x1="frag.hx1" :y1="frag.hy1" :x2="frag.hx2" :y2="frag.hy2" stroke="#f5e6ff" stroke-opacity="0.84" stroke-width="1" />
        </g>
      </g>

      <!-- 5. 中左新增地标：悬空高维量子星门残环 (translate(352 578)) -->
      <g class="quantum-stargate" transform="translate(352 578)">
        <!-- 向中心奇点弯折的能量输送弧 -->
        <path d="M 88 -34 Q 214 -104 362 -118" fill="none" stroke="#22e6ff" stroke-opacity="0.28" stroke-width="1.3" stroke-dasharray="14 10" />
        <path d="M 96 -12 Q 218 -70 344 -90" fill="none" stroke="#b86bff" stroke-opacity="0.22" stroke-width="1" stroke-dasharray="6 10" />

        <g transform="rotate(22)">
          <!-- 星门内部青紫跃迁光膜 -->
          <ellipse cx="0" cy="0" rx="94" ry="30" :fill="`url(#${uid}-gateCore)`" />
          <!-- 后半主环弧 -->
          <path d="M -114 0 A 114 40 0 0 1 114 0" fill="none" stroke="#6340f5" stroke-opacity="0.34" stroke-width="10" />
          <path d="M -98 0 A 98 32 0 0 1 98 0" fill="none" stroke="#22e6ff" stroke-opacity="0.32" stroke-width="1.4" stroke-dasharray="10 6" />
          <!-- 前半高维双层几何星门环 -->
          <path d="M -114 0 A 114 40 0 0 0 114 0" fill="none" :stroke="`url(#${uid}-gateRing)`" stroke-width="10" />
          <path d="M -114 0 A 114 40 0 0 0 114 0" fill="none" stroke="#f0faff" stroke-opacity="0.62" stroke-width="1.4" />
          <path d="M -96 0 A 96 31 0 0 0 96 0" fill="none" stroke="#f038a8" stroke-opacity="0.46" stroke-width="1.3" stroke-dasharray="16 10" />
          <!-- 外侧约束棱柱与航标节点 -->
          <rect x="-126" y="-8" width="16" height="16" rx="2" fill="#130728" stroke="#22e6ff" stroke-opacity="0.72" stroke-width="1.2" />
          <rect x="110" y="-8" width="16" height="16" rx="2" fill="#130728" stroke="#f038a8" stroke-opacity="0.72" stroke-width="1.2" />
          <polygon points="0,-54 7,-42 0,-30 -7,-42" fill="#15082c" stroke="#22e6ff" stroke-opacity="0.78" stroke-width="1.1" />
          <polygon points="0,30 7,42 0,54 -7,42" fill="#15082c" stroke="#f038a8" stroke-opacity="0.78" stroke-width="1.1" />
          <circle cx="0" cy="-42" r="2.2" fill="#ffffff" />
          <circle cx="0" cy="42" r="2.2" fill="#ffffff" />
        </g>
      </g>

      <!-- 6. 右上扩容：340px 巨型高维维度裂隙与镜面碎晶群 (translate(1686 248)) -->
      <g class="spacetime-rift" transform="translate(1686 248)">
        <ellipse cx="0" cy="0" rx="196" ry="236" :fill="`url(#${uid}-riftAura)`" />

        <!-- 同心时空涟漪 -->
        <g fill="none">
          <ellipse cx="0" cy="0" rx="146" ry="198" transform="rotate(14)" stroke="#22e6ff" stroke-opacity="0.24" stroke-width="1.1" stroke-dasharray="22 14" />
          <ellipse cx="0" cy="0" rx="112" ry="172" transform="rotate(-10)" stroke="#f038a8" stroke-opacity="0.26" stroke-width="1.1" stroke-dasharray="10 12" />
          <ellipse cx="0" cy="0" rx="76" ry="142" transform="rotate(4)" stroke="#e0b8ff" stroke-opacity="0.24" stroke-width="1" />
        </g>

        <!-- 两层错位维度棱镜回声框 -->
        <polygon points="34,-174 96,-38 52,130 -24,168 -86,24 -38,-126" fill="none" stroke="#b86bff" stroke-opacity="0.4" stroke-width="1.4" stroke-dasharray="12 7" />
        <polygon points="18,-138 64,-24 32,102 -16,128 -60,16 -24,-98" fill="#0b041c" fill-opacity="0.46" stroke="#22e6ff" stroke-opacity="0.48" stroke-width="1.2" />

        <!-- 向四周劈出的分叉量子电弧 -->
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="-18,-66 -66,-92 -92,-76 -136,-102" stroke="#22e6ff" stroke-opacity="0.58" stroke-width="1.35" />
          <polyline points="20,-42 74,-72 104,-52 148,-76" stroke="#f038a8" stroke-opacity="0.56" stroke-width="1.3" />
          <polyline points="-26,28 -78,52 -114,34 -152,66" stroke="#e0b8ff" stroke-opacity="0.52" stroke-width="1.2" />
          <polyline points="16,66 64,98 102,86 138,118" stroke="#22e6ff" stroke-opacity="0.52" stroke-width="1.2" />
        </g>

        <!-- 约 340px 高维度裂口 -->
        <path
          d="M 14 -170 L -10 -100 L 24 -48 L -20 18 L 16 84 L -22 170 L 4 98 L -34 32 L 10 -36 L -24 -92 Z"
          fill="#04010c"
          stroke="#f038a8"
          stroke-opacity="0.78"
          stroke-width="6"
          stroke-linejoin="round"
        />
        <path
          d="M 14 -170 L -10 -100 L 24 -48 L -20 18 L 16 84 L -22 170 L 4 98 L -34 32 L 10 -36 L -24 -92 Z"
          :fill="`url(#${uid}-riftCore)`"
          :stroke="`url(#${uid}-riftEdge)`"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
        <polyline
          points="8,-146 -14,-88 14,-42 -22,22 8,86 -14,146"
          fill="none"
          stroke="#ffffff"
          stroke-opacity="0.96"
          stroke-width="1.6"
          stroke-linejoin="round"
        />

        <!-- 12 枚多面体折射空间碎镜 -->
        <g v-for="sh in riftMirrorShards" :key="`rs-${sh.idx}`" :transform="`translate(${sh.x} ${sh.y}) rotate(${sh.rot})`">
          <polygon :points="sh.pts" fill="#180a34" :stroke="sh.rim" stroke-opacity="0.78" stroke-width="1.05" />
          <line x1="-4" y1="-6" x2="5" y2="3" stroke="#f5e6ff" stroke-opacity="0.54" stroke-width="0.9" />
        </g>
      </g>

      <!-- 7. 中下新增：横跨下方的黑曜晶石与虚空碎石带 (x: 410..1510, y: 710..845) -->
      <g class="void-debris-belt">
        <path d="M 380 818 Q 960 676 1540 818" fill="none" :stroke="`url(#${uid}-beltDust)`" stroke-width="40" stroke-linecap="round" />
        <path d="M 400 814 Q 960 684 1520 814" fill="none" stroke="#e0b8ff" stroke-opacity="0.16" stroke-width="1" stroke-dasharray="10 16" />
        <g v-for="rock in debrisBeltRocks" :key="`db-${rock.idx}`" :transform="`translate(${rock.x} ${rock.y}) rotate(${rock.rot})`">
          <polygon :points="rock.pts" fill="#110624" :stroke="rock.rim" stroke-opacity="0.58" stroke-width="0.95" />
          <polyline :points="rock.hi" fill="none" stroke="#f5e6ff" stroke-opacity="0.64" stroke-width="0.9" />
        </g>
      </g>

      <!-- 9. 两侧多层远景黑曜晶簇深渊山脊 -->
      <g class="abyss-ridges">
        <!-- 远层背景峰 -->
        <polygon points="-40,1080 -40,730 56,668 134,742 222,684 328,768 438,832 528,1080" :fill="`url(#${uid}-ridgeBack)`" />
        <polygon points="1960,1080 1960,722 1864,660 1784,736 1692,678 1588,762 1482,828 1392,1080" :fill="`url(#${uid}-ridgeBack)`" />

        <!-- 近层尖锐晶簇山脊 -->
        <polygon points="-40,1080 -40,792 38,744 96,812 162,756 236,834 316,784 398,864 472,892 520,1080" :fill="`url(#${uid}-ridgeFar)`" />
        <polyline points="38,744 96,812 162,756 236,834 316,784 398,864 472,892" fill="none" :stroke="`url(#${uid}-ridgeHighlightL)`" stroke-width="1.8" stroke-linejoin="round" />
        <g stroke="#b86bff" stroke-opacity="0.28" stroke-width="1">
          <line x1="38" y1="744" x2="22" y2="960" />
          <line x1="162" y1="756" x2="188" y2="990" />
          <line x1="316" y1="784" x2="342" y2="1030" />
        </g>

        <polygon points="1960,1080 1960,786 1878,738 1812,804 1742,750 1666,826 1588,778 1510,858 1442,894 1400,1080" :fill="`url(#${uid}-ridgeFar)`" />
        <polyline points="1878,738 1812,804 1742,750 1666,826 1588,778 1510,858 1442,894" fill="none" :stroke="`url(#${uid}-ridgeHighlightR)`" stroke-width="1.8" stroke-linejoin="round" />
        <g stroke="#f038a8" stroke-opacity="0.26" stroke-width="1">
          <line x1="1878" y1="738" x2="1896" y2="960" />
          <line x1="1742" y1="750" x2="1718" y2="990" />
          <line x1="1588" y1="778" x2="1560" y2="1030" />
        </g>
      </g>
    </svg>

    <!-- 第2层：100% 静态中近景宏伟虚空圣殿浮空双柱、飞扶壁与囚禁奇点圣灯（中区保持开阔） -->
    <svg
      class="scene-svg layer-mid"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="`${uid}-obeliskDark`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#220e42" />
          <stop offset="46%" stop-color="#100622" />
          <stop offset="100%" stop-color="#04010a" />
        </linearGradient>

        <linearGradient :id="`${uid}-obeliskLit`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#381862" />
          <stop offset="52%" stop-color="#190935" />
          <stop offset="100%" stop-color="#080214" />
        </linearGradient>

        <linearGradient :id="`${uid}-runeCyan`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96" />
          <stop offset="32%" stop-color="#22e6ff" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#6340f5" stop-opacity="0.2" />
        </linearGradient>

        <linearGradient :id="`${uid}-runeViolet`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fff0ff" stop-opacity="0.96" />
          <stop offset="38%" stop-color="#f038a8" stop-opacity="0.84" />
          <stop offset="100%" stop-color="#8b3dff" stop-opacity="0.2" />
        </linearGradient>

        <radialGradient :id="`${uid}-cageGlowCyan`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />
          <stop offset="38%" stop-color="#22e6ff" stop-opacity="0.65" />
          <stop offset="100%" stop-color="#6340f5" stop-opacity="0" />
        </radialGradient>

        <radialGradient :id="`${uid}-cageGlowMag`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />
          <stop offset="38%" stop-color="#f038a8" stop-opacity="0.65" />
          <stop offset="100%" stop-color="#8b3dff" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- 左侧圣殿浮空巨柱体系 (x: -24..220) -->
      <g class="sanctum-pillar-left">
        <!-- 上部悬挑破碎尖拱飞扶壁 (y: 50..240) -->
        <path d="M -24 50 L 210 50 Q 124 94 78 238 L -24 238 Z" :fill="`url(#${uid}-obeliskDark)`" stroke="#b86bff" stroke-opacity="0.46" stroke-width="1.4" />
        <path d="M 210 50 Q 124 94 78 238" fill="none" stroke="#22e6ff" stroke-opacity="0.62" stroke-width="1.6" />
        <path d="M 164 56 Q 94 94 56 186" fill="none" stroke="#e0b8ff" stroke-opacity="0.34" stroke-width="1" stroke-dasharray="10 6" />
        <!-- 悬浮上断冠 -->
        <g transform="translate(64 388) rotate(-4)">
          <polygon points="0,-78 30,-10 14,22 -18,28 -32,-6" :fill="`url(#${uid}-obeliskLit)`" stroke="#22e6ff" stroke-opacity="0.66" stroke-width="1.3" />
          <line x1="0" y1="-62" x2="2" y2="18" :stroke="`url(#${uid}-runeCyan)`" stroke-width="1.6" />
          <polygon points="0,-32 8,-18 0,-4 -8,-18" fill="none" stroke="#f5e6ff" stroke-opacity="0.78" stroke-width="1" />
        </g>
        <g transform="translate(68 456) rotate(5)">
          <polygon points="-24,0 0,-10 24,2 6,14 -20,10" :fill="`url(#${uid}-obeliskDark)`" stroke="#b86bff" stroke-opacity="0.58" stroke-width="1" />
        </g>
        <line x1="68" y1="418" x2="72" y2="544" stroke="#22e6ff" stroke-opacity="0.42" stroke-width="1.1" stroke-dasharray="5 6" />
        <line x1="88" y1="412" x2="94" y2="538" stroke="#b86bff" stroke-opacity="0.32" stroke-width="0.9" stroke-dasharray="3 7" />

        <!-- 主巨柱碑身 -->
        <polygon points="28,538 112,502 152,534 176,1095 -24,1095" :fill="`url(#${uid}-obeliskDark)`" stroke="#b86bff" stroke-opacity="0.4" stroke-width="1.4" />
        <polygon points="112,502 152,534 176,1095 104,1095" :fill="`url(#${uid}-obeliskLit)`" />
        <line x1="112" y1="502" x2="104" y2="1095" stroke="#e0b8ff" stroke-opacity="0.38" stroke-width="1.2" />
        <line x1="152" y1="534" x2="176" y2="1095" stroke="#22e6ff" stroke-opacity="0.62" stroke-width="1.6" />
        <!-- 高密度量子电路符文 -->
        <g fill="none" :stroke="`url(#${uid}-runeCyan)`" stroke-linecap="round">
          <line x1="88" y1="564" x2="88" y2="928" stroke-width="1.8" />
          <line x1="72" y1="600" x2="72" y2="884" stroke-width="0.9" stroke-opacity="0.54" stroke-dasharray="18 8" />
          <line x1="104" y1="600" x2="104" y2="884" stroke-width="0.9" stroke-opacity="0.54" stroke-dasharray="14 10" />
          <polygon points="88,596 104,618 88,640 72,618" stroke-width="1.35" />
          <circle cx="88" cy="618" r="3.4" fill="#22e6ff" stroke="none" />
          <polygon points="88,732 102,750 88,768 74,750" stroke-width="1.25" />
          <circle cx="88" cy="750" r="3" fill="#f038a8" stroke="none" />
          <path d="M 64 676 L 88 696 L 112 676 M 66 798 L 88 818 L 110 798 M 72 856 L 88 872 L 104 856" stroke-width="1.25" />
        </g>

        <!-- 内侧副柱 -->
        <g transform="translate(184 736) rotate(6)">
          <polygon points="0,-118 24,-46 20,350 -24,350 -22,-48" :fill="`url(#${uid}-obeliskDark)`" stroke="#22e6ff" stroke-opacity="0.38" stroke-width="1.2" />
          <line x1="24" y1="-46" x2="20" y2="280" stroke="#22e6ff" stroke-opacity="0.54" stroke-width="1.3" />
          <polygon points="0,-64 7,-50 0,-36 -7,-50" fill="#f038a8" fill-opacity="0.82" />
        </g>

        <!-- 左下黑曜晶座与囚禁微型奇点圣灯 (286, 916) -->
        <g class="singularity-lantern-left" transform="translate(286 916)">
          <!-- 基座晶柱 -->
          <polygon points="-24,168 -18,46 0,32 18,46 24,168" :fill="`url(#${uid}-obeliskDark)`" stroke="#b86bff" stroke-opacity="0.5" stroke-width="1.2" />
          <line x1="0" y1="44" x2="0" y2="148" stroke="#22e6ff" stroke-opacity="0.56" stroke-width="1.2" />
          <!-- 菱形金属笼 -->
          <circle cx="0" cy="0" r="38" :fill="`url(#${uid}-cageGlowCyan)`" />
          <polygon points="0,-38 28,0 0,38 -28,0" fill="none" stroke="#e0b8ff" stroke-opacity="0.72" stroke-width="1.6" />
          <polygon points="0,-28 20,0 0,28 -20,0" fill="none" stroke="#22e6ff" stroke-opacity="0.54" stroke-width="1.1" />
          <line x1="-28" y1="0" x2="28" y2="0" stroke="#b86bff" stroke-opacity="0.44" stroke-width="1" />
          <!-- 悬浮紫青核心 -->
          <circle cx="0" cy="0" r="10" fill="#22e6ff" fill-opacity="0.85" />
          <circle cx="0" cy="0" r="4.5" fill="#ffffff" />
        </g>
      </g>

      <!-- 右侧圣殿浮空巨柱体系 (x: 1700..1944，非镜像设计) -->
      <g class="sanctum-pillar-right">
        <!-- 上部悬挑破碎尖拱飞扶壁 -->
        <path d="M 1944 50 L 1710 50 Q 1796 94 1842 238 L 1944 238 Z" :fill="`url(#${uid}-obeliskDark)`" stroke="#f038a8" stroke-opacity="0.46" stroke-width="1.4" />
        <path d="M 1710 50 Q 1796 94 1842 238" fill="none" stroke="#f038a8" stroke-opacity="0.62" stroke-width="1.6" />
        <path d="M 1756 56 Q 1826 94 1864 186" fill="none" stroke="#22e6ff" stroke-opacity="0.34" stroke-width="1" stroke-dasharray="10 6" />
        <!-- 悬浮高断冠 -->
        <g transform="translate(1852 366) rotate(5)">
          <polygon points="0,-86 28,-16 14,24 -20,18 -30,-14" :fill="`url(#${uid}-obeliskLit)`" stroke="#f038a8" stroke-opacity="0.68" stroke-width="1.3" />
          <line x1="0" y1="-68" x2="-2" y2="16" :stroke="`url(#${uid}-runeViolet)`" stroke-width="1.6" />
          <polygon points="0,-36 8,-22 0,-8 -8,-22" fill="none" stroke="#22e6ff" stroke-opacity="0.78" stroke-width="1" />
        </g>
        <g transform="translate(1844 438) rotate(-7)">
          <polygon points="-26,0 0,-12 26,2 4,14 -22,10" :fill="`url(#${uid}-obeliskDark)`" stroke="#22e6ff" stroke-opacity="0.58" stroke-width="1" />
        </g>
        <line x1="1844" y1="398" x2="1840" y2="530" stroke="#f038a8" stroke-opacity="0.42" stroke-width="1.1" stroke-dasharray="5 6" />

        <!-- 主巨柱碑身 -->
        <polygon points="1764,530 1812,496 1894,536 1944,1095 1744,1095" :fill="`url(#${uid}-obeliskDark)`" stroke="#f038a8" stroke-opacity="0.4" stroke-width="1.4" />
        <polygon points="1764,530 1812,496 1816,1095 1744,1095" :fill="`url(#${uid}-obeliskLit)`" />
        <line x1="1764" y1="530" x2="1744" y2="1095" stroke="#f038a8" stroke-opacity="0.64" stroke-width="1.6" />
        <line x1="1812" y1="496" x2="1816" y2="1095" stroke="#e0b8ff" stroke-opacity="0.38" stroke-width="1.2" />
        <!-- 高密度量子电路符文 -->
        <g fill="none" :stroke="`url(#${uid}-runeViolet)`" stroke-linecap="round">
          <line x1="1832" y1="560" x2="1832" y2="926" stroke-width="1.8" />
          <line x1="1816" y1="598" x2="1816" y2="880" stroke-width="0.9" stroke-opacity="0.54" stroke-dasharray="16 8" />
          <line x1="1848" y1="598" x2="1848" y2="880" stroke-width="0.9" stroke-opacity="0.54" stroke-dasharray="12 10" />
          <polygon points="1832,592 1848,614 1832,636 1816,614" stroke-width="1.35" />
          <circle cx="1832" cy="614" r="3.4" fill="#f038a8" stroke="none" />
          <polygon points="1832,738 1846,756 1832,774 1818,756" stroke-width="1.25" />
          <circle cx="1832" cy="756" r="3" fill="#22e6ff" stroke="none" />
          <path d="M 1808 674 L 1832 694 L 1856 674 M 1810 806 L 1832 826 L 1854 806 M 1816 862 L 1832 878 L 1848 862" stroke-width="1.25" />
        </g>

        <!-- 内侧副柱 -->
        <g transform="translate(1736 748) rotate(-5)">
          <polygon points="0,-112 22,-42 22,340 -22,340 -22,-44" :fill="`url(#${uid}-obeliskDark)`" stroke="#f038a8" stroke-opacity="0.38" stroke-width="1.2" />
          <line x1="-22" y1="-44" x2="-22" y2="270" stroke="#f038a8" stroke-opacity="0.56" stroke-width="1.3" />
          <polygon points="0,-58 7,-45 0,-32 -7,-45" fill="#22e6ff" fill-opacity="0.86" />
        </g>

        <!-- 右下黑曜晶座与囚禁微型奇点圣灯 (1634, 916) -->
        <g class="singularity-lantern-right" transform="translate(1634 916)">
          <polygon points="-24,168 -18,46 0,32 18,46 24,168" :fill="`url(#${uid}-obeliskDark)`" stroke="#f038a8" stroke-opacity="0.5" stroke-width="1.2" />
          <line x1="0" y1="44" x2="0" y2="148" stroke="#f038a8" stroke-opacity="0.56" stroke-width="1.2" />
          <circle cx="0" cy="0" r="38" :fill="`url(#${uid}-cageGlowMag)`" />
          <polygon points="0,-38 28,0 0,38 -28,0" fill="none" stroke="#e0b8ff" stroke-opacity="0.72" stroke-width="1.6" />
          <polygon points="0,-28 20,0 0,28 -20,0" fill="none" stroke="#f038a8" stroke-opacity="0.54" stroke-width="1.1" />
          <line x1="-28" y1="0" x2="28" y2="0" stroke="#22e6ff" stroke-opacity="0.44" stroke-width="1" />
          <circle cx="0" cy="0" r="10" fill="#f038a8" fill-opacity="0.85" />
          <circle cx="0" cy="0" r="4.5" fill="#ffffff" />
        </g>
      </g>
    </svg>

    <!-- 第3层：单一统一合批预烘焙精灵画布 -->
    <canvas ref="voidCanvas" class="void-canvas"></canvas>

    <!-- 第4层：静态虚空视界天文角饰画框（小窗自动隐藏） -->
    <div class="void-frame">
      <svg class="frame-corner top-left" viewBox="0 0 132 132" fill="none">
        <path d="M 4 104 L 4 18 L 18 4 L 104 4" stroke="#c084fc" stroke-opacity="0.56" stroke-width="1.4" />
        <path d="M 11 76 L 11 22 L 22 11 L 76 11" stroke="#22e6ff" stroke-opacity="0.38" stroke-width="0.95" />
        <g transform="translate(26 26)">
          <circle cx="0" cy="0" r="10.5" stroke="#c084fc" stroke-opacity="0.54" stroke-width="1" stroke-dasharray="6 4" />
          <circle cx="0" cy="0" r="6" stroke="#22e6ff" stroke-opacity="0.76" stroke-width="1" />
          <polygon points="0,-3.2 3.2,0 0,3.2 -3.2,0" fill="#f5e6ff" />
        </g>
        <g stroke="#22e6ff" stroke-opacity="0.5" stroke-width="1">
          <line x1="54" y1="4" x2="54" y2="9" />
          <line x1="72" y1="4" x2="72" y2="8" />
          <line x1="90" y1="4" x2="90" y2="10" />
          <line x1="4" y1="54" x2="9" y2="54" />
          <line x1="4" y1="72" x2="8" y2="72" />
          <line x1="4" y1="90" x2="10" y2="90" />
        </g>
      </svg>

      <svg class="frame-corner top-right" viewBox="0 0 132 132" fill="none">
        <path d="M 128 104 L 128 18 L 114 4 L 28 4" stroke="#c084fc" stroke-opacity="0.56" stroke-width="1.4" />
        <path d="M 121 76 L 121 22 L 110 11 L 56 11" stroke="#22e6ff" stroke-opacity="0.38" stroke-width="0.95" />
        <g transform="translate(106 26)">
          <circle cx="0" cy="0" r="10.5" stroke="#c084fc" stroke-opacity="0.54" stroke-width="1" stroke-dasharray="6 4" />
          <circle cx="0" cy="0" r="6" stroke="#22e6ff" stroke-opacity="0.76" stroke-width="1" />
          <polygon points="0,-3.2 3.2,0 0,3.2 -3.2,0" fill="#f5e6ff" />
        </g>
        <g stroke="#22e6ff" stroke-opacity="0.5" stroke-width="1">
          <line x1="78" y1="4" x2="78" y2="9" />
          <line x1="60" y1="4" x2="60" y2="8" />
          <line x1="42" y1="4" x2="42" y2="10" />
          <line x1="128" y1="54" x2="123" y2="54" />
          <line x1="128" y1="72" x2="124" y2="72" />
          <line x1="128" y1="90" x2="122" y2="90" />
        </g>
      </svg>

      <svg class="frame-corner bottom-left" viewBox="0 0 132 132" fill="none">
        <path d="M 4 28 L 4 114 L 18 128 L 104 128" stroke="#c084fc" stroke-opacity="0.54" stroke-width="1.4" />
        <path d="M 11 56 L 11 110 L 22 121 L 76 121" stroke="#22e6ff" stroke-opacity="0.36" stroke-width="0.95" />
        <g transform="translate(26 106)">
          <circle cx="0" cy="0" r="10.5" stroke="#c084fc" stroke-opacity="0.52" stroke-width="1" stroke-dasharray="6 4" />
          <circle cx="0" cy="0" r="6" stroke="#22e6ff" stroke-opacity="0.74" stroke-width="1" />
          <polygon points="0,-3.2 3.2,0 0,3.2 -3.2,0" fill="#f5e6ff" />
        </g>
        <g stroke="#22e6ff" stroke-opacity="0.48" stroke-width="1">
          <line x1="54" y1="128" x2="54" y2="123" />
          <line x1="72" y1="128" x2="72" y2="124" />
          <line x1="90" y1="128" x2="90" y2="122" />
          <line x1="4" y1="78" x2="9" y2="78" />
          <line x1="4" y1="60" x2="8" y2="60" />
          <line x1="4" y1="42" x2="10" y2="42" />
        </g>
      </svg>

      <svg class="frame-corner bottom-right" viewBox="0 0 132 132" fill="none">
        <path d="M 128 28 L 128 114 L 114 128 L 28 128" stroke="#c084fc" stroke-opacity="0.54" stroke-width="1.4" />
        <path d="M 121 56 L 121 110 L 110 121 L 56 121" stroke="#22e6ff" stroke-opacity="0.36" stroke-width="0.95" />
        <g transform="translate(106 106)">
          <circle cx="0" cy="0" r="10.5" stroke="#c084fc" stroke-opacity="0.52" stroke-width="1" stroke-dasharray="6 4" />
          <circle cx="0" cy="0" r="6" stroke="#22e6ff" stroke-opacity="0.74" stroke-width="1" />
          <polygon points="0,-3.2 3.2,0 0,3.2 -3.2,0" fill="#f5e6ff" />
        </g>
        <g stroke="#22e6ff" stroke-opacity="0.48" stroke-width="1">
          <line x1="78" y1="128" x2="78" y2="123" />
          <line x1="60" y1="128" x2="60" y2="124" />
          <line x1="42" y1="128" x2="42" y2="122" />
          <line x1="128" y1="78" x2="123" y2="78" />
          <line x1="128" y1="60" x2="124" y2="60" />
          <line x1="128" y1="42" x2="122" y2="42" />
        </g>
      </svg>

      <div class="frame-divider divider-top"></div>
      <div class="frame-divider divider-bottom"></div>
    </div>

    <!-- 第5层：一次性离屏真空微粒噪点纹理 -->
    <div
      v-if="grainTextureUrl"
      class="void-grain"
      :style="{ backgroundImage: `url(${grainTextureUrl})` }"
    ></div>

    <!-- 第6层：静态深紫黑曜电影暗角 -->
    <div class="void-vignette"></div>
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

const uid = `qf-${Math.random().toString(36).slice(2, 9)}`

const SVG_WIDTH = 1920
const SVG_HEIGHT = 1080
const SVG_BLEED = 24
const SINGULARITY_X = 960
const SINGULARITY_Y = 412
const MANDALA_X = 960
const MANDALA_Y = 952
const PULSAR_X = 1576
const PULSAR_Y = 592
const PARALLAX_FAR = 0.18
const PARALLAX_MID = 0.42
const DISK_TILT_RAD = (-14 * Math.PI) / 180
const COS_TILT = Math.cos(DISK_TILT_RAD)
const SIN_TILT = Math.sin(DISK_TILT_RAD)
const WISP_TRAIL_LENGTH = 10
const JET_KNOT_COUNT = 12
const COMET_SLOT_COUNT = 3

const containerRef = ref<HTMLElement | null>(null)
const voidCanvas = ref<HTMLCanvasElement | null>(null)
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

// ---------- SVG 几何预计算 ----------
interface CurveDef {
  idx: number
  d: string
  width: number
  opacity: number
}

const floatingPylons = [
  { id: 'left', x: 560, y: 102, accent: '#22e6ff' },
  { id: 'right', x: 1360, y: 102, accent: '#f038a8' }
]

// 11 条弯曲纬线 + 21 条透视经线
const spacetimeLatitudes: CurveDef[] = Array.from({ length: 11 }, (_, i) => {
  const t = i / 10
  const baseY = 774 + Math.pow(t, 1.48) * 310
  const warpPull = (1 - t) * 46
  const cy = baseY - warpPull
  return {
    idx: i,
    d: `M -40 ${baseY.toFixed(1)} Q 960 ${cy.toFixed(1)} 1960 ${baseY.toFixed(1)}`,
    width: Number((0.9 + t * 0.55).toFixed(2)),
    opacity: Number((0.36 + (1 - Math.abs(t - 0.42)) * 0.36).toFixed(2))
  }
})

const spacetimeLongitudes: CurveDef[] = Array.from({ length: 21 }, (_, i) => {
  const u = (i - 10) / 10
  const bottomX = 960 + u * 1240
  const topX = 960 + u * 440
  const ctrlX = 960 + u * 620
  return {
    idx: i,
    d: `M ${topX.toFixed(1)} 772 Q ${ctrlX.toFixed(1)} 912 ${bottomX.toFixed(1)} 1094`,
    width: 1,
    opacity: Number((0.18 + (1 - Math.abs(u)) * 0.42).toFixed(2))
  }
})

// 悬浮破碎黑曜引桥石阶（左 x: 410..700, 右 x: 1220..1510）
const buildCauseway = (isRight: boolean) => {
  const slabs = [
    { x0: 410, x1: 472, y0: 998, y1: 1020 },
    { x0: 486, x1: 552, y0: 974, y1: 994 },
    { x0: 568, x1: 628, y0: 952, y1: 970 },
    { x0: 642, x1: 700, y0: 936, y1: 952 }
  ]
  return slabs.map((s, idx) => {
    const lx = isRight ? 1920 - s.x1 : s.x0
    const rx = isRight ? 1920 - s.x0 : s.x1
    const skew = isRight ? -10 : 10
    const pts = `${lx},${s.y0} ${rx},${s.y0} ${rx + skew},${s.y1} ${lx + skew},${s.y1}`
    const rim = isRight ? `${lx},${s.y0} ${rx},${s.y0}` : `${lx},${s.y0} ${rx},${s.y0}`
    return { idx, pts, rim }
  })
}
const causewayStepsLeft = buildCauseway(false)
const causewayStepsRight = buildCauseway(true)

// 八芒曼荼罗地徽预计算
const mandalaRays = Array.from({ length: 8 }, (_, i) => {
  const a = (i * 45) * (Math.PI / 180)
  const major = i % 2 === 0
  return {
    idx: i,
    major,
    color: major ? '#22e6ff' : '#f038a8',
    x1: Number((Math.cos(a) * 64).toFixed(1)),
    y1: Number((Math.sin(a) * 17).toFixed(1)),
    x2: Number((Math.cos(a) * (major ? 308 : 284)).toFixed(1)),
    y2: Number((Math.sin(a) * (major ? 83 : 76)).toFixed(1))
  }
})

const makeEllipsePoly = (rx: number, ry: number, offsetDeg: number) =>
  Array.from({ length: 4 }, (_, i) => {
    const a = (i * 90 + offsetDeg) * (Math.PI / 180)
    return `${(Math.cos(a) * rx).toFixed(1)},${(Math.sin(a) * ry).toFixed(1)}`
  }).join(' ')

const mandalaStarA = makeEllipsePoly(236, 62, 0)
const mandalaStarB = makeEllipsePoly(236, 62, 45)

const mandalaStuds = Array.from({ length: 16 }, (_, i) => {
  const a = (i * 22.5) * (Math.PI / 180)
  return {
    idx: i,
    x: Number((Math.cos(a) * 284).toFixed(1)),
    y: Number((Math.sin(a) * 76).toFixed(1)),
    fill: i % 2 === 0 ? '#f5e6ff' : '#22e6ff'
  }
})

// 8 道贯穿全屏的细微测地辐射光丝
const geodesicRays = Array.from({ length: 8 }, (_, i) => {
  const a = (i * 45 + 22.5) * (Math.PI / 180)
  return {
    idx: i,
    x1: Number((Math.cos(a) * 240).toFixed(1)),
    y1: Number((Math.sin(a) * 240).toFixed(1)),
    x2: Number((Math.cos(a) * 1080).toFixed(1)),
    y2: Number((Math.sin(a) * 1080).toFixed(1))
  }
})

// r = 238 十二瓣高维相位共振花瓣环
const phasePetals = Array.from({ length: 12 }, (_, i) => {
  const aMid = (i * 30 - 90) * (Math.PI / 180)
  const span = 12 * (Math.PI / 180)
  const r0 = 208
  const rTip = 266
  const x0 = Math.cos(aMid - span) * r0
  const y0 = Math.sin(aMid - span) * r0
  const x1 = Math.cos(aMid + span) * r0
  const y1 = Math.sin(aMid + span) * r0
  const cx = Math.cos(aMid) * rTip
  const cy = Math.sin(aMid) * rTip
  return {
    idx: i,
    d: `M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`,
    sx: Number((Math.cos(aMid) * 238).toFixed(1)),
    sy: Number((Math.sin(aMid) * 238).toFixed(1)),
    stroke: i % 2 === 0 ? '#22e6ff' : '#f038a8'
  }
})

// r = 312 四十八道精密分度刻度环
const astrolabeTicks48 = Array.from({ length: 48 }, (_, i) => {
  const a = (i * 7.5 - 90) * (Math.PI / 180)
  const major = i % 4 === 0
  const rIn = major ? 294 : 302
  const rOut = major ? 324 : 312
  return {
    idx: i,
    major,
    x1: Number((Math.cos(a) * rIn).toFixed(1)),
    y1: Number((Math.sin(a) * rIn).toFixed(1)),
    x2: Number((Math.cos(a) * rOut).toFixed(1)),
    y2: Number((Math.sin(a) * rOut).toFixed(1))
  }
})

// r = 414 十二枚几何符文圆徽
const runeMedallions = Array.from({ length: 12 }, (_, i) => {
  const a = (i * 30 - 75) * (Math.PI / 180)
  return {
    idx: i,
    x: Number((Math.cos(a) * 414).toFixed(1)),
    y: Number((Math.sin(a) * 414).toFixed(1)),
    kind: i % 2,
    stroke: i % 3 === 0 ? '#22e6ff' : i % 3 === 1 ? '#f038a8' : '#e0b8ff'
  }
})

// 左上母星 14 块渐远碎裂潮汐岩块
const moonFragments14 = [
  { idx: 0, x: 132, y: -26, rot: 14, pts: '-16,-9 8,-14 18,2 5,14 -14,10', rim: '#f038a8', hx1: 8, hy1: -14, hx2: 18, hy2: 2 },
  { idx: 1, x: 162, y: 18, rot: -20, pts: '-12,-7 9,-10 14,5 -5,11', rim: '#22e6ff', hx1: 9, hy1: -10, hx2: 14, hy2: 5 },
  { idx: 2, x: 198, y: -14, rot: 26, pts: '-10,-5 7,-9 12,3 -2,9', rim: '#e0b8ff', hx1: 7, hy1: -9, hx2: 12, hy2: 3 },
  { idx: 3, x: 228, y: 28, rot: -12, pts: '-9,-6 6,-8 10,4 -4,8', rim: '#f038a8', hx1: 6, hy1: -8, hx2: 10, hy2: 4 },
  { idx: 4, x: 266, y: 4, rot: 34, pts: '-11,-4 5,-10 11,2 -3,7', rim: '#22e6ff', hx1: 5, hy1: -10, hx2: 11, hy2: 2 },
  { idx: 5, x: 304, y: 38, rot: -24, pts: '-8,-4 5,-6 9,3 -4,6', rim: '#b86bff', hx1: 5, hy1: -6, hx2: 9, hy2: 3 },
  { idx: 6, x: 338, y: 16, rot: 12, pts: '-7,-4 4,-7 8,2 -3,5', rim: '#f038a8', hx1: 4, hy1: -7, hx2: 8, hy2: 2 },
  { idx: 7, x: 374, y: 52, rot: -16, pts: '-7,-3 4,-6 7,2 -2,5', rim: '#22e6ff', hx1: 4, hy1: -6, hx2: 7, hy2: 2 },
  { idx: 8, x: 408, y: 34, rot: 40, pts: '-6,-3 4,-5 6,3 -4,4', rim: '#e0b8ff', hx1: 4, hy1: -5, hx2: 6, hy2: 3 },
  { idx: 9, x: 444, y: 66, rot: -8, pts: '-6,-2 3,-5 6,2 -3,4', rim: '#f038a8', hx1: 3, hy1: -5, hx2: 6, hy2: 2 },
  { idx: 10, x: 478, y: 54, rot: 22, pts: '-5,-3 3,-4 6,2 -2,4', rim: '#22e6ff', hx1: 3, hy1: -4, hx2: 6, hy2: 2 },
  { idx: 11, x: 512, y: 82, rot: -30, pts: '-5,-2 3,-4 5,2 -3,3', rim: '#b86bff', hx1: 3, hy1: -4, hx2: 5, hy2: 2 },
  { idx: 12, x: 546, y: 72, rot: 16, pts: '-4,-2 3,-3 4,2 -2,3', rim: '#e0b8ff', hx1: 3, hy1: -3, hx2: 4, hy2: 2 },
  { idx: 13, x: 576, y: 98, rot: -18, pts: '-4,-2 2,-3 4,2 -2,2', rim: '#22e6ff', hx1: 2, hy1: -3, hx2: 4, hy2: 2 }
]

// 右上时空裂隙 12 枚多面体折射碎镜
const riftMirrorShards = [
  { idx: 0, x: -78, y: -74, rot: -18, pts: '-10,-6 8,-12 12,6 -6,10', rim: '#22e6ff' },
  { idx: 1, x: 76, y: -88, rot: 22, pts: '-9,-5 10,-9 8,8 -7,6', rim: '#f038a8' },
  { idx: 2, x: -112, y: -12, rot: 34, pts: '-8,-10 9,-4 6,9 -9,5', rim: '#e0b8ff' },
  { idx: 3, x: 108, y: -18, rot: -26, pts: '-11,-6 7,-8 10,6 -5,9', rim: '#22e6ff' },
  { idx: 4, x: -74, y: 78, rot: 16, pts: '-9,-8 8,-4 10,9 -8,6', rim: '#f038a8' },
  { idx: 5, x: 74, y: 84, rot: -14, pts: '-8,-6 11,-10 8,8 -6,8', rim: '#22e6ff' },
  { idx: 6, x: -42, y: -128, rot: 42, pts: '-6,-6 6,-8 8,5 -5,6', rim: '#e0b8ff' },
  { idx: 7, x: 46, y: -136, rot: -32, pts: '-7,-5 8,-6 6,6 -6,5', rim: '#22e6ff' },
  { idx: 8, x: -46, y: 132, rot: -24, pts: '-7,-5 6,-7 7,6 -5,7', rim: '#b86bff' },
  { idx: 9, x: 42, y: 140, rot: 28, pts: '-6,-6 7,-4 6,7 -6,5', rim: '#f038a8' },
  { idx: 10, x: -132, y: 42, rot: -12, pts: '-8,-4 5,-6 7,4 -5,6', rim: '#22e6ff' },
  { idx: 11, x: 134, y: 46, rot: 18, pts: '-7,-5 6,-6 7,5 -4,5', rim: '#e0b8ff' }
]

// 中下黑曜晶石与虚空碎石带（20 块沿弯弧排布）
const debrisBeltRocks = (() => {
  const rng = createRng(314159)
  return Array.from({ length: 20 }, (_, i) => {
    const t = i / 19
    const x = 420 + t * 1080 + (rng() - 0.5) * 18
    const u = (t - 0.5) * 2
    const y = 738 + u * u * 72 + (rng() - 0.5) * 34
    const s = 0.68 + rng() * 0.88
    const rim = i % 3 === 0 ? '#22e6ff' : i % 3 === 1 ? '#b86bff' : '#f038a8'
    const pts = `${(-10 * s).toFixed(1)},${(-3 * s).toFixed(1)} ${(-1 * s).toFixed(1)},${(-9 * s).toFixed(1)} ${(10 * s).toFixed(1)},${(-2 * s).toFixed(1)} ${(7 * s).toFixed(1)},${(7 * s).toFixed(1)} ${(-6 * s).toFixed(1)},${(6 * s).toFixed(1)}`
    const hi = `${(-10 * s).toFixed(1)},${(-3 * s).toFixed(1)} ${(-1 * s).toFixed(1)},${(-9 * s).toFixed(1)} ${(10 * s).toFixed(1)},${(-2 * s).toFixed(1)}`
    return {
      idx: i,
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      rot: Math.round((rng() - 0.5) * 70),
      rim,
      pts,
      hi
    }
  })
})()

// ---------- 20 处像素锁定 SVG 能量锚点 ----------
interface EnergyAnchor {
  x: number
  y: number
  parallax: number
  haloIdx: number
  radius: number
  freq: number
  phase: number
  baseAlpha: number
  compactKeep: boolean
}

const ENERGY_ANCHORS: readonly EnergyAnchor[] = [
  // 顶部星冠与双浮塔 (3, 0.18)
  { x: 960, y: 72, parallax: PARALLAX_FAR, haloIdx: 3, radius: 58, freq: 1.8, phase: 0.5, baseAlpha: 0.66, compactKeep: true },
  { x: 560, y: 102, parallax: PARALLAX_FAR, haloIdx: 3, radius: 42, freq: 2.1, phase: 1.4, baseAlpha: 0.56, compactKeep: false },
  { x: 1360, y: 102, parallax: PARALLAX_FAR, haloIdx: 2, radius: 42, freq: 2.0, phase: 2.7, baseAlpha: 0.56, compactKeep: false },
  // 左上星环母星与潮汐虹吸流节点 (4, 0.18)
  { x: 334, y: 238, parallax: PARALLAX_FAR, haloIdx: 2, radius: 66, freq: 1.5, phase: 0.4, baseAlpha: 0.62, compactKeep: true },
  { x: 394, y: 244, parallax: PARALLAX_FAR, haloIdx: 3, radius: 34, freq: 2.2, phase: 1.9, baseAlpha: 0.48, compactKeep: false },
  { x: 506, y: 268, parallax: PARALLAX_FAR, haloIdx: 1, radius: 42, freq: 1.7, phase: 3.2, baseAlpha: 0.46, compactKeep: false },
  { x: 642, y: 312, parallax: PARALLAX_FAR, haloIdx: 0, radius: 30, freq: 2.4, phase: 4.1, baseAlpha: 0.42, compactKeep: false },
  // 中左量子星门光核 (2, 0.18)
  { x: 352, y: 578, parallax: PARALLAX_FAR, haloIdx: 3, radius: 74, freq: 1.4, phase: 1.1, baseAlpha: 0.52, compactKeep: false },
  { x: 244, y: 534, parallax: PARALLAX_FAR, haloIdx: 1, radius: 28, freq: 2.3, phase: 2.8, baseAlpha: 0.48, compactKeep: false },
  // 右上巨型维度裂隙与碎镜 (4, 0.18)
  { x: 1686, y: 128, parallax: PARALLAX_FAR, haloIdx: 3, radius: 68, freq: 1.9, phase: 0.8, baseAlpha: 0.64, compactKeep: true },
  { x: 1682, y: 248, parallax: PARALLAX_FAR, haloIdx: 0, radius: 92, freq: 2.4, phase: 2.1, baseAlpha: 0.72, compactKeep: true },
  { x: 1690, y: 368, parallax: PARALLAX_FAR, haloIdx: 2, radius: 64, freq: 1.7, phase: 3.8, baseAlpha: 0.6, compactKeep: false },
  { x: 1580, y: 176, parallax: PARALLAX_FAR, haloIdx: 1, radius: 28, freq: 2.5, phase: 4.6, baseAlpha: 0.44, compactKeep: false },
  // 左右圣殿双柱符文与囚禁奇点圣灯 (7, 0.42)
  { x: 64, y: 370, parallax: PARALLAX_MID, haloIdx: 3, radius: 44, freq: 1.6, phase: 1.1, baseAlpha: 0.6, compactKeep: true },
  { x: 88, y: 618, parallax: PARALLAX_MID, haloIdx: 3, radius: 48, freq: 2.1, phase: 2.9, baseAlpha: 0.64, compactKeep: false },
  { x: 88, y: 750, parallax: PARALLAX_MID, haloIdx: 2, radius: 38, freq: 1.9, phase: 4.3, baseAlpha: 0.56, compactKeep: false },
  { x: 286, y: 916, parallax: PARALLAX_MID, haloIdx: 3, radius: 62, freq: 2.0, phase: 0.9, baseAlpha: 0.7, compactKeep: true },
  { x: 1852, y: 344, parallax: PARALLAX_MID, haloIdx: 2, radius: 46, freq: 1.5, phase: 0.2, baseAlpha: 0.6, compactKeep: true },
  { x: 1832, y: 614, parallax: PARALLAX_MID, haloIdx: 2, radius: 48, freq: 2.2, phase: 2.6, baseAlpha: 0.64, compactKeep: false },
  { x: 1634, y: 916, parallax: PARALLAX_MID, haloIdx: 2, radius: 62, freq: 2.0, phase: 3.4, baseAlpha: 0.7, compactKeep: true }
]

// ---------- Canvas 精灵与粒子系统 ----------
interface ViewportMetrics {
  width: number
  height: number
  dpr: number
  isCompact: boolean
}

interface VoidStar {
  u: number
  v: number
  depth: number
  size: number
  alpha: number
  haloIdx: number
  sparkleIdx: number
  hasSpike: boolean
  twinkleSpeed: number
  twinklePhase: number
  fillStyle: string
}

interface InfallParticle {
  angle: number
  radius: number
  speed: number
  size: number
  alpha: number
  ecc: number
}

interface JetKnot {
  dir: 1 | -1
  progress: number
  speed: number
  size: number
  drift: number
  alpha: number
}

interface VoidComet {
  active: boolean
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  length: number
  cooldown: number
  tone: 0 | 1 | 2
}

interface VirtualPair {
  cx: number
  cy: number
  angle: number
  life: number
  maxLife: number
  maxSep: number
  cooldown: number
  size: number
  active: boolean
}

interface TrailPoint {
  x: number
  y: number
}

interface VoidWisp {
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

interface FloatingShard {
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

const STAR_COLORS: readonly string[] = [
  '#f5eaff',
  '#b86bff',
  '#22e6ff',
  '#f038a8',
  '#fde68a',
  '#a5b4fc'
]

const metrics: ViewportMetrics = {
  width: 1280,
  height: 800,
  dpr: 1,
  isCompact: false
}

// 复用投影缓冲对象，零逐帧堆分配
const projSing = { x: 0, y: 0, scale: 1 }
const projTmp = { x: 0, y: 0, scale: 1 }

let mainCtx: CanvasRenderingContext2D | null = null
let nebulaVeilCanvas: HTMLCanvasElement | null = null
let haloSprites: HTMLCanvasElement[] = []
let sparkleSprites: HTMLCanvasElement[] = []
let beamSprites: HTMLCanvasElement[] = []
let accretionVortexSprites: HTMLCanvasElement[] = []
let pulsarRingSprites: HTMLCanvasElement[] = []
let einsteinLensingSprite: HTMLCanvasElement | null = null
let eventHorizonCoreSprite: HTMLCanvasElement | null = null
let photonRingSprite: HTMLCanvasElement | null = null
let frontAccretionArcSprite: HTMLCanvasElement | null = null
let shardSprites: HTMLCanvasElement[] = []

let voidStars: VoidStar[] = []
let infallParticles: InfallParticle[] = []
let jetKnots: JetKnot[] = []
const voidComets: VoidComet[] = Array.from({ length: COMET_SLOT_COUNT }, (_, i) => ({
  active: false,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  age: 0,
  life: 1,
  length: 160,
  cooldown: 0.8 + i * 2.2,
  tone: (i % 3) as 0 | 1 | 2
}))
let virtualPairs: VirtualPair[] = []
let wisps: VoidWisp[] = []
let floatingShards: FloatingShard[] = []

let targetPx = 0
let targetPy = 0
let currentPx = 0
let currentPy = 0
let lastWrittenPx = 999
let lastWrittenPy = 999
let currentMotionFactor = 1.0
let diskOuterSpin = 0
let diskInnerSpin = 0
let pulsarSpin1 = 0
let pulsarSpin2 = 0
let pulsarCompAngle = 0.6

let animationFrameId = 0
let lastDrawTime = 0
let lastTickTime = 0
let resizeObserver: ResizeObserver | null = null
let nebulaRebuildTimer: number | null = null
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
  const rng = createRng(409821)
  for (let i = 0; i < data.length; i += 4) {
    const v = 112 + Math.floor((rng() - 0.5) * 90)
    data[i] = Math.min(255, v + 10)
    data[i + 1] = Math.max(0, v - 8)
    data[i + 2] = Math.min(255, v + 22)
    data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)

  const url = offscreen.toDataURL('image/png')
  releaseCanvas(offscreen)
  return url
}

// 预烘焙螺旋等离子体吸积盘纹理（外盘 448x448、内盘 360x360）
const buildAccretionVortex = (size: number, innerStyle: boolean): HTMLCanvasElement => {
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) return c

  const half = size / 2
  const rng = createRng(innerStyle ? 618033 : 271828)

  ctx.translate(half, half)

  const baseGrad = ctx.createRadialGradient(0, 0, half * (innerStyle ? 0.34 : 0.28), 0, 0, half)
  if (innerStyle) {
    baseGrad.addColorStop(0, 'rgba(255, 240, 255, 0)')
    baseGrad.addColorStop(0.14, 'rgba(255, 248, 255, 0.92)')
    baseGrad.addColorStop(0.32, 'rgba(255, 200, 148, 0.62)')
    baseGrad.addColorStop(0.54, 'rgba(240, 56, 168, 0.48)')
    baseGrad.addColorStop(0.76, 'rgba(184, 107, 255, 0.28)')
    baseGrad.addColorStop(0.92, 'rgba(34, 230, 255, 0.14)')
    baseGrad.addColorStop(1, 'rgba(5, 2, 13, 0)')
  } else {
    baseGrad.addColorStop(0, 'rgba(184, 107, 255, 0)')
    baseGrad.addColorStop(0.2, 'rgba(255, 200, 148, 0.4)')
    baseGrad.addColorStop(0.38, 'rgba(240, 56, 168, 0.48)')
    baseGrad.addColorStop(0.6, 'rgba(184, 107, 255, 0.36)')
    baseGrad.addColorStop(0.82, 'rgba(34, 230, 255, 0.22)')
    baseGrad.addColorStop(1, 'rgba(5, 2, 13, 0)')
  }
  ctx.fillStyle = baseGrad
  ctx.beginPath()
  ctx.arc(0, 0, half, 0, Math.PI * 2)
  ctx.fill()

  ctx.globalCompositeOperation = 'lighter'
  const armCount = innerStyle ? 30 : 42
  const palette = innerStyle
    ? ['rgba(255, 246, 255, ', 'rgba(34, 230, 255, ', 'rgba(240, 56, 168, ', 'rgba(255, 206, 164, ']
    : ['rgba(184, 107, 255, ', 'rgba(240, 56, 168, ', 'rgba(34, 230, 255, ', 'rgba(255, 200, 148, ', 'rgba(224, 184, 255, ']

  for (let i = 0; i < armCount; i++) {
    const startAngle = (i / armCount) * Math.PI * 2 + (rng() - 0.5) * 0.24
    const rStart = half * (innerStyle ? 0.34 + rng() * 0.14 : 0.34 + rng() * 0.2)
    const rEnd = half * (innerStyle ? 0.8 + rng() * 0.18 : 0.86 + rng() * 0.13)
    const sweep = (innerStyle ? 1.6 : 2.1) + rng() * 1.5
    const steps = 30
    const colorPrefix = palette[Math.floor(rng() * palette.length)]
    const peakAlpha = (innerStyle ? 0.24 : 0.18) + rng() * (innerStyle ? 0.3 : 0.22)

    ctx.beginPath()
    for (let k = 0; k <= steps; k++) {
      const f = k / steps
      const r = rStart + (rEnd - rStart) * f
      const a = startAngle + sweep * f
      const px = Math.cos(a) * r
      const py = Math.sin(a) * r
      if (k === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.strokeStyle = `${colorPrefix}${peakAlpha.toFixed(3)})`
    ctx.lineWidth = (innerStyle ? 2.0 : 3.4) + rng() * (innerStyle ? 3.8 : 6.8)
    ctx.lineCap = 'round'
    ctx.stroke()
  }

  // 暗尘埃缝隙强化高速剪切层次
  ctx.globalCompositeOperation = 'destination-out'
  const gapCount = innerStyle ? 10 : 14
  for (let i = 0; i < gapCount; i++) {
    const startAngle = rng() * Math.PI * 2
    const rMid = half * (0.44 + rng() * 0.36)
    const arcLen = 0.45 + rng() * 1.0
    ctx.beginPath()
    ctx.arc(0, 0, rMid, startAngle, startAngle + arcLen)
    ctx.strokeStyle = `rgba(0, 0, 0, ${(0.24 + rng() * 0.3).toFixed(2)})`
    ctx.lineWidth = 2.8 + rng() * 5.2
    ctx.stroke()
  }

  const holeGrad = ctx.createRadialGradient(0, 0, half * 0.15, 0, 0, half * (innerStyle ? 0.36 : 0.32))
  holeGrad.addColorStop(0, 'rgba(0, 0, 0, 1)')
  holeGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.85)')
  holeGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = holeGrad
  ctx.beginPath()
  ctx.arc(0, 0, half * 0.38, 0, Math.PI * 2)
  ctx.fill()

  ctx.globalCompositeOperation = 'source-over'
  return c
}

// 预烘焙 384x384 爱因斯坦引力透镜光环
const buildEinsteinLensingSprite = (): HTMLCanvasElement => {
  const size = 384
  const half = size / 2
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) return c

  ctx.translate(half, half)

  const topGrad = ctx.createRadialGradient(0, -16, half * 0.4, 0, -16, half * 0.98)
  topGrad.addColorStop(0, 'rgba(255, 240, 255, 0)')
  topGrad.addColorStop(0.32, 'rgba(255, 240, 255, 0.86)')
  topGrad.addColorStop(0.48, 'rgba(184, 107, 255, 0.62)')
  topGrad.addColorStop(0.68, 'rgba(34, 230, 255, 0.28)')
  topGrad.addColorStop(1, 'rgba(34, 230, 255, 0)')

  ctx.save()
  ctx.scale(1.06, 0.96)
  ctx.fillStyle = topGrad
  ctx.beginPath()
  ctx.arc(0, -12, half * 0.92, Math.PI * 1.04, Math.PI * 1.96)
  ctx.arc(0, -12, half * 0.54, Math.PI * 1.96, Math.PI * 1.04, true)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  const botGrad = ctx.createRadialGradient(0, 16, half * 0.4, 0, 16, half * 0.92)
  botGrad.addColorStop(0, 'rgba(255, 224, 240, 0)')
  botGrad.addColorStop(0.3, 'rgba(240, 56, 168, 0.7)')
  botGrad.addColorStop(0.5, 'rgba(184, 107, 255, 0.44)')
  botGrad.addColorStop(0.72, 'rgba(34, 230, 255, 0.18)')
  botGrad.addColorStop(1, 'rgba(34, 230, 255, 0)')

  ctx.save()
  ctx.scale(1.04, 0.9)
  ctx.fillStyle = botGrad
  ctx.beginPath()
  ctx.arc(0, 12, half * 0.88, Math.PI * 0.06, Math.PI * 0.94)
  ctx.arc(0, 12, half * 0.54, Math.PI * 0.94, Math.PI * 0.06, true)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  ctx.globalCompositeOperation = 'lighter'
  ctx.strokeStyle = 'rgba(255, 244, 255, 0.82)'
  ctx.lineWidth = 2.6
  ctx.beginPath()
  ctx.ellipse(0, -5, half * 0.65, half * 0.58, 0, Math.PI * 1.06, Math.PI * 1.94)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(34, 230, 255, 0.54)'
  ctx.lineWidth = 1.9
  ctx.beginPath()
  ctx.ellipse(0, 5, half * 0.65, half * 0.54, 0, Math.PI * 0.06, Math.PI * 0.94)
  ctx.stroke()

  ctx.globalCompositeOperation = 'source-over'
  return c
}

// 预烘焙 300x300 纯黑曜事件视界球体
const buildEventHorizonCoreSprite = (): HTMLCanvasElement => {
  const size = 300
  const half = size / 2
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) return c

  const grad = ctx.createRadialGradient(half, half, half * 0.84, half, half, half)
  grad.addColorStop(0, 'rgba(1, 0, 4, 1)')
  grad.addColorStop(0.76, 'rgba(2, 0, 8, 1)')
  grad.addColorStop(0.92, 'rgba(4, 1, 12, 0.86)')
  grad.addColorStop(1, 'rgba(4, 1, 12, 0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(half, half, half, 0, Math.PI * 2)
  ctx.fill()

  return c
}

// 预烘焙 360x360 光子球亮环与多普勒增亮侧弧
const buildPhotonRingSprite = (): HTMLCanvasElement => {
  const size = 360
  const half = size / 2
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) return c

  ctx.translate(half, half)
  const r = half * 0.82

  const ringGlow = ctx.createRadialGradient(0, 0, r - 22, 0, 0, r + 30)
  ringGlow.addColorStop(0, 'rgba(184, 107, 255, 0)')
  ringGlow.addColorStop(0.36, 'rgba(240, 56, 168, 0.52)')
  ringGlow.addColorStop(0.5, 'rgba(255, 244, 255, 0.98)')
  ringGlow.addColorStop(0.64, 'rgba(34, 230, 255, 0.62)')
  ringGlow.addColorStop(1, 'rgba(34, 230, 255, 0)')
  ctx.strokeStyle = ringGlow
  ctx.lineWidth = 26
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(255, 250, 255, 0.95)'
  ctx.lineWidth = 2.6
  ctx.beginPath()
  ctx.arc(0, 0, r - 1, 0, Math.PI * 2)
  ctx.stroke()

  ctx.globalCompositeOperation = 'lighter'
  const dopplerGrad = ctx.createLinearGradient(-r, r * 0.6, r * 0.2, -r * 0.3)
  dopplerGrad.addColorStop(0, 'rgba(34, 230, 255, 0)')
  dopplerGrad.addColorStop(0.42, 'rgba(165, 243, 252, 0.92)')
  dopplerGrad.addColorStop(0.65, 'rgba(255, 255, 255, 0.98)')
  dopplerGrad.addColorStop(1, 'rgba(240, 56, 168, 0)')
  ctx.strokeStyle = dopplerGrad
  ctx.lineWidth = 5.4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(0, 0, r - 0.5, Math.PI * 0.56, Math.PI * 1.26)
  ctx.stroke()

  ctx.globalCompositeOperation = 'source-over'
  return c
}

// 预烘焙 640x224 横跨事件视界前下半弧的炽热前景吸积桥
const buildFrontAccretionArcSprite = (): HTMLCanvasElement => {
  const w = 640
  const h = 224
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return c

  const cx = w / 2
  const cy = 24
  const rxOuter = 308
  const ryOuter = 158

  const bands: ReadonlyArray<{ rx: number; ry: number; lw: number; a: number; tint: string }> = [
    { rx: rxOuter * 0.94, ry: ryOuter * 0.84, lw: 42, a: 0.36, tint: 'outer' },
    { rx: rxOuter * 0.84, ry: ryOuter * 0.68, lw: 24, a: 0.58, tint: 'mid' },
    { rx: rxOuter * 0.74, ry: ryOuter * 0.54, lw: 10, a: 0.9, tint: 'core' },
    { rx: rxOuter * 0.67, ry: ryOuter * 0.44, lw: 3.6, a: 0.98, tint: 'hot' }
  ]

  for (let i = 0; i < bands.length; i++) {
    const b = bands[i]
    const grad = ctx.createLinearGradient(cx - b.rx, cy, cx + b.rx, cy)
    if (b.tint === 'hot') {
      grad.addColorStop(0, 'rgba(34, 230, 255, 0)')
      grad.addColorStop(0.22, `rgba(220, 252, 255, ${b.a})`)
      grad.addColorStop(0.5, `rgba(255, 255, 255, ${b.a})`)
      grad.addColorStop(0.78, `rgba(255, 200, 230, ${b.a * 0.92})`)
      grad.addColorStop(1, 'rgba(240, 56, 168, 0)')
    } else if (b.tint === 'core') {
      grad.addColorStop(0, 'rgba(34, 230, 255, 0)')
      grad.addColorStop(0.18, `rgba(34, 230, 255, ${b.a})`)
      grad.addColorStop(0.46, `rgba(255, 236, 255, ${b.a})`)
      grad.addColorStop(0.74, `rgba(240, 56, 168, ${b.a * 0.88})`)
      grad.addColorStop(1, 'rgba(139, 61, 255, 0)')
    } else if (b.tint === 'mid') {
      grad.addColorStop(0, 'rgba(34, 230, 255, 0)')
      grad.addColorStop(0.16, `rgba(110, 206, 255, ${b.a})`)
      grad.addColorStop(0.48, `rgba(184, 107, 255, ${b.a})`)
      grad.addColorStop(0.8, `rgba(240, 56, 168, ${b.a * 0.8})`)
      grad.addColorStop(1, 'rgba(99, 64, 245, 0)')
    } else {
      grad.addColorStop(0, 'rgba(34, 230, 255, 0)')
      grad.addColorStop(0.24, `rgba(34, 230, 255, ${b.a * 0.88})`)
      grad.addColorStop(0.54, `rgba(184, 107, 255, ${b.a})`)
      grad.addColorStop(0.82, `rgba(240, 56, 168, ${b.a * 0.78})`)
      grad.addColorStop(1, 'rgba(99, 64, 245, 0)')
    }

    ctx.strokeStyle = grad
    ctx.lineWidth = b.lw
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.ellipse(cx, cy, b.rx, b.ry, 0, 0.05, Math.PI - 0.05)
    ctx.stroke()
  }

  ctx.globalCompositeOperation = 'destination-in'
  const mask = ctx.createLinearGradient(0, 0, 0, h)
  mask.addColorStop(0, 'rgba(0, 0, 0, 0)')
  mask.addColorStop(0.16, 'rgba(0, 0, 0, 1)')
  mask.addColorStop(0.82, 'rgba(0, 0, 0, 1)')
  mask.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = mask
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'

  return c
}

// 预烘焙天体脉冲星云环精灵（192x192，内外缘柔和羽化，杜绝等宽硬描边）
const buildPulsarRingSprite = (size: number, cyanStyle: boolean): HTMLCanvasElement => {
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) return c

  const half = size / 2
  const rng = createRng(cyanStyle ? 904271 : 551823)
  ctx.translate(half, half)

  // 柔和径向星尘环带底光（内外缘均平滑羽化至透明）
  const baseGrad = ctx.createRadialGradient(0, 0, half * 0.42, 0, 0, half)
  if (cyanStyle) {
    baseGrad.addColorStop(0, 'rgba(34, 230, 255, 0)')
    baseGrad.addColorStop(0.28, 'rgba(34, 230, 255, 0.34)')
    baseGrad.addColorStop(0.56, 'rgba(184, 107, 255, 0.28)')
    baseGrad.addColorStop(0.82, 'rgba(34, 230, 255, 0.1)')
    baseGrad.addColorStop(1, 'rgba(34, 230, 255, 0)')
  } else {
    baseGrad.addColorStop(0, 'rgba(240, 56, 168, 0)')
    baseGrad.addColorStop(0.28, 'rgba(240, 56, 168, 0.32)')
    baseGrad.addColorStop(0.58, 'rgba(184, 107, 255, 0.26)')
    baseGrad.addColorStop(0.82, 'rgba(240, 56, 168, 0.08)')
    baseGrad.addColorStop(1, 'rgba(240, 56, 168, 0)')
  }
  ctx.fillStyle = baseGrad
  ctx.beginPath()
  ctx.arc(0, 0, half, 0, Math.PI * 2)
  ctx.fill()

  // 18 条粗细与亮度自然变化的弯曲等离子亮弧
  ctx.globalCompositeOperation = 'lighter'
  const arcColors = cyanStyle
    ? ['rgba(220, 252, 255, ', 'rgba(34, 230, 255, ', 'rgba(184, 107, 255, ']
    : ['rgba(255, 224, 246, ', 'rgba(240, 56, 168, ', 'rgba(184, 107, 255, ']

  for (let i = 0; i < 18; i++) {
    const startAngle = (i / 18) * Math.PI * 2 + (rng() - 0.5) * 0.28
    const r = half * (0.58 + rng() * 0.24)
    const span = 0.55 + rng() * 1.15
    const alpha = 0.2 + rng() * 0.42
    const prefix = arcColors[Math.floor(rng() * arcColors.length)]

    ctx.beginPath()
    ctx.arc(0, 0, r, startAngle, startAngle + span)
    ctx.strokeStyle = `${prefix}${alpha.toFixed(3)})`
    ctx.lineWidth = 1.4 + rng() * 4.2
    ctx.lineCap = 'round'
    ctx.stroke()
  }

  // 细碎暗尘缝隙增加旋转层次
  ctx.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 6; i++) {
    const startAngle = rng() * Math.PI * 2
    const r = half * (0.56 + rng() * 0.24)
    ctx.beginPath()
    ctx.arc(0, 0, r, startAngle, startAngle + 0.35 + rng() * 0.7)
    ctx.strokeStyle = `rgba(0, 0, 0, ${(0.24 + rng() * 0.3).toFixed(2)})`
    ctx.lineWidth = 2 + rng() * 3.5
    ctx.stroke()
  }

  // 零星高光星尘亮点
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 14; i++) {
    const a = rng() * Math.PI * 2
    const r = half * (0.58 + rng() * 0.24)
    const dotR = 0.8 + rng() * 1.6
    ctx.fillStyle = cyanStyle ? 'rgba(230, 252, 255, 0.72)' : 'rgba(255, 230, 246, 0.68)'
    ctx.beginPath()
    ctx.arc(Math.cos(a) * r, Math.sin(a) * r, dotR, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.globalCompositeOperation = 'source-over'
  return c
}

// 挂载时一次性烘焙全部离屏精灵图集
const buildSpriteAtlas = () => {
  haloSprites.forEach(releaseCanvas)
  sparkleSprites.forEach(releaseCanvas)
  beamSprites.forEach(releaseCanvas)
  accretionVortexSprites.forEach(releaseCanvas)
  pulsarRingSprites.forEach(releaseCanvas)
  shardSprites.forEach(releaseCanvas)
  releaseCanvas(einsteinLensingSprite)
  releaseCanvas(eventHorizonCoreSprite)
  releaseCanvas(photonRingSprite)
  releaseCanvas(frontAccretionArcSprite)

  // 0: 奇点炽白紫, 1: 虚空电紫, 2: 湮灭洋红, 3: 切伦科夫冰青, 4: 深渊靛紫, 5: 内视界炽金玫瑰
  const haloPalette: ReadonlyArray<readonly [number, number, number]> = [
    [238, 224, 255],
    [184, 107, 255],
    [240, 56, 168],
    [34, 230, 255],
    [99, 64, 245],
    [255, 200, 148]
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
      grad.addColorStop(0, `rgba(${Math.min(255, r + 35)}, ${Math.min(255, g + 35)}, ${Math.min(255, b + 35)}, 0.98)`)
      grad.addColorStop(0.24, `rgba(${r}, ${g}, ${b}, 0.64)`)
      grad.addColorStop(0.54, `rgba(${r}, ${g}, ${b}, 0.2)`)
      grad.addColorStop(0.82, `rgba(${r}, ${g}, ${b}, 0.04)`)
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, size, size)
    }
    return c
  })

  // 4 色四芒星芒精灵（冰青、白紫、洋红、星金）
  const sparklePalette: ReadonlyArray<readonly [number, number, number]> = [
    [34, 230, 255],
    [228, 206, 255],
    [246, 98, 196],
    [253, 224, 132]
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
      glow.addColorStop(0.24, `rgba(${r}, ${g}, ${b}, 0.74)`)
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

  // 2 款经水平羽化的体积相对论极地喷流光锥（紫白内束 + 冰青外鞘）
  const beamPalette: ReadonlyArray<readonly [number, number, number, number]> = [
    [232, 200, 255, 0.78],
    [34, 230, 255, 0.56]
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
      vGrad.addColorStop(0, `rgba(255, 248, 255, ${peak})`)
      vGrad.addColorStop(0.22, `rgba(${r}, ${g}, ${b}, ${peak * 0.8})`)
      vGrad.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, ${peak * 0.3})`)
      vGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)

      ctx.beginPath()
      ctx.moveTo(bw * 0.4, bh)
      ctx.lineTo(bw * 0.6, bh)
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

  accretionVortexSprites = [buildAccretionVortex(448, false), buildAccretionVortex(360, true)]
  pulsarRingSprites = [buildPulsarRingSprite(192, true), buildPulsarRingSprite(192, false)]
  einsteinLensingSprite = buildEinsteinLensingSprite()
  eventHorizonCoreSprite = buildEventHorizonCoreSprite()
  photonRingSprite = buildPhotonRingSprite()
  frontAccretionArcSprite = buildFrontAccretionArcSprite()

  // 3 款多面体黑曜晶体碎片精灵
  const shardColors: readonly string[] = ['#e0b8ff', '#22e6ff', '#f038a8']
  shardSprites = shardColors.map((rim) => {
    const size = 36
    const half = size / 2
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (ctx) {
      ctx.translate(half, half)
      ctx.fillStyle = '#0e0520'
      ctx.strokeStyle = rim
      ctx.lineWidth = 1.25
      ctx.beginPath()
      ctx.moveTo(0, -13)
      ctx.lineTo(10, -2)
      ctx.lineTo(5, 12)
      ctx.lineTo(-8, 9)
      ctx.lineTo(-11, -4)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = rim
      ctx.globalAlpha = 0.28
      ctx.beginPath()
      ctx.moveTo(0, -13)
      ctx.lineTo(10, -2)
      ctx.lineTo(0, 2)
      ctx.closePath()
      ctx.fill()
      ctx.globalAlpha = 1
    }
    return c
  })
}

const paintNebulaPuff = (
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
  grad.addColorStop(0.46, `rgba(${r}, ${g}, ${b}, ${alpha * 0.44})`)
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

// 预烘焙 0.25x 分辨率 12 团宝石级星云云团（封顶 540x304）
const buildNebulaVeilBuffer = () => {
  const vw = Math.max(160, Math.min(540, Math.round(metrics.width * 0.25)))
  const vh = Math.max(100, Math.min(304, Math.round(metrics.height * 0.25)))

  if (!nebulaVeilCanvas) nebulaVeilCanvas = document.createElement('canvas')
  nebulaVeilCanvas.width = vw
  nebulaVeilCanvas.height = vh
  const ctx = nebulaVeilCanvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, vw, vh)
  // 12 团多光谱宝石级星云（深皇家紫、电紫晶、炽洋红、切伦科夫冰青、暖玫瑰金边尘、深靛蓝）
  paintNebulaPuff(ctx, vw * 0.14, vh * 0.22, vw * 0.24, vh * 0.26, 139, 61, 255, 0.26)
  paintNebulaPuff(ctx, vw * 0.34, vh * 0.18, vw * 0.2, vh * 0.22, 99, 64, 245, 0.22)
  paintNebulaPuff(ctx, vw * 0.5, vh * 0.36, vw * 0.32, vh * 0.3, 184, 107, 255, 0.24)
  paintNebulaPuff(ctx, vw * 0.68, vh * 0.18, vw * 0.22, vh * 0.22, 240, 56, 168, 0.2)
  paintNebulaPuff(ctx, vw * 0.86, vh * 0.24, vw * 0.26, vh * 0.28, 240, 56, 168, 0.24)
  paintNebulaPuff(ctx, vw * 0.22, vh * 0.54, vw * 0.22, vh * 0.24, 34, 230, 255, 0.2)
  paintNebulaPuff(ctx, vw * 0.42, vh * 0.44, vw * 0.18, vh * 0.18, 255, 198, 160, 0.16)
  paintNebulaPuff(ctx, vw * 0.78, vh * 0.54, vw * 0.24, vh * 0.24, 139, 61, 255, 0.22)
  paintNebulaPuff(ctx, vw * 0.16, vh * 0.84, vw * 0.26, vh * 0.24, 34, 230, 255, 0.18)
  paintNebulaPuff(ctx, vw * 0.5, vh * 0.84, vw * 0.3, vh * 0.22, 184, 107, 255, 0.18)
  paintNebulaPuff(ctx, vw * 0.64, vh * 0.72, vw * 0.2, vh * 0.2, 255, 186, 152, 0.14)
  paintNebulaPuff(ctx, vw * 0.86, vh * 0.82, vw * 0.26, vh * 0.24, 99, 64, 245, 0.22)
}

const respawnInfallParticle = (p: InfallParticle, spread: boolean) => {
  p.angle = Math.random() * Math.PI * 2
  p.radius = spread ? 132 + Math.random() * 428 : 420 + Math.random() * 140
  p.speed = 0.4 + Math.random() * 0.56
  p.size = 1.6 + Math.random() * 2.5
  p.alpha = 0.46 + Math.random() * 0.5
  p.ecc = 0.24 + (Math.random() - 0.5) * 0.05
}

const respawnVirtualPair = (vp: VirtualPair, stagger: boolean) => {
  vp.active = !stagger
  vp.life = 0
  vp.maxLife = 1.05 + Math.random() * 0.85
  vp.cooldown = stagger ? Math.random() * 1.9 : 0.18 + Math.random() * 1.2
  const angle = Math.random() * Math.PI * 2
  const rFrac = 0.19 + Math.random() * 0.36
  vp.cx = metrics.width * (0.5 + Math.cos(angle) * rFrac)
  vp.cy = metrics.height * (0.46 + Math.sin(angle) * rFrac * 0.84)
  vp.angle = Math.random() * Math.PI * 2
  vp.maxSep = 16 + Math.random() * 26
  vp.size = 2.4 + Math.random() * 2.2
}

const respawnShard = (s: FloatingShard, randomPos: boolean) => {
  const onLeft = Math.random() < 0.5
  s.x = randomPos
    ? onLeft
      ? Math.random() * metrics.width * 0.36
      : metrics.width * (0.64 + Math.random() * 0.36)
    : onLeft
      ? -28
      : metrics.width + 28
  s.y = randomPos ? Math.random() * metrics.height : metrics.height * (0.12 + Math.random() * 0.76)
  const dir = onLeft ? 1 : -1
  s.vx = dir * (6 + Math.random() * 11)
  s.vy = -(3 + Math.random() * 9)
  s.size = 12 + Math.random() * 15
  s.rot = Math.random() * Math.PI * 2
  s.rotSpeed = (Math.random() - 0.5) * 0.95
  s.tumblePhase = Math.random() * Math.PI * 2
  s.tumbleSpeed = 0.8 + Math.random() * 1.45
  s.spriteIdx = Math.floor(Math.random() * 3)
  s.alpha = 0.46 + Math.random() * 0.42
}

const initPools = () => {
  const rng = createRng(884219)

  // 1. 深空星海：185 颗（compact 68），其中 24 颗四芒星芒一等星（compact 8）
  const starCount = metrics.isCompact ? 68 : 185
  const spikeQuota = metrics.isCompact ? 8 : 24
  voidStars = Array.from({ length: starCount }, (_, i) => {
    const hasSpike = i < spikeQuota
    const roll = rng()
    const haloIdx = roll < 0.3 ? 0 : roll < 0.54 ? 1 : roll < 0.76 ? 3 : roll < 0.9 ? 2 : 5
    const sparkleIdx = i % 4
    return {
      u: rng(),
      v: rng(),
      depth: 0.16 + rng() * 0.84,
      size: hasSpike ? 2.1 + rng() * 1.25 : 0.7 + rng() * 1.65,
      alpha: hasSpike ? 0.78 + rng() * 0.22 : 0.3 + rng() * 0.56,
      haloIdx,
      sparkleIdx,
      hasSpike,
      twinkleSpeed: 0.9 + rng() * 2.2,
      twinklePhase: rng() * Math.PI * 2,
      fillStyle: STAR_COLORS[i % STAR_COLORS.length]
    }
  })

  // 2. 开普勒引力坍缩螺旋粒子流：96 颗（compact 36）
  const infallCount = metrics.isCompact ? 36 : 96
  infallParticles = Array.from({ length: infallCount }, () => {
    const p: InfallParticle = { angle: 0, radius: 240, speed: 0.6, size: 2, alpha: 0.7, ecc: 0.24 }
    respawnInfallParticle(p, true)
    return p
  })

  // 3. 相对论喷流能量冲击结：12 枚
  jetKnots = Array.from({ length: JET_KNOT_COUNT }, (_, i) => ({
    dir: i % 2 === 0 ? -1 : 1,
    progress: (i / JET_KNOT_COUNT) * 0.94,
    speed: 0.22 + rng() * 0.2,
    size: 18 + rng() * 18,
    drift: (rng() - 0.5) * 16,
    alpha: 0.54 + rng() * 0.42
  }))

  // 4. 虚粒子对生成与湮灭：20 组（compact 8）
  const pairCount = metrics.isCompact ? 8 : 20
  virtualPairs = Array.from({ length: pairCount }, () => {
    const vp: VirtualPair = {
      cx: 0,
      cy: 0,
      angle: 0,
      life: 0,
      maxLife: 1.4,
      maxSep: 24,
      cooldown: 0,
      size: 3,
      active: false
    }
    respawnVirtualPair(vp, true)
    return vp
  })

  // 5. 虚空流萤：8 条（compact 4）
  const wispCount = metrics.isCompact ? 4 : 8
  wisps = Array.from({ length: wispCount }, (_, i) => {
    const fromLeft = i % 2 === 0
    const sx = metrics.width * (0.06 + rng() * 0.88)
    const sy = metrics.height * (0.14 + rng() * 0.72)
    const speed = 16 + rng() * 16
    const trail: TrailPoint[] = Array.from({ length: WISP_TRAIL_LENGTH }, () => ({ x: sx, y: sy }))
    return {
      x: sx,
      y: sy,
      vx: (fromLeft ? 1 : -1) * speed,
      vy: -speed * (0.18 + rng() * 0.28),
      size: 4.5 + rng() * 3.1,
      phase: rng() * Math.PI * 2,
      pulseSpeed: 1.6 + rng() * 1.6,
      haloIdx: i % 3 === 0 ? 3 : i % 3 === 1 ? 1 : 2,
      head: 0,
      count: 1,
      trail
    }
  })

  // 6. 3D 翻飞黑曜晶体碎片：24 枚（compact 10）
  const shardCount = metrics.isCompact ? 10 : 24
  floatingShards = Array.from({ length: shardCount }, () => {
    const s: FloatingShard = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 16,
      rot: 0,
      rotSpeed: 0.4,
      tumblePhase: 0,
      tumbleSpeed: 1,
      spriteIdx: 0,
      alpha: 0.6
    }
    respawnShard(s, true)
    return s
  })
}

const projectSvgPointInto = (
  vx: number,
  vy: number,
  parallaxFactor: number,
  out: { x: number; y: number; scale: number }
) => {
  const svgW = metrics.width + SVG_BLEED * 2
  const svgH = metrics.height + SVG_BLEED * 2
  const scale = Math.max(svgW / SVG_WIDTH, svgH / SVG_HEIGHT)
  const originX = -SVG_BLEED + (svgW - SVG_WIDTH * scale) / 2
  const originY = -SVG_BLEED + (svgH - SVG_HEIGHT * scale) / 2
  out.x = originX + vx * scale + currentPx * parallaxFactor
  out.y = originY + vy * scale + currentPy * parallaxFactor
  out.scale = scale
}

const syncCanvasSize = (rebuildNebulaNow = false) => {
  const el = containerRef.value
  const canvas = voidCanvas.value
  if (!el || !canvas) return

  const rect = el.getBoundingClientRect()
  const w = Math.max(160, Math.round(rect.width))
  const h = Math.max(120, Math.round(rect.height))

  // DPR 封顶 1.35 且总像素面积封顶 1920*1080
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

  if (rebuildNebulaNow) {
    buildNebulaVeilBuffer()
  } else {
    if (nebulaRebuildTimer !== null) {
      window.clearTimeout(nebulaRebuildTimer)
    }
    nebulaRebuildTimer = window.setTimeout(() => {
      nebulaRebuildTimer = null
      if (!isDisposed) {
        buildNebulaVeilBuffer()
        if (isAnimationPaused.value) {
          renderFrame(performance.now() * 0.001, 0)
        }
      }
    }, 120)
  }
}

// 通用零分配倾斜自转矩阵：T(tx, ty) * R(tilt) * S(sx, sy) * R(spin)
const setTiltedDiskTransform = (
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  cosTilt: number,
  sinTilt: number,
  sx: number,
  sy: number,
  spin: number,
  dpr: number
) => {
  const cs = Math.cos(spin)
  const ss = Math.sin(spin)
  ctx.setTransform(
    (cosTilt * sx * cs - sinTilt * sy * ss) * dpr,
    (sinTilt * sx * cs + cosTilt * sy * ss) * dpr,
    (-cosTilt * sx * ss - sinTilt * sy * cs) * dpr,
    (-sinTilt * sx * ss + cosTilt * sy * cs) * dpr,
    tx * dpr,
    ty * dpr
  )
}

// 写入中心黑洞吸积盘变换矩阵（零 save/restore）
const setDiskTransform = (
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  sx: number,
  sy: number,
  spin: number,
  dpr: number
) => {
  setTiltedDiskTransform(ctx, tx, ty, COS_TILT, SIN_TILT, sx, sy, spin, dpr)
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

  const targetMotion = playerStore.isPlaying ? 1.24 : 0.72
  if (dt > 0) {
    currentMotionFactor += (targetMotion - currentMotionFactor) * Math.min(1, dt * 2.4)
    diskOuterSpin += dt * 0.22 * currentMotionFactor
    diskInnerSpin += dt * 0.56 * currentMotionFactor
    pulsarSpin1 += dt * 0.68 * currentMotionFactor
    pulsarSpin2 -= dt * 0.94 * currentMotionFactor
    pulsarCompAngle += dt * 0.92 * currentMotionFactor
  }

  projectSvgPointInto(SINGULARITY_X, SINGULARITY_Y, PARALLAX_FAR, projSing)
  const s = projSing.scale
  const shadowR = 148 * s
  const shadowR2 = shadowR * shadowR

  if (dt > 0) {
    for (let i = 0; i < infallParticles.length; i++) {
      const p = infallParticles[i]
      const kepler = 1 + (340 / Math.max(126, p.radius)) * 1.15
      p.angle += p.speed * kepler * dt * currentMotionFactor
      p.radius -= (24 + kepler * 13) * dt * currentMotionFactor
      if (p.radius < 128) {
        respawnInfallParticle(p, false)
      }
    }
  }

  // ================= Pass 1 (screen)：更浓郁双层慢漂宝石星云 =================
  if (nebulaVeilCanvas) {
    ctx.globalCompositeOperation = 'screen'
    const d1 = Math.sin(timeSec * 0.12) * 36 + currentPx * 0.14
    ctx.globalAlpha = 0.36 + Math.sin(timeSec * 0.22) * 0.06
    ctx.drawImage(nebulaVeilCanvas, -44 + d1, -20, w + 88, h + 40)

    const d2 = Math.cos(timeSec * 0.09 + 1.3) * 44 + currentPx * 0.28
    ctx.globalAlpha = 0.24 + Math.cos(timeSec * 0.18) * 0.05
    ctx.drawImage(nebulaVeilCanvas, -52 + d2, h * 0.06, w + 104, h * 0.98)
  }

  // ================= Pass 2 (lighter)：星海、彗星、两极喷流、引力透镜、后半吸积盘与背面坍缩流 =================
  ctx.globalCompositeOperation = 'lighter'

  // 1) 多光谱深空星海（185 颗，跳过事件视界内部阴影）
  for (let i = 0; i < voidStars.length; i++) {
    const st = voidStars[i]
    const sx = st.u * w + currentPx * st.depth * 0.2
    const sy = st.v * h + currentPy * st.depth * 0.2
    const dx = sx - projSing.x
    const dy = sy - projSing.y
    if (dx * dx + dy * dy < shadowR2) continue

    const twinkle = 0.62 + 0.38 * Math.sin(timeSec * st.twinkleSpeed + st.twinklePhase)
    const alpha = st.alpha * twinkle
    if (st.hasSpike && sparkleSprites[st.sparkleIdx]) {
      const sz = (17 + st.size * 7) * (0.88 + twinkle * 0.24)
      ctx.globalAlpha = alpha
      ctx.drawImage(sparkleSprites[st.sparkleIdx], sx - sz / 2, sy - sz / 2, sz, sz)
    } else if (st.size > 1.32 && haloSprites[st.haloIdx]) {
      const sz = st.size * 6.4
      ctx.globalAlpha = alpha * 0.82
      ctx.drawImage(haloSprites[st.haloIdx], sx - sz / 2, sy - sz / 2, sz, sz)
    } else {
      ctx.globalAlpha = alpha
      ctx.fillStyle = st.fillStyle
      ctx.fillRect(sx, sy, st.size, st.size)
    }
  }

  // 2) 3 槽零分配虚空彗星 / 维度流光池（compact 禁用）
  if (!metrics.isCompact && dt > 0) {
    for (let i = 0; i < voidComets.length; i++) {
      const c = voidComets[i]
      if (!c.active) {
        c.cooldown -= dt
        if (c.cooldown <= 0) {
          c.active = true
          c.age = 0
          c.life = 0.9 + Math.random() * 0.5
          c.tone = (Math.floor(Math.random() * 3) as 0 | 1 | 2)
          c.length = 150 + Math.random() * 125
          const fromRight = Math.random() < 0.52
          const speed = Math.max(w, h) * (0.4 + Math.random() * 0.18)
          if (fromRight) {
            c.x = w * (0.68 + Math.random() * 0.32)
            c.y = h * (0.04 + Math.random() * 0.34)
            c.vx = -speed * 0.92
            c.vy = speed * 0.38
          } else {
            c.x = w * (0.08 + Math.random() * 0.42)
            c.y = h * (0.03 + Math.random() * 0.28)
            c.vx = speed * 0.88
            c.vy = speed * 0.44
          }
        }
        continue
      }

      c.age += dt * currentMotionFactor
      c.x += c.vx * dt * currentMotionFactor
      c.y += c.vy * dt * currentMotionFactor
      const progress = c.age / c.life
      if (progress >= 1 || c.x < -220 || c.x > w + 220 || c.y > h + 180) {
        c.active = false
        c.cooldown = 2.0 + Math.random() * 2.8
        continue
      }

      const fade = Math.sin(progress * Math.PI)
      const mag = Math.hypot(c.vx, c.vy) || 1
      const tailX = c.x - (c.vx / mag) * c.length
      const tailY = c.y - (c.vy / mag) * c.length

      // 用细长无渐变多段叠画保持零 createLinearGradient 堆分配
      const tailColor = c.tone === 0 ? '#22e6ff' : c.tone === 1 ? '#f038a8' : '#b86bff'
      ctx.lineCap = 'round'
      ctx.strokeStyle = tailColor
      ctx.globalAlpha = fade * 0.26
      ctx.lineWidth = 4.2
      ctx.beginPath()
      ctx.moveTo(c.x, c.y)
      ctx.lineTo(tailX, tailY)
      ctx.stroke()

      ctx.globalAlpha = fade * 0.62
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.moveTo(c.x, c.y)
      ctx.lineTo(c.x - (c.vx / mag) * c.length * 0.65, c.y - (c.vy / mag) * c.length * 0.65)
      ctx.stroke()

      ctx.strokeStyle = '#ffffff'
      ctx.globalAlpha = fade * 0.9
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.moveTo(c.x, c.y)
      ctx.lineTo(c.x - (c.vx / mag) * c.length * 0.25, c.y - (c.vy / mag) * c.length * 0.25)
      ctx.stroke()

      const headSp = sparkleSprites[c.tone]
      if (headSp) {
        const hs = 28 * (0.7 + fade * 0.45)
        ctx.globalAlpha = fade
        ctx.drawImage(headSp, c.x - hs / 2, c.y - hs / 2, hs, hs)
      }
    }
  }

  // 3) 两极相对论伽马喷流（拉长至 680 * s）与 12 枚冲击结
  if (beamSprites.length === 2) {
    const pulse = 0.86 + Math.sin(timeSec * 1.4) * 0.14
    const jetLen = (metrics.isCompact ? 420 : 680) * s * pulse
    const jetWid = (metrics.isCompact ? 132 : 186) * s

    ctx.setTransform(
      COS_TILT * dpr,
      SIN_TILT * dpr,
      -SIN_TILT * dpr,
      COS_TILT * dpr,
      projSing.x * dpr,
      projSing.y * dpr
    )
    ctx.globalAlpha = 0.36 * pulse
    ctx.drawImage(beamSprites[1], -jetWid * 0.64, -jetLen, jetWid * 1.28, jetLen)
    ctx.globalAlpha = 0.6 * pulse
    ctx.drawImage(beamSprites[0], -jetWid * 0.4, -jetLen * 0.92, jetWid * 0.8, jetLen * 0.92)

    ctx.setTransform(
      -COS_TILT * dpr,
      -SIN_TILT * dpr,
      SIN_TILT * dpr,
      -COS_TILT * dpr,
      projSing.x * dpr,
      projSing.y * dpr
    )
    ctx.globalAlpha = 0.34 * pulse
    ctx.drawImage(beamSprites[1], -jetWid * 0.64, -jetLen * 0.96, jetWid * 1.28, jetLen * 0.96)
    ctx.globalAlpha = 0.54 * pulse
    ctx.drawImage(beamSprites[0], -jetWid * 0.4, -jetLen * 0.88, jetWid * 0.8, jetLen * 0.88)

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    for (let i = 0; i < jetKnots.length; i++) {
      const k = jetKnots[i]
      if (dt > 0) {
        k.progress += k.speed * dt * currentMotionFactor
        if (k.progress >= 1) {
          k.progress = 0.16 + Math.random() * 0.08
        }
      }
      const dist = (128 + k.progress * 480) * s
      const fade = Math.sin(Math.min(1, k.progress) * Math.PI)
      const lx = k.drift * s * (0.4 + k.progress * 0.9)
      const ly = k.dir * dist
      const wx = projSing.x + lx * COS_TILT - ly * SIN_TILT
      const wy = projSing.y + lx * SIN_TILT + ly * COS_TILT
      const sz = k.size * s * (0.65 + (1 - k.progress) * 0.7)
      ctx.globalAlpha = fade * k.alpha * 0.84
      ctx.drawImage(haloSprites[i % 2 === 0 ? 3 : 2], wx - sz / 2, wy - sz / 2, sz, sz)
    }
  }

  // 4) 爱因斯坦引力透镜光环 (440 * s)
  if (einsteinLensingSprite) {
    const lensBreath = 0.94 + Math.sin(timeSec * 0.9) * 0.06
    const lSize = 440 * s * lensBreath
    ctx.setTransform(
      COS_TILT * dpr,
      SIN_TILT * dpr,
      -SIN_TILT * dpr,
      COS_TILT * dpr,
      projSing.x * dpr,
      projSing.y * dpr
    )
    ctx.globalAlpha = 0.86 * lensBreath
    ctx.drawImage(einsteinLensingSprite, -lSize / 2, -lSize / 2, lSize, lSize)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // 5) 差速开普勒旋转外盘 (448x448 -> sx=2.62, sy=0.62) 与内盘 (360x360 -> sx=1.84, sy=0.44)
  if (accretionVortexSprites.length === 2) {
    const outerHalf = 224
    setDiskTransform(ctx, projSing.x, projSing.y, 2.62 * s, 0.62 * s, diskOuterSpin, dpr)
    ctx.globalAlpha = 0.9
    ctx.drawImage(accretionVortexSprites[0], -outerHalf, -outerHalf, outerHalf * 2, outerHalf * 2)

    const innerHalf = 180
    setDiskTransform(ctx, projSing.x, projSing.y, 1.84 * s, 0.44 * s, diskInnerSpin, dpr)
    ctx.globalAlpha = 0.94
    ctx.drawImage(accretionVortexSprites[1], -innerHalf, -innerHalf, innerHalf * 2, innerHalf * 2)

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // 6) 背面半周开普勒引力坍缩粒子流
  for (let i = 0; i < infallParticles.length; i++) {
    const p = infallParticles[i]
    const sa = Math.sin(p.angle)
    if (sa >= 0) continue
    const lx = Math.cos(p.angle) * p.radius * s
    const ly = sa * p.radius * p.ecc * s
    const wx = projSing.x + lx * COS_TILT - ly * SIN_TILT
    const wy = projSing.y + lx * SIN_TILT + ly * COS_TILT
    const nearRatio = Math.max(0, Math.min(1, (540 - p.radius) / 400))
    const haloIdx = nearRatio > 0.7 ? 5 : nearRatio > 0.38 ? 2 : 3
    const sz = p.size * s * (5.4 + nearRatio * 3.4)
    ctx.globalAlpha = p.alpha * (0.36 + nearRatio * 0.48)
    ctx.drawImage(haloSprites[haloIdx], wx - sz / 2, wy - sz / 2, sz, sz)
  }

  // ================= Pass 3 (source-over)：纯黑曜事件视界球体 (316 * s) =================
  ctx.globalCompositeOperation = 'source-over'
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  if (eventHorizonCoreSprite) {
    const coreD = 316 * s
    ctx.globalAlpha = 1
    ctx.drawImage(eventHorizonCoreSprite, projSing.x - coreD / 2, projSing.y - coreD / 2, coreD, coreD)
  }

  // ================= Pass 4 (lighter)：光子球环、前景吸积桥双脉冲、地徽光池、正面坍缩流、虚粒子对、流萤与22锚点 =================
  ctx.globalCompositeOperation = 'lighter'

  // 1) 光子球亮环 (350 * s)
  if (photonRingSprite) {
    const ringPulse = 0.96 + Math.sin(timeSec * 1.9) * 0.04
    const rSize = 350 * s * ringPulse
    ctx.globalAlpha = 0.94 + Math.sin(timeSec * 1.3) * 0.06
    ctx.drawImage(photonRingSprite, projSing.x - rSize / 2, projSing.y - rSize / 2, rSize, rSize)
  }

  // 2) 横跨黑洞正前方的炽热前景吸积桥 (910x294) + 双道反向掠过高光脉冲
  if (frontAccretionArcSprite) {
    const fw = 910 * s
    const fh = 294 * s
    ctx.setTransform(
      COS_TILT * dpr,
      SIN_TILT * dpr,
      -SIN_TILT * dpr,
      COS_TILT * dpr,
      projSing.x * dpr,
      projSing.y * dpr
    )
    ctx.globalAlpha = 0.94 + Math.sin(timeSec * 1.1) * 0.06
    ctx.drawImage(frontAccretionArcSprite, -fw / 2, -30 * s, fw, fh)

    // 主炽白高光脉冲
    const sw1 = Math.sin(timeSec * 0.85)
    const lx1 = sw1 * 268 * s
    const ly1 = (46 + (1 - sw1 * sw1) * 52) * s
    const pSz1 = 104 * s
    ctx.globalAlpha = 0.46
    ctx.drawImage(haloSprites[0], lx1 - pSz1 / 2, ly1 - pSz1 / 2, pSz1, pSz1)

    // 反向冰青高光脉冲
    const sw2 = -Math.sin(timeSec * 0.62 + 1.4)
    const lx2 = sw2 * 310 * s
    const ly2 = (54 + (1 - sw2 * sw2) * 58) * s
    const pSz2 = 96 * s
    ctx.globalAlpha = 0.36
    ctx.drawImage(haloSprites[3], lx2 - pSz2 / 2, ly2 - pSz2 / 2, pSz2, pSz2)

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // 3) 底部中央曼荼罗地徽柔和呼吸光池倒影 (960, 952)
  projectSvgPointInto(MANDALA_X, MANDALA_Y, PARALLAX_FAR, projTmp)
  const mPulse = 0.8 + Math.sin(timeSec * 1.1) * 0.2
  ctx.globalAlpha = 0.28 * mPulse
  ctx.drawImage(haloSprites[3], projTmp.x - 240 * s, projTmp.y - 68 * s, 480 * s, 136 * s)
  ctx.globalAlpha = 0.24 * mPulse
  ctx.drawImage(haloSprites[2], projTmp.x - 160 * s, projTmp.y - 46 * s, 320 * s, 92 * s)
  ctx.globalAlpha = 0.32 * mPulse
  ctx.drawImage(haloSprites[0], projTmp.x - 86 * s, projTmp.y - 26 * s, 172 * s, 52 * s)

  // 3.5) 中右全动态天体脉冲双星系统 (1576, 592)
  projectSvgPointInto(PULSAR_X, PULSAR_Y, PARALLAX_FAR, projTmp)
  const px = projTmp.x
  const py = projTmp.y
  const ps = projTmp.scale
  const beamAngle = (-30 * Math.PI) / 180 + Math.sin(timeSec * 0.72) * 0.16
  const beamCos = Math.cos(beamAngle)
  const beamSin = Math.sin(beamAngle)
  const beamPulse = 0.62 + 0.38 * Math.pow(0.5 + 0.5 * Math.sin(timeSec * 2.5), 2)

  // (a) 柔和进动与脉冲呼吸的相对论双极光束（复用 beamSprites）
  if (beamSprites.length === 2) {
    const pJetLen = 172 * ps * (0.86 + beamPulse * 0.24)
    const pJetWid = 44 * ps

    ctx.setTransform(
      beamCos * dpr,
      beamSin * dpr,
      -beamSin * dpr,
      beamCos * dpr,
      px * dpr,
      py * dpr
    )
    ctx.globalAlpha = 0.3 * beamPulse
    ctx.drawImage(beamSprites[1], -pJetWid * 0.62, -pJetLen, pJetWid * 1.24, pJetLen)
    ctx.globalAlpha = 0.5 * beamPulse
    ctx.drawImage(beamSprites[0], -pJetWid * 0.36, -pJetLen * 0.9, pJetWid * 0.72, pJetLen * 0.9)

    ctx.setTransform(
      -beamCos * dpr,
      -beamSin * dpr,
      beamSin * dpr,
      -beamCos * dpr,
      px * dpr,
      py * dpr
    )
    ctx.globalAlpha = 0.28 * beamPulse
    ctx.drawImage(beamSprites[1], -pJetWid * 0.62, -pJetLen * 0.95, pJetWid * 1.24, pJetLen * 0.95)
    ctx.globalAlpha = 0.46 * beamPulse
    ctx.drawImage(beamSprites[0], -pJetWid * 0.36, -pJetLen * 0.86, pJetWid * 0.72, pJetLen * 0.86)

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // 4 枚沿双极光束向外飞驰的能量光斑（纯解析相位计算）
    for (let k = 0; k < 4; k++) {
      const dir = k % 2 === 0 ? -1 : 1
      const phase = (timeSec * 0.68 + k * 0.25) % 1
      const dist = (16 + phase * 142) * ps
      const kx = px - beamSin * dir * dist
      const ky = py + beamCos * dir * dist
      const kf = Math.sin(phase * Math.PI)
      const kSz = (16 - phase * 6) * ps
      ctx.globalAlpha = kf * beamPulse * 0.72
      ctx.drawImage(haloSprites[k < 2 ? 3 : 2], kx - kSz / 2, ky - kSz / 2, kSz, kSz)
    }
  }

  // (b) 多层柔焦深空星冕
  const cSz4 = 248 * ps * (0.94 + beamPulse * 0.08)
  ctx.globalAlpha = 0.24
  ctx.drawImage(haloSprites[4], px - cSz4 / 2, py - cSz4 / 2, cSz4, cSz4)
  const cSz1 = 176 * ps * (0.92 + beamPulse * 0.1)
  ctx.globalAlpha = 0.34
  ctx.drawImage(haloSprites[1], px - cSz1 / 2, py - cSz1 / 2, cSz1, cSz1)
  const cSz3 = 122 * ps * (0.92 + beamPulse * 0.14)
  ctx.globalAlpha = 0.44 * beamPulse
  ctx.drawImage(haloSprites[3], px - cSz3 / 2, py - cSz3 / 2, cSz3, cSz3)

  // (c) 双层反向高速旋转且微幅进动的等离子星环（compact 简化为单环）
  const tilt1 = (-28 * Math.PI) / 180 + Math.sin(timeSec * 0.35) * 0.05
  const cTilt1 = Math.cos(tilt1)
  const sTilt1 = Math.sin(tilt1)
  if (pulsarRingSprites.length === 2) {
    setTiltedDiskTransform(ctx, px, py, cTilt1, sTilt1, 1.24 * ps, 0.36 * ps, pulsarSpin1, dpr)
    ctx.globalAlpha = 0.88
    ctx.drawImage(pulsarRingSprites[0], -96, -96, 192, 192)

    if (!metrics.isCompact) {
      const tilt2 = (38 * Math.PI) / 180 + Math.cos(timeSec * 0.28) * 0.05
      setTiltedDiskTransform(
        ctx,
        px,
        py,
        Math.cos(tilt2),
        Math.sin(tilt2),
        0.98 * ps,
        0.3 * ps,
        pulsarSpin2,
        dpr
      )
      ctx.globalAlpha = 0.82
      ctx.drawImage(pulsarRingSprites[1], -96, -96, 192, 192)
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // (d) 真实 3D 轨道公转洋红伴星 + 12 点解析弯曲等离子尾迹
  const orbitRx = 78 * ps
  const orbitRy = 26 * ps
  for (let k = 12; k >= 1; k--) {
    const a = pulsarCompAngle - k * 0.14
    const lx = Math.cos(a) * orbitRx
    const ly = Math.sin(a) * orbitRy
    const tx = px + lx * cTilt1 - ly * sTilt1
    const ty = py + lx * sTilt1 + ly * cTilt1
    const falloff = 1 - k / 13
    const tDepth = 0.8 + 0.3 * Math.sin(a)
    const tSz = (20 * falloff + 6) * ps * tDepth
    ctx.globalAlpha = falloff * falloff * 0.56
    ctx.drawImage(haloSprites[2], tx - tSz / 2, ty - tSz / 2, tSz, tSz)
  }

  const cLx = Math.cos(pulsarCompAngle) * orbitRx
  const cLy = Math.sin(pulsarCompAngle) * orbitRy
  const compX = px + cLx * cTilt1 - cLy * sTilt1
  const compY = py + cLx * sTilt1 + cLy * cTilt1
  const compDepth = 0.8 + 0.3 * Math.sin(pulsarCompAngle)
  const compOuterSz = 56 * ps * compDepth
  ctx.globalAlpha = 0.72
  ctx.drawImage(haloSprites[2], compX - compOuterSz / 2, compY - compOuterSz / 2, compOuterSz, compOuterSz)
  const compCoreSz = 22 * ps * compDepth
  ctx.globalAlpha = 0.94
  ctx.drawImage(haloSprites[5], compX - compCoreSz / 2, compY - compCoreSz / 2, compCoreSz, compCoreSz)
  if (sparkleSprites[2]) {
    const compSpSz = (28 + 10 * Math.sin(timeSec * 3.8)) * ps * compDepth
    ctx.globalAlpha = 0.84
    ctx.drawImage(sparkleSprites[2], compX - compSpSz / 2, compY - compSpSz / 2, compSpSz, compSpSz)
  }

  // (e) 主脉冲星炽白核心与双层呼吸四芒衍射星芒
  const coreHaloSz = 62 * ps * (0.9 + beamPulse * 0.18)
  ctx.globalAlpha = 0.86
  ctx.drawImage(haloSprites[3], px - coreHaloSz / 2, py - coreHaloSz / 2, coreHaloSz, coreHaloSz)
  const coreHotSz = 30 * ps * (0.9 + beamPulse * 0.18)
  ctx.globalAlpha = 0.98
  ctx.drawImage(haloSprites[0], px - coreHotSz / 2, py - coreHotSz / 2, coreHotSz, coreHotSz)
  if (sparkleSprites[0] && sparkleSprites[1]) {
    const spOuter = (66 + beamPulse * 24) * ps
    const spCos = Math.cos(timeSec * 0.24)
    const spSin = Math.sin(timeSec * 0.24)
    ctx.setTransform(
      spCos * dpr,
      spSin * dpr,
      -spSin * dpr,
      spCos * dpr,
      px * dpr,
      py * dpr
    )
    ctx.globalAlpha = 0.72 * beamPulse
    ctx.drawImage(sparkleSprites[0], -spOuter / 2, -spOuter / 2, spOuter, spOuter)

    const spInner = (44 + beamPulse * 14) * ps
    ctx.setTransform(dpr, 0, 0, dpr, px * dpr, py * dpr)
    ctx.globalAlpha = 0.88 * beamPulse
    ctx.drawImage(sparkleSprites[1], -spInner / 2, -spInner / 2, spInner, spInner)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // (f) 流向中心黑洞的 8 枚动态引力虹吸粒子流（compact 跳过）
  if (!metrics.isCompact) {
    for (let i = 0; i < 8; i++) {
      const t = (timeSec * 0.28 + i / 8) % 1
      const inv = 1 - t
      const svx = inv * inv * PULSAR_X + 2 * inv * t * 1336 + t * t * 1140
      const svy = inv * inv * PULSAR_Y + 2 * inv * t * 496 + t * t * 444
      projectSvgPointInto(svx, svy, PARALLAX_FAR, projTmp)
      const fade = Math.sin(t * Math.PI)
      const haloIdx = t > 0.65 ? 0 : i % 2 === 0 ? 3 : 2
      const sSz = (24 - t * 6) * projTmp.scale
      ctx.globalAlpha = fade * 0.74
      ctx.drawImage(haloSprites[haloIdx], projTmp.x - sSz / 2, projTmp.y - sSz / 2, sSz, sSz)
    }
  }

  // 4) 正面半周开普勒引力坍缩粒子流
  for (let i = 0; i < infallParticles.length; i++) {
    const p = infallParticles[i]
    const sa = Math.sin(p.angle)
    if (sa < 0) continue
    const lx = Math.cos(p.angle) * p.radius * s
    const ly = sa * p.radius * p.ecc * s
    const wx = projSing.x + lx * COS_TILT - ly * SIN_TILT
    const wy = projSing.y + lx * SIN_TILT + ly * COS_TILT
    const nearRatio = Math.max(0, Math.min(1, (540 - p.radius) / 400))
    const haloIdx = nearRatio > 0.72 ? 0 : nearRatio > 0.45 ? 2 : nearRatio > 0.2 ? 1 : 3
    const sz = p.size * s * (5.8 + nearRatio * 3.8)
    ctx.globalAlpha = p.alpha * (0.46 + nearRatio * 0.52)
    ctx.drawImage(haloSprites[haloIdx], wx - sz / 2, wy - sz / 2, sz, sz)
  }

  // 5) 20 组虚粒子对生成与湮灭闪光
  for (let i = 0; i < virtualPairs.length; i++) {
    const vp = virtualPairs[i]
    if (!vp.active) {
      if (dt > 0) {
        vp.cooldown -= dt * currentMotionFactor
        if (vp.cooldown <= 0) {
          respawnVirtualPair(vp, false)
        }
      }
      continue
    }

    if (dt > 0) {
      vp.life += dt * currentMotionFactor
      if (vp.life >= vp.maxLife) {
        respawnVirtualPair(vp, true)
        continue
      }
    }

    const t = vp.life / vp.maxLife
    if (t < 0.85) {
      const u = t / 0.85
      const sep = Math.sin(u * Math.PI) * vp.maxSep
      const arc = Math.sin(u * Math.PI) * vp.maxSep * 0.22
      const dx = Math.cos(vp.angle) * sep
      const dy = Math.sin(vp.angle) * sep
      const nx = -Math.sin(vp.angle) * arc
      const ny = Math.cos(vp.angle) * arc

      const ax = vp.cx + dx + nx
      const ay = vp.cy + dy + ny
      const bx = vp.cx - dx + nx
      const by = vp.cy - dy + ny
      const pairAlpha = Math.sin(u * Math.PI) * 0.86

      ctx.strokeStyle = '#e0b8ff'
      ctx.globalAlpha = pairAlpha * 0.28
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(ax, ay)
      ctx.lineTo(bx, by)
      ctx.stroke()

      const sz = vp.size * 6.5
      ctx.globalAlpha = pairAlpha
      ctx.drawImage(haloSprites[3], ax - sz / 2, ay - sz / 2, sz, sz)
      ctx.drawImage(haloSprites[2], bx - sz / 2, by - sz / 2, sz, sz)
    } else {
      const flash = 1 - (t - 0.85) / 0.15
      const sz = vp.size * (9 + (1 - flash) * 14)
      ctx.globalAlpha = flash * 0.94
      ctx.drawImage(sparkleSprites[1], vp.cx - sz / 2, vp.cy - sz / 2, sz, sz)
    }
  }

  // 6) 8 条虚空流萤（固定长度 10 环形尾迹缓冲）
  for (let i = 0; i < wisps.length; i++) {
    const wf = wisps[i]
    if (dt > 0) {
      wf.phase += dt * wf.pulseSpeed
      wf.x += (wf.vx + Math.sin(wf.phase * 0.62) * 14) * dt * currentMotionFactor
      wf.y += (wf.vy + Math.cos(wf.phase * 0.48) * 11) * dt * currentMotionFactor

      wf.head = (wf.head + 1) % WISP_TRAIL_LENGTH
      wf.trail[wf.head].x = wf.x
      wf.trail[wf.head].y = wf.y
      if (wf.count < WISP_TRAIL_LENGTH) wf.count++

      if (wf.x < -80 || wf.x > w + 80 || wf.y < -80 || wf.y > h + 80) {
        const fromLeft = Math.random() < 0.5
        wf.x = fromLeft ? -28 : w + 28
        wf.y = h * (0.14 + Math.random() * 0.72)
        const speed = 16 + Math.random() * 16
        wf.vx = (fromLeft ? 1 : -1) * speed
        wf.vy = -speed * (0.16 + Math.random() * 0.3)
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
      const sz = wf.size * (t === 0 ? 5.8 : 3.7 * falloff + 1.2)
      ctx.globalAlpha = pulse * falloff * (t === 0 ? 0.86 : 0.38)
      ctx.drawImage(haloSprites[wf.haloIdx], pt.x - sz / 2, pt.y - sz / 2, sz, sz)
    }

    const coreSz = wf.size * 2.2
    ctx.globalAlpha = pulse * 0.96
    ctx.drawImage(haloSprites[0], wf.x - coreSz / 2, wf.y - coreSz / 2, coreSz, coreSz)
  }

  // 7) 20 处像素锁定 SVG 能量锚点呼吸
  for (let i = 0; i < ENERGY_ANCHORS.length; i++) {
    const a = ENERGY_ANCHORS[i]
    if (metrics.isCompact && !a.compactKeep) continue
    projectSvgPointInto(a.x, a.y, a.parallax, projTmp)
    const pulse = 0.72 + 0.28 * Math.sin(timeSec * a.freq + a.phase)
    const sz = a.radius * 2 * projTmp.scale * (0.9 + pulse * 0.14)
    ctx.globalAlpha = a.baseAlpha * pulse
    ctx.drawImage(haloSprites[a.haloIdx], projTmp.x - sz / 2, projTmp.y - sz / 2, sz, sz)
  }

  // ================= Pass 5 (source-over)：24 枚 3D 翻飞黑曜晶体碎片 =================
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < floatingShards.length; i++) {
    const sh = floatingShards[i]
    if (dt > 0) {
      sh.x += sh.vx * dt * currentMotionFactor
      sh.y += (sh.vy + Math.sin(sh.tumblePhase) * 6) * dt * currentMotionFactor
      sh.rot += sh.rotSpeed * dt * currentMotionFactor
      sh.tumblePhase += sh.tumbleSpeed * dt * currentMotionFactor
      if (sh.y < -42 || sh.x < -48 || sh.x > w + 48) {
        respawnShard(sh, false)
      }
    }

    const sprite = shardSprites[sh.spriteIdx]
    if (!sprite) continue
    const tumbleScale = 0.34 + Math.abs(Math.cos(sh.tumblePhase)) * 0.66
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

  if (nebulaRebuildTimer !== null) {
    window.clearTimeout(nebulaRebuildTimer)
    nebulaRebuildTimer = null
  }

  resizeObserver?.disconnect()
  resizeObserver = null
  window.removeEventListener('mousemove', handleWindowMouseMove)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  reducedMotionMedia?.removeEventListener('change', handleReducedMotionChange)
  reducedMotionMedia = null

  releaseCanvas(voidCanvas.value)
  releaseCanvas(nebulaVeilCanvas)
  haloSprites.forEach(releaseCanvas)
  sparkleSprites.forEach(releaseCanvas)
  beamSprites.forEach(releaseCanvas)
  accretionVortexSprites.forEach(releaseCanvas)
  pulsarRingSprites.forEach(releaseCanvas)
  shardSprites.forEach(releaseCanvas)
  releaseCanvas(einsteinLensingSprite)
  releaseCanvas(eventHorizonCoreSprite)
  releaseCanvas(photonRingSprite)
  releaseCanvas(frontAccretionArcSprite)

  mainCtx = null
  nebulaVeilCanvas = null
  haloSprites = []
  sparkleSprites = []
  beamSprites = []
  accretionVortexSprites = []
  pulsarRingSprites = []
  einsteinLensingSprite = null
  eventHorizonCoreSprite = null
  photonRingSprite = null
  frontAccretionArcSprite = null
  shardSprites = []
  voidStars = []
  infallParticles = []
  jetKnots = []
  virtualPairs = []
  wisps = []
  floatingShards = []
})
</script>

<style lang="scss" scoped>
.quantum-background {
  --px: 0px;
  --py: 0px;

  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: -1;
  pointer-events: none;
  background: #04020b;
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

.void-backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  background:
    radial-gradient(ellipse 58% 48% at 50% 38%, rgba(184, 107, 255, 0.3) 0%, rgba(240, 56, 168, 0.18) 44%, transparent 78%),
    radial-gradient(ellipse 42% 38% at 14% 24%, rgba(240, 56, 168, 0.22) 0%, rgba(99, 64, 245, 0.12) 48%, transparent 80%),
    radial-gradient(ellipse 42% 40% at 88% 22%, rgba(240, 56, 168, 0.22) 0%, rgba(34, 230, 255, 0.14) 50%, transparent 80%),
    radial-gradient(ellipse 48% 42% at 16% 80%, rgba(34, 230, 255, 0.18) 0%, rgba(99, 64, 245, 0.12) 52%, transparent 82%),
    radial-gradient(ellipse 52% 34% at 50% 90%, rgba(184, 107, 255, 0.2) 0%, rgba(34, 230, 255, 0.12) 50%, transparent 82%),
    linear-gradient(180deg, #04010c 0%, #0b0420 30%, #150830 62%, #040109 100%);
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
    transform: translate3d(calc(var(--px) * 0.42), calc(var(--py) * 0.42), 0);
  }
}

.void-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 3;
  pointer-events: none;
}

.void-frame {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}

.frame-corner {
  position: absolute;
  width: 132px;
  height: 132px;

  &.top-left {
    top: 12px;
    left: 12px;
  }

  &.top-right {
    top: 12px;
    right: 12px;
  }

  &.bottom-left {
    bottom: 12px;
    left: 12px;
  }

  &.bottom-right {
    bottom: 12px;
    right: 12px;
  }
}

.frame-divider {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: min(312px, 36vw);
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(192, 132, 252, 0.36) 24%,
    rgba(34, 230, 255, 0.6) 50%,
    rgba(192, 132, 252, 0.36) 76%,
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
    background: #c084fc;
    border: 1px solid rgba(34, 230, 255, 0.88);
    opacity: 0.88;
  }

  &.divider-top {
    top: 18px;
  }

  &.divider-bottom {
    bottom: 18px;
  }
}

@media (max-width: 520px), (max-height: 420px) {
  .void-frame {
    display: none;
  }
}

.void-grain {
  position: absolute;
  inset: 0;
  z-index: 5;
  opacity: 0.028;
  mix-blend-mode: overlay;
  background-repeat: repeat;
  background-size: 128px 128px;
  pointer-events: none;
}

.void-vignette {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  background:
    radial-gradient(
      ellipse 88% 82% at 50% 46%,
      transparent 44%,
      rgba(10, 4, 22, 0.32) 76%,
      rgba(3, 1, 8, 0.74) 100%
    ),
    linear-gradient(
      180deg,
      rgba(4, 1, 10, 0.3) 0%,
      transparent 16%,
      transparent 82%,
      rgba(4, 1, 10, 0.46) 100%
    );
}
</style>
