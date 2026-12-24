<template>
  <div
    ref="containerRef"
    class="papercut-background"
    :class="{ embedded, 'is-paused': isAnimationPaused }"
    aria-hidden="true"
  >
    <!-- 第0层：静态宫廷朱漆墨夜与宣纸月光底幕（零逐帧重绘开销） -->
    <div class="theatre-backdrop"></div>

    <!-- 第1层：远景静态 SVG（100% 零内部 CSS 动画、零 mask，仅靠 GPU translate3d 视差移动） -->
    <svg
      class="scene-svg layer-far"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <!-- 月幕背光光晕（纯 SVG 渐变，零 CSS blur） -->
        <radialGradient :id="`${uid}-moonBacklight`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffebb5" stop-opacity="0.48" />
          <stop offset="28%" stop-color="#e55a44" stop-opacity="0.28" />
          <stop offset="56%" stop-color="#8b1d2f" stop-opacity="0.16" />
          <stop offset="82%" stop-color="#2c0f1d" stop-opacity="0.06" />
          <stop offset="100%" stop-color="#12070c" stop-opacity="0" />
        </radialGradient>

        <!-- 暖玉透光宣纸满月圆面（中心暖乳金，四周琥珀渐暖，还原江南水乡晨曦天色） -->
        <radialGradient :id="`${uid}-moonDisc`" cx="50%" cy="46%" r="66%">
          <stop offset="0%" stop-color="#fff9e2" stop-opacity="0.99" />
          <stop offset="34%" stop-color="#fae09c" stop-opacity="0.97" />
          <stop offset="72%" stop-color="#ebb05d" stop-opacity="0.93" />
          <stop offset="100%" stop-color="#cf6e3a" stop-opacity="0.9" />
        </radialGradient>

        <!-- 桂林漓江喀斯特山峰与晨雾渐变 -->
        <linearGradient :id="`${uid}-karstFar`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#e5be7b" stop-opacity="0.72" />
          <stop offset="56%" stop-color="#cf995c" stop-opacity="0.62" />
          <stop offset="100%" stop-color="#f2d59a" stop-opacity="0.22" />
        </linearGradient>

        <linearGradient :id="`${uid}-karstMid`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#bd854b" stop-opacity="0.92" />
          <stop offset="54%" stop-color="#966137" stop-opacity="0.94" />
          <stop offset="100%" stop-color="#cc9d67" stop-opacity="0.68" />
        </linearGradient>

        <linearGradient :id="`${uid}-karstHero`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#7c4e30" />
          <stop offset="56%" stop-color="#5a3520" />
          <stop offset="100%" stop-color="#3e2214" />
        </linearGradient>

        <linearGradient :id="`${uid}-karstNear`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#422217" />
          <stop offset="56%" stop-color="#2a140d" />
          <stop offset="100%" stop-color="#1b0b08" />
        </linearGradient>

        <linearGradient :id="`${uid}-karstMistHaze`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fae5b2" stop-opacity="0" />
          <stop offset="58%" stop-color="#f7da9e" stop-opacity="0.46" />
          <stop offset="100%" stop-color="#f4cf8a" stop-opacity="0.1" />
        </linearGradient>

        <linearGradient :id="`${uid}-mistRibbonL`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#fff0c8" stop-opacity="0.06" />
          <stop offset="40%" stop-color="#fae2aa" stop-opacity="0.52" />
          <stop offset="78%" stop-color="#f5d28e" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#f5d28e" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-mistRibbonR`" x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#fff0c8" stop-opacity="0.06" />
          <stop offset="42%" stop-color="#fae2aa" stop-opacity="0.54" />
          <stop offset="78%" stop-color="#f5d28e" stop-opacity="0.26" />
          <stop offset="100%" stop-color="#f5d28e" stop-opacity="0" />
        </linearGradient>

        <!-- 漓江金波水面渐变 -->
        <linearGradient :id="`${uid}-liRiverBase`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#e8be7a" />
          <stop offset="30%" stop-color="#c38c52" />
          <stop offset="66%" stop-color="#8b5a34" />
          <stop offset="100%" stop-color="#58341f" />
        </linearGradient>

        <radialGradient :id="`${uid}-liRiverGlow`" cx="50%" cy="22%" r="68%">
          <stop offset="0%" stop-color="#fff8d8" stop-opacity="0.8" />
          <stop offset="42%" stop-color="#f5cf82" stop-opacity="0.44" />
          <stop offset="100%" stop-color="#a86f3b" stop-opacity="0" />
        </radialGradient>

        <!-- 竹筏渔灯纯 SVG 柔和辉光 -->
        <radialGradient :id="`${uid}-raftLanternGlow`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fffce4" stop-opacity="0.96" />
          <stop offset="28%" stop-color="#ffd968" stop-opacity="0.62" />
          <stop offset="62%" stop-color="#f09234" stop-opacity="0.2" />
          <stop offset="100%" stop-color="#e67422" stop-opacity="0" />
        </radialGradient>

        <!-- 团花花瓣交替渐变：宫墙朱砂与古金宣纸 -->
        <radialGradient :id="`${uid}-petalCinnabar`" cx="50%" cy="26%" r="76%">
          <stop offset="0%" stop-color="#f05a46" stop-opacity="0.96" />
          <stop offset="50%" stop-color="#b42426" stop-opacity="0.94" />
          <stop offset="100%" stop-color="#4d0d16" stop-opacity="0.98" />
        </radialGradient>

        <radialGradient :id="`${uid}-petalGold`" cx="50%" cy="26%" r="76%">
          <stop offset="0%" stop-color="#ffe7a8" stop-opacity="0.94" />
          <stop offset="52%" stop-color="#cf9238" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#613612" stop-opacity="0.96" />
        </radialGradient>

        <!-- 双凤呈祥描金朱凤渐变 -->
        <linearGradient :id="`${uid}-phoenixBody`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fff0bc" stop-opacity="0.96" />
          <stop offset="44%" stop-color="#e8543d" stop-opacity="0.94" />
          <stop offset="100%" stop-color="#7c1822" stop-opacity="0.96" />
        </linearGradient>

        <!-- 千里江山三层剪纸山峦：石青、石绿青黛、朱漆黛墨 -->
        <linearGradient :id="`${uid}-mountFarAzure`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1b4e63" stop-opacity="0.92" />
          <stop offset="54%" stop-color="#13384a" stop-opacity="0.96" />
          <stop offset="100%" stop-color="#0f293b" stop-opacity="1" />
        </linearGradient>

        <linearGradient :id="`${uid}-mountMidMalachite`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#225e5c" stop-opacity="0.94" />
          <stop offset="52%" stop-color="#163f42" stop-opacity="0.98" />
          <stop offset="100%" stop-color="#112d33" stop-opacity="1" />
        </linearGradient>

        <linearGradient :id="`${uid}-mountNearLacquer`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#3b1828" stop-opacity="0.98" />
          <stop offset="54%" stop-color="#220e1a" stop-opacity="0.99" />
          <stop offset="100%" stop-color="#160a14" stop-opacity="1" />
        </linearGradient>

        <!-- 如意卷草祥云带渐变 -->
        <linearGradient :id="`${uid}-cloudBand`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#381224" stop-opacity="0.34" />
          <stop offset="28%" stop-color="#6e1e2c" stop-opacity="0.68" />
          <stop offset="50%" stop-color="#4e1a2e" stop-opacity="0.64" />
          <stop offset="72%" stop-color="#6e1e2c" stop-opacity="0.68" />
          <stop offset="100%" stop-color="#381224" stop-opacity="0.34" />
        </linearGradient>

        <!-- 宫廷朱漆楼阁剪影与长桥渐变 -->
        <linearGradient :id="`${uid}-archBody`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#42141c" />
          <stop offset="50%" stop-color="#240b12" />
          <stop offset="100%" stop-color="#12060c" />
        </linearGradient>

        <linearGradient :id="`${uid}-roofGold`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#6b3b18" />
          <stop offset="48%" stop-color="#3b1318" />
          <stop offset="100%" stop-color="#1f090e" />
        </linearGradient>

        <linearGradient :id="`${uid}-bridgeBody`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#38141e" />
          <stop offset="48%" stop-color="#210b14" />
          <stop offset="100%" stop-color="#10060c" />
        </linearGradient>

        <!-- 透光花窗暖黄与戏台主屏风暖光 -->
        <radialGradient :id="`${uid}-windowGlow`" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#fff7cf" stop-opacity="0.98" />
          <stop offset="54%" stop-color="#f5b449" stop-opacity="0.82" />
          <stop offset="100%" stop-color="#be3f2c" stop-opacity="0.38" />
        </radialGradient>

        <radialGradient :id="`${uid}-stageScreenGlow`" cx="50%" cy="44%" r="62%">
          <stop offset="0%" stop-color="#fff9e6" stop-opacity="0.99" />
          <stop offset="42%" stop-color="#ffd06b" stop-opacity="0.9" />
          <stop offset="78%" stop-color="#dc5636" stop-opacity="0.68" />
          <stop offset="100%" stop-color="#7c1d22" stop-opacity="0.52" />
        </radialGradient>

        <!-- 墨镜金波荷塘水面 -->
        <linearGradient :id="`${uid}-lakeBase`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#241528" />
          <stop offset="28%" stop-color="#160f20" />
          <stop offset="68%" stop-color="#0e0916" />
          <stop offset="100%" stop-color="#08040c" />
        </linearGradient>

        <linearGradient :id="`${uid}-horizonGold`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#e85a4f" stop-opacity="0.22" />
          <stop offset="26%" stop-color="#f5cb6e" stop-opacity="0.42" />
          <stop offset="50%" stop-color="#fff3cc" stop-opacity="0.64" />
          <stop offset="74%" stop-color="#f5cb6e" stop-opacity="0.42" />
          <stop offset="100%" stop-color="#e85a4f" stop-opacity="0.22" />
        </linearGradient>

        <!-- 圆月内部裁剪路径 -->
        <clipPath :id="`${uid}-moonInnerClip`">
          <circle cx="0" cy="0" r="222" />
        </clipPath>
      </defs>

      <!-- 背景暗金冰裂/万字回纹光环暗纹 -->
      <g class="lattice-aura" fill="none" stroke="#f5cb6e" transform="translate(960 310)">
        <circle cx="0" cy="0" r="352" stroke-opacity="0.09" stroke-width="1.2" stroke-dasharray="18 10 4 10" />
        <circle cx="0" cy="0" r="418" stroke-opacity="0.065" stroke-width="1" stroke-dasharray="8 12" />
        <circle cx="0" cy="0" r="486" stroke-opacity="0.045" stroke-width="0.9" stroke-dasharray="26 18" />
        <g stroke-opacity="0.065" stroke-width="0.9">
          <line v-for="ray in latticeRays" :key="`lr-${ray.idx}`" :x1="ray.x1" :y1="ray.y1" :x2="ray.x2" :y2="ray.y2" />
        </g>
      </g>

      <!-- 正宗三卷如意云头与螺旋卷尾剪纸祥云带（左右天际与中谷贯通） -->
      <g class="ruyi-cloud-bands">
        <!-- 左侧天际祥云 -->
        <g transform="translate(180 410)">
          <path
            d="M -190 42 Q -146 8 -96 22 Q -68 -18 -18 -6 Q 16 -38 74 -18 Q 124 -42 178 -10 Q 214 -26 254 -4 Q 290 -18 326 8 Q 272 28 214 20 Q 152 46 82 28 Q 18 52 -58 34 Q -122 50 -190 42 Z"
            :fill="`url(#${uid}-cloudBand)`"
            stroke="#f5cb6e"
            stroke-opacity="0.4"
            stroke-width="1.3"
          />
          <path
            d="M -88 22 C -72 4 -42 4 -36 22 C -32 32 -48 36 -54 24 M 22 -2 C 38 -20 68 -18 72 2 C 76 14 58 18 52 6 M 132 0 C 148 -16 176 -14 180 6 C 184 18 166 22 160 10"
            fill="none"
            stroke="#ffeab8"
            stroke-opacity="0.42"
            stroke-width="1.2"
            stroke-linecap="round"
          />
        </g>

        <!-- 右侧天际祥云（镜像） -->
        <g transform="translate(1740 410) scale(-1 1)">
          <path
            d="M -190 42 Q -146 8 -96 22 Q -68 -18 -18 -6 Q 16 -38 74 -18 Q 124 -42 178 -10 Q 214 -26 254 -4 Q 290 -18 326 8 Q 272 28 214 20 Q 152 46 82 28 Q 18 52 -58 34 Q -122 50 -190 42 Z"
            :fill="`url(#${uid}-cloudBand)`"
            stroke="#f5cb6e"
            stroke-opacity="0.4"
            stroke-width="1.3"
          />
          <path
            d="M -88 22 C -72 4 -42 4 -36 22 C -32 32 -48 36 -54 24 M 22 -2 C 38 -20 68 -18 72 2 C 76 14 58 18 52 6 M 132 0 C 148 -16 176 -14 180 6 C 184 18 166 22 160 10"
            fill="none"
            stroke="#ffeab8"
            stroke-opacity="0.42"
            stroke-width="1.2"
            stroke-linecap="round"
          />
        </g>

        <!-- 贯通中谷的三卷如意祥云带 (x: 180..1740, y: 468..592) -->
        <path
          d="M 180 546 Q 274 494 378 518 Q 456 472 558 504 Q 644 468 748 506 Q 852 468 960 494 Q 1068 468 1172 506 Q 1276 468 1362 504 Q 1464 472 1542 518 Q 1646 494 1740 546 Q 1630 584 1486 562 Q 1344 592 1184 564 Q 1072 590 960 572 Q 848 590 736 564 Q 576 592 434 562 Q 290 584 180 546 Z"
          :fill="`url(#${uid}-cloudBand)`"
          stroke="#f5cb6e"
          stroke-opacity="0.34"
          stroke-width="1.3"
        />
        <path
          d="M 284 542 C 306 516 346 518 352 542 M 462 518 C 484 492 522 496 528 520 M 644 516 C 668 492 708 494 714 518 M 1206 518 C 1212 494 1252 492 1276 516 M 1392 520 C 1398 496 1436 492 1458 518 M 1568 542 C 1574 518 1614 516 1636 542"
          fill="none"
          stroke="#ffeab8"
          stroke-opacity="0.34"
          stroke-width="1.2"
          stroke-linecap="round"
        />
      </g>

      <!-- 盛唐宫廷双层镂空剪纸大团花圆月戏幕 (center: 960, 310) -->
      <g class="grand-moon-stage" transform="translate(960 310)">
        <!-- 背光柔和月晕 -->
        <circle cx="0" cy="0" r="446" :fill="`url(#${uid}-moonBacklight)`" />

        <!-- 内层 16 瓣错位尖莲瓣 (r: 224..268) -->
        <g class="moon-inner-lotus">
          <path
            v-for="petal in moonInnerPetals"
            :key="`mip-${petal.idx}`"
            :d="petal.d"
            :fill="`url(#${uid}-${petal.fillId})`"
            stroke="#1a0910"
            stroke-width="1.8"
          />
        </g>

        <!-- 外层 16 瓣如意莲瓣 (r: 232..302) 含镂空月牙/水滴刻纹 -->
        <g class="moon-brocade-petals">
          <path
            v-for="petal in moonOuterPetals"
            :key="`mop-${petal.idx}`"
            :d="petal.d"
            :fill="`url(#${uid}-${petal.fillId})`"
            stroke="#1a0810"
            stroke-width="2.2"
          />
          <path
            v-for="petal in moonOuterPetals"
            :key="`mop-cut-${petal.idx}`"
            :d="petal.cutoutD"
            fill="none"
            stroke="#ffe6a6"
            stroke-opacity="0.58"
            stroke-width="1.15"
          />
        </g>

        <!-- 32 颗描金珠点 (r = 234) 与 16 颗点翠青玉珠饰 (r = 246) -->
        <g>
          <circle
            v-for="bead in moonGoldBeads"
            :key="`mgb-${bead.idx}`"
            :cx="bead.x"
            :cy="bead.y"
            :r="bead.idx % 2 === 0 ? 3.2 : 1.9"
            :fill="bead.idx % 2 === 0 ? '#ffebb5' : '#dca044'"
            :fill-opacity="bead.idx % 2 === 0 ? 0.88 : 0.56"
          />
          <circle
            v-for="jade in moonJadeBeads"
            :key="`mjb-${jade.idx}`"
            :cx="jade.x"
            :cy="jade.y"
            r="3.8"
            :fill="jade.idx % 2 === 0 ? '#26f0c8' : '#4fd1c5'"
            stroke="#ffeab8"
            stroke-width="1"
          />
        </g>

        <!-- 双层朱漆描金圆框 (r = 238 / 228) -->
        <circle cx="0" cy="0" r="238" fill="#240b12" stroke="#f5cb6e" stroke-opacity="0.68" stroke-width="2.4" />
        <circle cx="0" cy="0" r="228" fill="none" stroke="#cf3a32" stroke-opacity="0.78" stroke-width="3" />

        <!-- 暖玉透光宣纸满月圆面 (r = 224) -->
        <circle cx="0" cy="0" r="224" :fill="`url(#${uid}-moonDisc)`" />

        <!-- 静态精致万字回纹金环与 16 辐花格 (r: 192..210) -->
        <g class="moon-static-filigree">
          <circle
            cx="0"
            cy="0"
            r="210"
            fill="none"
            stroke="#8e241d"
            stroke-opacity="0.34"
            stroke-width="1.5"
            stroke-dasharray="14 6 3 6"
          />
          <circle
            cx="0"
            cy="0"
            r="192"
            fill="none"
            stroke="#fff3cc"
            stroke-opacity="0.38"
            stroke-width="1.1"
            stroke-dasharray="5 9"
          />
          <g stroke="#9a2b20" stroke-opacity="0.28" stroke-width="1.05">
            <line
              v-for="spoke in moonSpokes"
              :key="`ms-${spoke.idx}`"
              :x1="spoke.x1"
              :y1="spoke.y1"
              :x2="spoke.x2"
              :y2="spoke.y2"
            />
          </g>
        </g>

        <!-- 裁剪在月面内的桂林漓江渔火剪纸画卷 (clipPath r = 222) -->
        <g :clip-path="`url(#${uid}-moonInnerClip)`">
          <!-- 月面右侧苍劲红梅盘枝与 10 朵五瓣镂空描金红梅及花苞 -->
          <g class="moon-plum-branch">
            <path
              d="M 232 -124 Q 180 -100 144 -70 Q 108 -44 80 -50 Q 54 -56 26 -80"
              fill="none"
              stroke="#240b12"
              stroke-width="6.8"
              stroke-linecap="round"
            />
            <path
              d="M 232 -124 Q 180 -100 144 -70 Q 108 -44 80 -50 Q 54 -56 26 -80"
              fill="none"
              stroke="#f0c472"
              stroke-opacity="0.36"
              stroke-width="1.2"
              stroke-linecap="round"
            />
            <path d="M 164 -86 Q 134 -118 116 -148" fill="none" stroke="#240b12" stroke-width="3.8" stroke-linecap="round" />
            <path d="M 114 -54 Q 92 -26 66 -14" fill="none" stroke="#240b12" stroke-width="3" stroke-linecap="round" />
            <path d="M 196 -104 Q 178 -60 164 -20" fill="none" stroke="#240b12" stroke-width="3.2" stroke-linecap="round" />
            <path d="M 86 -48 Q 72 -90 56 -114" fill="none" stroke="#240b12" stroke-width="2.5" stroke-linecap="round" />
            <g
              v-for="blossom in moonPlumBlossoms"
              :key="`mpb-${blossom.idx}`"
              :transform="`translate(${blossom.x} ${blossom.y}) scale(${blossom.scale}) rotate(${blossom.rot})`"
            >
              <g fill="#c22d28" fill-opacity="0.94" stroke="#ffe09e" stroke-opacity="0.72" stroke-width="0.9">
                <circle cx="0" cy="-6" r="4.6" />
                <circle cx="5.7" cy="-1.9" r="4.6" />
                <circle cx="3.5" cy="4.9" r="4.6" />
                <circle cx="-3.5" cy="4.9" r="4.6" />
                <circle cx="-5.7" cy="-1.9" r="4.6" />
              </g>
              <circle cx="0" cy="0" r="2.7" fill="#fff2c4" />
            </g>
            <circle cx="138" cy="-132" r="3.4" fill="#d9382e" stroke="#ffe5a3" stroke-width="0.8" />
            <circle cx="54" cy="-112" r="3" fill="#d9382e" stroke="#ffe5a3" stroke-width="0.8" />
            <circle cx="158" cy="-16" r="3.2" fill="#d9382e" stroke="#ffe5a3" stroke-width="0.8" />
          </g>

          <!-- 月面左上翩飞双仙鹤 -->
          <g class="moon-cranes-group" fill="#230b14">
            <g transform="translate(-100 -96) rotate(-10) scale(1.02)">
              <path
                d="M -52 10 Q -26 -18 4 -10 Q -6 -32 -36 -44 Q -24 -38 -18 -26 Q -32 -30 -44 -28 Q -12 -18 18 -8 Q 36 -18 54 -16 L 64 -14 L 52 -10 Q 32 -4 14 4 Q -6 22 -34 32 Q -14 16 0 4 Q -24 8 -52 10 Z"
                stroke="#f5cb6e"
                stroke-opacity="0.46"
                stroke-width="0.9"
              />
              <path d="M 10 -2 Q 36 16 62 28" fill="none" stroke="#230b14" stroke-width="2.2" stroke-linecap="round" />
              <circle cx="50" cy="-14" r="2.1" fill="#e03a30" />
            </g>
            <g transform="translate(-40 -142) rotate(-6) scale(0.74)">
              <path
                d="M -52 10 Q -26 -18 4 -10 Q -6 -32 -36 -44 Q -24 -38 -18 -26 Q -32 -30 -44 -28 Q -12 -18 18 -8 Q 36 -18 54 -16 L 64 -14 L 52 -10 Q 32 -4 14 4 Q -6 22 -34 32 Q -14 16 0 4 Q -24 8 -52 10 Z"
                stroke="#f5cb6e"
                stroke-opacity="0.42"
                stroke-width="0.95"
              />
              <circle cx="50" cy="-14" r="2.2" fill="#e03a30" />
            </g>
          </g>

          <!-- ===== 桂林漓江 1：四重喀斯特孤峰、山脊明暗刻面与缠腰流金岚雾 (y: -60..+86) ===== -->
          <g class="gl-karst-peaks">
            <!-- 远景淡雾漓江群峰（簇拥中央江峡口） -->
            <path
              d="M -68 74 Q -52 26 -38 20 Q -26 24 -14 54 Q -6 28 4 22 Q 14 26 22 50 Q 34 6 48 6 Q 62 8 76 48 L 76 74 Z"
              :fill="`url(#${uid}-karstFar)`"
            />
            <rect x="-86" y="42" width="184" height="32" :fill="`url(#${uid}-karstMistHaze)`" />

            <!-- 中景暖褐喀斯特峰林 -->
            <path
              d="M -228 -26 Q -208 -22 -192 2 Q -176 28 -164 40 L -164 78 L -228 78 Z"
              :fill="`url(#${uid}-karstMid)`"
              fill-opacity="0.72"
            />
            <!-- 左中副峰 -->
            <path
              d="M -84 74 Q -68 24 -52 -16 Q -42 -34 -32 -20 Q -16 8 -6 46 L -6 74 Z"
              :fill="`url(#${uid}-karstMid)`"
            />
            <path
              d="M -42 -26 Q -34 -18 -20 12 Q -12 34 -8 56 L -34 52 Q -42 20 -42 -26 Z"
              fill="#d6a36a"
              fill-opacity="0.4"
            />
            <!-- 右中圆润峰峦 -->
            <path
              d="M 52 74 Q 62 32 76 12 Q 86 2 96 14 Q 108 32 114 74 Z"
              :fill="`url(#${uid}-karstMid)`"
              fill-opacity="0.92"
            />
            <path
              d="M 86 8 Q 76 24 66 54 L 84 52 Q 88 28 86 8 Z"
              fill="#d8a56c"
              fill-opacity="0.34"
            />
            <!-- 最右侧远脊 -->
            <path
              d="M 164 74 Q 186 30 206 12 Q 218 6 228 18 L 228 74 Z"
              :fill="`url(#${uid}-karstMid)`"
              fill-opacity="0.76"
            />

            <!-- 左侧缠山流金晨雾绸带 -->
            <path
              d="M -228 -4 Q -188 10 -164 2 Q -146 -6 -140 -2 Q -156 12 -184 12 Q -208 12 -228 8 Z"
              :fill="`url(#${uid}-mistRibbonL)`"
            />

            <!-- 主景左侧高耸喀斯特主峰 (x: -176..-44, 峰顶 -96, -54) -->
            <path
              d="M -182 78 Q -162 28 -144 -2 Q -132 -18 -124 -8 Q -116 -36 -104 -52 Q -96 -60 -88 -50 Q -76 -26 -62 12 Q -52 38 -42 78 Z"
              :fill="`url(#${uid}-karstHero)`"
            />
            <!-- 左主峰向阳金褐受光棱面 -->
            <path
              d="M -96 -54 Q -86 -34 -74 0 Q -62 32 -52 68 L -84 64 Q -88 14 -96 -54 Z"
              fill="#a87344"
              fill-opacity="0.58"
            />
            <path
              d="M -128 -10 Q -120 4 -112 36 L -126 52 Q -134 18 -128 -10 Z"
              fill="#9f6c3e"
              fill-opacity="0.46"
            />
            <!-- 左主峰陡峭阴面石皱 -->
            <path
              d="M -102 -46 L -108 16 L -116 58 L -98 54 L -94 -22 Z"
              fill="#3d2215"
              fill-opacity="0.62"
            />
            <path
              d="M -144 4 L -150 40 L -140 58 L -132 28 Z"
              fill="#381e13"
              fill-opacity="0.5"
            />
            <!-- 左主峰右侧低小岩墩 -->
            <path
              d="M -60 78 Q -52 34 -40 20 Q -30 14 -20 34 Q -10 54 -4 78 Z"
              fill="#56321e"
            />
            <path
              d="M -38 20 Q -28 30 -16 62 L -32 62 Q -36 42 -38 20 Z"
              fill="#9b683c"
              fill-opacity="0.42"
            />

            <!-- 主景右侧宽厚喀斯特孤峰 (x: +74..+180, 峰顶 +118, -18) -->
            <path
              d="M 74 78 Q 84 26 98 -4 Q 108 -20 120 -18 Q 134 -16 146 6 Q 158 26 178 78 Z"
              :fill="`url(#${uid}-karstHero)`"
            />
            <!-- 右主峰西侧受光面与东侧深阴影棱线 -->
            <path
              d="M 118 -16 Q 106 4 94 42 L 82 68 L 116 66 Q 114 22 118 -16 Z"
              fill="#aa7646"
              fill-opacity="0.54"
            />
            <path
              d="M 122 -14 L 130 22 L 146 62 L 164 62 Q 146 18 122 -14 Z"
              fill="#3b2013"
              fill-opacity="0.62"
            />
            <path
              d="M 118 -8 Q 124 20 122 58"
              fill="none"
              stroke="#2e170e"
              stroke-opacity="0.55"
              stroke-width="1.2"
            />

            <!-- 右侧 S 形流金云雾绸带（自右峰腰缠绕伸向江心） -->
            <path
              d="M 218 18 Q 186 24 152 20 Q 122 16 106 24 Q 96 30 112 32 Q 138 34 148 28 Q 130 40 94 36 Q 136 46 174 34 Q 200 28 218 26 Z"
              :fill="`url(#${uid}-mistRibbonR)`"
            />

            <!-- 近景左侧深墨双层山丘与伸入江心的细长岩岬 (x: -228..+12) -->
            <path
              d="M -228 46 Q -208 16 -184 8 Q -166 4 -150 24 Q -132 46 -116 48 Q -98 40 -82 48 Q -64 56 -36 58 Q -8 62 12 76 Q -4 80 -34 78 L -116 80 L -228 84 Z"
              :fill="`url(#${uid}-karstNear)`"
            />
            <!-- 近景左山受光棱线描亮 -->
            <path
              d="M -184 8 Q -166 6 -150 24 Q -132 46 -116 48 Q -98 40 -82 48 Q -64 56 -36 58"
              fill="none"
              stroke="#c99156"
              stroke-opacity="0.28"
              stroke-width="1.05"
            />
            <!-- 更近一层左下暗墨角山 -->
            <path
              d="M -228 26 Q -202 36 -182 54 Q -156 76 -112 82 L -228 88 Z"
              fill="#1f0d09"
              fill-opacity="0.92"
            />

            <!-- 近景右侧深墨江岸山坡 (x: +112..+228) -->
            <path
              d="M 112 74 Q 136 54 156 44 Q 178 32 198 16 Q 214 6 228 12 L 228 76 Z"
              :fill="`url(#${uid}-karstNear)`"
            />
            <path
              d="M 114 73 Q 136 54 156 44 Q 178 32 198 16"
              fill="none"
              stroke="#c99156"
              stroke-opacity="0.26"
              stroke-width="1"
            />

            <!-- 山脚与江面交界处的软化晨雾带 -->
            <rect x="-228" y="46" width="238" height="34" :fill="`url(#${uid}-karstMistHaze)`" fill-opacity="0.68" />
            <rect x="88" y="44" width="140" height="34" :fill="`url(#${uid}-karstMistHaze)`" fill-opacity="0.68" />
            <ellipse cx="32" cy="70" rx="54" ry="18" fill="#fff3cc" fill-opacity="0.56" />
          </g>

          <!-- ===== 桂林漓江 2：鎏金江面、中央亮道与工笔 S 形水波纹 (y: +68..+224) ===== -->
          <g class="gl-li-river">
            <rect x="-230" y="68" width="460" height="160" :fill="`url(#${uid}-liRiverBase)`" />
            <ellipse cx="18" cy="84" rx="112" ry="62" :fill="`url(#${uid}-liRiverGlow)`" />

            <!-- 两岸岩岬在水面的浅柔倒影 -->
            <path
              d="M -216 82 Q -124 88 -42 84 Q -8 82 6 86 Q -28 96 -112 94 Q -176 92 -216 82 Z"
              fill="#4d2c1b"
              fill-opacity="0.26"
            />
            <path
              d="M 116 76 Q 168 78 218 76 Q 186 92 142 88 Z"
              fill="#4d2c1b"
              fill-opacity="0.22"
            />

            <!-- 中央江峡透亮金波闪耀带 -->
            <g stroke="#fff5d2" stroke-linecap="round">
              <line x1="20" y1="74" x2="62" y2="74" stroke-opacity="0.72" stroke-width="1.3" />
              <line x1="12" y1="81" x2="56" y2="81" stroke-opacity="0.6" stroke-width="1.2" />
              <line x1="18" y1="89" x2="66" y2="89" stroke-opacity="0.68" stroke-width="1.4" />
              <line x1="6" y1="97" x2="54" y2="97" stroke-opacity="0.54" stroke-width="1.3" />
              <line x1="16" y1="106" x2="62" y2="106" stroke-opacity="0.56" stroke-width="1.5" />
              <line x1="2" y1="116" x2="48" y2="116" stroke-opacity="0.46" stroke-width="1.3" />
              <line x1="14" y1="126" x2="50" y2="126" stroke-opacity="0.42" stroke-width="1.2" />
            </g>

            <!-- 经典工笔 S 形舒展水波金纹 -->
            <g fill="none" stroke="#f7dba2" stroke-linecap="round">
              <path d="M -184 96 Q -146 92 -120 100 Q -92 108 -54 102" stroke-opacity="0.34" stroke-width="1.15" />
              <path d="M -198 110 Q -150 106 -116 116 Q -82 126 -42 118" stroke-opacity="0.4" stroke-width="1.25" />
              <path d="M -176 128 Q -132 122 -98 134 Q -68 144 -34 136" stroke-opacity="0.38" stroke-width="1.3" />
              <path d="M -154 146 Q -114 140 -86 150 Q -58 158 -36 152" stroke-opacity="0.34" stroke-width="1.2" />
              <path d="M -132 164 Q -96 158 -70 168 Q -48 176 -32 170" stroke-opacity="0.3" stroke-width="1.15" />
              <path d="M -102 180 Q -76 176 -58 184" stroke-opacity="0.26" stroke-width="1.1" />
              <path d="M 68 108 Q 108 102 146 112 Q 174 118 198 112" stroke-opacity="0.32" stroke-width="1.15" />
              <path d="M 102 128 Q 140 122 172 134 Q 192 140 206 136" stroke-opacity="0.3" stroke-width="1.2" />
              <path d="M 122 150 Q 152 144 178 154" stroke-opacity="0.28" stroke-width="1.15" />
              <path d="M 104 172 Q 134 166 158 174" stroke-opacity="0.24" stroke-width="1.1" />
            </g>
          </g>

          <!-- ===== 桂林漓江 3：两叶远景孤筏与点点渔火 ===== -->
          <g class="gl-distant-rafts">
            <!-- 远景中缝小筏 (x=+18, y=+82, 渔灯 +26, +76 => global 986, 386) -->
            <g class="gl-far-mid-raft">
              <circle cx="26" cy="76" r="9" :fill="`url(#${uid}-raftLanternGlow)`" fill-opacity="0.82" />
              <line x1="26" y1="84" x2="26" y2="91" stroke="#ffeab2" stroke-opacity="0.52" stroke-width="1.4" stroke-linecap="round" />
              <path d="M 4 82 L 31 82" stroke="#452718" stroke-width="2" stroke-linecap="round" />
              <path d="M 3 81 L 32 81" stroke="#8a5f3b" stroke-width="0.7" stroke-linecap="round" />
              <!-- 远筏渔夫与撑竿 -->
              <path d="M 13 81 L 14 74 L 16.5 74 L 17.5 81 Z" fill="#3a2013" />
              <path d="M 11 74 L 15.2 70.5 L 19.5 74 Z" fill="#3a2013" />
              <line x1="17" y1="76" x2="6" y2="84" stroke="#3f2315" stroke-width="0.85" />
              <!-- 挑灯细竿与小灯笼 -->
              <path d="M 28 81 Q 29 73 26 73.5" fill="none" stroke="#452718" stroke-width="0.75" />
              <circle cx="26" cy="76" r="1.8" fill="#fff6cf" />
            </g>

            <!-- 中右远景双鸟竹筏 (x=+128, y=+94, 渔灯 +106, +87 => global 1066, 397) -->
            <g class="gl-mid-right-raft">
              <circle cx="106" cy="87" r="12" :fill="`url(#${uid}-raftLanternGlow)`" fill-opacity="0.86" />
              <line x1="106" y1="97" x2="106" y2="108" stroke="#ffe69c" stroke-opacity="0.52" stroke-width="2.1" stroke-linecap="round" />
              <ellipse cx="130" cy="99" rx="22" ry="2.2" fill="#3c2114" fill-opacity="0.22" />
              <path d="M 102 95 Q 130 97 156 93" fill="none" stroke="#381f13" stroke-width="2.8" stroke-linecap="round" />
              <path d="M 102 94 Q 130 96 156 92" fill="none" stroke="#875d39" stroke-width="0.8" stroke-linecap="round" />
              <!-- 远筏双小鸬鹚 -->
              <path d="M 113 93 Q 116 89 118 89 Q 119 88 120 89 L 118 90 L 119 93 Z" fill="#331c11" />
              <path d="M 121 93 Q 123 89 125 89 Q 126 88 127 89 L 125 90 L 126 93 Z" fill="#331c11" />
              <!-- 远筏站立渔夫与长竹篙 -->
              <line x1="126" y1="80" x2="147" y2="96" stroke="#301a10" stroke-width="0.95" />
              <path d="M 134 94 L 135 83 L 139 83 L 140 94 Z" fill="#301a10" />
              <path d="M 130.5 82.5 L 137 78 L 143.5 82.5 Z" fill="#2e180f" />
              <!-- 挑灯弓竹与暖灯 -->
              <path d="M 110 94 Q 110 80 106 82 L 106 85" fill="none" stroke="#3b2013" stroke-width="0.9" />
              <ellipse cx="106" cy="87" rx="2.1" ry="2.8" fill="#fff4c4" stroke="#d97228" stroke-width="0.6" />
            </g>
          </g>

          <!-- ===== 桂林漓江 4：前景主竹排、编笼渔灯、对望双鸬鹚与撑篙渔翁 ===== -->
          <g class="gl-hero-raft">
            <!-- 渔灯下方 7 道渐收金色水波倒影 (x=-24, y:142..208) -->
            <rect x="-34" y="138" width="20" height="66" rx="10" :fill="`url(#${uid}-raftLanternGlow)`" fill-opacity="0.5" />
            <g fill="#fff0be" fill-opacity="0.72">
              <rect x="-27.5" y="143" width="7" height="2.4" rx="1.2" />
              <rect x="-32" y="150" width="14" height="2.8" rx="1.4" />
              <rect x="-30" y="158" width="11" height="2.6" rx="1.3" />
              <rect x="-36" y="167" width="19" height="3.2" rx="1.6" />
              <rect x="-31" y="176" width="13" height="2.8" rx="1.4" />
              <rect x="-37" y="186" width="18" height="3" rx="1.5" fill-opacity="0.62" />
              <rect x="-32" y="196" width="12" height="2.6" rx="1.3" fill-opacity="0.52" />
            </g>

            <!-- 竹筏、鸬鹚与渔翁的水下柔暗涟漪倒影 -->
            <g fill="#361c11" fill-opacity="0.28">
              <path d="M -8 158 L 118 134 L 122 142 L -4 166 Z" />
              <ellipse cx="22" cy="158" rx="8" ry="3.5" />
              <ellipse cx="48" cy="154" rx="8" ry="3.5" />
              <path d="M 62 144 Q 70 156 66 174 L 78 172 Q 74 156 80 142 Z" />
              <line x1="76" y1="142" x2="108" y2="164" stroke="#361c11" stroke-opacity="0.26" stroke-width="2" />
            </g>

            <!-- 5 根并联斜置立体粗竹排 (bow: -21..+3, 145..155 -> stern: +105..+131, 115..127) -->
            <g class="gl-bamboo-raft-hull">
              <!-- 底影连片 -->
              <path d="M -23 145 L 106 116 L 132 124 L 4 158 Z" fill="#29140c" />
              <!-- 5 根主竹身与向阳顶高光 -->
              <g stroke-linecap="round">
                <line x1="-21" y1="145" x2="106" y2="117" stroke="#3e2315" stroke-width="5.2" />
                <line x1="-21" y1="143.6" x2="105" y2="115.6" stroke="#a67546" stroke-width="1.3" />
                <line x1="-15" y1="148" x2="112" y2="119" stroke="#3b2013" stroke-width="5.2" />
                <line x1="-15" y1="146.6" x2="111" y2="117.6" stroke="#9e6e41" stroke-width="1.3" />
                <line x1="-9" y1="150.5" x2="118" y2="121.5" stroke="#381e12" stroke-width="5.4" />
                <line x1="-9" y1="149.1" x2="117" y2="120.1" stroke="#a37243" stroke-width="1.3" />
                <line x1="-3" y1="152.8" x2="124" y2="123.5" stroke="#361d11" stroke-width="5.4" />
                <line x1="-3" y1="151.4" x2="123" y2="122.1" stroke="#9a6a3e" stroke-width="1.3" />
                <line x1="3" y1="155" x2="130" y2="125.5" stroke="#321a10" stroke-width="5.6" />
                <line x1="3" y1="153.6" x2="129" y2="124.1" stroke="#96663b" stroke-width="1.3" />
              </g>

              <!-- 翘尾末端 -->
              <g stroke="#3e2315" stroke-width="4" stroke-linecap="round">
                <line x1="106" y1="117" x2="112" y2="114" />
                <line x1="112" y1="119" x2="118" y2="116" />
                <line x1="118" y1="121.5" x2="124" y2="118.5" />
                <line x1="124" y1="123.5" x2="130" y2="120" />
              </g>

              <!-- 3 道绑扎横梁 -->
              <g stroke="#28140c" stroke-width="3.2" stroke-linecap="round">
                <line x1="12" y1="138" x2="26" y2="150" />
                <line x1="50" y1="130" x2="64" y2="141" />
                <line x1="88" y1="121" x2="102" y2="132" />
              </g>
              <g stroke="#a87647" stroke-opacity="0.72" stroke-width="1" stroke-linecap="round">
                <line x1="12.5" y1="137" x2="26" y2="149" />
                <line x1="50.5" y1="129" x2="64" y2="140" />
                <line x1="88.5" y1="120" x2="102" y2="131" />
              </g>

              <!-- 竹节细纹 -->
              <g stroke="#24110a" stroke-opacity="0.58" stroke-width="0.9">
                <line x1="34" y1="133" x2="36" y2="148" />
                <line x1="72" y1="125" x2="74" y2="139" />
                <line x1="104" y1="118" x2="106" y2="131" />
              </g>

              <!-- 前左排头 5 个中空竹筒切面 -->
              <g v-for="(tube, idx) in [
                { cx: -21, cy: 145 },
                { cx: -15, cy: 148 },
                { cx: -9, cy: 150.8 },
                { cx: -3, cy: 153.2 },
                { cx: 3, cy: 155.4 }
              ]" :key="`bt-${idx}`">
                <ellipse :cx="tube.cx" :cy="tube.cy" rx="2.9" ry="3.4" fill="#a8784a" stroke="#26120b" stroke-width="1.1" />
                <ellipse :cx="tube.cx" :cy="tube.cy" rx="1.6" ry="2" fill="#211009" />
              </g>

              <!-- 筏尾圆编鱼篓 -->
              <g transform="translate(96 121)">
                <path d="M -11 -4 Q -10 10 0 11 Q 10 10 11 -4 Z" fill="#3a2013" stroke="#1f0e08" stroke-width="1" />
                <ellipse cx="0" cy="-4" rx="11" ry="3.4" fill="#28140c" stroke="#9f7044" stroke-width="0.9" />
                <path d="M -10 1 Q 0 5 10 1 M -8 6 Q 0 9 8 6" fill="none" stroke="#855a36" stroke-opacity="0.58" stroke-width="0.8" />
              </g>
            </g>

            <!-- 对望双鸬鹚（左鸟朝右、右鸟朝左） -->
            <g class="gl-cormorants" fill="#29150d">
              <!-- 左鸬鹚 (base x=+22, y=+138) -->
              <g stroke="#29150d" stroke-width="1.2" stroke-linecap="round">
                <line x1="19" y1="138" x2="18" y2="143" />
                <line x1="23" y1="138" x2="24" y2="142" />
              </g>
              <path
                d="M 10 140 Q 15 135 20 130 Q 25 123 26 118 Q 28 115 31 116 L 35 117 L 31 118.5 Q 29 124 27 132 Q 25 138 19 140 Z"
              />
              <path
                d="M 14 136 Q 21 129 26 119 Q 28 116 31 116.5"
                fill="none"
                stroke="#9e7246"
                stroke-opacity="0.62"
                stroke-width="0.85"
              />

              <!-- 右鸬鹚 (base x=+46, y=+134) -->
              <g stroke="#29150d" stroke-width="1.2" stroke-linecap="round">
                <line x1="43" y1="134" x2="42" y2="139" />
                <line x1="47" y1="134" x2="48" y2="138" />
              </g>
              <path
                d="M 58 136 Q 52 131 48 126 Q 43 119 42 115 Q 40 112 37 113 L 33 114 L 37 115.5 Q 39 121 41 128 Q 43 134 49 136 Z"
              />
              <path
                d="M 53 132 Q 46 125 42 116 Q 40 113 37 113.5"
                fill="none"
                stroke="#9e7246"
                stroke-opacity="0.62"
                stroke-width="0.85"
              />
            </g>

            <!-- 站立戴斗笠撑篙渔翁 (x=+72, y:83..133) -->
            <g class="gl-fisherman">
              <!-- 双腿与立姿身躯 -->
              <g stroke="#26130b" stroke-width="3.6" stroke-linecap="round">
                <line x1="68" y1="120" x2="66" y2="132" />
                <line x1="76" y1="120" x2="77" y2="130" />
              </g>
              <path
                d="M 62 124 Q 63 108 65 98 L 78 97 Q 81 108 82 123 Q 72 126 62 124 Z"
                fill="#29140c"
              />
              <path
                d="M 63 106 L 59 102 L 64 98 M 77 104 L 74 111"
                fill="none"
                stroke="#29140c"
                stroke-width="3.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <!-- 头部与宽沿竹斗笠 -->
              <circle cx="71.5" cy="95" r="4.2" fill="#26130b" />
              <path
                d="M 54 94 Q 64 89 71.5 82 Q 79 89 89 92 Q 71.5 96 54 94 Z"
                fill="#2a150c"
                stroke="#1c0d08"
                stroke-width="0.8"
              />
              <path
                d="M 55 93.4 Q 64 89 71.5 82.6"
                fill="none"
                stroke="#b0804f"
                stroke-opacity="0.6"
                stroke-width="0.9"
              />
              <!-- 斜贯长竹篙 (42, 95 -> 112, 148) -->
              <line x1="42" y1="95" x2="112" y2="148" stroke="#24110a" stroke-width="2.2" stroke-linecap="round" />
              <line x1="42" y1="94.2" x2="112" y2="147.2" stroke="#9b6e44" stroke-opacity="0.58" stroke-width="0.7" stroke-linecap="round" />
            </g>

            <!-- 弯拱竹挑竿与编笼暖焰渔灯 (-24, +124 => global 936, 434) -->
            <g class="gl-fishing-lantern">
              <circle cx="-24" cy="124" r="34" :fill="`url(#${uid}-raftLanternGlow)`" />
              <circle cx="-24" cy="124" r="16" :fill="`url(#${uid}-raftLanternGlow)`" />
              <!-- 弧形挑灯竹竿 -->
              <path
                d="M -4 146 Q -2 108 -11 98 Q -19 92 -24 106 L -24 114"
                fill="none"
                stroke="#2b160d"
                stroke-width="1.9"
                stroke-linecap="round"
              />
              <path
                d="M -3.2 145 Q -1.2 108 -10.2 98.4 Q -17.5 93 -22.6 104"
                fill="none"
                stroke="#9c6e42"
                stroke-opacity="0.58"
                stroke-width="0.7"
                stroke-linecap="round"
              />
              <!-- 竹编渔灯框架与跳动暖焰 -->
              <g transform="translate(-24 124)">
                <path
                  d="M 0 -11 Q 7.5 -5 7 3 Q 6 8.5 0 9.5 Q -6 8.5 -7 3 Q -7.5 -5 0 -11 Z"
                  fill="#ffae42"
                  fill-opacity="0.76"
                  stroke="#3d2113"
                  stroke-width="1.15"
                />
                <!-- 竹笼筋骨 -->
                <path
                  d="M 0 -11 L 0 9.5 M 0 -11 Q 3.8 -3 3.4 4 Q 2.6 8 0 9.5 M 0 -11 Q -3.8 -3 -3.4 4 Q -2.6 8 0 9.5 M -6.8 2 L 6.8 2"
                  fill="none"
                  stroke="#4d2916"
                  stroke-opacity="0.72"
                  stroke-width="0.75"
                />
                <!-- 三层焰芯 -->
                <path d="M 0 -6.5 Q 4.2 0 3.2 5 Q 0 7.2 -3.2 5 Q -4.2 0 0 -6.5 Z" fill="#ffdf6e" />
                <path d="M 0 -3 Q 2.2 1 1.6 4.5 Q 0 5.8 -1.6 4.5 Q -2.2 1 0 -3 Z" fill="#fffce8" />
                <!-- 顶帽与底环 -->
                <line x1="-3.4" y1="-10.5" x2="3.4" y2="-10.5" stroke="#2d170d" stroke-width="1.6" stroke-linecap="round" />
                <line x1="-4.5" y1="9.6" x2="4.5" y2="9.6" stroke="#2d170d" stroke-width="1.8" stroke-linecap="round" />
              </g>
            </g>
          </g>

          <!-- ===== 桂林漓江 5：底缘传统海水江崖剪纸波纹花边 (在 x≈-24 处微退让焰光倒影) ===== -->
          <g class="gl-seigaiha-border">
            <g v-for="wave in moonSeigaihaWaves" :key="`sg-${wave.idx}`">
              <circle :cx="wave.cx" :cy="wave.cy" :r="wave.r" fill="#6b442b" fill-opacity="0.86" />
              <circle
                v-for="ring in [1, 0.78, 0.56, 0.34]"
                :key="`sg-${wave.idx}-${ring}`"
                :cx="wave.cx"
                :cy="wave.cy"
                :r="Number((wave.r * ring).toFixed(1))"
                fill="none"
                stroke="#f2d6a2"
                stroke-opacity="0.72"
                stroke-width="1"
              />
            </g>
          </g>
        </g>

        <!-- 月幕内缘高光金线 -->
        <circle cx="0" cy="0" r="224" fill="none" stroke="#fff2cc" stroke-opacity="0.52" stroke-width="1.3" />
      </g>

      <!-- 双凤呈祥镂空金凤（左右镜像对称朝月，100% 静态零重绘） -->
      <g class="twin-phoenixes">
        <g transform="translate(568 244)">
          <!-- 5 条 S 形舒展卷草凤尾延伸至左侧天际 -->
          <path d="M -18 14 Q -84 22 -142 74 Q -174 102 -208 98 Q -156 80 -118 52 Q -70 22 -12 24 Z" :fill="`url(#${uid}-phoenixBody)`" stroke="#ffe5a3" stroke-opacity="0.68" stroke-width="1.1" />
          <path d="M -22 22 Q -96 46 -142 114 Q -168 152 -198 154 Q -154 128 -114 82 Q -72 38 -12 28" fill="none" stroke="#f5cb6e" stroke-opacity="0.82" stroke-width="2.3" stroke-linecap="round" />
          <path d="M -16 26 Q -72 68 -96 138 Q -112 178 -134 188 Q -98 156 -72 106 Q -48 60 -8 30" fill="none" stroke="#e85a4f" stroke-opacity="0.88" stroke-width="2.1" stroke-linecap="round" />
          <path d="M -20 10 Q -88 -2 -156 26 Q -188 40 -224 30" fill="none" stroke="#ffe5a3" stroke-opacity="0.7" stroke-width="1.8" stroke-linecap="round" />
          <path d="M -12 28 Q -48 84 -52 148 Q -34 114 -24 80 Q -14 50 -4 30" fill="none" stroke="#f5cb6e" stroke-opacity="0.74" stroke-width="1.8" stroke-linecap="round" />
          <!-- 点翠孔雀羽眼与金珠 -->
          <g stroke="#ffe5a3" stroke-width="1">
            <circle cx="-208" cy="98" r="5" fill="#26f0c8" />
            <circle cx="-196" cy="154" r="4.6" fill="#e85a4f" />
            <circle cx="-134" cy="186" r="4.2" fill="#26f0c8" />
            <circle cx="-222" cy="30" r="4" fill="#f5cb6e" />
            <circle cx="-52" cy="146" r="3.8" fill="#ffe5a3" />
          </g>
          <!-- 双层朱金展翅配镂空羽眼刻纹 -->
          <path d="M -8 6 Q -38 -60 -110 -80 Q -88 -38 -56 -20 Q -78 -28 -102 -26 Q -70 2 -32 12 Z" :fill="`url(#${uid}-phoenixBody)`" stroke="#ffe5a3" stroke-opacity="0.78" stroke-width="1.25" />
          <path d="M 10 -2 Q 2 -64 -44 -102 Q -34 -56 -16 -28 Q 0 -10 10 -2 Z" :fill="`url(#${uid}-phoenixBody)`" stroke="#ffe5a3" stroke-opacity="0.74" stroke-width="1.15" />
          <path d="M -32 -28 Q -58 -48 -88 -60 M -22 -14 Q -46 -22 -74 -24" fill="none" stroke="#fff2cc" stroke-opacity="0.62" stroke-width="0.95" />
          <circle cx="-56" cy="-42" r="3.2" fill="#1b0810" stroke="#ffe5a3" stroke-width="0.9" />
          <circle cx="-14" cy="-54" r="2.8" fill="#1b0810" stroke="#ffe5a3" stroke-width="0.9" />
          <!-- 凤躯、修颈、凤首与三羽金冠 -->
          <path d="M -18 16 Q -6 -6 16 -14 Q 30 -28 46 -22 Q 56 -18 62 -8 Q 52 -8 42 -10 Q 36 -4 28 10 Q 10 26 -18 16 Z" :fill="`url(#${uid}-phoenixBody)`" stroke="#ffe5a3" stroke-opacity="0.86" stroke-width="1.25" />
          <path d="M 40 -22 Q 32 -42 14 -48 M 44 -20 Q 38 -38 26 -46 M 48 -18 Q 44 -32 38 -40" fill="none" stroke="#f5cb6e" stroke-opacity="0.9" stroke-width="1.5" stroke-linecap="round" />
          <circle cx="14" cy="-48" r="2.1" fill="#ffe5a3" />
          <circle cx="44" cy="-15" r="2" fill="#fffaf0" />
        </g>

        <g transform="translate(1352 244) scale(-1 1)">
          <path d="M -18 14 Q -84 22 -142 74 Q -174 102 -208 98 Q -156 80 -118 52 Q -70 22 -12 24 Z" :fill="`url(#${uid}-phoenixBody)`" stroke="#ffe5a3" stroke-opacity="0.68" stroke-width="1.1" />
          <path d="M -22 22 Q -96 46 -142 114 Q -168 152 -198 154 Q -154 128 -114 82 Q -72 38 -12 28" fill="none" stroke="#f5cb6e" stroke-opacity="0.82" stroke-width="2.3" stroke-linecap="round" />
          <path d="M -16 26 Q -72 68 -96 138 Q -112 178 -134 188 Q -98 156 -72 106 Q -48 60 -8 30" fill="none" stroke="#e85a4f" stroke-opacity="0.88" stroke-width="2.1" stroke-linecap="round" />
          <path d="M -20 10 Q -88 -2 -156 26 Q -188 40 -224 30" fill="none" stroke="#ffe5a3" stroke-opacity="0.7" stroke-width="1.8" stroke-linecap="round" />
          <path d="M -12 28 Q -48 84 -52 148 Q -34 114 -24 80 Q -14 50 -4 30" fill="none" stroke="#f5cb6e" stroke-opacity="0.74" stroke-width="1.8" stroke-linecap="round" />
          <g stroke="#ffe5a3" stroke-width="1">
            <circle cx="-208" cy="98" r="5" fill="#26f0c8" />
            <circle cx="-196" cy="154" r="4.6" fill="#e85a4f" />
            <circle cx="-134" cy="186" r="4.2" fill="#26f0c8" />
            <circle cx="-222" cy="30" r="4" fill="#f5cb6e" />
            <circle cx="-52" cy="146" r="3.8" fill="#ffe5a3" />
          </g>
          <path d="M -8 6 Q -38 -60 -110 -80 Q -88 -38 -56 -20 Q -78 -28 -102 -26 Q -70 2 -32 12 Z" :fill="`url(#${uid}-phoenixBody)`" stroke="#ffe5a3" stroke-opacity="0.78" stroke-width="1.25" />
          <path d="M 10 -2 Q 2 -64 -44 -102 Q -34 -56 -16 -28 Q 0 -10 10 -2 Z" :fill="`url(#${uid}-phoenixBody)`" stroke="#ffe5a3" stroke-opacity="0.74" stroke-width="1.15" />
          <path d="M -32 -28 Q -58 -48 -88 -60 M -22 -14 Q -46 -22 -74 -24" fill="none" stroke="#fff2cc" stroke-opacity="0.62" stroke-width="0.95" />
          <circle cx="-56" cy="-42" r="3.2" fill="#1b0810" stroke="#ffe5a3" stroke-width="0.9" />
          <circle cx="-14" cy="-54" r="2.8" fill="#1b0810" stroke="#ffe5a3" stroke-width="0.9" />
          <path d="M -18 16 Q -6 -6 16 -14 Q 30 -28 46 -22 Q 56 -18 62 -8 Q 52 -8 42 -10 Q 36 -4 28 10 Q 10 26 -18 16 Z" :fill="`url(#${uid}-phoenixBody)`" stroke="#ffe5a3" stroke-opacity="0.86" stroke-width="1.25" />
          <path d="M 40 -22 Q 32 -42 14 -48 M 44 -20 Q 38 -38 26 -46 M 48 -18 Q 44 -32 38 -40" fill="none" stroke="#f5cb6e" stroke-opacity="0.9" stroke-width="1.5" stroke-linecap="round" />
          <circle cx="14" cy="-48" r="2.1" fill="#ffe5a3" />
          <circle cx="44" cy="-15" r="2" fill="#fffaf0" />
        </g>
      </g>

      <!-- 千里江山青绿描金剪纸山峦（石青 -> 石绿青黛 -> 朱漆黛墨 + 泥金勾线 + 扇形迎客松） -->
      <g class="paper-mountains">
        <!-- 远峰：石青 -->
        <path
          d="M -40 874 L -40 604 Q 55 540 150 560 Q 245 484 356 514 Q 468 442 572 518 Q 674 492 786 572 Q 902 596 1018 570 Q 1138 490 1252 534 Q 1368 440 1478 496 Q 1588 454 1692 522 Q 1814 496 1960 552 L 1960 874 Z"
          :fill="`url(#${uid}-mountFarAzure)`"
        />
        <path
          d="M -40 604 Q 55 540 150 560 Q 245 484 356 514 Q 468 442 572 518 Q 674 492 786 572 M 1138 490 Q 1252 534 1368 440 Q 1478 496 1588 454 Q 1692 522 1814 496 Q 1960 552"
          fill="none"
          stroke="#f5cb6e"
          stroke-opacity="0.34"
          stroke-width="1.35"
        />

        <!-- 中峦：石绿青黛 -->
        <path
          d="M -40 876 L -40 658 Q 86 588 212 626 Q 308 548 436 592 Q 532 544 620 564 Q 718 612 826 652 Q 898 670 960 674 Q 1022 670 1094 652 Q 1202 612 1300 564 Q 1388 544 1484 592 Q 1618 544 1732 608 Q 1846 572 1960 622 L 1960 876 Z"
          :fill="`url(#${uid}-mountMidMalachite)`"
        />
        <path
          d="M -40 658 Q 86 588 212 626 Q 308 548 436 592 Q 532 544 620 564 Q 718 612 826 652 M 1094 652 Q 1202 612 1300 564 Q 1388 544 1484 592 Q 1618 544 1732 608 Q 1846 572 1960 622"
          fill="none"
          stroke="#f5cb6e"
          stroke-opacity="0.42"
          stroke-width="1.5"
        />
        <!-- 内部泥金皴法线 -->
        <g fill="none" stroke="#f5cb6e" stroke-opacity="0.2" stroke-width="1.15">
          <path d="M 118 654 Q 186 686 248 756" />
          <path d="M 332 604 Q 410 656 462 746" />
          <path d="M 616 568 Q 652 616 688 692" />
          <path d="M 1304 568 Q 1268 616 1232 692" />
          <path d="M 1598 592 Q 1528 650 1478 740" />
          <path d="M 1762 630 Q 1702 686 1646 754" />
        </g>

        <!-- 多簇平顶扇形松针迎客松剪影 (x=615, 1305, 1650) -->
        <g class="cliff-pines">
          <g transform="translate(615 568)">
            <path d="M 0 38 Q -6 16 -2 0 M -2 18 Q -22 10 -34 14 M 0 12 Q 18 4 28 10" fill="none" stroke="#190c12" stroke-width="3.2" stroke-linecap="round" />
            <g fill="#15383c" stroke="#f5cb6e" stroke-opacity="0.34" stroke-width="0.9">
              <path d="M -28 -2 Q -2 -18 24 -2 Z" />
              <path d="M -48 14 Q -30 4 -12 14 Z" />
              <path d="M 8 10 Q 24 0 40 10 Z" />
            </g>
          </g>
          <g transform="translate(1305 568) scale(-1 1)">
            <path d="M 0 38 Q -6 16 -2 0 M -2 18 Q -22 10 -34 14 M 0 12 Q 18 4 28 10" fill="none" stroke="#190c12" stroke-width="3.2" stroke-linecap="round" />
            <g fill="#15383c" stroke="#f5cb6e" stroke-opacity="0.34" stroke-width="0.9">
              <path d="M -28 -2 Q -2 -18 24 -2 Z" />
              <path d="M -48 14 Q -30 4 -12 14 Z" />
              <path d="M 8 10 Q 24 0 40 10 Z" />
            </g>
          </g>
          <g transform="translate(1650 612)">
            <path d="M 10 92 Q -8 48 6 2 Q 16 -28 -36 -42" fill="none" stroke="#1b0a12" stroke-width="10" stroke-linecap="round" />
            <g fill="#173d40" stroke="#7fd1c9" stroke-opacity="0.34" stroke-width="1">
              <path d="M -78 -36 Q -36 -58 6 -36 Z" />
              <path d="M -42 -66 Q -2 -86 38 -66 Z" />
              <path d="M 8 -18 Q 38 -36 68 -18 Z" />
            </g>
          </g>
        </g>

        <!-- 近崖：朱漆黛墨 -->
        <path
          d="M -40 876 L -40 726 Q 94 690 204 714 Q 312 682 426 736 Q 486 764 532 876 Z"
          :fill="`url(#${uid}-mountNearLacquer)`"
        />
        <path
          d="M 1960 876 L 1960 718 Q 1832 682 1712 716 Q 1598 686 1482 742 Q 1422 770 1384 876 Z"
          :fill="`url(#${uid}-mountNearLacquer)`"
        />
        <path
          d="M -40 726 Q 94 690 204 714 Q 312 682 426 736 M 1960 718 Q 1832 682 1712 716 Q 1598 686 1482 742"
          fill="none"
          stroke="#f5cb6e"
          stroke-opacity="0.38"
          stroke-width="1.4"
        />
      </g>

      <!-- 左崖：四层飞檐琉璃金塔 (x = 344) -->
      <g class="cliff-pagoda" transform="translate(344 0)">
        <!-- 石台塔基 -->
        <rect x="-64" y="704" width="128" height="22" rx="2" :fill="`url(#${uid}-archBody)`" stroke="#f5cb6e" stroke-opacity="0.46" stroke-width="1.2" />
        <!-- 一层 (window center y=674) -->
        <rect x="-44" y="644" width="88" height="60" :fill="`url(#${uid}-archBody)`" stroke="#f5cb6e" stroke-opacity="0.36" stroke-width="1.1" />
        <path d="M -12 692 L -12 668 Q -12 656 0 656 Q 12 656 12 668 L 12 692 Z" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1.1" />
        <path d="M -92 646 Q -48 634 -24 616 L 24 616 Q 48 634 92 646 Q 68 656 46 650 L -46 650 Q -68 656 -92 646 Z" :fill="`url(#${uid}-roofGold)`" stroke="#f5cb6e" stroke-opacity="0.62" stroke-width="1.3" />
        <line x1="-88" y1="649" x2="-88" y2="660" stroke="#f5cb6e" stroke-width="1.2" />
        <line x1="88" y1="649" x2="88" y2="660" stroke="#f5cb6e" stroke-width="1.2" />
        <!-- 二层 (window center y=602) -->
        <rect x="-34" y="576" width="68" height="44" :fill="`url(#${uid}-archBody)`" stroke="#f5cb6e" stroke-opacity="0.36" stroke-width="1.1" />
        <path d="M -10 618 L -10 596 Q -10 586 0 586 Q 10 586 10 596 L 10 618 Z" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1.1" />
        <path d="M -78 578 Q -38 566 -18 548 L 18 548 Q 38 566 78 578 Q 56 586 36 582 L -36 582 Q -56 586 -78 578 Z" :fill="`url(#${uid}-roofGold)`" stroke="#f5cb6e" stroke-opacity="0.62" stroke-width="1.3" />
        <line x1="-74" y1="581" x2="-74" y2="590" stroke="#f5cb6e" stroke-width="1.1" />
        <line x1="74" y1="581" x2="74" y2="590" stroke="#f5cb6e" stroke-width="1.1" />
        <!-- 三层 (window center y=534) -->
        <rect x="-26" y="512" width="52" height="38" :fill="`url(#${uid}-archBody)`" stroke="#f5cb6e" stroke-opacity="0.36" stroke-width="1.1" />
        <path d="M -8 548 L -8 529 Q -8 520 0 520 Q 8 520 8 529 L 8 548 Z" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1.1" />
        <path d="M -64 514 Q -32 504 -14 486 L 14 486 Q 32 504 64 514 Q 44 522 28 518 L -28 518 Q -44 522 -64 514 Z" :fill="`url(#${uid}-roofGold)`" stroke="#f5cb6e" stroke-opacity="0.66" stroke-width="1.3" />
        <!-- 四层与翘角攒尖顶 (window center y=472) -->
        <rect x="-18" y="452" width="36" height="36" :fill="`url(#${uid}-archBody)`" stroke="#f5cb6e" stroke-opacity="0.38" stroke-width="1.1" />
        <path d="M -7 484 L -7 468 Q -7 460 0 460 Q 7 460 7 468 L 7 484 Z" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1.05" />
        <path d="M -52 454 Q -24 442 0 408 Q 24 442 52 454 Q 34 462 20 458 L -20 458 Q -34 462 -52 454 Z" :fill="`url(#${uid}-roofGold)`" stroke="#f5cb6e" stroke-opacity="0.72" stroke-width="1.35" />
        <!-- 金色瓦垄细线 -->
        <g stroke="#f5cb6e" stroke-opacity="0.32" stroke-width="0.9">
          <line x1="-22" y1="620" x2="-46" y2="646" />
          <line x1="0" y1="618" x2="0" y2="646" />
          <line x1="22" y1="620" x2="46" y2="646" />
          <line x1="-16" y1="552" x2="-36" y2="578" />
          <line x1="16" y1="552" x2="36" y2="578" />
          <line x1="-12" y1="490" x2="-28" y2="514" />
          <line x1="12" y1="490" x2="28" y2="514" />
        </g>
        <!-- 九环相轮金刹 -->
        <line x1="0" y1="408" x2="0" y2="356" stroke="#f5cb6e" stroke-width="2.2" />
        <g stroke="#ffeab8" stroke-width="1.1">
          <line x1="-6" y1="398" x2="6" y2="398" />
          <line x1="-5.5" y1="391" x2="5.5" y2="391" />
          <line x1="-5" y1="384" x2="5" y2="384" />
          <line x1="-4.5" y1="377" x2="4.5" y2="377" />
          <line x1="-4" y1="370" x2="4" y2="370" />
        </g>
        <circle cx="0" cy="360" r="3.4" fill="#ffe5a3" />
        <circle cx="0" cy="353" r="2.2" fill="#e85a4f" />
      </g>

      <!-- 右崖：重檐歇山观月阁 (x = 1576) -->
      <g class="cliff-pavilion" transform="translate(1576 0)">
        <rect x="-82" y="704" width="164" height="22" rx="2" :fill="`url(#${uid}-archBody)`" stroke="#f5cb6e" stroke-opacity="0.46" stroke-width="1.2" />
        <rect x="-58" y="618" width="116" height="86" :fill="`url(#${uid}-archBody)`" stroke="#f5cb6e" stroke-opacity="0.38" stroke-width="1.2" />
        <!-- 双花格暖窗 (global: 1554,662 & 1598,662) -->
        <rect x="-34" y="640" width="24" height="44" rx="3" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1.15" />
        <rect x="10" y="640" width="24" height="44" rx="3" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1.15" />
        <g stroke="#341016" stroke-width="1.2">
          <line x1="-22" y1="640" x2="-22" y2="684" />
          <line x1="-34" y1="662" x2="-10" y2="662" />
          <line x1="22" y1="640" x2="22" y2="684" />
          <line x1="10" y1="662" x2="34" y2="662" />
        </g>
        <!-- 下层重檐歇山金瓦顶 -->
        <path d="M -104 622 Q -56 608 -32 586 L 32 586 Q 56 608 104 622 Q 78 632 54 626 L -54 626 Q -78 632 -104 622 Z" :fill="`url(#${uid}-roofGold)`" stroke="#f5cb6e" stroke-opacity="0.68" stroke-width="1.35" />
        <!-- 上层八角月窗 -->
        <rect x="-36" y="556" width="72" height="32" :fill="`url(#${uid}-archBody)`" stroke="#f5cb6e" stroke-opacity="0.4" stroke-width="1.1" />
        <polygon points="-7,560 7,560 13,566 13,576 7,582 -7,582 -13,576 -13,566" :fill="`url(#${uid}-windowGlow)`" stroke="#ffe5a3" stroke-width="1.1" />
        <!-- 上层歇山金瓦顶与鎏金吻兽 -->
        <path d="M -82 558 Q -38 544 0 512 Q 38 544 82 558 Q 58 566 36 562 L -36 562 Q -58 566 -82 558 Z" :fill="`url(#${uid}-roofGold)`" stroke="#f5cb6e" stroke-opacity="0.72" stroke-width="1.4" />
        <g stroke="#f5cb6e" stroke-opacity="0.32" stroke-width="0.9">
          <line x1="-26" y1="588" x2="-48" y2="622" />
          <line x1="0" y1="588" x2="0" y2="622" />
          <line x1="26" y1="588" x2="48" y2="622" />
          <line x1="-18" y1="528" x2="-36" y2="556" />
          <line x1="18" y1="528" x2="36" y2="556" />
        </g>
        <path d="M -20 524 Q -26 514 -16 514 M 20 524 Q 26 514 16 514" fill="none" stroke="#f5cb6e" stroke-width="1.6" />
        <circle cx="0" cy="508" r="4.5" fill="#ffe5a3" stroke="#b42426" stroke-width="1" />
      </g>

      <!-- 七孔长桥：单条 fill-rule="evenodd" 复合路径直接镂空 7 个拱洞（零 SVG <mask>） -->
      <g class="seven-arch-bridge">
        <path
          :d="bridgeCompoundPath"
          fill-rule="evenodd"
          :fill="`url(#${uid}-bridgeBody)`"
        />
        <path
          d="M 332 802 Q 640 726 960 722 Q 1280 726 1588 802"
          fill="none"
          stroke="#f5cb6e"
          stroke-opacity="0.54"
          stroke-width="2"
        />
        <!-- 拱券金线描边 -->
        <g fill="none" stroke="#f5cb6e" stroke-opacity="0.42" stroke-width="1.35">
          <path v-for="arch in bridgeArches" :key="`arch-rim-${arch.idx}`" :d="arch.rimD" />
        </g>
        <!-- 云头望柱护栏 -->
        <path d="M 340 784 Q 646 708 960 704 Q 1274 708 1580 784" fill="none" stroke="#f5cb6e" stroke-opacity="0.52" stroke-width="1.8" />
        <g stroke="#2a1018" stroke-width="3.6">
          <line v-for="post in bridgePosts" :key="`bp-${post.idx}`" :x1="post.x" :y1="post.yTop" :x2="post.x" :y2="post.yBot" />
        </g>
        <g fill="#f5cb6e" fill-opacity="0.72">
          <circle v-for="post in bridgePosts" :key="`bp-head-${post.idx}`" :cx="post.x" :cy="post.yTop - 2.5" r="2.8" />
        </g>
      </g>

      <!-- 正中湖心重檐大戏楼与左右曲檐雕花游廊 (x: 590..1330, y: 512..746) -->
      <g class="center-theatre-pavilion">
        <!-- 左翼曲檐雕花游廊 (590..826) -->
        <g class="wing-corridor corridor-left">
          <path d="M 590 748 L 590 694 L 826 664 L 826 726 Z" :fill="`url(#${uid}-archBody)`" stroke="#f5cb6e" stroke-opacity="0.42" stroke-width="1.2" />
          <path d="M 576 694 Q 704 668 832 658 L 832 670 Q 706 682 586 704 Z" :fill="`url(#${uid}-roofGold)`" stroke="#f5cb6e" stroke-opacity="0.62" stroke-width="1.35" />
          <!-- 3 扇海棠/圆形透光暖窗 -->
          <g v-for="wx in [638, 708, 778]" :key="`clw-${wx}`">
            <circle :cx="wx" :cy="Math.round(getBridgeDeckY(wx) - 34)" r="13.5" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1.2" />
            <path
              :d="`M ${wx - 12} ${Math.round(getBridgeDeckY(wx) - 34)} L ${wx + 12} ${Math.round(getBridgeDeckY(wx) - 34)} M ${wx} ${Math.round(getBridgeDeckY(wx) - 46)} L ${wx} ${Math.round(getBridgeDeckY(wx) - 22)}`"
              stroke="#3a1016"
              stroke-width="1.2"
            />
          </g>
        </g>

        <!-- 右翼曲檐雕花游廊 (1094..1330) -->
        <g class="wing-corridor corridor-right">
          <path d="M 1094 726 L 1094 664 L 1330 694 L 1330 748 Z" :fill="`url(#${uid}-archBody)`" stroke="#f5cb6e" stroke-opacity="0.42" stroke-width="1.2" />
          <path d="M 1088 658 Q 1216 668 1344 694 L 1334 704 Q 1214 682 1088 670 Z" :fill="`url(#${uid}-roofGold)`" stroke="#f5cb6e" stroke-opacity="0.62" stroke-width="1.35" />
          <g v-for="wx in [1142, 1212, 1282]" :key="`crw-${wx}`">
            <circle :cx="wx" :cy="Math.round(getBridgeDeckY(wx) - 34)" r="13.5" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1.2" />
            <path
              :d="`M ${wx - 12} ${Math.round(getBridgeDeckY(wx) - 34)} L ${wx + 12} ${Math.round(getBridgeDeckY(wx) - 34)} M ${wx} ${Math.round(getBridgeDeckY(wx) - 46)} L ${wx} ${Math.round(getBridgeDeckY(wx) - 22)}`"
              stroke="#3a1016"
              stroke-width="1.2"
            />
          </g>
        </g>

        <!-- 大戏楼台基与三开间朱漆立柱（下压屋顶至 y=544 避免遮挡圆月下缘） -->
        <rect x="814" y="718" width="292" height="14" rx="2" :fill="`url(#${uid}-archBody)`" stroke="#f5cb6e" stroke-opacity="0.54" stroke-width="1.3" />
        <rect x="826" y="636" width="268" height="84" :fill="`url(#${uid}-archBody)`" stroke="#f5cb6e" stroke-opacity="0.48" stroke-width="1.3" />
        <!-- 斗拱额枋金带 -->
        <rect x="824" y="636" width="272" height="10" fill="#5e161d" stroke="#f5cb6e" stroke-opacity="0.6" stroke-width="1" />
        <g fill="#f5cb6e" fill-opacity="0.54">
          <rect v-for="bx in dougongXs" :key="`dg-${bx}`" :x="bx" y="638" width="8" height="6" rx="1" />
        </g>

        <!-- 三开间朱漆立柱 -->
        <g fill="#7c1d22" stroke="#f5cb6e" stroke-opacity="0.52" stroke-width="1">
          <rect x="832" y="646" width="10" height="72" />
          <rect x="902" y="646" width="9" height="72" />
          <rect x="1009" y="646" width="9" height="72" />
          <rect x="1078" y="646" width="10" height="72" />
        </g>

        <!-- 中央大拱门暖金菱花/冰裂纹透光屏风 (center: 960, 684) -->
        <path
          d="M 912 718 L 912 672 Q 912 650 960 650 Q 1008 650 1008 672 L 1008 718 Z"
          :fill="`url(#${uid}-stageScreenGlow)`"
          stroke="#ffe5a3"
          stroke-width="1.6"
        />
        <g stroke="#561418" stroke-opacity="0.62" stroke-width="1.25" fill="none">
          <line x1="936" y1="654" x2="936" y2="718" />
          <line x1="960" y1="650" x2="960" y2="718" />
          <line x1="984" y1="654" x2="984" y2="718" />
          <line x1="912" y1="676" x2="1008" y2="676" />
          <line x1="912" y1="696" x2="1008" y2="696" />
          <polygon points="960,660 980,676 960,692 940,676" />
        </g>
        <!-- 朱红描金绣帷 -->
        <path d="M 912 652 Q 934 668 912 694 M 1008 652 Q 986 668 1008 694" fill="#a82424" fill-opacity="0.72" stroke="#f5cb6e" stroke-width="1" />
        <!-- 云纹匾额框 -->
        <rect x="920" y="634" width="80" height="14" rx="3" fill="#420e16" stroke="#ffe5a3" stroke-width="1.2" />
        <line x1="934" y1="641" x2="986" y2="641" stroke="#ffe5a3" stroke-opacity="0.68" stroke-width="1.1" stroke-dasharray="6 4" />

        <!-- 左右海棠形镂空暖窗 -->
        <path d="M 852 664 Q 872 654 892 664 L 892 698 Q 872 706 852 698 Z" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1.2" />
        <path d="M 1028 664 Q 1048 654 1068 664 L 1068 698 Q 1048 706 1028 698 Z" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1.2" />
        <g stroke="#3c1016" stroke-width="1.2">
          <line x1="872" y1="658" x2="872" y2="702" />
          <line x1="852" y1="681" x2="892" y2="681" />
          <line x1="1048" y1="658" x2="1048" y2="702" />
          <line x1="1028" y1="681" x2="1068" y2="681" />
        </g>

        <!-- 下檐重檐歇山琉璃金顶 (y: 608..642) -->
        <path
          d="M 764 634 Q 832 624 878 608 L 1042 608 Q 1088 624 1156 634 Q 1122 648 1088 642 L 832 642 Q 798 648 764 634 Z"
          :fill="`url(#${uid}-roofGold)`"
          stroke="#f5cb6e"
          stroke-opacity="0.74"
          stroke-width="1.6"
        />
        <g stroke="#f5cb6e" stroke-opacity="0.32" stroke-width="0.95">
          <line x1="878" y1="610" x2="836" y2="636" />
          <line x1="918" y1="610" x2="896" y2="636" />
          <line x1="960" y1="610" x2="960" y2="636" />
          <line x1="1002" y1="610" x2="1024" y2="636" />
          <line x1="1042" y1="610" x2="1084" y2="636" />
        </g>

        <!-- 下檐双红金小宫灯 (794, 658) & (1126, 658) -->
        <g v-for="lx in [794, 1126]" :key="`pav-l-${lx}`">
          <line :x1="lx" y1="638" :x2="lx" y2="646" stroke="#f5cb6e" stroke-width="1.5" />
          <ellipse :cx="lx" cy="658" rx="10" ry="12.5" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1.25" />
          <line :x1="lx" y1="670.5" :x2="lx" y2="682" stroke="#d9382e" stroke-width="1.6" />
        </g>

        <!-- 上层戏阁小栏杆 (y: 598..610) -->
        <rect x="870" y="598" width="180" height="12" fill="#2c0c14" stroke="#f5cb6e" stroke-opacity="0.54" stroke-width="1.1" />

        <!-- 上檐琉璃金顶与鎏金螭吻（脊线 y=562，宝顶尖端 y=544 紧贴圆月外环下缘 y=548 下方） -->
        <path
          d="M 822 598 Q 878 588 908 562 L 1012 562 Q 1042 588 1098 598 Q 1070 610 1042 604 L 878 604 Q 850 610 822 598 Z"
          :fill="`url(#${uid}-roofGold)`"
          stroke="#ffe5a3"
          stroke-opacity="0.82"
          stroke-width="1.6"
        />
        <g stroke="#ffe5a3" stroke-opacity="0.34" stroke-width="0.95">
          <line x1="908" y1="566" x2="876" y2="598" />
          <line x1="934" y1="566" x2="918" y2="598" />
          <line x1="960" y1="566" x2="960" y2="598" />
          <line x1="986" y1="566" x2="1002" y2="598" />
          <line x1="1012" y1="566" x2="1044" y2="598" />
        </g>
        <path d="M 904 562 Q 896 550 906 549 Q 915 552 912 562 Z M 1016 562 Q 1024 550 1014 549 Q 1005 552 1008 562 Z" fill="#f5cb6e" />
        <!-- 三层鎏金宝顶 (尖端 y=544) -->
        <line x1="960" y1="562" x2="960" y2="544" stroke="#ffe5a3" stroke-width="2" />
        <circle cx="960" cy="555" r="4.4" fill="#f5cb6e" stroke="#8b1d24" stroke-width="0.9" />
        <circle cx="960" cy="548" r="3" fill="#ffe5a3" />
        <circle cx="960" cy="543" r="1.9" fill="#e85a4f" />
      </g>

      <!-- 墨镜金波荷塘水面 (y: 868..1105) -->
      <g class="ink-lake">
        <rect x="-40" y="868" width="2000" height="240" :fill="`url(#${uid}-lakeBase)`" />
        <!-- 传统海水江崖叠波金纹 -->
        <g fill="none" stroke="#f5cb6e" stroke-width="1.15">
          <path v-for="wave in lakeWaveRows" :key="`lw-${wave.idx}`" :d="wave.d" :stroke-opacity="wave.opacity" />
        </g>

        <!-- 中央纵向月华金波水影梯纹 -->
        <g stroke="#ffebb5" stroke-linecap="round">
          <line
            v-for="ripple in moonWaterRipples"
            :key="`mwr-${ripple.idx}`"
            :x1="ripple.x1"
            :y1="ripple.y"
            :x2="ripple.x2"
            :y2="ripple.y"
            :stroke-opacity="ripple.opacity"
            :stroke-width="ripple.width"
          />
        </g>

        <!-- 中右湖心荷叶花苞 -->
        <g class="mid-lake-lotus">
          <ellipse cx="1226" cy="962" rx="48" ry="12" fill="#183f44" stroke="#7fd1c9" stroke-opacity="0.34" stroke-width="1" />
          <ellipse cx="1316" cy="952" rx="58" ry="14" fill="#183f44" stroke="#7fd1c9" stroke-opacity="0.3" stroke-width="1" />
          <ellipse cx="1370" cy="980" rx="36" ry="9" fill="#153238" stroke="#7fd1c9" stroke-opacity="0.26" stroke-width="0.9" />
          <g transform="translate(1258 944)">
            <path d="M 0 -24 Q -10 -6 0 6 Q 10 -6 0 -24 Z" fill="#d9423a" stroke="#ffe5a3" stroke-opacity="0.62" stroke-width="0.95" />
          </g>
        </g>

        <!-- 鎏金龙首雕花重檐画舫 (translate(696 938)) -->
        <g class="dragon-boat" transform="translate(696 938)">
          <!-- 重檐画舱屋顶 -->
          <path d="M -52 -36 Q 0 -58 52 -36 L 44 -28 L -44 -28 Z" :fill="`url(#${uid}-roofGold)`" stroke="#ffe5a3" stroke-opacity="0.8" stroke-width="1.3" />
          <path d="M -36 -48 Q 0 -64 36 -48 L 30 -42 L -30 -42 Z" :fill="`url(#${uid}-roofGold)`" stroke="#f5cb6e" stroke-width="1.15" />
          <!-- 暖光画舱窗 (global: 696, 914) -->
          <rect x="-28" y="-31" width="56" height="14" rx="2" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1.1" />
          <line x1="-10" y1="-31" x2="-10" y2="-17" stroke="#3a1016" stroke-width="1.2" />
          <line x1="10" y1="-31" x2="10" y2="-17" stroke="#3a1016" stroke-width="1.2" />
          <!-- 船头挂杆小红灯 (global: 778, 916) -->
          <path d="M 68 -4 L 82 -30" fill="none" stroke="#f5cb6e" stroke-width="1.4" />
          <ellipse cx="82" cy="-22" rx="5.5" ry="7.2" :fill="`url(#${uid}-windowGlow)`" stroke="#f5cb6e" stroke-width="1" />
          <!-- 雕花龙首船头与翘尾 -->
          <path d="M 78 -12 Q 94 -20 100 -34 Q 90 -30 88 -22 Q 98 -22 104 -26 Q 94 -12 82 -8 Z" fill="#f5cb6e" stroke="#6e1e1c" stroke-width="0.9" />
          <path
            d="M -94 -14 Q -76 16 -48 18 L 52 18 Q 80 14 96 -14 Q 76 -4 52 -10 L -54 -10 Q -76 -4 -94 -14 Z"
            fill="#260b14"
            stroke="#f5cb6e"
            stroke-opacity="0.72"
            stroke-width="1.35"
          />
          <line x1="-48" y1="5" x2="50" y2="5" stroke="#f5cb6e" stroke-opacity="0.46" stroke-width="1.1" stroke-dasharray="6 4" />
        </g>

        <!-- 9 盏镂空荷花祈福河灯 (x: 455..1465) -->
        <g class="river-lanterns">
          <g
            v-for="rl in riverLanterns"
            :key="`rl-${rl.idx}`"
            :transform="`translate(${rl.x} ${rl.y}) scale(${rl.scale})`"
          >
            <ellipse cx="0" cy="4" rx="18" ry="5" fill="#183f44" stroke="#7fd1c9" stroke-opacity="0.38" stroke-width="0.9" />
            <path d="M -14 2 Q -10 -10 -4 -10 Q 0 0 0 3 Z" fill="#e04238" stroke="#ffe5a3" stroke-opacity="0.72" stroke-width="0.85" />
            <path d="M 14 2 Q 10 -10 4 -10 Q 0 0 0 3 Z" fill="#e04238" stroke="#ffe5a3" stroke-opacity="0.72" stroke-width="0.85" />
            <path d="M -6 2 Q 0 -18 6 2 Z" fill="#fff2c2" stroke="#f5cb6e" stroke-width="0.85" />
            <circle cx="0" cy="-6" r="2.6" fill="#fffaf0" />
          </g>
        </g>

        <!-- 水天地平线描金微光 -->
        <line x1="-40" y1="868" x2="1960" y2="868" :stroke="`url(#${uid}-horizonGold)`" stroke-width="2" />
      </g>
    </svg>

    <!-- 第2层：中近景静态 SVG（雕梁画栋戏台边框 + 6 盏宫廷龙头宫灯 + 四角国色牡丹红梅荷塘） -->
    <svg
      class="scene-svg layer-mid"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <!-- 宫墙朱漆盘金大柱立体渐变 -->
        <linearGradient :id="`${uid}-pillarLeft`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#22080d" />
          <stop offset="28%" stop-color="#5e1219" />
          <stop offset="62%" stop-color="#b82927" />
          <stop offset="88%" stop-color="#e34f3d" />
          <stop offset="100%" stop-color="#f9d684" />
        </linearGradient>

        <linearGradient :id="`${uid}-pillarRight`" x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#22080d" />
          <stop offset="28%" stop-color="#5e1219" />
          <stop offset="62%" stop-color="#b82927" />
          <stop offset="88%" stop-color="#e34f3d" />
          <stop offset="100%" stop-color="#f9d684" />
        </linearGradient>

        <!-- 顶檐华盖绣帷渐变 -->
        <linearGradient :id="`${uid}-canopyRed`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#380c14" />
          <stop offset="48%" stop-color="#7c1820" />
          <stop offset="100%" stop-color="#b42a2a" />
        </linearGradient>

        <!-- 鎏金金属箍饰渐变 -->
        <linearGradient :id="`${uid}-giltMetal`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#6b3d16" />
          <stop offset="28%" stop-color="#dfa042" />
          <stop offset="52%" stop-color="#fff2c2" />
          <stop offset="76%" stop-color="#c98430" />
          <stop offset="100%" stop-color="#4f2910" />
        </linearGradient>

        <!-- 宫灯透光宣纸灯罩 -->
        <radialGradient :id="`${uid}-lanternShade`" cx="50%" cy="46%" r="58%">
          <stop offset="0%" stop-color="#fffbe0" stop-opacity="0.98" />
          <stop offset="36%" stop-color="#ffd26e" stop-opacity="0.95" />
          <stop offset="74%" stop-color="#e65336" stop-opacity="0.94" />
          <stop offset="100%" stop-color="#961e1c" stop-opacity="0.98" />
        </radialGradient>

        <!-- 青碧荷叶与红莲牡丹渐变 -->
        <linearGradient :id="`${uid}-lotusLeaf`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#306c70" stop-opacity="0.94" />
          <stop offset="58%" stop-color="#173a40" stop-opacity="0.97" />
          <stop offset="100%" stop-color="#0b1c20" stop-opacity="1" />
        </linearGradient>

        <radialGradient :id="`${uid}-lotusFlower`" cx="50%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#ffc0b0" stop-opacity="0.97" />
          <stop offset="48%" stop-color="#de3f38" stop-opacity="0.94" />
          <stop offset="100%" stop-color="#6e161d" stop-opacity="0.98" />
        </radialGradient>

        <radialGradient :id="`${uid}-peonyGrad`" cx="50%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#ffd8b5" stop-opacity="0.96" />
          <stop offset="44%" stop-color="#e64545" stop-opacity="0.95" />
          <stop offset="100%" stop-color="#7c1420" stop-opacity="0.98" />
        </radialGradient>
      </defs>

      <!-- 顶部雕梁画栋戏台华盖与多重如意云肩绣帷 -->
      <g class="stage-canopy">
        <path
          d="M -36 -28 L 1956 -28 L 1956 48 Q 1780 68 1620 46 Q 1460 78 1280 44 Q 1120 74 960 42 Q 800 74 640 44 Q 460 78 300 46 Q 140 68 -36 48 Z"
          :fill="`url(#${uid}-canopyRed)`"
          stroke="#f5cb6e"
          stroke-opacity="0.68"
          stroke-width="1.8"
        />
        <!-- 万字锦金边横带与斗拱排饰 -->
        <line x1="-24" y1="18" x2="1944" y2="18" stroke="#f5cb6e" stroke-opacity="0.54" stroke-width="1.3" />
        <line x1="-24" y1="28" x2="1944" y2="28" stroke="#ffe5a3" stroke-opacity="0.4" stroke-width="1" stroke-dasharray="14 6 3 6" />
        <g fill="#f5cb6e" fill-opacity="0.44">
          <rect v-for="cx in canopyDougongXs" :key="`cdg-${cx}`" :x="cx" y="4" width="14" height="10" rx="1.5" />
        </g>
        <!-- 珠玉金穗 -->
        <g stroke="#f5cb6e" stroke-opacity="0.58" stroke-width="1.4" stroke-linecap="round">
          <line v-for="tassel in canopyTassels" :key="`ct-${tassel.idx}`" :x1="tassel.x" :y1="tassel.y1" :x2="tassel.x" :y2="tassel.y2" />
        </g>
        <g fill="#ffe5a3" fill-opacity="0.82">
          <circle v-for="tassel in canopyTassels" :key="`ctb-${tassel.idx}`" :cx="tassel.x" :cy="tassel.y2 + 3" r="2.5" />
        </g>

        <!-- 左右透雕缠枝鎏金雀替 -->
        <path d="M 88 58 Q 174 60 242 116 Q 214 134 182 116 Q 136 96 88 122 Z" fill="#5e141c" stroke="#f5cb6e" stroke-opacity="0.68" stroke-width="1.6" />
        <path d="M 114 76 Q 162 78 202 108" fill="none" stroke="#ffeab8" stroke-opacity="0.48" stroke-width="1.1" />
        <path d="M 1832 58 Q 1746 60 1678 116 Q 1706 134 1738 116 Q 1784 96 1832 122 Z" fill="#5e141c" stroke="#f5cb6e" stroke-opacity="0.68" stroke-width="1.6" />
        <path d="M 1806 76 Q 1758 78 1718 108" fill="none" stroke="#ffeab8" stroke-opacity="0.48" stroke-width="1.1" />

        <!-- 左右内侧镂空海棠盘长宫铃流苏挂饰 (638, 110) & (1282, 110) -->
        <g v-for="cx in [638, 1282]" :key="`chime-${cx}`" :transform="`translate(${cx} 42)`">
          <line x1="0" y1="0" x2="0" y2="50" stroke="#f5cb6e" stroke-opacity="0.72" stroke-width="1.7" />
          <g transform="translate(0 68)">
            <path
              d="M 0 -19 Q 11 -14 15 -6 Q 21 0 15 6 Q 11 14 0 19 Q -11 14 -15 6 Q -21 0 -15 -6 Q -11 -14 0 -19 Z"
              fill="#4d1018"
              stroke="#f5cb6e"
              stroke-width="1.4"
            />
            <circle cx="0" cy="0" r="6.5" fill="none" stroke="#ffeab8" stroke-opacity="0.72" stroke-width="1.05" />
            <circle cx="0" cy="0" r="2.8" fill="#e85a4f" />
            <path d="M -3 19 L -5 48 M 0 19 L 0 58 M 3 19 L 5 48" stroke="#d4352c" stroke-width="1.7" stroke-linecap="round" />
            <circle cx="0" cy="60" r="2.3" fill="#ffe5a3" />
          </g>
        </g>
      </g>

      <!-- 左右宫墙朱漆盘金大柱与中式镂空海棠花格边屏 (y: 420..730) -->
      <g class="stage-pillars">
        <!-- 左柱与镂空海棠花格边屏 -->
        <rect x="-24" y="42" width="118" height="986" :fill="`url(#${uid}-pillarLeft)`" />
        <g fill="none" stroke="#ffe5a3" stroke-opacity="0.38" stroke-width="1.4">
          <path d="M 18 140 Q 52 175 26 225 Q 60 278 30 330 Q 62 390 28 450 Q 58 518 24 590 Q 56 664 26 742 Q 56 820 26 896" />
          <line x1="78" y1="54" x2="78" y2="1018" stroke-opacity="0.44" />
        </g>
        <rect x="-28" y="138" width="130" height="14" rx="3" :fill="`url(#${uid}-giltMetal)`" />
        <rect x="-28" y="998" width="134" height="22" rx="4" :fill="`url(#${uid}-giltMetal)`" />
        <rect x="-32" y="1018" width="144" height="68" fill="#1d0910" stroke="#f5cb6e" stroke-opacity="0.46" stroke-width="1.3" />
        <!-- 左边屏海棠花格 -->
        <g transform="translate(94 420)" fill="none" stroke="#f5cb6e" stroke-opacity="0.34" stroke-width="1.2">
          <rect x="0" y="0" width="38" height="310" stroke-width="1.5" />
          <line x1="19" y1="0" x2="19" y2="310" stroke-opacity="0.2" />
          <path v-for="hy in [52, 118, 184, 250]" :key="`lhs-${hy}`" :d="`M 19 ${hy - 18} Q 31 ${hy - 12} 33 ${hy} Q 31 ${hy + 12} 19 ${hy + 18} Q 7 ${hy + 12} 5 ${hy} Q 7 ${hy - 12} 19 ${hy - 18} Z`" />
        </g>

        <!-- 右柱与镂空海棠花格边屏 -->
        <rect x="1826" y="42" width="118" height="986" :fill="`url(#${uid}-pillarRight)`" />
        <g fill="none" stroke="#ffe5a3" stroke-opacity="0.38" stroke-width="1.4">
          <path d="M 1902 140 Q 1868 175 1894 225 Q 1860 278 1890 330 Q 1858 390 1892 450 Q 1862 518 1896 590 Q 1864 664 1894 742 Q 1864 820 1894 896" />
          <line x1="1842" y1="54" x2="1842" y2="1018" stroke-opacity="0.44" />
        </g>
        <rect x="1818" y="138" width="130" height="14" rx="3" :fill="`url(#${uid}-giltMetal)`" />
        <rect x="1814" y="998" width="134" height="22" rx="4" :fill="`url(#${uid}-giltMetal)`" />
        <rect x="1808" y="1018" width="144" height="68" fill="#1d0910" stroke="#f5cb6e" stroke-opacity="0.46" stroke-width="1.3" />
        <g transform="translate(1788 420)" fill="none" stroke="#f5cb6e" stroke-opacity="0.34" stroke-width="1.2">
          <rect x="0" y="0" width="38" height="310" stroke-width="1.5" />
          <line x1="19" y1="0" x2="19" y2="310" stroke-opacity="0.2" />
          <path v-for="hy in [52, 118, 184, 250]" :key="`rhs-${hy}`" :d="`M 19 ${hy - 18} Q 31 ${hy - 12} 33 ${hy} Q 31 ${hy + 12} 19 ${hy + 18} Q 7 ${hy + 12} 5 ${hy} Q 7 ${hy - 12} 19 ${hy - 18} Z`" />
        </g>
      </g>

      <!-- 四角国色天香繁花剪纸：上角红梅垂柳 + 下角荷叶红莲与多层描金牡丹 -->
      <g class="foreground-flora">
        <!-- 左上红梅枝 -->
        <g class="corner-plum-left">
          <path d="M 88 94 Q 160 134 232 164 Q 292 188 340 166" fill="none" stroke="#1e0810" stroke-width="8.5" stroke-linecap="round" />
          <path d="M 88 94 Q 160 134 232 164 Q 292 188 340 166" fill="none" stroke="#f5cb6e" stroke-opacity="0.38" stroke-width="1.3" />
          <path d="M 190 148 Q 228 216 254 248" fill="none" stroke="#1e0810" stroke-width="4.2" stroke-linecap="round" />
          <g v-for="(fl, idx) in cornerPlumsLeft" :key="`cpl-${idx}`" :transform="`translate(${fl.x} ${fl.y}) scale(${fl.s})`">
            <g fill="#d9382e" stroke="#ffeab8" stroke-opacity="0.72" stroke-width="0.9">
              <circle cx="0" cy="-6" r="4.6" />
              <circle cx="5.7" cy="-1.9" r="4.6" />
              <circle cx="3.5" cy="4.9" r="4.6" />
              <circle cx="-3.5" cy="4.9" r="4.6" />
              <circle cx="-5.7" cy="-1.9" r="4.6" />
            </g>
            <circle cx="0" cy="0" r="2.6" fill="#fff2c4" />
          </g>
        </g>

        <!-- 右上红梅枝 -->
        <g class="corner-plum-right">
          <path d="M 1832 94 Q 1760 134 1688 164 Q 1628 188 1580 166" fill="none" stroke="#1e0810" stroke-width="8.5" stroke-linecap="round" />
          <path d="M 1832 94 Q 1760 134 1688 164 Q 1628 188 1580 166" fill="none" stroke="#f5cb6e" stroke-opacity="0.38" stroke-width="1.3" />
          <path d="M 1730 148 Q 1692 216 1666 248" fill="none" stroke="#1e0810" stroke-width="4.2" stroke-linecap="round" />
          <g v-for="(fl, idx) in cornerPlumsRight" :key="`cpr-${idx}`" :transform="`translate(${fl.x} ${fl.y}) scale(${fl.s})`">
            <g fill="#d9382e" stroke="#ffeab8" stroke-opacity="0.72" stroke-width="0.9">
              <circle cx="0" cy="-6" r="4.6" />
              <circle cx="5.7" cy="-1.9" r="4.6" />
              <circle cx="3.5" cy="4.9" r="4.6" />
              <circle cx="-3.5" cy="4.9" r="4.6" />
              <circle cx="-5.7" cy="-1.9" r="4.6" />
            </g>
            <circle cx="0" cy="0" r="2.6" fill="#fff2c4" />
          </g>
        </g>

        <!-- 青玉垂柳（静态零重绘） -->
        <g fill="#224c52" stroke="#80d4cc" stroke-opacity="0.32" stroke-width="0.75">
          <path d="M 128 48 Q 116 142 136 268 M 164 48 Q 152 158 168 310" fill="none" stroke="#183236" stroke-width="2" />
          <path d="M 128 112 Q 114 126 124 140 Q 134 126 128 112 Z M 131 180 Q 116 196 128 212 Q 138 196 131 180 Z M 161 142 Q 148 158 158 174 Q 168 158 161 142 Z M 165 224 Q 152 240 162 256 Q 172 240 165 224 Z" />
          <path d="M 1792 48 Q 1804 142 1784 268 M 1756 48 Q 1768 158 1752 310" fill="none" stroke="#183236" stroke-width="2" />
          <path d="M 1792 112 Q 1806 126 1796 140 Q 1786 126 1792 112 Z M 1789 180 Q 1804 196 1792 212 Q 1782 196 1789 180 Z M 1759 142 Q 1772 158 1762 174 Q 1752 158 1759 142 Z M 1755 224 Q 1768 240 1758 256 Q 1748 240 1755 224 Z" />
        </g>

        <!-- 左下角荷叶红莲与多层描金国色牡丹 -->
        <g class="lotus-peony-left">
          <ellipse cx="148" cy="1008" rx="112" ry="30" :fill="`url(#${uid}-lotusLeaf)`" stroke="#7fd1c9" stroke-opacity="0.38" stroke-width="1.3" />
          <ellipse cx="292" cy="1032" rx="88" ry="24" :fill="`url(#${uid}-lotusLeaf)`" stroke="#7fd1c9" stroke-opacity="0.32" stroke-width="1.2" />
          <g transform="translate(114 962)">
            <circle v-for="p in peonyOuter" :key="`pl-o-${p.idx}`" :cx="p.x" :cy="p.y" r="14" :fill="`url(#${uid}-peonyGrad)`" stroke="#ffe5a3" stroke-opacity="0.62" stroke-width="0.95" />
            <circle v-for="p in peonyInner" :key="`pl-i-${p.idx}`" :cx="p.x" :cy="p.y" r="8.5" fill="#ea544a" stroke="#fff0c4" stroke-opacity="0.78" stroke-width="0.85" />
            <circle cx="0" cy="0" r="6" fill="#ffe5a3" stroke="#9e201e" stroke-width="1" />
          </g>
          <g transform="translate(212 978) scale(0.95)">
            <path d="M 0 0 Q -26 -24 -44 -6 Q -22 10 0 8 Z" :fill="`url(#${uid}-lotusFlower)`" stroke="#ffe5a3" stroke-opacity="0.6" stroke-width="1" />
            <path d="M 0 0 Q 26 -24 44 -6 Q 22 10 0 8 Z" :fill="`url(#${uid}-lotusFlower)`" stroke="#ffe5a3" stroke-opacity="0.6" stroke-width="1" />
            <path d="M 0 -46 Q -14 -16 0 8 Q 14 -16 0 -46 Z" :fill="`url(#${uid}-lotusFlower)`" stroke="#fff0b8" stroke-opacity="0.72" stroke-width="1.1" />
          </g>
        </g>

        <!-- 右下角荷叶红莲与多层描金国色牡丹 -->
        <g class="lotus-peony-right">
          <ellipse cx="1772" cy="1008" rx="112" ry="30" :fill="`url(#${uid}-lotusLeaf)`" stroke="#7fd1c9" stroke-opacity="0.38" stroke-width="1.3" />
          <ellipse cx="1628" cy="1032" rx="88" ry="24" :fill="`url(#${uid}-lotusLeaf)`" stroke="#7fd1c9" stroke-opacity="0.32" stroke-width="1.2" />
          <g transform="translate(1806 962)">
            <circle v-for="p in peonyOuter" :key="`pr-o-${p.idx}`" :cx="p.x" :cy="p.y" r="14" :fill="`url(#${uid}-peonyGrad)`" stroke="#ffe5a3" stroke-opacity="0.62" stroke-width="0.95" />
            <circle v-for="p in peonyInner" :key="`pr-i-${p.idx}`" :cx="p.x" :cy="p.y" r="8.5" fill="#ea544a" stroke="#fff0c4" stroke-opacity="0.78" stroke-width="0.85" />
            <circle cx="0" cy="0" r="6" fill="#ffe5a3" stroke="#9e201e" stroke-width="1" />
          </g>
          <g transform="translate(1708 978) scale(0.95)">
            <path d="M 0 0 Q -26 -24 -44 -6 Q -22 10 0 8 Z" :fill="`url(#${uid}-lotusFlower)`" stroke="#ffe5a3" stroke-opacity="0.6" stroke-width="1" />
            <path d="M 0 0 Q 26 -24 44 -6 Q 22 10 0 8 Z" :fill="`url(#${uid}-lotusFlower)`" stroke="#ffe5a3" stroke-opacity="0.6" stroke-width="1" />
            <path d="M 0 -46 Q -14 -16 0 8 Q 14 -16 0 -46 Z" :fill="`url(#${uid}-lotusFlower)`" stroke="#fff0b8" stroke-opacity="0.72" stroke-width="1.1" />
          </g>
        </g>
      </g>

      <!-- 6 盏宫廷龙头六角雕花宫灯（灯芯坐标与 LIGHT_ANCHORS 严格像素锁定） -->
      <g class="palace-lanterns">
        <g
          v-for="lantern in palaceLanterns"
          :key="lantern.id"
          :transform="`translate(${lantern.x} ${lantern.y})`"
        >
          <template v-if="lantern.kind === 'hanging'">
            <line
              x1="0"
              :y1="lantern.cordTopY - lantern.y"
              x2="0"
              :y2="-66 * lantern.scale"
              stroke="#f5cb6e"
              stroke-opacity="0.72"
              stroke-width="2"
            />
            <!-- 盘长中国结吊环 -->
            <path
              :d="`M 0 ${-78 * lantern.scale} L ${8 * lantern.scale} ${-70 * lantern.scale} L 0 ${-62 * lantern.scale} L ${-8 * lantern.scale} ${-70 * lantern.scale} Z`"
              fill="#c92e28"
              stroke="#ffeab8"
              stroke-width="1.2"
            />
          </template>
          <template v-else>
            <line x1="0" :y1="44 * lantern.scale" x2="0" :y2="118 * lantern.scale" stroke="#2c0c14" stroke-width="6.5" />
            <line x1="0" :y1="44 * lantern.scale" x2="0" :y2="118 * lantern.scale" stroke="#f5cb6e" stroke-opacity="0.52" stroke-width="1.2" />
          </template>

          <g :transform="`scale(${lantern.scale})`">
            <!-- 双层六角飞檐灯盖与檐角小金铃 -->
            <path d="M -26 -50 Q -14 -58 0 -64 Q 14 -58 26 -50 L 20 -45 L -20 -45 Z" fill="#3a0e16" stroke="#ffe5a3" stroke-width="1.4" />
            <path d="M -42 -36 Q -26 -44 -16 -52 L 16 -52 Q 26 -44 42 -36 L 30 -30 L -30 -30 Z" fill="#2e0c14" stroke="#f5cb6e" stroke-width="1.6" />
            <circle cx="-39" cy="-32" r="2.4" fill="#ffe5a3" />
            <circle cx="39" cy="-32" r="2.4" fill="#ffe5a3" />
            <!-- 镂空菱花红梅透光灯身 -->
            <path d="M -26 -30 L -34 0 L -24 32 L 24 32 L 34 0 L 26 -30 Z" :fill="`url(#${uid}-lanternShade)`" stroke="#f5cb6e" stroke-width="1.7" />
            <path d="M -12 -30 L -17 0 L -11 32 M 12 -30 L 17 0 L 11 32" fill="none" stroke="#521218" stroke-width="2" />
            <path d="M -29 -10 L 29 -10 M -29 10 L 29 10" fill="none" stroke="#ffeab8" stroke-opacity="0.6" stroke-width="1" />
            <circle cx="0" cy="0" r="8.5" fill="none" stroke="#8f1a1a" stroke-opacity="0.68" stroke-width="1.35" />
            <circle cx="0" cy="0" r="3.6" fill="#fffaf0" />
            <!-- 莲瓣金座 -->
            <path d="M -24 32 L 24 32 L 18 42 L -18 42 Z" fill="#2e0c14" stroke="#f5cb6e" stroke-width="1.4" />
            <!-- 珠玉盘长双层流苏 -->
            <path d="M 0 42 L 7 51 L 0 60 L -7 51 Z" fill="#d43028" stroke="#ffe5a3" stroke-width="1.1" />
            <circle cx="0" cy="63" r="2.4" fill="#ffe5a3" />
            <path d="M -5 62 L -8 102 M 0 65 L 0 112 M 5 62 L 8 102" stroke="#d43028" stroke-width="2.2" stroke-linecap="round" />
            <path d="M -5 62 L -7 96 M 0 65 L 0 106 M 5 62 L 7 96" stroke="#f5cb6e" stroke-opacity="0.72" stroke-width="0.9" stroke-linecap="round" />
          </g>
        </g>
      </g>
    </svg>

    <!-- 第3层：单一三段式合批预烘焙精灵画布（所有柔和动态均收敛于此） -->
    <canvas ref="theatreCanvas" class="theatre-canvas"></canvas>

    <!-- 第4层：静态回纹如意角饰与盘长中国结画框（100% 静态零重绘，小窗自动隐藏） -->
    <div class="theatre-frame">
      <svg class="frame-corner top-left" viewBox="0 0 136 136" fill="none">
        <path d="M 4 108 L 4 18 L 18 4 L 108 4" stroke="#f5cb6e" stroke-opacity="0.52" stroke-width="1.5" />
        <path d="M 11 84 L 11 22 L 22 11 L 84 11" stroke="#ffeab8" stroke-opacity="0.3" stroke-width="0.95" />
        <path d="M 18 30 L 48 30 L 48 18 L 38 18 L 38 23 L 43 23 M 30 18 L 30 48 L 18 48 L 18 38 L 23 38 L 23 43" stroke="#f5cb6e" stroke-opacity="0.46" stroke-width="1.1" />
        <g transform="translate(22 22)">
          <circle cx="0" cy="0" r="8.5" stroke="#f5cb6e" stroke-opacity="0.56" stroke-width="1.05" />
          <circle cx="0" cy="-3.3" r="2.2" fill="#e85a4f" />
          <circle cx="3.2" cy="-1" r="2.2" fill="#e85a4f" />
          <circle cx="2" cy="2.7" r="2.2" fill="#e85a4f" />
          <circle cx="-2" cy="2.7" r="2.2" fill="#e85a4f" />
          <circle cx="-3.2" cy="-1" r="2.2" fill="#e85a4f" />
          <circle cx="0" cy="0" r="1.5" fill="#fff2c4" />
        </g>
        <path d="M 74 4 L 78 8 L 74 12 L 70 8 Z M 4 74 L 8 78 L 12 74 L 8 70 Z" fill="#f5cb6e" fill-opacity="0.48" />
      </svg>

      <svg class="frame-corner top-right" viewBox="0 0 136 136" fill="none">
        <path d="M 132 108 L 132 18 L 118 4 L 28 4" stroke="#f5cb6e" stroke-opacity="0.52" stroke-width="1.5" />
        <path d="M 125 84 L 125 22 L 114 11 L 52 11" stroke="#ffeab8" stroke-opacity="0.3" stroke-width="0.95" />
        <path d="M 118 30 L 88 30 L 88 18 L 98 18 L 98 23 L 93 23 M 106 18 L 106 48 L 118 48 L 118 38 L 113 38 L 113 43" stroke="#f5cb6e" stroke-opacity="0.46" stroke-width="1.1" />
        <g transform="translate(114 22)">
          <circle cx="0" cy="0" r="8.5" stroke="#f5cb6e" stroke-opacity="0.56" stroke-width="1.05" />
          <circle cx="0" cy="-3.3" r="2.2" fill="#e85a4f" />
          <circle cx="3.2" cy="-1" r="2.2" fill="#e85a4f" />
          <circle cx="2" cy="2.7" r="2.2" fill="#e85a4f" />
          <circle cx="-2" cy="2.7" r="2.2" fill="#e85a4f" />
          <circle cx="-3.2" cy="-1" r="2.2" fill="#e85a4f" />
          <circle cx="0" cy="0" r="1.5" fill="#fff2c4" />
        </g>
        <path d="M 62 4 L 58 8 L 62 12 L 66 8 Z M 132 74 L 128 78 L 124 74 L 128 70 Z" fill="#f5cb6e" fill-opacity="0.48" />
      </svg>

      <svg class="frame-corner bottom-left" viewBox="0 0 136 136" fill="none">
        <path d="M 4 28 L 4 118 L 18 132 L 108 132" stroke="#f5cb6e" stroke-opacity="0.5" stroke-width="1.5" />
        <path d="M 11 52 L 11 114 L 22 125 L 84 125" stroke="#ffeab8" stroke-opacity="0.28" stroke-width="0.95" />
        <path d="M 18 106 L 48 106 L 48 118 L 38 118 L 38 113 L 43 113 M 30 118 L 30 88 L 18 88 L 18 98 L 23 98 L 23 93" stroke="#f5cb6e" stroke-opacity="0.44" stroke-width="1.1" />
        <g transform="translate(22 114)">
          <circle cx="0" cy="0" r="8.5" stroke="#f5cb6e" stroke-opacity="0.54" stroke-width="1.05" />
          <circle cx="0" cy="-3.3" r="2.2" fill="#e85a4f" />
          <circle cx="3.2" cy="-1" r="2.2" fill="#e85a4f" />
          <circle cx="2" cy="2.7" r="2.2" fill="#e85a4f" />
          <circle cx="-2" cy="2.7" r="2.2" fill="#e85a4f" />
          <circle cx="-3.2" cy="-1" r="2.2" fill="#e85a4f" />
          <circle cx="0" cy="0" r="1.5" fill="#fff2c4" />
        </g>
        <path d="M 74 132 L 78 128 L 74 124 L 70 128 Z M 4 62 L 8 58 L 12 62 L 8 66 Z" fill="#f5cb6e" fill-opacity="0.46" />
      </svg>

      <svg class="frame-corner bottom-right" viewBox="0 0 136 136" fill="none">
        <path d="M 132 28 L 132 118 L 118 132 L 28 132" stroke="#f5cb6e" stroke-opacity="0.5" stroke-width="1.5" />
        <path d="M 125 52 L 125 114 L 114 125 L 52 125" stroke="#ffeab8" stroke-opacity="0.28" stroke-width="0.95" />
        <path d="M 118 106 L 88 106 L 88 118 L 98 118 L 98 113 L 93 113 M 106 118 L 106 88 L 118 88 L 118 98 L 113 98 L 113 93" stroke="#f5cb6e" stroke-opacity="0.44" stroke-width="1.1" />
        <g transform="translate(114 114)">
          <circle cx="0" cy="0" r="8.5" stroke="#f5cb6e" stroke-opacity="0.54" stroke-width="1.05" />
          <circle cx="0" cy="-3.3" r="2.2" fill="#e85a4f" />
          <circle cx="3.2" cy="-1" r="2.2" fill="#e85a4f" />
          <circle cx="2" cy="2.7" r="2.2" fill="#e85a4f" />
          <circle cx="-2" cy="2.7" r="2.2" fill="#e85a4f" />
          <circle cx="-3.2" cy="-1" r="2.2" fill="#e85a4f" />
          <circle cx="0" cy="0" r="1.5" fill="#fff2c4" />
        </g>
        <path d="M 62 132 L 58 128 L 62 124 L 66 128 Z M 132 62 L 128 58 L 124 62 L 128 66 Z" fill="#f5cb6e" fill-opacity="0.46" />
      </svg>

      <div class="frame-divider divider-top"></div>
      <div class="frame-divider divider-bottom"></div>
    </div>

    <!-- 第5层：一次性离屏宣纸纤维微噪点纹理 -->
    <div
      v-if="paperGrainUrl"
      class="xuan-paper-grain"
      :style="{ backgroundImage: `url(${paperGrainUrl})` }"
    ></div>

    <!-- 第6层：柔和宫廷漆墨暗角遮罩 -->
    <div class="theatre-vignette"></div>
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

const uid = `pt-${Math.random().toString(36).slice(2, 9)}`

const SVG_WIDTH = 1920
const SVG_HEIGHT = 1080
const SVG_BLEED = 24
const WATER_HORIZON_SVG_Y = 868

const containerRef = ref<HTMLElement | null>(null)
const theatreCanvas = ref<HTMLCanvasElement | null>(null)
const paperGrainUrl = ref('')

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

// ---------- SVG 几何数据（一次性预计算） ----------
interface OuterPetalDef {
  idx: number
  d: string
  cutoutD: string
  fillId: string
}

interface InnerPetalDef {
  idx: number
  d: string
  fillId: string
}

interface RadialPointDef {
  idx: number
  x: number
  y: number
}

const latticeRays = Array.from({ length: 24 }, (_, i) => {
  const a = (i * 15 - 90) * (Math.PI / 180)
  return {
    idx: i,
    x1: Number((Math.cos(a) * 316).toFixed(1)),
    y1: Number((Math.sin(a) * 316).toFixed(1)),
    x2: Number((Math.cos(a) * 486).toFixed(1)),
    y2: Number((Math.sin(a) * 486).toFixed(1))
  }
})

// 外层 16 瓣如意莲瓣 (r: 232..302) 含镂空月牙/水滴剪纸刻纹
const moonOuterPetals: OuterPetalDef[] = Array.from({ length: 16 }, (_, i) => {
  const aMid = (i * 22.5 - 90) * (Math.PI / 180)
  const span = 9.8 * (Math.PI / 180)
  const aL = aMid - span
  const aR = aMid + span
  const r0 = 232
  const rShoulder = 272
  const rTip = i % 2 === 0 ? 302 : 288

  const d = [
    `M ${(Math.cos(aL) * r0).toFixed(1)} ${(Math.sin(aL) * r0).toFixed(1)}`,
    `Q ${(Math.cos(aL - 0.042) * 254).toFixed(1)} ${(Math.sin(aL - 0.042) * 254).toFixed(1)} ${(Math.cos(aL * 0.999) * rShoulder).toFixed(1)} ${(Math.sin(aL * 0.999) * rShoulder).toFixed(1)}`,
    `Q ${(Math.cos(aMid - 0.11) * (rTip - 6)).toFixed(1)} ${(Math.sin(aMid - 0.11) * (rTip - 6)).toFixed(1)} ${(Math.cos(aMid) * rTip).toFixed(1)} ${(Math.sin(aMid) * rTip).toFixed(1)}`,
    `Q ${(Math.cos(aMid + 0.11) * (rTip - 6)).toFixed(1)} ${(Math.sin(aMid + 0.11) * (rTip - 6)).toFixed(1)} ${(Math.cos(aR * 1.001) * rShoulder).toFixed(1)} ${(Math.sin(aR * 1.001) * rShoulder).toFixed(1)}`,
    `Q ${(Math.cos(aR + 0.042) * 254).toFixed(1)} ${(Math.sin(aR + 0.042) * 254).toFixed(1)} ${(Math.cos(aR) * r0).toFixed(1)} ${(Math.sin(aR) * r0).toFixed(1)}`,
    'Z'
  ].join(' ')

  const cutoutD = [
    `M ${(Math.cos(aMid - 0.055) * 250).toFixed(1)} ${(Math.sin(aMid - 0.055) * 250).toFixed(1)}`,
    `Q ${(Math.cos(aMid - 0.07) * (rTip - 24)).toFixed(1)} ${(Math.sin(aMid - 0.07) * (rTip - 24)).toFixed(1)} ${(Math.cos(aMid) * (rTip - 12)).toFixed(1)} ${(Math.sin(aMid) * (rTip - 12)).toFixed(1)}`,
    `Q ${(Math.cos(aMid + 0.07) * (rTip - 24)).toFixed(1)} ${(Math.sin(aMid + 0.07) * (rTip - 24)).toFixed(1)} ${(Math.cos(aMid + 0.055) * 250).toFixed(1)} ${(Math.sin(aMid + 0.055) * 250).toFixed(1)}`,
    'Z'
  ].join(' ')

  return { idx: i, d, cutoutD, fillId: i % 2 === 0 ? 'petalCinnabar' : 'petalGold' }
})

// 内层 16 瓣错位尖莲瓣 (r: 224..268)
const moonInnerPetals: InnerPetalDef[] = Array.from({ length: 16 }, (_, i) => {
  const aMid = (i * 22.5 + 11.25 - 90) * (Math.PI / 180)
  const span = 8.4 * (Math.PI / 180)
  const r0 = 224
  const rTip = 268
  const d = [
    `M ${(Math.cos(aMid - span) * r0).toFixed(1)} ${(Math.sin(aMid - span) * r0).toFixed(1)}`,
    `Q ${(Math.cos(aMid - span * 0.5) * 248).toFixed(1)} ${(Math.sin(aMid - span * 0.5) * 248).toFixed(1)} ${(Math.cos(aMid) * rTip).toFixed(1)} ${(Math.sin(aMid) * rTip).toFixed(1)}`,
    `Q ${(Math.cos(aMid + span * 0.5) * 248).toFixed(1)} ${(Math.sin(aMid + span * 0.5) * 248).toFixed(1)} ${(Math.cos(aMid + span) * r0).toFixed(1)} ${(Math.sin(aMid + span) * r0).toFixed(1)}`,
    'Z'
  ].join(' ')
  return { idx: i, d, fillId: i % 2 === 0 ? 'petalGold' : 'petalCinnabar' }
})

const moonGoldBeads: RadialPointDef[] = Array.from({ length: 32 }, (_, i) => {
  const a = (i * 11.25 - 90) * (Math.PI / 180)
  return { idx: i, x: Number((Math.cos(a) * 234).toFixed(1)), y: Number((Math.sin(a) * 234).toFixed(1)) }
})

const moonJadeBeads: RadialPointDef[] = Array.from({ length: 16 }, (_, i) => {
  const a = (i * 22.5 + 11.25 - 90) * (Math.PI / 180)
  return { idx: i, x: Number((Math.cos(a) * 246).toFixed(1)), y: Number((Math.sin(a) * 246).toFixed(1)) }
})

const moonSpokes = Array.from({ length: 16 }, (_, i) => {
  const a = (i * 22.5 - 90) * (Math.PI / 180)
  return {
    idx: i,
    x1: Number((Math.cos(a) * 192).toFixed(1)),
    y1: Number((Math.sin(a) * 192).toFixed(1)),
    x2: Number((Math.cos(a) * 210).toFixed(1)),
    y2: Number((Math.sin(a) * 210).toFixed(1))
  }
})

// 月底缘传统海水江崖剪纸波纹花边（在 x≈-24 处微退让主竹筏渔灯倒影）
const moonSeigaihaWaves = [
  { idx: 0, cx: -112, cy: 204, r: 27 },
  { idx: 1, cx: -64, cy: 206, r: 26 },
  { idx: 2, cx: 40, cy: 206, r: 27 },
  { idx: 3, cx: 92, cy: 204, r: 27 },
  { idx: 4, cx: -86, cy: 222, r: 29 },
  { idx: 5, cx: -24, cy: 230, r: 24 },
  { idx: 6, cx: 20, cy: 222, r: 29 },
  { idx: 7, cx: 68, cy: 222, r: 29 }
]

// 月内 10 朵五瓣镂空描金红梅
const moonPlumBlossoms = [
  { idx: 0, x: 180, y: -96, scale: 1.02, rot: 12 },
  { idx: 1, x: 134, y: -72, scale: 1.15, rot: -18 },
  { idx: 2, x: 118, y: -136, scale: 0.88, rot: 32 },
  { idx: 3, x: 72, y: -50, scale: 0.94, rot: 6 },
  { idx: 4, x: 30, y: -78, scale: 0.82, rot: -26 },
  { idx: 5, x: 166, y: -28, scale: 0.86, rot: 45 },
  { idx: 6, x: 76, y: -18, scale: 0.76, rot: -8 },
  { idx: 7, x: 146, y: -112, scale: 0.74, rot: 22 },
  { idx: 8, x: 96, y: -92, scale: 0.78, rot: -14 },
  { idx: 9, x: 196, y: -56, scale: 0.7, rot: 38 }
]

// 七孔长桥复合 evenodd 路径（零 SVG <mask>）
const getBridgeDeckY = (x: number): number => {
  const t = (x - 960) / 628
  return 722 + t * t * 80
}

const bridgeArches = (() => {
  const centers = [466, 616, 780, 960, 1140, 1304, 1454]
  const widths = [46, 52, 58, 66, 58, 52, 46]
  const heights = [36, 48, 64, 78, 64, 48, 36]
  return centers.map((cx, idx) => {
    const hw = widths[idx]
    const h = heights[idx]
    const yBase = 874
    const d = `M ${cx - hw} ${yBase} L ${cx - hw} ${yBase - h * 0.42} A ${hw} ${h * 0.76} 0 0 1 ${cx + hw} ${yBase - h * 0.42} L ${cx + hw} ${yBase} Z`
    const rimD = `M ${cx - hw} ${yBase - 4} L ${cx - hw} ${yBase - h * 0.42} A ${hw} ${h * 0.76} 0 0 1 ${cx + hw} ${yBase - h * 0.42} L ${cx + hw} ${yBase - 4}`
    return { idx, d, rimD }
  })
})()

const bridgeCompoundPath = [
  'M 332 872 L 332 802 Q 640 726 960 722 Q 1280 726 1588 802 L 1588 872 Z',
  ...bridgeArches.map(a => a.d)
].join(' ')

const bridgePosts = Array.from({ length: 17 }, (_, idx) => {
  const x = 352 + idx * 76
  const deckY = getBridgeDeckY(x)
  return { idx, x, yTop: Number((deckY - 22).toFixed(1)), yBot: Number((deckY + 2).toFixed(1)) }
})

const dougongXs = [836, 868, 900, 932, 964, 996, 1028, 1060, 1084]
const canopyDougongXs = Array.from({ length: 24 }, (_, i) => 48 + i * 78)

// 传统海水江崖叠波金纹（7 行）
const lakeWaveRows = Array.from({ length: 7 }, (_, rowIdx) => {
  const y = 884 + rowIdx * 28
  const step = 114 + rowIdx * 22
  const amp = 8 + rowIdx * 1.8
  const segs: string[] = []
  for (let x = -step; x < 2040; x += step) {
    const offset = rowIdx % 2 === 0 ? 0 : step / 2
    segs.push(`M ${x + offset} ${y} Q ${x + offset + step / 2} ${y - amp} ${x + offset + step} ${y}`)
  }
  return { idx: rowIdx, d: segs.join(' '), opacity: Number((0.09 + rowIdx * 0.02).toFixed(3)) }
})

const moonWaterRipples = Array.from({ length: 10 }, (_, idx) => {
  const y = 880 + idx * 17
  const half = Math.max(24, 122 - idx * 8 + (idx % 2 === 0 ? 12 : -8))
  return {
    idx,
    x1: 960 - half,
    x2: 960 + half,
    y,
    opacity: Number((0.46 - idx * 0.034).toFixed(3)),
    width: Number((2.3 - idx * 0.1).toFixed(2))
  }
})

// 9 盏镂空荷花祈福河灯 (x: 455..1465)
const riverLanterns = [
  { idx: 0, x: 455, y: 924, scale: 0.86 },
  { idx: 1, x: 566, y: 984, scale: 0.94 },
  { idx: 2, x: 668, y: 1012, scale: 0.88 },
  { idx: 3, x: 848, y: 944, scale: 0.92 },
  { idx: 4, x: 968, y: 1004, scale: 1.06 },
  { idx: 5, x: 1094, y: 946, scale: 0.9 },
  { idx: 6, x: 1218, y: 992, scale: 0.96 },
  { idx: 7, x: 1344, y: 938, scale: 0.88 },
  { idx: 8, x: 1465, y: 974, scale: 0.9 }
]

const canopyTassels = Array.from({ length: 19 }, (_, idx) => {
  const x = 96 + idx * 96
  const wave = Math.sin(idx * 0.92) * 10 + (idx % 2 === 0 ? 6 : 0)
  const y1 = 44 + wave * 0.6
  return { idx, x, y1: Number(y1.toFixed(1)), y2: Number((y1 + 22 + (idx % 3) * 6).toFixed(1)) }
})

const cornerPlumsLeft = [
  { x: 154, y: 130, s: 1.1 },
  { x: 244, y: 166, s: 1.25 },
  { x: 320, y: 170, s: 0.95 },
  { x: 248, y: 238, s: 1.0 }
]

const cornerPlumsRight = cornerPlumsLeft.map(p => ({ x: 1920 - p.x, y: p.y, s: p.s }))

const peonyOuter = Array.from({ length: 8 }, (_, idx) => {
  const a = (idx * 45) * (Math.PI / 180)
  return { idx, x: Number((Math.cos(a) * 18).toFixed(1)), y: Number((Math.sin(a) * 18).toFixed(1)) }
})

const peonyInner = Array.from({ length: 6 }, (_, idx) => {
  const a = (idx * 60 + 18) * (Math.PI / 180)
  return { idx, x: Number((Math.cos(a) * 10).toFixed(1)), y: Number((Math.sin(a) * 10).toFixed(1)) }
})

interface PalaceLanternDef {
  id: string
  x: number
  y: number
  scale: number
  kind: 'hanging' | 'post'
  cordTopY: number
}

const palaceLanterns: PalaceLanternDef[] = [
  { id: 'main-l', x: 238, y: 294, scale: 1.0, kind: 'hanging', cordTopY: 42 },
  { id: 'main-r', x: 1682, y: 294, scale: 1.0, kind: 'hanging', cordTopY: 42 },
  { id: 'sub-l', x: 434, y: 198, scale: 0.72, kind: 'hanging', cordTopY: 40 },
  { id: 'sub-r', x: 1486, y: 198, scale: 0.72, kind: 'hanging', cordTopY: 40 },
  { id: 'shore-l', x: 216, y: 762, scale: 0.78, kind: 'post', cordTopY: 762 },
  { id: 'shore-r', x: 1704, y: 762, scale: 0.78, kind: 'post', cordTopY: 762 }
]

// ---------- 25 处像素锁定光晕锚点 ----------
interface LightAnchor {
  x: number
  y: number
  parallax: number
  haloRadius: number
  coreRadius: number
  reflectsOnWater: boolean
  compactKeep: boolean
  kind: 'lantern' | 'window'
  phase: number
  f1: number
  f2: number
  f3: number
}

const buildLightAnchors = (): LightAnchor[] => {
  const rng = createRng(824193)
  const make = (
    x: number,
    y: number,
    parallax: number,
    haloRadius: number,
    coreRadius: number,
    reflectsOnWater: boolean,
    compactKeep: boolean,
    kind: 'lantern' | 'window'
  ): LightAnchor => ({
    x,
    y,
    parallax,
    haloRadius,
    coreRadius,
    reflectsOnWater,
    compactKeep,
    kind,
    phase: rng() * Math.PI * 2,
    f1: 1.9 + rng() * 1.4,
    f2: 4.6 + rng() * 2.5,
    f3: 9.8 + rng() * 3.8
  })

  return [
    // 6 盏宫廷龙头宫灯 (0.50)
    make(238, 294, 0.5, 206, 66, true, true, 'lantern'),
    make(1682, 294, 0.5, 206, 66, true, true, 'lantern'),
    make(434, 198, 0.5, 138, 44, false, true, 'lantern'),
    make(1486, 198, 0.5, 138, 44, false, true, 'lantern'),
    make(216, 762, 0.5, 158, 50, true, true, 'lantern'),
    make(1704, 762, 0.5, 158, 50, true, true, 'lantern'),
    // 4 扇左塔窗 (x=344, 0.20)
    make(344, 674, 0.2, 62, 20, false, false, 'window'),
    make(344, 602, 0.2, 54, 18, false, false, 'window'),
    make(344, 534, 0.2, 46, 15, false, false, 'window'),
    make(344, 472, 0.2, 40, 13, false, false, 'window'),
    // 2 扇右阁窗 (x=1576, 0.20)
    make(1554, 662, 0.2, 56, 18, false, false, 'window'),
    make(1598, 662, 0.2, 56, 18, false, false, 'window'),
    // 湖心大戏楼屏风 & 下檐双灯 (0.20)
    make(960, 684, 0.2, 124, 50, false, true, 'window'),
    make(794, 658, 0.2, 86, 28, true, false, 'lantern'),
    make(1126, 658, 0.2, 86, 28, true, false, 'lantern'),
    // 圆月桂林漓江三叶竹筏渔灯像素锁定锚点 (0.20)
    make(936, 434, 0.2, 48, 18, false, false, 'lantern'),
    make(1066, 397, 0.2, 24, 9, false, false, 'lantern'),
    make(986, 386, 0.2, 18, 7, false, false, 'lantern'),
    // 鎏金画舫舱窗与船头灯 (0.20)
    make(696, 914, 0.2, 70, 24, false, false, 'window'),
    make(778, 916, 0.2, 56, 20, false, false, 'lantern'),
    // 9 盏荷花河灯 (0.20)
    ...riverLanterns.map((rl, idx) =>
      make(rl.x, rl.y - 6, 0.2, 48, 18, false, idx === 3 || idx === 5, 'lantern')
    )
  ]
}

const LIGHT_ANCHORS = buildLightAnchors()

// ---------- Canvas 三段式合批引擎（实例作用域、零逐帧分配、零 save/restore） ----------
interface ViewportMetrics {
  width: number
  height: number
  dpr: number
  isCompact: boolean
}

interface FloatingParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  rot: number
  rotSpeed: number
  tumblePhase: number
  tumbleSpeed: number
  swayPhase: number
  swayFreq: number
  life: number
  maxLife: number
  kind: 'plum' | 'petal' | 'paper' | 'goldleaf' | 'sparkle'
}

interface Butterfly {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  wingPhase: number
  wingSpeed: number
  swayPhase: number
  swayFreq: number
  heading: number
}

interface SkyLantern {
  x: number
  y: number
  vy: number
  scale: number
  alpha: number
  swayPhase: number
  swaySpeed: number
  swayAmp: number
  tiltAmp: number
}

interface TrailPoint {
  x: number
  y: number
}

interface DreamWisp {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  phase: number
  pulseSpeed: number
  head: number
  count: number
  trail: TrailPoint[]
}

const WISP_TRAIL_LENGTH = 10

const metrics: ViewportMetrics = {
  width: 1280,
  height: 800,
  dpr: 1,
  isCompact: false
}

// 复用投影缓冲对象，消除逐帧分配
const proj = { x: 0, y: 0, scale: 1 }
const projWater = { x: 0, y: 0, scale: 1 }

let mainCtx: CanvasRenderingContext2D | null = null
let mistVeilCanvas: HTMLCanvasElement | null = null
let haloSprites: HTMLCanvasElement[] = []
let petalSprites: HTMLCanvasElement[] = []
let butterflySprite: HTMLCanvasElement | null = null
let sparkleSprites: HTMLCanvasElement[] = []
let beamSprites: HTMLCanvasElement[] = []
let skyLanternSprite: HTMLCanvasElement | null = null

let particles: FloatingParticle[] = []
let butterflies: Butterfly[] = []
let wisps: DreamWisp[] = []
let skyLanterns: SkyLantern[] = []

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
let mistRebuildTimer: number | null = null
let reducedMotionMedia: MediaQueryList | null = null
let isDisposed = false

const releaseCanvas = (canvas: HTMLCanvasElement | null) => {
  if (!canvas) return
  canvas.width = 0
  canvas.height = 0
}

const buildXuanPaperGrainDataUrl = (): string => {
  const size = 128
  const offscreen = document.createElement('canvas')
  offscreen.width = size
  offscreen.height = size
  const ctx = offscreen.getContext('2d')
  if (!ctx) return ''

  const img = ctx.createImageData(size, size)
  const data = img.data
  const rng = createRng(912743)
  for (let i = 0; i < data.length; i += 4) {
    const v = 132 + Math.floor((rng() - 0.5) * 68)
    data[i] = Math.min(255, v + 8)
    data[i + 1] = v
    data[i + 2] = Math.max(0, v - 12)
    data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)

  ctx.strokeStyle = 'rgba(255, 240, 210, 0.28)'
  ctx.lineWidth = 0.7
  for (let i = 0; i < 24; i++) {
    const sx = rng() * size
    const sy = rng() * size
    const len = 8 + rng() * 18
    const ang = rng() * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(sx, sy)
    ctx.quadraticCurveTo(
      sx + Math.cos(ang + 0.3) * len * 0.5,
      sy + Math.sin(ang + 0.3) * len * 0.5,
      sx + Math.cos(ang) * len,
      sy + Math.sin(ang) * len
    )
    ctx.stroke()
  }

  const url = offscreen.toDataURL('image/png')
  releaseCanvas(offscreen)
  return url
}

// 挂载时一次性烘焙全部离屏精灵
const buildSpriteAtlas = () => {
  haloSprites.forEach(releaseCanvas)
  petalSprites.forEach(releaseCanvas)
  sparkleSprites.forEach(releaseCanvas)
  beamSprites.forEach(releaseCanvas)
  releaseCanvas(butterflySprite)
  releaseCanvas(skyLanternSprite)

  // 0: 宫灯暖金, 1: 朱砂余辉, 2: 宣纸亮芯, 3: 月幕绯红, 4: 青绿山岚
  const haloPalette: ReadonlyArray<readonly [number, number, number]> = [
    [255, 208, 108],
    [232, 82, 56],
    [255, 249, 224],
    [198, 48, 60],
    [54, 174, 166]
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
      grad.addColorStop(0, `rgba(${Math.min(255, r + 32)}, ${Math.min(255, g + 32)}, ${Math.min(255, b + 32)}, 0.96)`)
      grad.addColorStop(0.24, `rgba(${r}, ${g}, ${b}, 0.58)`)
      grad.addColorStop(0.52, `rgba(${r}, ${g}, ${b}, 0.18)`)
      grad.addColorStop(0.8, `rgba(${r}, ${g}, ${b}, 0.04)`)
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, size, size)
    }
    return c
  })

  // 4 张 36x36 剪纸粒子精灵：0 镂空五瓣小红梅, 1 描金朱砂梅瓣, 2 暖玉宣纸瓣, 3 鎏金箔菱片
  petalSprites = [0, 1, 2, 3].map(variant => {
    const size = 36
    const half = size / 2
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (ctx) {
      ctx.translate(half, half)
      if (variant === 0) {
        ctx.fillStyle = '#d6322c'
        ctx.strokeStyle = 'rgba(255, 228, 156, 0.82)'
        ctx.lineWidth = 1.1
        for (let k = 0; k < 5; k++) {
          const ang = (k * 72 - 90) * (Math.PI / 180)
          ctx.beginPath()
          ctx.arc(Math.cos(ang) * 7.5, Math.sin(ang) * 7.5, 5.4, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        }
        ctx.fillStyle = '#fff2c2'
        ctx.beginPath()
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2)
        ctx.fill()
      } else if (variant === 1) {
        const g = ctx.createRadialGradient(-2, -2, 1, 0, 0, 13)
        g.addColorStop(0, '#ff8e7e')
        g.addColorStop(0.55, '#d63a34')
        g.addColorStop(1, '#7c181e')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(0, -12)
        ctx.bezierCurveTo(11, -9, 13, 4, 0, 12)
        ctx.bezierCurveTo(-13, 4, -11, -9, 0, -12)
        ctx.closePath()
        ctx.fill()
        ctx.strokeStyle = 'rgba(255, 228, 156, 0.78)'
        ctx.lineWidth = 1.2
        ctx.stroke()
      } else if (variant === 2) {
        const g = ctx.createLinearGradient(-11, -9, 11, 9)
        g.addColorStop(0, '#fffaf0')
        g.addColorStop(0.58, '#f7e0b4')
        g.addColorStop(1, '#e6b072')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(0, -10)
        ctx.quadraticCurveTo(13, -5, 9, 10)
        ctx.quadraticCurveTo(0, 5, -9, 10)
        ctx.quadraticCurveTo(-13, -5, 0, -10)
        ctx.closePath()
        ctx.fill()
        ctx.strokeStyle = 'rgba(204, 78, 62, 0.42)'
        ctx.lineWidth = 1
        ctx.stroke()
      } else {
        const g = ctx.createLinearGradient(-9, -9, 9, 9)
        g.addColorStop(0, '#fff8da')
        g.addColorStop(0.5, '#f5cb6e')
        g.addColorStop(1, '#a96c20')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(0, -12)
        ctx.lineTo(10, 0)
        ctx.lineTo(0, 12)
        ctx.lineTo(-10, 0)
        ctx.closePath()
        ctx.fill()
      }
    }
    return c
  })

  // 描金朱砂剪纸金蝶 (44x36)
  const bw = 44
  const bh = 36
  const bc = document.createElement('canvas')
  bc.width = bw
  bc.height = bh
  const bctx = bc.getContext('2d')
  if (bctx) {
    bctx.translate(bw / 2, bh / 2)
    const wingGrad = bctx.createRadialGradient(0, -2, 2, 0, 0, 20)
    wingGrad.addColorStop(0, '#fff2c2')
    wingGrad.addColorStop(0.45, '#f5cb6e')
    wingGrad.addColorStop(0.84, '#d94538')
    wingGrad.addColorStop(1, '#7c1820')

    bctx.fillStyle = wingGrad
    bctx.strokeStyle = '#ffeab8'
    bctx.lineWidth = 1.1

    // 左/右对称蝶翼
    bctx.beginPath()
    bctx.moveTo(0, -2)
    bctx.bezierCurveTo(-10, -18, -22, -16, -18, 0)
    bctx.bezierCurveTo(-16, 4, -8, 4, -4, 4)
    bctx.bezierCurveTo(-14, 6, -14, 15, -4, 14)
    bctx.bezierCurveTo(-1, 12, 0, 8, 0, 4)
    bctx.bezierCurveTo(0, 8, 1, 12, 4, 14)
    bctx.bezierCurveTo(14, 15, 14, 6, 4, 4)
    bctx.bezierCurveTo(8, 4, 16, 4, 18, 0)
    bctx.bezierCurveTo(22, -16, 10, -18, 0, -2)
    bctx.closePath()
    bctx.fill()
    bctx.stroke()

    // 镂空蝶翼点翠珠眼与身躯
    bctx.fillStyle = '#26f0c8'
    bctx.beginPath()
    bctx.arc(-11, -5, 2.2, 0, Math.PI * 2)
    bctx.arc(11, -5, 2.2, 0, Math.PI * 2)
    bctx.fill()

    bctx.strokeStyle = '#2a0c14'
    bctx.lineWidth = 1.8
    bctx.beginPath()
    bctx.moveTo(0, -7)
    bctx.lineTo(0, 8)
    bctx.stroke()
  }
  butterflySprite = bc

  // 2 款四芒鎏金/月白星芒精灵
  const sparkleConfigs: ReadonlyArray<readonly [number, number, number]> = [
    [245, 206, 118],
    [255, 245, 222]
  ]
  sparkleSprites = sparkleConfigs.map(([r, g, b]) => {
    const size = 48
    const half = size / 2
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (ctx) {
      const glow = ctx.createRadialGradient(half, half, 0, half, half, half * 0.56)
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.96)')
      glow.addColorStop(0.24, `rgba(${r}, ${g}, ${b}, 0.74)`)
      glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, size, size)

      const hGrad = ctx.createLinearGradient(0, half, size, half)
      hGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
      hGrad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.46)`)
      hGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)')
      hGrad.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.46)`)
      hGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = hGrad
      ctx.fillRect(0, half - 0.9, size, 1.8)

      const vGrad = ctx.createLinearGradient(half, 0, half, size)
      vGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
      vGrad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.44)`)
      vGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)')
      vGrad.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.44)`)
      vGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = vGrad
      ctx.fillRect(half - 0.9, 0, 1.8, size)
    }
    return c
  })

  // 2 款柔和羽化体积光锥
  const beamPalette: ReadonlyArray<readonly [number, number, number]> = [
    [255, 214, 126],
    [226, 88, 66]
  ]
  beamSprites = beamPalette.map(([r, g, b]) => {
    const sw = 160
    const sh = 340
    const c = document.createElement('canvas')
    c.width = sw
    c.height = sh
    const ctx = c.getContext('2d')
    if (ctx) {
      const vGrad = ctx.createLinearGradient(0, 0, 0, sh)
      vGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.62)`)
      vGrad.addColorStop(0.32, `rgba(${r}, ${g}, ${b}, 0.3)`)
      vGrad.addColorStop(0.72, `rgba(${r}, ${g}, ${b}, 0.08)`)
      vGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)

      ctx.beginPath()
      ctx.moveTo(sw * 0.32, 0)
      ctx.lineTo(sw * 0.68, 0)
      ctx.lineTo(sw * 0.98, sh)
      ctx.lineTo(sw * 0.02, sh)
      ctx.closePath()
      ctx.fillStyle = vGrad
      ctx.fill()

      ctx.globalCompositeOperation = 'destination-in'
      const hMask = ctx.createLinearGradient(0, 0, sw, 0)
      hMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
      hMask.addColorStop(0.24, 'rgba(0, 0, 0, 0.72)')
      hMask.addColorStop(0.5, 'rgba(0, 0, 0, 1)')
      hMask.addColorStop(0.76, 'rgba(0, 0, 0, 0.72)')
      hMask.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = hMask
      ctx.fillRect(0, 0, sw, sh)
    }
    return c
  })

  // 孔明祈福天灯精灵 (40x52)
  const lw = 40
  const lh = 52
  const lc = document.createElement('canvas')
  lc.width = lw
  lc.height = lh
  const lctx = lc.getContext('2d')
  if (lctx) {
    const bodyGrad = lctx.createRadialGradient(20, 32, 2, 20, 26, 22)
    bodyGrad.addColorStop(0, '#fff9de')
    bodyGrad.addColorStop(0.38, '#ffd26e')
    bodyGrad.addColorStop(0.76, '#e25638')
    bodyGrad.addColorStop(1, '#8f1f1e')

    lctx.fillStyle = bodyGrad
    lctx.beginPath()
    lctx.moveTo(10, 10)
    lctx.quadraticCurveTo(20, 5, 30, 10)
    lctx.lineTo(28, 36)
    lctx.quadraticCurveTo(20, 41, 12, 36)
    lctx.closePath()
    lctx.fill()

    lctx.strokeStyle = 'rgba(255, 228, 156, 0.78)'
    lctx.lineWidth = 1.15
    lctx.stroke()

    lctx.strokeStyle = 'rgba(92, 24, 18, 0.8)'
    lctx.lineWidth = 1.2
    lctx.beginPath()
    lctx.ellipse(20, 36.5, 8, 2.5, 0, 0, Math.PI * 2)
    lctx.stroke()

    lctx.fillStyle = '#fffaf0'
    lctx.beginPath()
    lctx.arc(20, 35, 2.4, 0, Math.PI * 2)
    lctx.fill()
  }
  skyLanternSprite = lc
}

const paintMistPuff = (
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
  grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${alpha * 0.42})`)
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

const buildMistVeilBuffer = () => {
  const vw = Math.max(180, Math.min(620, Math.round(metrics.width * 0.3)))
  const vh = Math.max(120, Math.min(360, Math.round(metrics.height * 0.3)))

  if (!mistVeilCanvas) mistVeilCanvas = document.createElement('canvas')
  mistVeilCanvas.width = vw
  mistVeilCanvas.height = vh
  const ctx = mistVeilCanvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, vw, vh)
  paintMistPuff(ctx, vw * 0.16, vh * 0.68, vw * 0.26, vh * 0.22, 42, 134, 134, 0.22)
  paintMistPuff(ctx, vw * 0.38, vh * 0.62, vw * 0.24, vh * 0.18, 232, 162, 92, 0.16)
  paintMistPuff(ctx, vw * 0.64, vh * 0.72, vw * 0.26, vh * 0.22, 198, 60, 72, 0.16)
  paintMistPuff(ctx, vw * 0.84, vh * 0.66, vw * 0.24, vh * 0.2, 46, 138, 138, 0.2)
  paintMistPuff(ctx, vw * 0.5, vh * 0.38, vw * 0.28, vh * 0.22, 240, 184, 108, 0.14)
}

const respawnParticle = (p: FloatingParticle, randomY: boolean) => {
  const roll = Math.random()
  const kind: FloatingParticle['kind'] =
    roll < 0.2 ? 'plum' : roll < 0.52 ? 'petal' : roll < 0.7 ? 'paper' : roll < 0.86 ? 'goldleaf' : 'sparkle'
  p.kind = kind
  p.life = 0
  p.rot = Math.random() * Math.PI * 2
  p.tumblePhase = Math.random() * Math.PI * 2
  p.swayPhase = Math.random() * Math.PI * 2
  p.swayFreq = 0.7 + Math.random() * 1.1

  if (kind === 'sparkle') {
    p.x = Math.random() * metrics.width
    p.y = Math.random() * metrics.height * 0.86
    p.vx = (Math.random() - 0.5) * 6
    p.vy = -(4 + Math.random() * 8)
    p.size = 9 + Math.random() * 9
    p.alpha = 0.55 + Math.random() * 0.4
    p.rotSpeed = 0
    p.tumbleSpeed = 0
    p.maxLife = 2.8 + Math.random() * 2.4
    if (randomY) p.life = Math.random() * p.maxLife
  } else if (kind === 'plum') {
    p.x = Math.random() * metrics.width
    p.y = randomY ? Math.random() * metrics.height : -28 - Math.random() * 70
    p.vx = -8 + Math.random() * 20
    p.vy = 18 + Math.random() * 22
    p.size = 13 + Math.random() * 9
    p.alpha = 0.66 + Math.random() * 0.3
    p.rotSpeed = (Math.random() - 0.5) * 1.1
    p.tumbleSpeed = 1.1 + Math.random() * 1.3
    p.maxLife = 14 + Math.random() * 8
  } else if (kind === 'goldleaf') {
    p.x = Math.random() * metrics.width
    p.y = randomY ? Math.random() * metrics.height : -24 - Math.random() * 60
    p.vx = -6 + Math.random() * 16
    p.vy = 18 + Math.random() * 22
    p.size = 8 + Math.random() * 7
    p.alpha = 0.54 + Math.random() * 0.38
    p.rotSpeed = (Math.random() - 0.5) * 1.6
    p.tumbleSpeed = 1.8 + Math.random() * 1.8
    p.maxLife = 12 + Math.random() * 8
  } else if (kind === 'petal') {
    p.x = Math.random() * metrics.width
    p.y = randomY ? Math.random() * metrics.height : -28 - Math.random() * 80
    p.vx = -10 + Math.random() * 24
    p.vy = 20 + Math.random() * 26
    p.size = 11 + Math.random() * 9
    p.alpha = 0.6 + Math.random() * 0.34
    p.rotSpeed = (Math.random() - 0.5) * 1.2
    p.tumbleSpeed = 1.2 + Math.random() * 1.6
    p.maxLife = 14 + Math.random() * 8
  } else {
    p.x = Math.random() * metrics.width
    p.y = randomY ? Math.random() * metrics.height : -26 - Math.random() * 70
    p.vx = -8 + Math.random() * 20
    p.vy = 16 + Math.random() * 20
    p.size = 10 + Math.random() * 8
    p.alpha = 0.46 + Math.random() * 0.34
    p.rotSpeed = (Math.random() - 0.5) * 1.0
    p.tumbleSpeed = 1.0 + Math.random() * 1.4
    p.maxLife = 14 + Math.random() * 8
  }
}

const initParticlePools = () => {
  const particleCount = metrics.isCompact ? 30 : 72
  particles = Array.from({ length: particleCount }, () => {
    const p: FloatingParticle = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 20,
      size: 12,
      alpha: 0.6,
      rot: 0,
      rotSpeed: 0.5,
      tumblePhase: 0,
      tumbleSpeed: 1,
      swayPhase: 0,
      swayFreq: 1,
      life: 0,
      maxLife: 12,
      kind: 'petal'
    }
    respawnParticle(p, true)
    return p
  })

  // 振翅飘飞的剪纸金蝶对象池
  const butterflyCount = metrics.isCompact ? 2 : 5
  const brng = createRng(741852)
  butterflies = Array.from({ length: butterflyCount }, (_, i) => {
    const fromLeft = i % 2 === 0
    const vx = (fromLeft ? 1 : -1) * (18 + brng() * 16)
    const vy = -6 + (brng() - 0.5) * 14
    return {
      x: metrics.width * (0.14 + brng() * 0.72),
      y: metrics.height * (0.24 + brng() * 0.54),
      vx,
      vy,
      size: 20 + brng() * 12,
      alpha: 0.72 + brng() * 0.24,
      wingPhase: brng() * Math.PI * 2,
      wingSpeed: 7.5 + brng() * 3.5,
      swayPhase: brng() * Math.PI * 2,
      swayFreq: 1.2 + brng() * 0.9,
      heading: Math.atan2(vy, vx) * 0.25 + (fromLeft ? 0.18 : -0.18)
    }
  })

  const wispCount = metrics.isCompact ? 4 : 8
  const rng = createRng(519204)
  wisps = Array.from({ length: wispCount }, (_, i) => {
    const fromLeft = i % 2 === 0
    const startX = metrics.width * (fromLeft ? 0.08 + rng() * 0.32 : 0.6 + rng() * 0.32)
    const startY = metrics.height * (0.28 + rng() * 0.54)
    const speed = 15 + rng() * 16
    const dir = fromLeft ? 1 : -1
    const trail: TrailPoint[] = Array.from({ length: WISP_TRAIL_LENGTH }, () => ({ x: startX, y: startY }))
    return {
      x: startX,
      y: startY,
      vx: dir * speed * (0.75 + rng() * 0.35),
      vy: -speed * (0.2 + rng() * 0.28),
      size: 4.5 + rng() * 3.0,
      phase: rng() * Math.PI * 2,
      pulseSpeed: 1.7 + rng() * 1.5,
      head: 0,
      count: 1,
      trail
    }
  })

  const lanternCount = metrics.isCompact ? 3 : 8
  const lrng = createRng(604917)
  skyLanterns = Array.from({ length: lanternCount }, (_, i) => ({
    x: metrics.width * (0.16 + ((i + lrng() * 0.7) / lanternCount) * 0.68),
    y: metrics.height * (0.14 + lrng() * 0.68),
    vy: 10 + lrng() * 14,
    scale: 0.48 + lrng() * 0.44,
    alpha: 0.56 + lrng() * 0.34,
    swayPhase: lrng() * Math.PI * 2,
    swaySpeed: 0.65 + lrng() * 0.55,
    swayAmp: 8 + lrng() * 12,
    tiltAmp: 0.04 + lrng() * 0.05
  }))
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

const syncCanvasSize = (rebuildMistNow = false) => {
  const el = containerRef.value
  const canvas = theatreCanvas.value
  if (!el || !canvas) return

  const rect = el.getBoundingClientRect()
  const w = Math.max(160, Math.round(rect.width))
  const h = Math.max(120, Math.round(rect.height))

  // DPR 封顶 1.5 且总像素面积封顶 1920*1080（高分屏降低约 44% GPU 填充率）
  const rawDpr = Math.min(window.devicePixelRatio || 1, 1.5)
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
    initParticlePools()
  }

  if (rebuildMistNow) {
    buildMistVeilBuffer()
  } else {
    if (mistRebuildTimer !== null) {
      window.clearTimeout(mistRebuildTimer)
    }
    mistRebuildTimer = window.setTimeout(() => {
      mistRebuildTimer = null
      if (!isDisposed) {
        buildMistVeilBuffer()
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

  // 重置矩阵并清屏
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
  ctx.clearRect(0, 0, w, h)

  const targetMotion = playerStore.isPlaying ? 1.18 : 0.76
  if (dt > 0) {
    currentMotionFactor += (targetMotion - currentMotionFactor) * Math.min(1, dt * 2.4)
  }

  // 更新天灯状态（避免后续多处重复计算）
  for (let i = 0; i < skyLanterns.length; i++) {
    const sl = skyLanterns[i]
    if (dt > 0) {
      sl.swayPhase += dt * sl.swaySpeed
      sl.y -= sl.vy * dt * currentMotionFactor
      if (sl.y < -68) {
        sl.y = h * (0.76 + Math.random() * 0.14)
        sl.x = w * (0.16 + Math.random() * 0.68)
      }
    }
  }

  // 更新粒子状态
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]
    if (dt > 0) {
      p.life += dt
      p.swayPhase += dt * p.swayFreq
      p.tumblePhase += dt * p.tumbleSpeed
      p.x += (p.vx + Math.sin(p.swayPhase) * (p.kind === 'sparkle' ? 6 : 22)) * dt * currentMotionFactor
      p.y += p.vy * dt * currentMotionFactor
      p.rot += p.rotSpeed * dt * currentMotionFactor

      if (p.life >= p.maxLife || p.y > h + 40 || p.y < -96 || p.x < -60 || p.x > w + 60) {
        respawnParticle(p, false)
      }
    }
  }

  // ================= Pass 1 (screen)：双层低分辨率水墨青金云雾 =================
  if (mistVeilCanvas) {
    ctx.globalCompositeOperation = 'screen'
    const drift1 = Math.sin(timeSec * 0.13) * 34 + currentPx * 0.18
    ctx.globalAlpha = 0.26 + Math.sin(timeSec * 0.2) * 0.05
    ctx.drawImage(mistVeilCanvas, -42 + drift1, h * 0.14, w + 84, h * 0.88)

    const drift2 = Math.cos(timeSec * 0.1 + 1.4) * 46 + currentPx * 0.34
    ctx.globalAlpha = 0.2 + Math.cos(timeSec * 0.18) * 0.04
    ctx.drawImage(mistVeilCanvas, -52 + drift2, h * 0.28, w + 104, h * 0.76)
  }

  // ================= Pass 2 (lighter)：全部光束、月晕、烛光倒影、天灯外晕、星芒与流萤 =================
  ctx.globalCompositeOperation = 'lighter'
  projectSvgPointInto(960, 310, 0.2, proj)
  const mScale = proj.scale
  const moonBreath = 0.92 + Math.sin(timeSec * 0.65) * 0.08

  // 体积月光光束（矩阵直接写入，零 save/restore）
  if (!metrics.isCompact && beamSprites.length === 2) {
    for (let i = 0; i < 3; i++) {
      const angle = i === 0 ? -0.25 : i === 2 ? 0.25 : 0
      const bx = i === 0 ? proj.x - 48 * mScale : i === 2 ? proj.x + 48 * mScale : proj.x
      const by = i === 1 ? proj.y + 18 * mScale : proj.y + 30 * mScale
      const bw = (i === 1 ? 320 : 260) * mScale
      const bh = (i === 1 ? 760 : 720) * mScale
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      ctx.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, bx * dpr, by * dpr)
      ctx.globalAlpha =
        i === 0
          ? 0.12 + Math.sin(timeSec * 0.38) * 0.025
          : i === 2
            ? 0.12 + Math.sin(timeSec * 0.4 + 2.0) * 0.025
            : 0.11 + Math.cos(timeSec * 0.34 + 0.9) * 0.02
      ctx.drawImage(beamSprites[i === 1 ? 1 : 0], -bw / 2, 0, bw, bh)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // 月晕与荷塘月影光池
  projectSvgPointInto(960, WATER_HORIZON_SVG_Y, 0.2, projWater)
  if (haloSprites.length >= 5) {
    const moonR = 308 * mScale * moonBreath
    ctx.globalAlpha = 0.2 * moonBreath
    ctx.drawImage(haloSprites[0], proj.x - moonR, proj.y - moonR, moonR * 2, moonR * 2)

    ctx.globalAlpha = 0.3 + Math.sin(timeSec * 0.48) * 0.05
    ctx.drawImage(haloSprites[0], projWater.x - 250 * mScale, projWater.y - 12 * mScale, 500 * mScale, 158 * mScale)
    ctx.globalAlpha = 0.18 + Math.cos(timeSec * 0.42) * 0.03
    ctx.drawImage(haloSprites[3], projWater.x - 178 * mScale, projWater.y - 8 * mScale, 356 * mScale, 120 * mScale)
    ctx.globalAlpha = 0.24 + Math.sin(timeSec * 0.56) * 0.04
    ctx.drawImage(haloSprites[2], projWater.x - 96 * mScale, projWater.y - 6 * mScale, 192 * mScale, 78 * mScale)
  }

  // 全部 25 处烛光锚点与水面波纹倒影
  projectSvgPointInto(960, WATER_HORIZON_SVG_Y, 0.5, projWater)
  const horizonMidY = projWater.y
  for (let i = 0; i < LIGHT_ANCHORS.length; i++) {
    const a = LIGHT_ANCHORS[i]
    if (metrics.isCompact && !a.compactKeep) continue

    const flicker =
      1 +
      0.065 * Math.sin(timeSec * a.f1 + a.phase) +
      0.035 * Math.sin(timeSec * a.f2 + a.phase * 1.5) +
      0.02 * Math.sin(timeSec * a.f3 + a.phase * 0.7)
    projectSvgPointInto(a.x, a.y, a.parallax, proj)

    if (a.reflectsOnWater && haloSprites[1]) {
      const distBelow = Math.max(18, (horizonMidY - proj.y) * 0.44)
      const ry = horizonMidY + distBelow * 0.36
      const rw = (a.haloRadius * 0.85 + Math.sin(timeSec * 2.2 + a.phase) * 14) * proj.scale * flicker
      const rh = (96 + distBelow * 0.55) * proj.scale
      ctx.globalAlpha = 0.16 * flicker
      ctx.drawImage(haloSprites[1], proj.x - rw / 2, ry - rh * 0.28, rw, rh)
      const rwCore = rw * 0.46
      ctx.globalAlpha = 0.18 * flicker
      ctx.drawImage(haloSprites[0], proj.x - rwCore / 2, ry - rh * 0.18, rwCore, rh * 0.65)
    }

    const outerR = a.haloRadius * proj.scale * flicker
    ctx.globalAlpha = (a.kind === 'lantern' ? 0.26 : 0.2) * flicker
    ctx.drawImage(haloSprites[1], proj.x - outerR, proj.y - outerR, outerR * 2, outerR * 2)

    const innerR = a.coreRadius * proj.scale * flicker
    ctx.globalAlpha = (a.kind === 'lantern' ? 0.48 : 0.36) * flicker
    ctx.drawImage(haloSprites[0], proj.x - innerR, proj.y - innerR, innerR * 2, innerR * 2)
  }

  // 孔明祈福天灯暖金外晕
  if (haloSprites[0]) {
    for (let i = 0; i < skyLanterns.length; i++) {
      const sl = skyLanterns[i]
      const fadeTop = sl.y < h * 0.14 ? Math.max(0, (sl.y + 68) / (h * 0.14 + 68)) : 1
      const fadeBot = sl.y > h * 0.72 ? Math.max(0, (h * 0.92 - sl.y) / (h * 0.2)) : 1
      const finalAlpha = sl.alpha * fadeTop * fadeBot
      if (finalAlpha <= 0.02) continue

      const drawX = sl.x + Math.sin(sl.swayPhase) * sl.swayAmp + currentPx * 0.28
      const drawY = sl.y + currentPy * 0.28
      const haloR = 38 * sl.scale
      ctx.globalAlpha = finalAlpha * 0.36
      ctx.drawImage(haloSprites[0], drawX - haloR, drawY - haloR, haloR * 2, haloR * 2)
    }
  }

  // 四芒星芒
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]
    if (p.kind !== 'sparkle') continue
    const lifeRatio = p.life / p.maxLife
    const lifeFade = Math.sin(Math.min(1, lifeRatio) * Math.PI)
    const twinkle = 0.45 + 0.55 * Math.sin(timeSec * 3.1 + p.swayPhase * 2)
    const sp = sparkleSprites[i % 2]
    if (!sp) continue
    const sz = p.size * (0.7 + twinkle * 0.44)
    ctx.globalAlpha = lifeFade * p.alpha * twinkle * 0.78
    ctx.drawImage(sp, p.x - sz / 2, p.y - sz / 2, sz, sz)
  }

  // 戏梦鎏金流萤尾迹与亮芯
  for (let i = 0; i < wisps.length; i++) {
    const wf = wisps[i]
    if (dt > 0) {
      wf.phase += dt * wf.pulseSpeed
      wf.x += (wf.vx + Math.sin(wf.phase * 0.6) * 14) * dt * currentMotionFactor
      wf.y += (wf.vy + Math.cos(wf.phase * 0.46) * 11) * dt * currentMotionFactor

      wf.head = (wf.head + 1) % WISP_TRAIL_LENGTH
      wf.trail[wf.head].x = wf.x
      wf.trail[wf.head].y = wf.y
      if (wf.count < WISP_TRAIL_LENGTH) wf.count++

      if (wf.x < -80 || wf.x > w + 80 || wf.y < -80 || wf.y > h + 80) {
        const fromLeft = Math.random() < 0.5
        wf.x = fromLeft ? -28 : w + 28
        wf.y = h * (0.22 + Math.random() * 0.64)
        const speed = 15 + Math.random() * 16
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
      const sz = wf.size * (t === 0 ? 5.6 : 3.6 * falloff + 1.2)
      ctx.globalAlpha = pulse * falloff * (t === 0 ? 0.84 : 0.36)
      ctx.drawImage(haloSprites[0], pt.x - sz / 2, pt.y - sz / 2, sz, sz)
    }

    const coreSz = wf.size * 2.1
    ctx.globalAlpha = pulse * 0.96
    ctx.drawImage(haloSprites[2], wf.x - coreSz / 2, wf.y - coreSz / 2, coreSz, coreSz)
  }

  // ================= Pass 3 (source-over)：天灯本体、3D 翻飞梅花/花瓣/金箔与振翅金蝶 =================
  ctx.globalCompositeOperation = 'source-over'

  // 孔明祈福天灯本体（矩阵写入，零 save/restore）
  if (skyLanternSprite) {
    for (let i = 0; i < skyLanterns.length; i++) {
      const sl = skyLanterns[i]
      const fadeTop = sl.y < h * 0.14 ? Math.max(0, (sl.y + 68) / (h * 0.14 + 68)) : 1
      const fadeBot = sl.y > h * 0.72 ? Math.max(0, (h * 0.92 - sl.y) / (h * 0.2)) : 1
      const finalAlpha = sl.alpha * fadeTop * fadeBot
      if (finalAlpha <= 0.02) continue

      const drawX = sl.x + Math.sin(sl.swayPhase) * sl.swayAmp + currentPx * 0.28
      const drawY = sl.y + currentPy * 0.28
      const ang = Math.sin(sl.swayPhase * 0.85) * sl.tiltAmp
      const cos = Math.cos(ang)
      const sin = Math.sin(ang)
      const lw = 40 * sl.scale
      const lh = 52 * sl.scale

      ctx.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, drawX * dpr, drawY * dpr)
      ctx.globalAlpha = finalAlpha
      ctx.drawImage(skyLanternSprite, -lw / 2, -lh / 2, lw, lh)
    }
  }

  // 3D 翻飞镂空五瓣小红梅、梅瓣、宣纸瓣与鎏金箔菱片（矩阵写入，零 save/restore）
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]
    if (p.kind === 'sparkle') continue

    const sprite =
      p.kind === 'plum'
        ? petalSprites[0]
        : p.kind === 'petal'
          ? petalSprites[1]
          : p.kind === 'paper'
            ? petalSprites[2]
            : petalSprites[3]
    if (!sprite) continue

    const lifeFade = p.life < 0.8 ? p.life / 0.8 : p.y > h - 80 ? Math.max(0, (h + 40 - p.y) / 120) : 1
    const tumbleScale = 0.25 + Math.abs(Math.cos(p.tumblePhase)) * 0.75
    const cos = Math.cos(p.rot)
    const sin = Math.sin(p.rot)
    const half = p.size * 0.5

    ctx.setTransform(
      cos * dpr,
      sin * dpr,
      -sin * tumbleScale * dpr,
      cos * tumbleScale * dpr,
      p.x * dpr,
      p.y * dpr
    )
    ctx.globalAlpha = p.alpha * lifeFade
    ctx.drawImage(sprite, -half, -half, p.size, p.size)
  }

  // 振翅飘飞的剪纸金蝶（水平余弦缩放模拟灵动振翅）
  if (butterflySprite) {
    for (let i = 0; i < butterflies.length; i++) {
      const bf = butterflies[i]
      if (dt > 0) {
        bf.wingPhase += dt * bf.wingSpeed
        bf.swayPhase += dt * bf.swayFreq
        bf.x += bf.vx * dt * currentMotionFactor
        bf.y += (bf.vy + Math.sin(bf.swayPhase) * 18) * dt * currentMotionFactor

        if (bf.x < -56 || bf.x > w + 56 || bf.y < -48 || bf.y > h + 48) {
          const fromLeft = Math.random() < 0.5
          bf.x = fromLeft ? -36 : w + 36
          bf.y = h * (0.2 + Math.random() * 0.58)
          bf.vx = (fromLeft ? 1 : -1) * (18 + Math.random() * 16)
          bf.vy = -6 + (Math.random() - 0.5) * 14
          bf.heading = Math.atan2(bf.vy, bf.vx) * 0.25 + (fromLeft ? 0.18 : -0.18)
        }
      }

      const flapX = 0.28 + Math.abs(Math.cos(bf.wingPhase)) * 0.72
      const cos = Math.cos(bf.heading)
      const sin = Math.sin(bf.heading)
      const bw = bf.size * 1.22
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
      ctx.drawImage(butterflySprite, -bw / 2, -bh / 2, bw, bh)
    }
  }

  // 统一恢复标准矩阵与状态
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

watch(isAnimationPaused, paused => {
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

  paperGrainUrl.value = buildXuanPaperGrainDataUrl()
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

  if (mistRebuildTimer !== null) {
    window.clearTimeout(mistRebuildTimer)
    mistRebuildTimer = null
  }

  resizeObserver?.disconnect()
  resizeObserver = null
  window.removeEventListener('mousemove', handleWindowMouseMove)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  reducedMotionMedia?.removeEventListener('change', handleReducedMotionChange)
  reducedMotionMedia = null

  releaseCanvas(theatreCanvas.value)
  releaseCanvas(mistVeilCanvas)
  haloSprites.forEach(releaseCanvas)
  petalSprites.forEach(releaseCanvas)
  sparkleSprites.forEach(releaseCanvas)
  beamSprites.forEach(releaseCanvas)
  releaseCanvas(butterflySprite)
  releaseCanvas(skyLanternSprite)

  mainCtx = null
  mistVeilCanvas = null
  haloSprites = []
  petalSprites = []
  sparkleSprites = []
  beamSprites = []
  butterflySprite = null
  skyLanternSprite = null
  particles = []
  butterflies = []
  wisps = []
  skyLanterns = []
})
</script>

<style lang="scss" scoped>
.papercut-background {
  --px: 0px;
  --py: 0px;

  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: -1;
  pointer-events: none;
  background: #12070c;
  contain: strict;

  &.embedded {
    position: absolute;
    z-index: 0;
  }
}

.theatre-backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  background:
    radial-gradient(
      ellipse 58% 52% at 50% 34%,
      rgba(255, 212, 120, 0.3) 0%,
      rgba(217, 59, 50, 0.2) 44%,
      rgba(92, 18, 32, 0.1) 74%,
      transparent 100%
    ),
    radial-gradient(
      ellipse 68% 34% at 50% 62%,
      rgba(34, 118, 114, 0.18) 0%,
      transparent 76%
    ),
    radial-gradient(
      ellipse 44% 24% at 50% 89%,
      rgba(245, 203, 110, 0.14) 0%,
      rgba(214, 72, 54, 0.07) 58%,
      transparent 100%
    ),
    radial-gradient(
      ellipse 36% 36% at 12% 86%,
      rgba(232, 86, 56, 0.18) 0%,
      rgba(138, 32, 28, 0.07) 58%,
      transparent 100%
    ),
    radial-gradient(
      ellipse 36% 36% at 88% 86%,
      rgba(232, 86, 56, 0.18) 0%,
      rgba(138, 32, 28, 0.07) 58%,
      transparent 100%
    ),
    linear-gradient(180deg, #12070c 0%, #240d15 34%, #2c1018 64%, #0e060b 100%);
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
    transform: translate3d(calc(var(--px) * 0.2), calc(var(--py) * 0.2), 0);
  }

  &.layer-mid {
    z-index: 2;
    transform: translate3d(calc(var(--px) * 0.5), calc(var(--py) * 0.5), 0);
  }
}

.theatre-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 3;
  pointer-events: none;
}

.theatre-frame {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}

.frame-corner {
  position: absolute;
  width: 136px;
  height: 136px;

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
  width: min(310px, 36vw);
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(245, 203, 110, 0.34) 24%,
    rgba(255, 236, 184, 0.64) 50%,
    rgba(245, 203, 110, 0.34) 76%,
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
    background: #d9382e;
    border: 1.2px solid #ffeab8;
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
  .theatre-frame {
    display: none;
  }
}

.xuan-paper-grain {
  position: absolute;
  inset: 0;
  z-index: 5;
  opacity: 0.032;
  mix-blend-mode: overlay;
  background-repeat: repeat;
  background-size: 128px 128px;
  pointer-events: none;
}

.theatre-vignette {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  background:
    radial-gradient(
      ellipse 84% 78% at 50% 46%,
      transparent 42%,
      rgba(16, 6, 12, 0.32) 74%,
      rgba(8, 3, 7, 0.72) 100%
    ),
    linear-gradient(
      180deg,
      rgba(14, 5, 10, 0.3) 0%,
      transparent 16%,
      transparent 82%,
      rgba(10, 4, 8, 0.46) 100%
    );
}
</style>
