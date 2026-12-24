<template>
  <div
    ref="containerRef"
    class="gothic-background"
    :class="{ embedded, 'is-paused': isAnimationPaused }"
    aria-hidden="true"
  >
    <!-- 第0层：静态天鹅绒午夜黑曜石圣殿天幕（GPU 一次光栅化） -->
    <div class="sanctuary-backdrop"></div>

    <!-- 第1层：100% 静态远景西方哥特大教堂架构（尖肋穹顶、四窗彩绘、辐射玫瑰窗、三层拱廊、鎏金圣坛华盖与鸢尾十字架、翼形管风琴、悬吊灯具） -->
    <svg
      class="scene-svg layer-far"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <!-- 辐射玫瑰花窗背光 -->
        <radialGradient :id="`${uid}-roseBacklight`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f7d27c" stop-opacity="0.42" />
          <stop offset="28%" stop-color="#b41f3a" stop-opacity="0.32" />
          <stop offset="56%" stop-color="#1e4ba8" stop-opacity="0.22" />
          <stop offset="80%" stop-color="#481e6c" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#08050b" stop-opacity="0" />
        </radialGradient>

        <!-- 圣礼堂宝石彩绘玻璃五色渐变（绯红 / 沙特尔宝蓝 / 蜜蜡琥珀 / 紫晶 / 翡翠青） -->
        <radialGradient :id="`${uid}-glassRuby`" cx="50%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#ee4664" stop-opacity="0.94" />
          <stop offset="46%" stop-color="#ad1e39" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#3c0612" stop-opacity="0.94" />
        </radialGradient>

        <radialGradient :id="`${uid}-glassSapphire`" cx="50%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#5a92f6" stop-opacity="0.92" />
          <stop offset="48%" stop-color="#1f4da6" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#071232" stop-opacity="0.95" />
        </radialGradient>

        <radialGradient :id="`${uid}-glassAmber`" cx="50%" cy="30%" r="74%">
          <stop offset="0%" stop-color="#ffebaa" stop-opacity="0.96" />
          <stop offset="42%" stop-color="#e3a948" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#5c2d0b" stop-opacity="0.94" />
        </radialGradient>

        <radialGradient :id="`${uid}-glassAmethyst`" cx="50%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#c076ee" stop-opacity="0.9" />
          <stop offset="48%" stop-color="#6b2b8e" stop-opacity="0.86" />
          <stop offset="100%" stop-color="#200933" stop-opacity="0.95" />
        </radialGradient>

        <radialGradient :id="`${uid}-glassEmerald`" cx="50%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#3cc4a8" stop-opacity="0.86" />
          <stop offset="48%" stop-color="#146b66" stop-opacity="0.84" />
          <stop offset="100%" stop-color="#062426" stop-opacity="0.94" />
        </radialGradient>

        <radialGradient :id="`${uid}-roseCore`" cx="50%" cy="50%" r="52%">
          <stop offset="0%" stop-color="#fff8de" stop-opacity="1" />
          <stop offset="30%" stop-color="#f0bd58" stop-opacity="0.94" />
          <stop offset="68%" stop-color="#a81d36" stop-opacity="0.78" />
          <stop offset="100%" stop-color="#2b0812" stop-opacity="0.94" />
        </radialGradient>

        <!-- 尖拱长窗垂直彩绘渐变 -->
        <linearGradient :id="`${uid}-lancetAura`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#4e82df" stop-opacity="0.24" />
          <stop offset="44%" stop-color="#b41f3a" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#dfa042" stop-opacity="0.06" />
        </linearGradient>

        <linearGradient :id="`${uid}-lancetGlassL`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#346ee0" stop-opacity="0.74" />
          <stop offset="30%" stop-color="#a81d36" stop-opacity="0.64" />
          <stop offset="62%" stop-color="#187872" stop-opacity="0.46" />
          <stop offset="100%" stop-color="#d49638" stop-opacity="0.52" />
        </linearGradient>

        <linearGradient :id="`${uid}-lancetGlassR`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#224ea8" stop-opacity="0.74" />
          <stop offset="34%" stop-color="#6b2b8e" stop-opacity="0.62" />
          <stop offset="66%" stop-color="#a81d36" stop-opacity="0.56" />
          <stop offset="100%" stop-color="#1b0e1e" stop-opacity="0.74" />
        </linearGradient>

        <!-- 圣堂建筑材质 -->
        <linearGradient :id="`${uid}-stoneFar`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1a0f18" />
          <stop offset="55%" stop-color="#0f0810" />
          <stop offset="100%" stop-color="#070408" />
        </linearGradient>

        <linearGradient :id="`${uid}-vaultWeb`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#191021" stop-opacity="0.88" />
          <stop offset="52%" stop-color="#100912" stop-opacity="0.68" />
          <stop offset="100%" stop-color="#0a060b" stop-opacity="0.2" />
        </linearGradient>

        <linearGradient :id="`${uid}-goldTrim`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8e3aa" stop-opacity="0.88" />
          <stop offset="48%" stop-color="#cf9e4c" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#6e4b1c" stop-opacity="0.5" />
        </linearGradient>

        <linearGradient :id="`${uid}-ironGilt`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#281b12" />
          <stop offset="30%" stop-color="#8c672c" />
          <stop offset="52%" stop-color="#f2d694" />
          <stop offset="76%" stop-color="#6c4d1e" />
          <stop offset="100%" stop-color="#1b120d" />
        </linearGradient>

        <linearGradient :id="`${uid}-organPipeGold`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#352110" />
          <stop offset="28%" stop-color="#be8e42" />
          <stop offset="50%" stop-color="#f7dca0" />
          <stop offset="74%" stop-color="#a2742f" />
          <stop offset="100%" stop-color="#1e1108" />
        </linearGradient>

        <linearGradient :id="`${uid}-organCaseWood`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#211218" />
          <stop offset="52%" stop-color="#12090f" />
          <stop offset="100%" stop-color="#080407" />
        </linearGradient>

        <linearGradient :id="`${uid}-altarVelvet`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#7a152b" />
          <stop offset="50%" stop-color="#480b19" />
          <stop offset="100%" stop-color="#1f050b" />
        </linearGradient>

        <radialGradient :id="`${uid}-rubyLampGlass`" cx="50%" cy="42%" r="58%">
          <stop offset="0%" stop-color="#ffdfa0" stop-opacity="0.96" />
          <stop offset="36%" stop-color="#e02e4e" stop-opacity="0.9" />
          <stop offset="78%" stop-color="#7c0f26" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#380612" stop-opacity="0.95" />
        </radialGradient>

        <linearGradient :id="`${uid}-taperWax`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#967452" />
          <stop offset="28%" stop-color="#ebd7b4" />
          <stop offset="56%" stop-color="#fff4dc" />
          <stop offset="82%" stop-color="#ccb084" />
          <stop offset="100%" stop-color="#6d5137" />
        </linearGradient>

        <linearGradient :id="`${uid}-taperWaxLit`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fff6d4" stop-opacity="0.98" />
          <stop offset="28%" stop-color="#f5cb7a" stop-opacity="0.84" />
          <stop offset="100%" stop-color="#a87c4b" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-farFloorVeil`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#090508" stop-opacity="0" />
          <stop offset="70%" stop-color="#080407" stop-opacity="0.2" />
          <stop offset="100%" stop-color="#060306" stop-opacity="0.32" />
        </linearGradient>

        <!-- 外高侧廊双尖拱裁剪路径 -->
        <clipPath :id="`${uid}-outerLancetL1`">
          <path d="M 208 656 L 208 334 Q 208 296 245 276 Q 282 296 282 334 L 282 656 Z" />
        </clipPath>
        <clipPath :id="`${uid}-outerLancetL2`">
          <path d="M 298 656 L 298 334 Q 298 296 335 276 Q 372 296 372 334 L 372 656 Z" />
        </clipPath>
        <clipPath :id="`${uid}-outerLancetR1`">
          <path d="M 1548 656 L 1548 334 Q 1548 296 1585 276 Q 1622 296 1622 334 L 1622 656 Z" />
        </clipPath>
        <clipPath :id="`${uid}-outerLancetR2`">
          <path d="M 1638 656 L 1638 334 Q 1638 296 1675 276 Q 1712 296 1712 334 L 1712 656 Z" />
        </clipPath>
        <!-- 内圣所尖拱彩窗裁剪路径 -->
        <clipPath :id="`${uid}-apseClipL`">
          <path d="M 580 764 L 580 486 Q 580 426 640 398 Q 700 426 700 486 L 700 764 Z" />
        </clipPath>
        <clipPath :id="`${uid}-apseClipR`">
          <path d="M 1220 764 L 1220 486 Q 1220 426 1280 398 Q 1340 426 1340 486 L 1340 764 Z" />
        </clipPath>
      </defs>

      <!-- 1. 四分尖肋穹顶与透视柱廊 -->
      <g class="cathedral-vaults">
        <!-- 穹顶暗紫石质拱面 -->
        <path d="M -40 -24 L 1960 -24 L 1960 320 Q 1440 16 960 12 Q 480 16 -40 320 Z" :fill="`url(#${uid}-vaultWeb)`" />

        <!-- 透视中殿簇状柱列 (x=435/1485, 555/1365) -->
        <g>
          <rect x="415" y="138" width="40" height="742" :fill="`url(#${uid}-stoneFar)`" />
          <rect x="537" y="182" width="36" height="698" :fill="`url(#${uid}-stoneFar)`" />
          <rect x="1347" y="182" width="36" height="698" :fill="`url(#${uid}-stoneFar)`" />
          <rect x="1465" y="138" width="40" height="742" :fill="`url(#${uid}-stoneFar)`" />

          <!-- 柱身鎏金棱线与柱头尖塔饰 -->
          <g stroke="#d8ad5e" stroke-width="1.2" fill="none">
            <line x1="455" y1="142" x2="455" y2="878" stroke-opacity="0.22" />
            <line x1="573" y1="184" x2="573" y2="878" stroke-opacity="0.24" />
            <line x1="1347" y1="184" x2="1347" y2="878" stroke-opacity="0.24" />
            <line x1="1465" y1="142" x2="1465" y2="878" stroke-opacity="0.22" />
          </g>
          <!-- 四座石柱哥特蟹爪尖顶 (Crocketed Pinnacles) -->
          <g fill="#1c1118" stroke="#dfb464" stroke-opacity="0.34" stroke-width="1.2">
            <path d="M 412 140 L 435 90 L 458 140 Z" />
            <path d="M 534 184 L 555 138 L 576 184 Z" />
            <path d="M 1344 184 L 1365 138 L 1386 184 Z" />
            <path d="M 1462 140 L 1485 90 L 1508 140 Z" />
          </g>
          <g fill="#f3d598" fill-opacity="0.62">
            <circle cx="435" cy="88" r="2.6" />
            <circle cx="555" cy="136" r="2.4" />
            <circle cx="1365" cy="136" r="2.4" />
            <circle cx="1485" cy="88" r="2.6" />
          </g>
        </g>

        <!-- 多重退进尖拱横肋与交叉对角肋 -->
        <g fill="none">
          <!-- 主圣殿远端大尖拱 -->
          <path d="M 555 880 L 555 344 Q 555 86 960 12 Q 1365 86 1365 344 L 1365 880" stroke="#180e16" stroke-width="28" />
          <path d="M 555 880 L 555 344 Q 555 86 960 12 Q 1365 86 1365 344 L 1365 880" stroke="#dfb464" stroke-opacity="0.24" stroke-width="1.5" />
          <!-- 前层透视尖拱 -->
          <path d="M 435 880 L 435 322 Q 435 46 960 -28 Q 1485 46 1485 322 L 1485 880" stroke="#150c13" stroke-width="32" />
          <path d="M 435 880 L 435 322 Q 435 46 960 -28 Q 1485 46 1485 322 L 1485 880" stroke="#d8ad5e" stroke-opacity="0.2" stroke-width="1.4" />
          <!-- 四分对角交叉肋 -->
          <path d="M 960 22 Q 740 82 435 316" stroke="#1b1019" stroke-width="18" />
          <path d="M 960 22 Q 1180 82 1485 316" stroke="#1b1019" stroke-width="18" />
          <path d="M 960 22 Q 740 82 435 316" stroke="#dfb464" stroke-opacity="0.22" stroke-width="1.3" />
          <path d="M 960 22 Q 1180 82 1485 316" stroke="#dfb464" stroke-opacity="0.22" stroke-width="1.3" />
          <path d="M 600 92 Q 360 128 118 292" stroke="#160d14" stroke-width="20" />
          <path d="M 1320 92 Q 1560 128 1802 292" stroke="#160d14" stroke-width="20" />
          <path d="M 600 92 Q 360 128 118 292" stroke="#c99c52" stroke-opacity="0.18" stroke-width="1.2" />
          <path d="M 1320 92 Q 1560 128 1802 292" stroke="#c99c52" stroke-opacity="0.18" stroke-width="1.2" />
          <!-- 侧廊尖拱连廊 -->
          <path d="M 118 358 Q 280 96 435 322" stroke="#190f17" stroke-width="18" />
          <path d="M 1485 322 Q 1640 96 1802 358" stroke="#190f17" stroke-width="18" />
          <path d="M 118 358 Q 280 96 435 322" stroke="#c99c52" stroke-opacity="0.18" stroke-width="1.1" />
          <path d="M 1485 322 Q 1640 96 1802 358" stroke="#c99c52" stroke-opacity="0.18" stroke-width="1.1" />
        </g>

        <!-- 三枚鎏金拱顶拱心石浮雕 (Vault Bosses) -->
        <g v-for="boss in vaultBosses" :key="`boss-${boss.x}`" :transform="`translate(${boss.x} ${boss.y})`">
          <circle cx="0" cy="0" r="14" fill="#1b1016" stroke="#e7c378" stroke-opacity="0.62" stroke-width="1.6" />
          <path d="M 0 -10 L 3.5 -3.5 L 10 0 L 3.5 3.5 L 0 10 L -3.5 3.5 L -10 0 L -3.5 -3.5 Z" fill="#f3d598" fill-opacity="0.72" />
          <circle cx="0" cy="0" r="3.2" fill="#a91d36" />
        </g>

        <!-- 内殿左右皇家绯红丝绒垂幔与金绳束带 -->
        <g class="sanctuary-drapery">
          <path d="M 555 210 L 606 210 Q 596 440 578 585 Q 594 720 604 868 L 555 868 Z" :fill="`url(#${uid}-altarVelvet)`" opacity="0.78" />
          <path d="M 560 582 Q 578 594 590 580" fill="none" stroke="#f0cf88" stroke-opacity="0.68" stroke-width="2.4" />
          <path d="M 604 210 Q 594 440 576 585 Q 592 720 602 868" fill="none" stroke="#dfb464" stroke-opacity="0.46" stroke-width="1.4" />

          <path d="M 1365 210 L 1314 210 Q 1324 440 1342 585 Q 1326 720 1316 868 L 1365 868 Z" :fill="`url(#${uid}-altarVelvet)`" opacity="0.78" />
          <path d="M 1360 582 Q 1342 594 1330 580" fill="none" stroke="#f0cf88" stroke-opacity="0.68" stroke-width="2.4" />
          <path d="M 1316 210 Q 1326 440 1344 585 Q 1328 720 1318 868" fill="none" stroke="#dfb464" stroke-opacity="0.46" stroke-width="1.4" />
        </g>
      </g>

      <!-- 2. 圣礼堂宝石盒式彩绘花窗群（外双子尖拱长窗 + 内圣所尖拱窗） -->
      <g class="stained-glass-bays">
        <!-- 左外侧双子尖拱高窗 (x: 195..385, y: 155..665) -->
        <ellipse cx="290" cy="408" rx="146" ry="268" :fill="`url(#${uid}-lancetAura)`" />
        <path
          d="M 195 665 L 195 292 Q 195 200 290 155 Q 385 200 385 292 L 385 665 Z"
          fill="#0c070d"
          stroke="#dfb464"
          stroke-opacity="0.38"
          stroke-width="2.2"
        />
        <!-- 左子尖拱 -->
        <g :clip-path="`url(#${uid}-outerLancetL1)`">
          <rect x="208" y="276" width="74" height="380" :fill="`url(#${uid}-lancetGlassL)`" />
          <g stroke="#0e070c" stroke-opacity="0.72" stroke-width="1.4" fill="none">
            <path v-for="ry in outerLancetRows" :key="`ol1-${ry}`" :d="`M 205 ${ry} L 245 ${ry - 34} L 285 ${ry} L 245 ${ry + 34} Z`" />
          </g>
          <circle cx="245" cy="410" r="14" :fill="`url(#${uid}-glassAmber)`" stroke="#0d070b" stroke-width="2" />
          <circle cx="245" cy="542" r="14" :fill="`url(#${uid}-glassRuby)`" stroke="#0d070b" stroke-width="2" />
        </g>
        <!-- 右子尖拱 -->
        <g :clip-path="`url(#${uid}-outerLancetL2)`">
          <rect x="298" y="276" width="74" height="380" :fill="`url(#${uid}-lancetGlassR)`" />
          <g stroke="#0e070c" stroke-opacity="0.72" stroke-width="1.4" fill="none">
            <path v-for="ry in outerLancetRows" :key="`ol2-${ry}`" :d="`M 295 ${ry} L 335 ${ry - 34} L 375 ${ry} L 335 ${ry + 34} Z`" />
          </g>
          <circle cx="335" cy="410" r="14" :fill="`url(#${uid}-glassSapphire)`" stroke="#0d070b" stroke-width="2" />
          <circle cx="335" cy="542" r="14" :fill="`url(#${uid}-glassEmerald)`" stroke="#0d070b" stroke-width="2" />
        </g>
        <path d="M 208 656 L 208 334 Q 208 296 245 276 Q 282 296 282 334 L 282 656 Z" fill="none" stroke="#d9b062" stroke-opacity="0.46" stroke-width="1.4" />
        <path d="M 298 656 L 298 334 Q 298 296 335 276 Q 372 296 372 334 L 372 656 Z" fill="none" stroke="#d9b062" stroke-opacity="0.46" stroke-width="1.4" />
        <!-- 拱顶六叶彩绘圆花窗 -->
        <g transform="translate(290 242)">
          <circle cx="0" cy="0" r="40" fill="#100810" stroke="#e5bf74" stroke-opacity="0.56" stroke-width="1.8" />
          <circle cx="0" cy="0" r="32" :fill="`url(#${uid}-glassSapphire)`" />
          <circle v-for="pt in sixfoilPts" :key="`l6-${pt.idx}`" :cx="pt.x" :cy="pt.y" r="10.5" :fill="`url(#${uid}-${pt.fillId})`" stroke="#0d070b" stroke-width="1.5" />
          <circle cx="0" cy="0" r="9" :fill="`url(#${uid}-glassAmber)`" stroke="#0d070b" stroke-width="1.4" />
        </g>

        <!-- 右外侧双子尖拱高窗 (x: 1535..1725, y: 155..665) -->
        <ellipse cx="1630" cy="408" rx="146" ry="268" :fill="`url(#${uid}-lancetAura)`" />
        <path
          d="M 1535 665 L 1535 292 Q 1535 200 1630 155 Q 1725 200 1725 292 L 1725 665 Z"
          fill="#0c070d"
          stroke="#dfb464"
          stroke-opacity="0.38"
          stroke-width="2.2"
        />
        <g :clip-path="`url(#${uid}-outerLancetR1)`">
          <rect x="1548" y="276" width="74" height="380" :fill="`url(#${uid}-lancetGlassR)`" />
          <g stroke="#0e070c" stroke-opacity="0.72" stroke-width="1.4" fill="none">
            <path v-for="ry in outerLancetRows" :key="`or1-${ry}`" :d="`M 1545 ${ry} L 1585 ${ry - 34} L 1625 ${ry} L 1585 ${ry + 34} Z`" />
          </g>
          <circle cx="1585" cy="410" r="14" :fill="`url(#${uid}-glassEmerald)`" stroke="#0d070b" stroke-width="2" />
          <circle cx="1585" cy="542" r="14" :fill="`url(#${uid}-glassSapphire)`" stroke="#0d070b" stroke-width="2" />
        </g>
        <g :clip-path="`url(#${uid}-outerLancetR2)`">
          <rect x="1638" y="276" width="74" height="380" :fill="`url(#${uid}-lancetGlassL)`" />
          <g stroke="#0e070c" stroke-opacity="0.72" stroke-width="1.4" fill="none">
            <path v-for="ry in outerLancetRows" :key="`or2-${ry}`" :d="`M 1635 ${ry} L 1675 ${ry - 34} L 1715 ${ry} L 1675 ${ry + 34} Z`" />
          </g>
          <circle cx="1675" cy="410" r="14" :fill="`url(#${uid}-glassRuby)`" stroke="#0d070b" stroke-width="2" />
          <circle cx="1675" cy="542" r="14" :fill="`url(#${uid}-glassAmber)`" stroke="#0d070b" stroke-width="2" />
        </g>
        <path d="M 1548 656 L 1548 334 Q 1548 296 1585 276 Q 1622 296 1622 334 L 1622 656 Z" fill="none" stroke="#d9b062" stroke-opacity="0.46" stroke-width="1.4" />
        <path d="M 1638 656 L 1638 334 Q 1638 296 1675 276 Q 1712 296 1712 334 L 1712 656 Z" fill="none" stroke="#d9b062" stroke-opacity="0.46" stroke-width="1.4" />
        <g transform="translate(1630 242)">
          <circle cx="0" cy="0" r="40" fill="#100810" stroke="#e5bf74" stroke-opacity="0.56" stroke-width="1.8" />
          <circle cx="0" cy="0" r="32" :fill="`url(#${uid}-glassRuby)`" />
          <circle v-for="pt in sixfoilPts" :key="`r6-${pt.idx}`" :cx="pt.x" :cy="pt.y" r="10.5" :fill="`url(#${uid}-${pt.fillId})`" stroke="#0d070b" stroke-width="1.5" />
          <circle cx="0" cy="0" r="9" :fill="`url(#${uid}-glassAmber)`" stroke="#0d070b" stroke-width="1.4" />
        </g>

        <!-- 左内圣所尖拱彩窗 (x: 575..705, y: 398..768) -->
        <path d="M 572 768 L 572 484 Q 572 418 640 390 Q 708 418 708 484 L 708 768 Z" fill="#0d070d" stroke="#dfb464" stroke-opacity="0.34" stroke-width="1.8" />
        <g :clip-path="`url(#${uid}-apseClipL)`">
          <rect x="580" y="398" width="60" height="366" :fill="`url(#${uid}-lancetGlassL)`" opacity="0.82" />
          <rect x="640" y="398" width="60" height="366" :fill="`url(#${uid}-lancetGlassR)`" opacity="0.82" />
          <g stroke="#0e070c" stroke-opacity="0.68" stroke-width="1.3" fill="none">
            <path v-for="ay in apseLancetRows" :key="`al-${ay}`" :d="`M 576 ${ay} L 640 ${ay - 36} L 704 ${ay} L 640 ${ay + 36} Z`" />
          </g>
          <line x1="640" y1="494" x2="640" y2="764" stroke="#12090e" stroke-width="6" />
          <line x1="640" y1="494" x2="640" y2="764" stroke="#dfb464" stroke-opacity="0.34" stroke-width="1" />
          <circle cx="640" cy="464" r="26" fill="#120911" stroke="#e5bf74" stroke-opacity="0.5" stroke-width="1.4" />
          <circle cx="640" cy="464" r="19" :fill="`url(#${uid}-glassRuby)`" />
          <circle cx="640" cy="448" r="8" :fill="`url(#${uid}-glassAmber)`" />
        </g>

        <!-- 右内圣所尖拱彩窗 (x: 1215..1345, y: 398..768) -->
        <path d="M 1212 768 L 1212 484 Q 1212 418 1280 390 Q 1348 418 1348 484 L 1348 768 Z" fill="#0d070d" stroke="#dfb464" stroke-opacity="0.34" stroke-width="1.8" />
        <g :clip-path="`url(#${uid}-apseClipR)`">
          <rect x="1220" y="398" width="60" height="366" :fill="`url(#${uid}-lancetGlassR)`" opacity="0.82" />
          <rect x="1280" y="398" width="60" height="366" :fill="`url(#${uid}-lancetGlassL)`" opacity="0.82" />
          <g stroke="#0e070c" stroke-opacity="0.68" stroke-width="1.3" fill="none">
            <path v-for="ay in apseLancetRows" :key="`ar-${ay}`" :d="`M 1216 ${ay} L 1280 ${ay - 36} L 1344 ${ay} L 1280 ${ay + 36} Z`" />
          </g>
          <line x1="1280" y1="494" x2="1280" y2="764" stroke="#12090e" stroke-width="6" />
          <line x1="1280" y1="494" x2="1280" y2="764" stroke="#dfb464" stroke-opacity="0.34" stroke-width="1" />
          <circle cx="1280" cy="464" r="26" fill="#120911" stroke="#e5bf74" stroke-opacity="0.5" stroke-width="1.4" />
          <circle cx="1280" cy="464" r="19" :fill="`url(#${uid}-glassSapphire)`" />
          <circle cx="1280" cy="448" r="8" :fill="`url(#${uid}-glassAmber)`" />
        </g>
      </g>

      <!-- 3. 宏伟辐射式哥特玫瑰花窗（Rayonnant Rose Window + 四角彩绘三角眼窗） -->
      <g class="grand-rose-window" transform="translate(960 248) scale(0.95)">
        <!-- 背光柔和宝石光晕 -->
        <circle cx="0" cy="0" r="350" :fill="`url(#${uid}-roseBacklight)`" />

        <!-- 环绕玫瑰窗的尖拱山花外框 -->
        <path
          d="M -258 214 L -258 -36 Q -258 -196 0 -252 Q 258 -196 258 -36 L 258 214"
          fill="none"
          stroke="#190e16"
          stroke-width="16"
        />
        <path
          d="M -258 214 L -258 -36 Q -258 -196 0 -252 Q 258 -196 258 -36 L 258 214"
          fill="none"
          stroke="#dfb464"
          stroke-opacity="0.4"
          stroke-width="1.8"
        />

        <!-- 四角彩绘三叶/四叶三角眼窗（Spandrel Medallions） -->
        <g v-for="sp in roseSpandrels" :key="`sp-${sp.x}-${sp.y}`" :transform="`translate(${sp.x} ${sp.y})`">
          <circle cx="0" cy="0" r="24" fill="#10080e" stroke="#dfb464" stroke-opacity="0.54" stroke-width="1.6" />
          <circle cx="0" cy="0" r="18" :fill="`url(#${uid}-${sp.fillId})`" />
          <path d="M 0 -13 L 4 -4 L 13 0 L 4 4 L 0 13 L -4 4 L -13 0 L -4 -4 Z" fill="none" stroke="#f7e0a8" stroke-opacity="0.55" stroke-width="1" />
        </g>

        <!-- 厚重石框与双层鎏金边 -->
        <circle cx="0" cy="0" r="224" fill="#0d070c" stroke="#24151e" stroke-width="10" />
        <circle cx="0" cy="0" r="222" fill="none" :stroke="`url(#${uid}-goldTrim)`" stroke-width="2.4" />
        <circle cx="0" cy="0" r="198" fill="#120911" stroke="#dfb464" stroke-opacity="0.62" stroke-width="1.8" />

        <!-- 24 颗外环金珠饰钉 -->
        <circle
          v-for="bead in outerBeads"
          :key="`bead-${bead.idx}`"
          :cx="bead.x"
          :cy="bead.y"
          :r="bead.idx % 2 === 0 ? 3.3 : 2"
          :fill="bead.idx % 2 === 0 ? '#f3d598' : '#c99c52'"
          :fill-opacity="bead.idx % 2 === 0 ? 0.78 : 0.52"
        />

        <!-- 12 枚外层弯曲哥特尖拱彩绘花瓣 -->
        <path
          v-for="petal in rosePetals"
          :key="`petal-${petal.idx}`"
          :d="petal.d"
          :fill="`url(#${uid}-${petal.fillId})`"
          stroke="#0d070b"
          stroke-width="3.2"
        />
        <path
          v-for="petal in rosePetals"
          :key="`petal-rim-${petal.idx}`"
          :d="petal.innerD"
          fill="none"
          stroke="#f8e3aa"
          stroke-opacity="0.38"
          stroke-width="0.95"
        />

        <!-- 12 枚外环四叶彩绘小圆窗 -->
        <g v-for="oculus in outerOculi" :key="`oculus-${oculus.idx}`" :transform="`translate(${oculus.x} ${oculus.y})`">
          <circle cx="0" cy="0" r="18" fill="#0d070c" stroke="#e2b969" stroke-opacity="0.66" stroke-width="1.5" />
          <circle cx="0" cy="0" r="14" :fill="`url(#${uid}-${oculus.fillId})`" />
          <circle cx="0" cy="0" r="5" fill="#fff4d4" fill-opacity="0.42" />
        </g>

        <!-- 静态同心鎏金窗棂丝纹环（零 CSS 动画，100% GPU 缓存） -->
        <g fill="none">
          <circle cx="0" cy="0" r="146" stroke="#f0cf88" stroke-opacity="0.42" stroke-width="1.2" stroke-dasharray="12 6 2 6" />
          <circle cx="0" cy="0" r="102" stroke="#dfb464" stroke-opacity="0.52" stroke-width="1.4" stroke-dasharray="6 4" />
          <g stroke="#f3d598" stroke-opacity="0.38" stroke-width="1">
            <line v-for="spoke in filigreeSpokes" :key="`spoke-${spoke.idx}`" :x1="spoke.x1" :y1="spoke.y1" :x2="spoke.x2" :y2="spoke.y2" />
          </g>
        </g>

        <!-- 12 枚内层辐射尖瓣玫瑰 -->
        <path
          v-for="inner in innerLancetPetals"
          :key="`inner-${inner.idx}`"
          :d="inner.d"
          :fill="`url(#${uid}-${inner.fillId})`"
          stroke="#0d070b"
          stroke-width="2"
        />

        <!-- 中心耀金圣光太阳徽章与哥特四叶十字芯 -->
        <circle cx="0" cy="0" r="38" fill="#0f080d" stroke="#f8e3aa" stroke-opacity="0.82" stroke-width="2.2" />
        <circle cx="0" cy="0" r="33" :fill="`url(#${uid}-roseCore)`" />
        <circle cx="0" cy="0" r="20" fill="none" stroke="#fff3cd" stroke-opacity="0.62" stroke-width="1.2" />
        <path d="M -3 -20 L 3 -20 L 2 -4 L 18 -3 L 18 3 L 2 4 L 3 20 L -3 20 L -2 4 L -18 3 L -18 -3 L -2 -4 Z" fill="#fff7dd" fill-opacity="0.84" />
        <circle cx="0" cy="0" r="4.5" fill="#a91d36" />
      </g>

      <!-- 4. 哥特镂空三叶饰带列柱廊 (Triforium Frieze, x: 555..1365, y: 468..536) -->
      <g class="triforium-frieze">
        <rect x="555" y="468" width="810" height="68" fill="#10080f" fill-opacity="0.9" />
        <line x1="555" y1="468" x2="1365" y2="468" stroke="#dfb464" stroke-opacity="0.42" stroke-width="2" />
        <line x1="555" y1="476" x2="1365" y2="476" stroke="#c99c52" stroke-opacity="0.22" stroke-width="1" />
        <line x1="555" y1="536" x2="1365" y2="536" stroke="#dfb464" stroke-opacity="0.36" stroke-width="2" />
        <g v-for="tx in triforiumXs" :key="`trif-${tx}`">
          <path
            :d="`M ${tx - 24} 534 L ${tx - 24} 498 Q ${tx - 24} 484 ${tx} 478 Q ${tx + 24} 484 ${tx + 24} 498 L ${tx + 24} 534 Z`"
            fill="#1b0d17"
            stroke="#d9b062"
            stroke-opacity="0.3"
            stroke-width="1.1"
          />
          <circle :cx="tx" cy="496" r="6" fill="none" stroke="#f0cf88" stroke-opacity="0.32" stroke-width="0.9" />
          <line :x1="tx" y1="502" :x2="tx" y2="534" stroke="#dfb464" stroke-opacity="0.26" stroke-width="1" />
        </g>
      </g>

      <!-- 5. 鎏金哥特高圣坛华盖 + 鸢尾礼仪十字架 + 双翼弧顶管风琴 (x: 716..1204, y: 482..884) -->
      <g class="high-altar-retable">
        <!-- 左翼弧形哥特尖拱管风琴 (x: 718..862, y: 548..814) -->
        <path
          d="M 718 814 L 718 594 Q 718 552 790 546 Q 862 552 862 594 L 862 814 Z"
          :fill="`url(#${uid}-organCaseWood)`"
          stroke="#dfb464"
          stroke-opacity="0.38"
          stroke-width="1.6"
        />
        <path d="M 744 556 L 790 516 L 836 556 Z" fill="#180d14" stroke="#e7c378" stroke-opacity="0.46" stroke-width="1.3" />
        <line x1="790" y1="504" x2="790" y2="516" stroke="#f5dca0" stroke-opacity="0.7" stroke-width="2" />
        <circle cx="790" cy="509" r="2.6" fill="#f5dca0" />

        <!-- 右翼弧形哥特尖拱管风琴 (x: 1058..1202, y: 548..814) -->
        <path
          d="M 1058 814 L 1058 594 Q 1058 552 1130 546 Q 1202 552 1202 594 L 1202 814 Z"
          :fill="`url(#${uid}-organCaseWood)`"
          stroke="#dfb464"
          stroke-opacity="0.38"
          stroke-width="1.6"
        />
        <path d="M 1084 556 L 1130 516 L 1176 556 Z" fill="#180d14" stroke="#e7c378" stroke-opacity="0.46" stroke-width="1.3" />
        <line x1="1130" y1="504" x2="1130" y2="516" stroke="#f5dca0" stroke-opacity="0.7" stroke-width="2" />
        <circle cx="1130" cy="509" r="2.6" fill="#f5dca0" />

        <!-- 18 根对称弧形鎏金管风琴音管 -->
        <g v-for="pipe in organPipes" :key="`pipe-${pipe.x}`">
          <rect
            :x="pipe.x - pipe.w / 2"
            :y="pipe.topY"
            :width="pipe.w"
            :height="pipe.bottomY - pipe.topY"
            rx="1.5"
            :fill="`url(#${uid}-organPipeGold)`"
            opacity="0.9"
          />
          <path
            :d="`M ${pipe.x - pipe.w * 0.34} ${pipe.mouthY} L ${pipe.x} ${pipe.mouthY - 6} L ${pipe.x + pipe.w * 0.34} ${pipe.mouthY} L ${pipe.x + pipe.w * 0.34} ${pipe.mouthY + 4} L ${pipe.x - pipe.w * 0.34} ${pipe.mouthY + 4} Z`"
            fill="#14090c"
          />
          <line
            :x1="pipe.x - pipe.w * 0.44"
            :y1="pipe.mouthY + 4"
            :x2="pipe.x + pipe.w * 0.44"
            :y2="pipe.mouthY + 4"
            stroke="#f7dfa4"
            stroke-opacity="0.46"
            stroke-width="0.9"
          />
        </g>

        <!-- 中央圣坛哥特葱尖拱华盖 (Baldachin Canopy, x: 868..1052, spire to y=482) -->
        <rect x="868" y="576" width="184" height="236" :fill="`url(#${uid}-organCaseWood)`" stroke="#e5c074" stroke-opacity="0.48" stroke-width="1.8" />
        <!-- 双侧纤细华盖尖塔 -->
        <path d="M 862 580 L 874 516 L 886 580 Z" fill="#1b0e16" stroke="#e5c074" stroke-opacity="0.52" stroke-width="1.3" />
        <path d="M 1034 580 L 1046 516 L 1058 580 Z" fill="#1b0e16" stroke="#e5c074" stroke-opacity="0.52" stroke-width="1.3" />
        <!-- 主葱尖华盖顶与金尖 -->
        <path d="M 868 580 Q 920 554 960 482 Q 1000 554 1052 580 Z" fill="#190c14" stroke="#f3d598" stroke-opacity="0.62" stroke-width="1.6" />
        <circle cx="960" cy="479" r="3.4" fill="#f8e3aa" />
        <path d="M 884 580 Q 926 558 960 510 Q 994 558 1036 580" fill="none" stroke="#dfb464" stroke-opacity="0.38" stroke-width="1.2" stroke-dasharray="6 5" />

        <!-- 中央绯红丝绒神龛与鎏金放射圣光背屏 -->
        <path d="M 886 810 L 886 632 Q 886 592 960 578 Q 1034 592 1034 632 L 1034 810 Z" :fill="`url(#${uid}-altarVelvet)`" stroke="#e7c378" stroke-opacity="0.56" stroke-width="1.4" />
        <g stroke="#f5d996" stroke-opacity="0.28" stroke-width="1.1">
          <line v-for="ray in crossSunRays" :key="`sray-${ray.idx}`" x1="960" y1="676" :x2="ray.x2" :y2="ray.y2" />
        </g>

        <!-- 鎏金哥特鸢尾礼仪十字架 (Flory Cathedral Cross, center 960, 694) -->
        <g class="flory-cross">
          <!-- 十字底座阶梯 -->
          <rect x="938" y="786" width="44" height="10" rx="1" :fill="`url(#${uid}-ironGilt)`" />
          <rect x="946" y="776" width="28" height="10" rx="1" :fill="`url(#${uid}-ironGilt)`" />
          <!-- 纵横主臂 -->
          <rect x="955" y="632" width="10" height="148" rx="1" :fill="`url(#${uid}-organPipeGold)`" />
          <rect x="920" y="671" width="80" height="10" rx="1" :fill="`url(#${uid}-organPipeGold)`" />
          <!-- 四端鸢尾花冠饰 (Fleur-de-lis) -->
          <g fill="#f3d598" stroke="#6c491a" stroke-width="0.9">
            <path d="M 960 618 L 966 630 L 960 636 L 954 630 Z" />
            <circle cx="951" cy="630" r="3" />
            <circle cx="969" cy="630" r="3" />
            <path d="M 906 676 L 918 670 L 924 676 L 918 682 Z" />
            <circle cx="918" cy="667" r="3" />
            <circle cx="918" cy="685" r="3" />
            <path d="M 1014 676 L 1002 670 L 996 676 L 1002 682 Z" />
            <circle cx="1002" cy="667" r="3" />
            <circle cx="1002" cy="685" r="3" />
          </g>
          <!-- 交汇圆光与红宝石镶嵌芯 -->
          <circle cx="960" cy="676" r="11" fill="#f3d598" stroke="#5d3f16" stroke-width="1" />
          <circle cx="960" cy="676" r="5" fill="#c21f3d" />
          <circle cx="958.5" cy="674.5" r="1.4" fill="#ffe8cc" />
        </g>

        <!-- 三级大理石圣坛台阶与皇家绯红金绣高祭坛 -->
        <rect x="646" y="872" width="628" height="14" :fill="`url(#${uid}-stoneFar)`" stroke="#c99c52" stroke-opacity="0.24" stroke-width="1" />
        <rect x="678" y="858" width="564" height="14" :fill="`url(#${uid}-stoneFar)`" stroke="#d9b062" stroke-opacity="0.28" stroke-width="1" />
        <rect x="706" y="846" width="508" height="13" :fill="`url(#${uid}-stoneFar)`" stroke="#e5c074" stroke-opacity="0.34" stroke-width="1" />

        <!-- 祭坛石台与绯红织锦帷幔 -->
        <rect x="716" y="812" width="488" height="36" fill="#170a10" stroke="#c99c52" stroke-opacity="0.34" stroke-width="1.2" />
        <rect x="704" y="808" width="512" height="8" rx="1.5" fill="#28161c" stroke="#edd090" stroke-opacity="0.52" stroke-width="1.2" />
        <rect x="734" y="818" width="452" height="26" :fill="`url(#${uid}-altarVelvet)`" stroke="#dfb464" stroke-opacity="0.58" stroke-width="1.2" />
        <!-- 刺绣三叶金弧 -->
        <g stroke="#f3d598" stroke-opacity="0.36" stroke-width="1" fill="none">
          <path v-for="ax in altarEmbroideryXs" :key="`emb-${ax}`" :d="`M ${ax - 18} 842 L ${ax - 18} 830 Q ${ax} 820 ${ax + 18} 830 L ${ax + 18} 842`" />
        </g>
        <line x1="734" y1="844" x2="1186" y2="844" stroke="#f3d598" stroke-opacity="0.56" stroke-width="1.6" stroke-dasharray="4 3" />
        <g transform="translate(960 831)">
          <circle cx="0" cy="0" r="9.5" fill="#2c0813" stroke="#f5dca0" stroke-opacity="0.78" stroke-width="1.2" />
          <path d="M -2 -6.5 L 2 -6.5 L 1.5 -1.5 L 6.5 -2 L 6.5 2 L 1.5 1.5 L 2 6.5 L -2 6.5 L -1.5 1.5 L -6.5 2 L -6.5 -2 L -1.5 -1.5 Z" fill="#f5dca0" />
        </g>

        <!-- 哥特镂空三叶圣所栏杆 (Communion Rail，保留宽敞中央甬道) -->
        <g class="communion-rail" stroke="#c99c52" fill="none">
          <!-- 左栏 -->
          <rect x="560" y="862" width="282" height="22" fill="#130a0f" fill-opacity="0.88" stroke-opacity="0.3" stroke-width="1.1" />
          <line x1="556" y1="862" x2="844" y2="862" stroke="#e5c074" stroke-opacity="0.48" stroke-width="2" />
          <path v-for="rx in railLeftXs" :key="`rl-${rx}`" :d="`M ${rx - 10} 884 L ${rx - 10} 873 Q ${rx} 865 ${rx + 10} 873 L ${rx + 10} 884`" stroke-opacity="0.36" stroke-width="1" />
          <!-- 右栏 -->
          <rect x="1078" y="862" width="282" height="22" fill="#130a0f" fill-opacity="0.88" stroke-opacity="0.3" stroke-width="1.1" />
          <line x1="1076" y1="862" x2="1364" y2="862" stroke="#e5c074" stroke-opacity="0.48" stroke-width="2" />
          <path v-for="rx in railRightXs" :key="`rr-${rx}`" :d="`M ${rx - 10} 884 L ${rx - 10} 873 Q ${rx} 865 ${rx + 10} 873 L ${rx + 10} 884`" stroke-opacity="0.36" stroke-width="1" />
        </g>

        <!-- 6 支巴洛克鎏金高脚祭坛烛台（严格锁定 CANDLE_ANCHORS） -->
        <g v-for="cstick in centralAltarCandles" :key="`cs-${cstick.x}`">
          <!-- 阶梯鎏金烛台脚座与宝瓶杆 -->
          <path
            :d="`M ${cstick.x - 10} 810 L ${cstick.x + 10} 810 L ${cstick.x + 5} 802 L ${cstick.x + 3} 790 L ${cstick.x + 6} 784 L ${cstick.x + 3} 778 L ${cstick.x + 10} 774 L ${cstick.x - 10} 774 L ${cstick.x - 3} 778 L ${cstick.x - 6} 784 L ${cstick.x - 3} 790 L ${cstick.x - 5} 802 Z`"
            :fill="`url(#${uid}-ironGilt)`"
          />
          <rect
            :x="cstick.x - 4.5"
            :y="cstick.topY"
            width="9"
            :height="774 - cstick.topY"
            rx="1.5"
            :fill="`url(#${uid}-taperWax)`"
          />
          <rect
            :x="cstick.x - 4.5"
            :y="cstick.topY"
            width="9"
            height="12"
            rx="1.5"
            :fill="`url(#${uid}-taperWaxLit)`"
          />
          <line :x1="cstick.x" :y1="cstick.topY" :x2="cstick.x" :y2="cstick.wickY" stroke="#2a160c" stroke-width="1.2" />
        </g>
      </g>

      <!-- 轻薄低位远景接地雾纱 -->
      <rect x="-40" y="840" width="2000" height="75" :fill="`url(#${uid}-farFloorVeil)`" />

      <!-- 6. 双侧悬吊红宝石圣所长明灯 (Sanctuary Lamps, 638,468 与 1282,468) -->
      <g v-for="lamp in sanctuaryLampsSvg" :key="`slamp-${lamp.x}`" class="sanctuary-lamp">
        <line :x1="lamp.x" y1="-24" :x2="lamp.x" :y2="lamp.y - 34" stroke="#18100d" stroke-width="3" />
        <line :x1="lamp.x" y1="-24" :x2="lamp.x" :y2="lamp.y - 34" stroke="#d9b062" stroke-opacity="0.46" stroke-width="1" stroke-dasharray="6 5" />
        <circle :cx="lamp.x" :cy="lamp.y - 34" r="5" :fill="`url(#${uid}-ironGilt)`" />
        <path :d="`M ${lamp.x} ${lamp.y - 30} L ${lamp.x - 14} ${lamp.y - 6} M ${lamp.x} ${lamp.y - 30} L ${lamp.x + 14} ${lamp.y - 6}`" stroke="#dfb464" stroke-opacity="0.62" stroke-width="1.2" />
        <!-- 绯红玻璃圣灯盏体 -->
        <path
          :d="`M ${lamp.x - 12} ${lamp.y - 10} Q ${lamp.x - 15} ${lamp.y + 8} ${lamp.x} ${lamp.y + 18} Q ${lamp.x + 15} ${lamp.y + 8} ${lamp.x + 12} ${lamp.y - 10} Z`"
          :fill="`url(#${uid}-rubyLampGlass)`"
          stroke="#e7c378"
          stroke-width="1.3"
        />
        <!-- 鎏金灯托与底坠 -->
        <ellipse :cx="lamp.x" :cy="lamp.y - 10" rx="14" ry="3.5" :fill="`url(#${uid}-ironGilt)`" />
        <path :d="`M ${lamp.x} ${lamp.y + 18} L ${lamp.x + 4} ${lamp.y + 28} L ${lamp.x} ${lamp.y + 38} L ${lamp.x - 4} ${lamp.y + 28} Z`" :fill="`url(#${uid}-ironGilt)`" />
      </g>

      <!-- 7. 双侧巴洛克三枝悬吊吊灯 (cx=425, 1495, parallax 0.20) -->
      <g
        v-for="chan in sideChandeliers"
        :key="chan.id"
        class="side-baroque-chandelier"
        :transform="`translate(${chan.cx} 0)`"
      >
        <line x1="0" y1="-24" x2="0" y2="306" stroke="#18100d" stroke-width="5" />
        <line x1="0" y1="-24" x2="0" y2="306" stroke="#c89a49" stroke-opacity="0.48" stroke-width="1.4" stroke-dasharray="9 6" />
        <circle cx="0" cy="308" r="8" fill="none" :stroke="`url(#${uid}-ironGilt)`" stroke-width="2.5" />
        <path d="M -5 316 L 5 316 L 10 348 L 15 366 L 7 386 L 0 400 L -7 386 L -15 366 L -10 348 Z" :fill="`url(#${uid}-ironGilt)`" />
        <path d="M 0 398 L 6 410 L 0 424 L -6 410 Z" fill="#f5dca0" fill-opacity="0.72" stroke="#8a6529" stroke-width="0.9" />

        <!-- 宽弧形巴洛克卷臂 -->
        <g fill="none" stroke-linecap="round">
          <path d="M -8 358 Q -34 378 -60 336" stroke="#1b120d" stroke-width="6.5" />
          <path d="M -8 358 Q -34 378 -60 336" :stroke="`url(#${uid}-ironGilt)`" stroke-width="3" />
          <path d="M 8 358 Q 34 378 60 336" stroke="#1b120d" stroke-width="6.5" />
          <path d="M 8 358 Q 34 378 60 336" :stroke="`url(#${uid}-ironGilt)`" stroke-width="3" />
        </g>

        <!-- 3 支象牙蜂蜡长烛 -->
        <g v-for="taper in chan.tapers" :key="`${chan.id}-${taper.dx}`">
          <path
            :d="`M ${taper.dx - 13} ${taper.cupY} Q ${taper.dx} ${taper.cupY + 6} ${taper.dx + 13} ${taper.cupY} L ${taper.dx + 9} ${taper.cupY + 5} L ${taper.dx - 9} ${taper.cupY + 5} Z`"
            :fill="`url(#${uid}-ironGilt)`"
          />
          <rect
            :x="taper.dx - 4.5"
            :y="taper.topY"
            width="9"
            :height="taper.cupY - taper.topY"
            rx="1.5"
            :fill="`url(#${uid}-taperWax)`"
          />
          <rect
            :x="taper.dx - 4.5"
            :y="taper.topY"
            width="9"
            height="14"
            rx="1.5"
            :fill="`url(#${uid}-taperWaxLit)`"
          />
          <line :x1="taper.dx" :y1="taper.topY" :x2="taper.dx" :y2="taper.wickY" stroke="#2a160c" stroke-width="1.2" />
        </g>
      </g>

      <!-- 8. 中央皇冠巴洛克轮式枝形吊灯（Corona Lucis，center x=960, hoop y=516, parallax 0.20） -->
      <g class="imperial-crown-chandelier">
        <g stroke-linecap="round">
          <line x1="835" y1="-24" x2="960" y2="412" stroke="#18100d" stroke-width="4" />
          <line x1="835" y1="-24" x2="960" y2="412" stroke="#c89a49" stroke-opacity="0.46" stroke-width="1.2" stroke-dasharray="10 7" />
          <line x1="1085" y1="-24" x2="960" y2="412" stroke="#18100d" stroke-width="4" />
          <line x1="1085" y1="-24" x2="960" y2="412" stroke="#c89a49" stroke-opacity="0.46" stroke-width="1.2" stroke-dasharray="10 7" />
        </g>
        <g stroke="#d9b062" stroke-opacity="0.52" stroke-width="1.4" stroke-dasharray="6 4">
          <line x1="960" y1="412" x2="820" y2="510" />
          <line x1="960" y1="412" x2="912" y2="532" />
          <line x1="960" y1="412" x2="1008" y2="532" />
          <line x1="960" y1="412" x2="1100" y2="510" />
        </g>
        <circle cx="960" cy="412" r="9" :fill="`url(#${uid}-ironGilt)`" stroke="#f5dca0" stroke-opacity="0.6" stroke-width="1" />
        <path d="M 960 421 L 966 436 L 960 450 L 954 436 Z" :fill="`url(#${uid}-ironGilt)`" />

        <!-- 后半轮环弧 -->
        <path d="M 808 516 A 152 22 0 0 1 1112 516" fill="none" stroke="#1b120d" stroke-width="10" />
        <path d="M 808 516 A 152 22 0 0 1 1112 516" fill="none" :stroke="`url(#${uid}-ironGilt)`" stroke-width="4" opacity="0.72" />

        <!-- 7 支皇冠长烛（与 CANDLE_ANCHORS 严格像素锁定） -->
        <g v-for="taper in centralChandelierTapers" :key="`cc-${taper.x}`">
          <path
            :d="`M ${taper.x - 11} ${taper.cupY} Q ${taper.x} ${taper.cupY + 5} ${taper.x + 11} ${taper.cupY} L ${taper.x + 8} ${taper.cupY + 4} L ${taper.x - 8} ${taper.cupY + 4} Z`"
            :fill="`url(#${uid}-ironGilt)`"
          />
          <rect
            :x="taper.x - 4"
            :y="taper.topY"
            width="8"
            :height="taper.cupY - taper.topY"
            rx="1.5"
            :fill="`url(#${uid}-taperWax)`"
          />
          <rect
            :x="taper.x - 4"
            :y="taper.topY"
            width="8"
            height="12"
            rx="1.5"
            :fill="`url(#${uid}-taperWaxLit)`"
          />
          <line :x1="taper.x" :y1="taper.topY" :x2="taper.x" :y2="taper.wickY" stroke="#2a160c" stroke-width="1.2" />
        </g>

        <!-- 前半鎏金雕花轮环主带与哥特垛口饰齿 -->
        <path d="M 808 516 A 152 22 0 0 0 1112 516" fill="none" stroke="#19100b" stroke-width="13" />
        <path d="M 808 516 A 152 22 0 0 0 1112 516" fill="none" :stroke="`url(#${uid}-ironGilt)`" stroke-width="6.5" />
        <path d="M 816 518 A 144 19 0 0 0 1104 518" fill="none" stroke="#f7e2b2" stroke-opacity="0.52" stroke-width="1.2" stroke-dasharray="10 7" />

        <g fill="#f5dca0" fill-opacity="0.78">
          <circle cx="834" cy="526" r="2.2" />
          <circle cx="876" cy="534" r="2.2" />
          <circle cx="918" cy="538" r="2.2" />
          <circle cx="960" cy="540" r="2.9" />
          <circle cx="1002" cy="538" r="2.2" />
          <circle cx="1044" cy="534" r="2.2" />
          <circle cx="1086" cy="526" r="2.2" />
        </g>

        <!-- 静态水晶泪滴（微光闪烁由 Canvas CRYSTAL_GLINTS 接管） -->
        <g fill="#f7e2b2">
          <path d="M 820 528 L 823 540 L 820 548 L 817 540 Z" fill-opacity="0.62" />
          <path d="M 866 538 L 869 550 L 866 558 L 863 550 Z" fill-opacity="0.66" />
          <path d="M 912 544 L 915 556 L 912 564 L 909 556 Z" fill-opacity="0.68" />
          <path d="M 960 544 L 966 560 L 960 576 L 954 560 Z" fill-opacity="0.78" stroke="#c99c52" stroke-width="0.9" />
          <path d="M 1008 544 L 1011 556 L 1008 564 L 1005 556 Z" fill-opacity="0.68" />
          <path d="M 1054 538 L 1057 550 L 1054 558 L 1051 550 Z" fill-opacity="0.66" />
          <path d="M 1100 528 L 1103 540 L 1100 548 L 1097 540 Z" fill-opacity="0.62" />
        </g>
      </g>
    </svg>

    <!-- 第2层：100% 静态中近景大理石圣殿地面、绯红礼仪地毯、八芒迷宫地徽、尖拱壁龛簇柱与巴洛克落地烛台 -->
    <svg
      class="scene-svg layer-mid"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="`${uid}-floorBase`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#140a11" />
          <stop offset="22%" stop-color="#0d070b" />
          <stop offset="100%" stop-color="#050305" />
        </linearGradient>

        <linearGradient :id="`${uid}-aisleRunner`" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#5e1022" stop-opacity="0.28" />
          <stop offset="50%" stop-color="#480b19" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#22050d" stop-opacity="0.2" />
        </linearGradient>

        <linearGradient :id="`${uid}-floorHorizonGlow`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#e3a948" stop-opacity="0.26" />
          <stop offset="28%" stop-color="#b94e36" stop-opacity="0.18" />
          <stop offset="50%" stop-color="#f0cb78" stop-opacity="0.28" />
          <stop offset="72%" stop-color="#b94e36" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#e3a948" stop-opacity="0.26" />
        </linearGradient>

        <linearGradient :id="`${uid}-columnLeft`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#060306" />
          <stop offset="52%" stop-color="#130b12" />
          <stop offset="84%" stop-color="#2d1b16" />
          <stop offset="96%" stop-color="#966a2e" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#eac57b" stop-opacity="0.94" />
        </linearGradient>

        <linearGradient :id="`${uid}-columnRight`" x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#060306" />
          <stop offset="52%" stop-color="#130b12" />
          <stop offset="84%" stop-color="#2d1b16" />
          <stop offset="96%" stop-color="#966a2e" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#eac57b" stop-opacity="0.94" />
        </linearGradient>

        <linearGradient :id="`${uid}-brassMid`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#241609" />
          <stop offset="24%" stop-color="#6c4b1c" />
          <stop offset="50%" stop-color="#f8dfa0" />
          <stop offset="72%" stop-color="#ca9c49" />
          <stop offset="100%" stop-color="#241609" />
        </linearGradient>

        <linearGradient :id="`${uid}-plinthGrad`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2e1e19" />
          <stop offset="18%" stop-color="#181014" />
          <stop offset="100%" stop-color="#080507" />
        </linearGradient>

        <linearGradient :id="`${uid}-midWax`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#7d5c3b" />
          <stop offset="26%" stop-color="#e6cfa4" />
          <stop offset="54%" stop-color="#fff4d8" />
          <stop offset="82%" stop-color="#c2a173" />
          <stop offset="100%" stop-color="#5e432a" />
        </linearGradient>

        <linearGradient :id="`${uid}-midWaxGlow`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fff9db" stop-opacity="0.98" />
          <stop offset="26%" stop-color="#ffc569" stop-opacity="0.86" />
          <stop offset="65%" stop-color="#cf8636" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#8f5522" stop-opacity="0" />
        </linearGradient>

        <clipPath :id="`${uid}-floorClip`">
          <rect x="-40" y="875" width="2000" height="235" />
        </clipPath>
      </defs>

      <!-- 经典欧洲大教堂透视纹石地面 (y: 875..1105) -->
      <g class="obsidian-floor-svg">
        <rect x="-40" y="875" width="2000" height="235" :fill="`url(#${uid}-floorBase)`" />
        <!-- 透视棋盘格暗纹 -->
        <g :clip-path="`url(#${uid}-floorClip)`">
          <polygon
            v-for="(tile, idx) in floorDiamonds"
            :key="`ftile-${idx}`"
            :points="tile"
            fill="#281623"
            fill-opacity="0.14"
          />
          <g stroke="#c99c52" fill="none">
            <line
              v-for="ray in floorPerspectiveRays"
              :key="`ray-${ray.xBottom}`"
              x1="960"
              y1="540"
              :x2="ray.xBottom"
              y2="1120"
              stroke-opacity="0.14"
              stroke-width="1.15"
            />
            <line
              v-for="(fy, idx) in floorHorizontals"
              :key="`fh-${fy}`"
              x1="-40"
              :y1="fy"
              x2="1960"
              :y2="fy"
              :stroke-opacity="0.11 + idx * 0.015"
              stroke-width="1"
            />
          </g>
        </g>

        <!-- 绯红丝绒中轴礼仪地毯 -->
        <path d="M 852 875 L 1068 875 L 1168 1105 L 752 1105 Z" :fill="`url(#${uid}-aisleRunner)`" />
        <line x1="858" y1="875" x2="764" y2="1105" stroke="#dfb464" stroke-opacity="0.3" stroke-width="1.4" />
        <line x1="1062" y1="875" x2="1156" y2="1105" stroke="#dfb464" stroke-opacity="0.3" stroke-width="1.4" />

        <!-- 透视压缩大教堂迷宫/八芒星镶金地徽 (center: 960, 968) -->
        <g class="floor-medallion" transform="translate(960 968)" fill="none" stroke="#dcb263">
          <ellipse cx="0" cy="0" rx="268" ry="56" stroke-opacity="0.28" stroke-width="1.7" />
          <ellipse cx="0" cy="0" rx="250" ry="52" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="10 6" />
          <ellipse cx="0" cy="0" rx="188" ry="40" stroke-opacity="0.24" stroke-width="1.4" />
          <ellipse cx="0" cy="0" rx="108" ry="22" stroke-opacity="0.26" stroke-width="1.3" />
          <ellipse cx="0" cy="0" rx="38" ry="8" stroke-opacity="0.3" stroke-width="1.2" />
          <polygon
            points="0,-54 46,-16 186,0 46,16 0,54 -46,16 -186,0 -46,-16"
            stroke-opacity="0.26"
            stroke-width="1.25"
          />
          <polygon
            points="182,-38 30,-22 0,-54 -30,-22 -182,-38 -58,0 -182,38 -30,22 0,54 30,22 182,38 58,0"
            stroke-opacity="0.2"
            stroke-width="1"
          />
          <polygon points="0,-10 24,0 0,10 -24,0" fill="#dfb464" fill-opacity="0.18" stroke-opacity="0.34" stroke-width="1" />
        </g>

        <line x1="-40" y1="875" x2="1960" y2="875" :stroke="`url(#${uid}-floorHorizonGlow)`" stroke-width="2" />
      </g>

      <!-- 左右前景簇状哥特石柱与雕花尖拱壁龛 -->
      <g class="foreground-columns">
        <!-- 左侧簇柱 (x: -28..162) -->
        <rect x="-28" y="148" width="188" height="732" :fill="`url(#${uid}-columnLeft)`" />
        <g stroke="#070407" stroke-opacity="0.68" stroke-width="3">
          <line x1="22" y1="158" x2="22" y2="876" />
          <line x1="126" y1="158" x2="126" y2="876" />
        </g>
        <g stroke="#e0b564" stroke-opacity="0.24" stroke-width="1.2">
          <line x1="26" y1="162" x2="26" y2="874" />
          <line x1="130" y1="162" x2="130" y2="874" />
        </g>
        <!-- 柱面尖拱三叶石龛 (y: 260..465) -->
        <path d="M 42 465 L 42 320 Q 42 276 74 260 Q 106 276 106 320 L 106 465 Z" fill="#0d070c" stroke="#d9b062" stroke-opacity="0.34" stroke-width="1.4" />
        <path d="M 48 462 L 48 326 Q 48 292 74 276 Q 100 292 100 326 L 100 462" fill="none" stroke="#c99c52" stroke-opacity="0.2" stroke-width="1" />
        <path d="M 74 252 L 80 264 L 68 264 Z" fill="#dfb464" fill-opacity="0.46" />
        <!-- 雕花柱头与侧拱起券肋 -->
        <path d="M -32 146 L 172 146 L 164 166 L -28 166 Z" fill="#1d1218" stroke="#dfb464" stroke-opacity="0.44" stroke-width="1.4" />
        <path d="M -28 128 L 178 128 L 172 144 L -28 144 Z" fill="#120b10" stroke="#f0cf88" stroke-opacity="0.36" stroke-width="1.2" />
        <path d="M 124 130 Q 248 16 468 -38" fill="none" stroke="#130b12" stroke-width="38" />
        <path d="M 124 130 Q 248 16 468 -38" fill="none" stroke="#e2b969" stroke-opacity="0.28" stroke-width="1.5" />
        <!-- 石柱底座 -->
        <path d="M -32 875 L 172 875 L 180 924 L -32 924 Z" :fill="`url(#${uid}-plinthGrad)`" stroke="#c99c52" stroke-opacity="0.32" stroke-width="1.2" />

        <!-- 右侧簇柱 (x: 1758..1948) -->
        <rect x="1760" y="148" width="188" height="732" :fill="`url(#${uid}-columnRight)`" />
        <g stroke="#070407" stroke-opacity="0.68" stroke-width="3">
          <line x1="1898" y1="158" x2="1898" y2="876" />
          <line x1="1794" y1="158" x2="1794" y2="876" />
        </g>
        <g stroke="#e0b564" stroke-opacity="0.24" stroke-width="1.2">
          <line x1="1894" y1="162" x2="1894" y2="874" />
          <line x1="1790" y1="162" x2="1790" y2="874" />
        </g>
        <path d="M 1814 465 L 1814 320 Q 1814 276 1846 260 Q 1878 276 1878 320 L 1878 465 Z" fill="#0d070c" stroke="#d9b062" stroke-opacity="0.34" stroke-width="1.4" />
        <path d="M 1820 462 L 1820 326 Q 1820 292 1846 276 Q 1872 292 1872 326 L 1872 462" fill="none" stroke="#c99c52" stroke-opacity="0.2" stroke-width="1" />
        <path d="M 1846 252 L 1852 264 L 1840 264 Z" fill="#dfb464" fill-opacity="0.46" />
        <path d="M 1748 146 L 1952 146 L 1948 166 L 1756 166 Z" fill="#1d1218" stroke="#dfb464" stroke-opacity="0.44" stroke-width="1.4" />
        <path d="M 1742 128 L 1948 128 L 1948 144 L 1748 144 Z" fill="#120b10" stroke="#f0cf88" stroke-opacity="0.36" stroke-width="1.2" />
        <path d="M 1796 130 Q 1672 16 1452 -38" fill="none" stroke="#130b12" stroke-width="38" />
        <path d="M 1796 130 Q 1672 16 1452 -38" fill="none" stroke="#e2b969" stroke-opacity="0.28" stroke-width="1.5" />
        <path d="M 1748 875 L 1952 875 L 1952 924 L 1740 924 Z" :fill="`url(#${uid}-plinthGrad)`" stroke="#c99c52" stroke-opacity="0.32" stroke-width="1.2" />
      </g>

      <!-- 双侧巴洛克壁灯 (wick tips: 178,512 与 1742,512) -->
      <g class="wall-sconces">
        <g>
          <path d="M 150 548 L 150 612 L 158 612 L 158 548 Z" :fill="`url(#${uid}-brassMid)`" />
          <path d="M 156 584 Q 172 580 178 558" fill="none" stroke="#1b110c" stroke-width="7" stroke-linecap="round" />
          <path d="M 156 584 Q 172 580 178 558" fill="none" :stroke="`url(#${uid}-brassMid)`" stroke-width="3.2" stroke-linecap="round" />
          <path d="M 162 552 Q 178 560 194 552 L 188 559 L 168 559 Z" :fill="`url(#${uid}-brassMid)`" />
          <rect x="172.5" y="518" width="11" height="35" rx="1.8" :fill="`url(#${uid}-midWax)`" />
          <rect x="172.5" y="518" width="11" height="16" rx="1.8" :fill="`url(#${uid}-midWaxGlow)`" />
          <line x1="178" y1="518" x2="178" y2="512" stroke="#2c170d" stroke-width="1.4" />
        </g>

        <g>
          <path d="M 1762 548 L 1762 612 L 1770 612 L 1770 548 Z" :fill="`url(#${uid}-brassMid)`" />
          <path d="M 1764 584 Q 1748 580 1742 558" fill="none" stroke="#1b110c" stroke-width="7" stroke-linecap="round" />
          <path d="M 1764 584 Q 1748 580 1742 558" fill="none" :stroke="`url(#${uid}-brassMid)`" stroke-width="3.2" stroke-linecap="round" />
          <path d="M 1726 552 Q 1742 560 1758 552 L 1752 559 L 1732 559 Z" :fill="`url(#${uid}-brassMid)`" />
          <rect x="1736.5" y="518" width="11" height="35" rx="1.8" :fill="`url(#${uid}-midWax)`" />
          <rect x="1736.5" y="518" width="11" height="16" rx="1.8" :fill="`url(#${uid}-midWaxGlow)`" />
          <line x1="1742" y1="518" x2="1742" y2="512" stroke="#2c170d" stroke-width="1.4" />
        </g>
      </g>

      <!-- 左右华丽五枝巴洛克教堂落地烛台 (cx=236, 1684) -->
      <g
        v-for="stand in candelabras"
        :key="stand.id"
        class="grand-candelabra"
        :transform="`translate(${stand.cx} 0)`"
      >
        <rect x="-46" y="886" width="92" height="18" rx="2" :fill="`url(#${uid}-plinthGrad)`" stroke="#c99c52" stroke-opacity="0.36" stroke-width="1.1" />
        <rect x="-56" y="902" width="112" height="18" rx="2" :fill="`url(#${uid}-plinthGrad)`" stroke="#c99c52" stroke-opacity="0.26" stroke-width="1" />

        <path
          d="M -6 854 Q -24 858 -34 886 L -22 886 Q -14 868 0 866 Q 14 868 22 886 L 34 886 Q 24 858 6 854 Z"
          :fill="`url(#${uid}-brassMid)`"
        />
        <ellipse cx="0" cy="884" rx="26" ry="4.5" :fill="`url(#${uid}-brassMid)`" />

        <path
          d="M -6 764 L 6 764 L 8 786 L 14 802 L 7 818 L 12 834 L 7 848 L 10 862 L -10 862 L -7 848 L -12 834 L -7 818 L -14 802 L -8 786 Z"
          :fill="`url(#${uid}-brassMid)`"
        />
        <ellipse cx="0" cy="802" rx="15" ry="6" :fill="`url(#${uid}-brassMid)`" />
        <ellipse cx="0" cy="834" rx="13" ry="5" :fill="`url(#${uid}-brassMid)`" />

        <g fill="none" stroke-linecap="round">
          <path d="M -9 804 Q -46 840 -78 792" stroke="#18100a" stroke-width="9" />
          <path d="M -9 804 Q -46 840 -78 792" :stroke="`url(#${uid}-brassMid)`" stroke-width="4.2" />
          <path d="M -7 790 Q -28 814 -40 772" stroke="#18100a" stroke-width="8" />
          <path d="M -7 790 Q -28 814 -40 772" :stroke="`url(#${uid}-brassMid)`" stroke-width="3.6" />
          <path d="M 7 790 Q 28 814 40 772" stroke="#18100a" stroke-width="8" />
          <path d="M 7 790 Q 28 814 40 772" :stroke="`url(#${uid}-brassMid)`" stroke-width="3.6" />
          <path d="M 9 804 Q 46 840 78 792" stroke="#18100a" stroke-width="9" />
          <path d="M 9 804 Q 46 840 78 792" :stroke="`url(#${uid}-brassMid)`" stroke-width="4.2" />
        </g>

        <g v-for="branch in stand.branches" :key="`${stand.id}-${branch.dx}`">
          <path
            :d="`M ${branch.dx - 16} ${branch.cupY} Q ${branch.dx} ${branch.cupY + 8} ${branch.dx + 16} ${branch.cupY} L ${branch.dx + 11} ${branch.cupY + 6} L ${branch.dx - 11} ${branch.cupY + 6} Z`"
            :fill="`url(#${uid}-brassMid)`"
          />
          <rect
            :x="branch.dx - branch.w / 2"
            :y="branch.topY"
            :width="branch.w"
            :height="branch.cupY - branch.topY"
            rx="2"
            :fill="`url(#${uid}-midWax)`"
          />
          <rect
            :x="branch.dx - branch.w / 2"
            :y="branch.topY"
            :width="branch.w"
            height="22"
            rx="2"
            :fill="`url(#${uid}-midWaxGlow)`"
          />
          <path
            :d="`M ${branch.dx - branch.w * 0.28} ${branch.topY + 2} L ${branch.dx - branch.w * 0.28} ${branch.topY + branch.dripL} M ${branch.dx + branch.w * 0.26} ${branch.topY + 2} L ${branch.dx + branch.w * 0.26} ${branch.topY + branch.dripR}`"
            stroke="#f9ebce"
            stroke-opacity="0.76"
            stroke-width="1.6"
            stroke-linecap="round"
          />
          <line :x1="branch.dx" :y1="branch.topY" :x2="branch.dx" :y2="branch.wickY" stroke="#2c170d" stroke-width="1.5" />
        </g>
      </g>

      <!-- 8 支祭坛粗蜂蜡柱与中通道祈愿柱 -->
      <g class="altar-pillars">
        <g v-for="pillar in altarPillars" :key="`pillar-${pillar.x}`">
          <ellipse :cx="pillar.x" :cy="pillar.baseY + 2" :rx="pillar.w * 0.72" ry="5" :fill="`url(#${uid}-brassMid)`" />
          <rect
            :x="pillar.x - pillar.w / 2"
            :y="pillar.topY"
            :width="pillar.w"
            :height="pillar.baseY - pillar.topY"
            rx="2.5"
            :fill="`url(#${uid}-midWax)`"
          />
          <ellipse
            :cx="pillar.x"
            :cy="pillar.topY + 1"
            :rx="pillar.w / 2"
            ry="3.2"
            fill="#fff2cc"
            fill-opacity="0.9"
          />
          <rect
            :x="pillar.x - pillar.w / 2"
            :y="pillar.topY"
            :width="pillar.w"
            :height="Math.min(34, (pillar.baseY - pillar.topY) * 0.45)"
            rx="2.5"
            :fill="`url(#${uid}-midWaxGlow)`"
          />
          <path
            :d="`M ${pillar.x - pillar.w * 0.3} ${pillar.topY + 2} L ${pillar.x - pillar.w * 0.3} ${pillar.topY + pillar.dripL} M ${pillar.x + pillar.w * 0.24} ${pillar.topY + 2} L ${pillar.x + pillar.w * 0.24} ${pillar.topY + pillar.dripR}`"
            stroke="#faeacc"
            stroke-opacity="0.72"
            stroke-width="2"
            stroke-linecap="round"
          />
          <line :x1="pillar.x" :y1="pillar.topY" :x2="pillar.x" :y2="pillar.wickY" stroke="#2c170d" stroke-width="1.6" />
        </g>
      </g>
    </svg>

    <!-- 第3层：单统一超轻量实时烛光与光影画布（无 save/restore、无每帧分配、无 blur） -->
    <canvas ref="candlelightCanvas" class="candlelight-canvas"></canvas>

    <!-- 第4层：100% 静态哥特尖拱鎏金角饰与圣殿边框（小窗自动隐藏） -->
    <div class="sanctuary-frame">
      <svg class="frame-corner top-left" viewBox="0 0 132 132" fill="none">
        <path d="M 2 102 L 2 24 L 24 2 L 102 2" stroke="#dfb464" stroke-opacity="0.44" stroke-width="1.4" />
        <path d="M 9 76 L 9 28 L 28 9 L 76 9" stroke="#f3d598" stroke-opacity="0.26" stroke-width="0.9" />
        <path d="M 24 2 Q 36 18 58 6 M 2 24 Q 18 36 6 58" stroke="#dfb464" stroke-opacity="0.34" stroke-width="1.1" />
        <path d="M 20 38 Q 30 22 46 28 M 38 20 Q 22 30 28 46" stroke="#f3d598" stroke-opacity="0.3" stroke-width="0.9" />
        <g transform="translate(22 22)">
          <circle cx="0" cy="0" r="8.5" stroke="#dfb464" stroke-opacity="0.52" stroke-width="1" />
          <path d="M 0 -6.5 L 2.5 -2.5 L 6.5 0 L 2.5 2.5 L 0 6.5 L -2.5 2.5 L -6.5 0 L -2.5 -2.5 Z" fill="#a91d36" fill-opacity="0.82" stroke="#f3d598" stroke-width="0.85" />
        </g>
        <path d="M 68 2 L 72 6 L 68 10 L 64 6 Z" fill="#dfb464" fill-opacity="0.4" />
        <path d="M 2 68 L 6 72 L 10 68 L 6 64 Z" fill="#dfb464" fill-opacity="0.4" />
      </svg>

      <svg class="frame-corner top-right" viewBox="0 0 132 132" fill="none">
        <path d="M 130 102 L 130 24 L 108 2 L 30 2" stroke="#dfb464" stroke-opacity="0.44" stroke-width="1.4" />
        <path d="M 123 76 L 123 28 L 104 9 L 56 9" stroke="#f3d598" stroke-opacity="0.26" stroke-width="0.9" />
        <path d="M 108 2 Q 96 18 74 6 M 130 24 Q 114 36 126 58" stroke="#dfb464" stroke-opacity="0.34" stroke-width="1.1" />
        <path d="M 112 38 Q 102 22 86 28 M 94 20 Q 110 30 104 46" stroke="#f3d598" stroke-opacity="0.3" stroke-width="0.9" />
        <g transform="translate(110 22)">
          <circle cx="0" cy="0" r="8.5" stroke="#dfb464" stroke-opacity="0.52" stroke-width="1" />
          <path d="M 0 -6.5 L 2.5 -2.5 L 6.5 0 L 2.5 2.5 L 0 6.5 L -2.5 2.5 L -6.5 0 L -2.5 -2.5 Z" fill="#a91d36" fill-opacity="0.82" stroke="#f3d598" stroke-width="0.85" />
        </g>
        <path d="M 64 2 L 60 6 L 64 10 L 68 6 Z" fill="#dfb464" fill-opacity="0.4" />
        <path d="M 130 68 L 126 72 L 122 68 L 126 64 Z" fill="#dfb464" fill-opacity="0.4" />
      </svg>

      <svg class="frame-corner bottom-left" viewBox="0 0 132 132" fill="none">
        <path d="M 2 30 L 2 108 L 24 130 L 102 130" stroke="#dfb464" stroke-opacity="0.4" stroke-width="1.4" />
        <path d="M 9 56 L 9 104 L 28 123 L 76 123" stroke="#f3d598" stroke-opacity="0.24" stroke-width="0.9" />
        <path d="M 24 130 Q 36 114 58 126 M 2 108 Q 18 96 6 74" stroke="#dfb464" stroke-opacity="0.32" stroke-width="1.1" />
        <path d="M 20 94 Q 30 110 46 104 M 38 112 Q 22 102 28 86" stroke="#f3d598" stroke-opacity="0.28" stroke-width="0.9" />
        <g transform="translate(22 110)">
          <circle cx="0" cy="0" r="8.5" stroke="#dfb464" stroke-opacity="0.48" stroke-width="1" />
          <path d="M 0 -6.5 L 2.5 -2.5 L 6.5 0 L 2.5 2.5 L 0 6.5 L -2.5 2.5 L -6.5 0 L -2.5 -2.5 Z" fill="#a91d36" fill-opacity="0.8" stroke="#f3d598" stroke-width="0.85" />
        </g>
        <path d="M 68 130 L 72 126 L 68 122 L 64 126 Z" fill="#dfb464" fill-opacity="0.38" />
        <path d="M 2 64 L 6 60 L 10 64 L 6 68 Z" fill="#dfb464" fill-opacity="0.38" />
      </svg>

      <svg class="frame-corner bottom-right" viewBox="0 0 132 132" fill="none">
        <path d="M 130 30 L 130 108 L 108 130 L 30 130" stroke="#dfb464" stroke-opacity="0.4" stroke-width="1.4" />
        <path d="M 123 56 L 123 104 L 104 123 L 56 123" stroke="#f3d598" stroke-opacity="0.24" stroke-width="0.9" />
        <path d="M 108 130 Q 96 114 74 126 M 130 108 Q 114 96 126 74" stroke="#dfb464" stroke-opacity="0.32" stroke-width="1.1" />
        <path d="M 112 94 Q 102 110 86 104 M 94 112 Q 110 102 104 86" stroke="#f3d598" stroke-opacity="0.28" stroke-width="0.9" />
        <g transform="translate(110 110)">
          <circle cx="0" cy="0" r="8.5" stroke="#dfb464" stroke-opacity="0.48" stroke-width="1" />
          <path d="M 0 -6.5 L 2.5 -2.5 L 6.5 0 L 2.5 2.5 L 0 6.5 L -2.5 2.5 L -6.5 0 L -2.5 -2.5 Z" fill="#a91d36" fill-opacity="0.8" stroke="#f3d598" stroke-width="0.85" />
        </g>
        <path d="M 64 130 L 60 126 L 64 122 L 68 126 Z" fill="#dfb464" fill-opacity="0.38" />
        <path d="M 130 64 L 126 60 L 122 64 L 126 68 Z" fill="#dfb464" fill-opacity="0.38" />
      </svg>

      <div class="frame-divider divider-top"></div>
      <div class="frame-divider divider-bottom"></div>
    </div>

    <!-- 第5层：防色带天鹅绒胶片微噪点 -->
    <div
      v-if="grainTextureUrl"
      class="velvet-grain"
      :style="{ backgroundImage: `url(${grainTextureUrl})` }"
    ></div>

    <!-- 第6层：柔和天鹅绒暗角遮罩 -->
    <div class="sanctuary-vignette"></div>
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

const uid = `gs-${Math.random().toString(36).slice(2, 9)}`

const SVG_WIDTH = 1920
const SVG_HEIGHT = 1080
const SVG_BLEED = 24
const PARALLAX_FAR = 0.2
const PARALLAX_MID = 0.48
const FLOOR_HORIZON_SVG_Y = 882
const ROSE_CENTER_SVG_X = 960
const ROSE_CENTER_SVG_Y = 248

const containerRef = ref<HTMLElement | null>(null)
const candlelightCanvas = ref<HTMLCanvasElement | null>(null)
const grainTextureUrl = ref('')

const settingsStore = useSettingsStore()
const playerStore = usePlayerStore()

const isDocumentHidden = ref(typeof document !== 'undefined' ? document.hidden : false)
const prefersReducedMotion = ref(false)

// 零唤醒暂停条件：低内存 / 页面不可见 / 减少动态效果 / 歌词全屏覆盖时暂停根部背景实例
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
interface RosePetalDef {
  idx: number
  d: string
  innerD: string
  fillId: string
}

interface PointFillDef {
  idx: number
  x: number
  y: number
  fillId: string
}

interface OrganPipeDef {
  x: number
  w: number
  topY: number
  bottomY: number
  mouthY: number
}

const buildRosePetals = (): RosePetalDef[] => {
  const fillCycle = ['glassRuby', 'glassSapphire', 'glassAmber', 'glassAmethyst', 'glassEmerald']
  const list: RosePetalDef[] = []
  for (let i = 0; i < 12; i++) {
    const aMid = (i * 30 - 90) * (Math.PI / 180)
    const span = 12.6 * (Math.PI / 180)
    const aL = aMid - span
    const aR = aMid + span
    const r0 = 38
    const rShoulder = 112
    const rTip = 158

    const x0L = Math.cos(aL * 0.999) * r0
    const y0L = Math.sin(aL * 0.999) * r0
    const x0R = Math.cos(aR * 1.001) * r0
    const y0R = Math.sin(aR * 1.001) * r0
    const xSL = Math.cos(aL) * rShoulder
    const ySL = Math.sin(aL) * rShoulder
    const xSR = Math.cos(aR) * rShoulder
    const ySR = Math.sin(aR) * rShoulder
    const xTip = Math.cos(aMid) * rTip
    const yTip = Math.sin(aMid) * rTip

    const d = [
      `M ${x0L.toFixed(1)} ${y0L.toFixed(1)}`,
      `Q ${(Math.cos(aL - 0.045) * 76).toFixed(1)} ${(Math.sin(aL - 0.045) * 76).toFixed(1)} ${xSL.toFixed(1)} ${ySL.toFixed(1)}`,
      `Q ${(Math.cos(aMid - 0.14) * 146).toFixed(1)} ${(Math.sin(aMid - 0.14) * 146).toFixed(1)} ${xTip.toFixed(1)} ${yTip.toFixed(1)}`,
      `Q ${(Math.cos(aMid + 0.14) * 146).toFixed(1)} ${(Math.sin(aMid + 0.14) * 146).toFixed(1)} ${xSR.toFixed(1)} ${ySR.toFixed(1)}`,
      `Q ${(Math.cos(aR + 0.045) * 76).toFixed(1)} ${(Math.sin(aR + 0.045) * 76).toFixed(1)} ${x0R.toFixed(1)} ${y0R.toFixed(1)}`,
      'Z'
    ].join(' ')

    const innerD = [
      `M ${(Math.cos(aMid - 0.08) * 56).toFixed(1)} ${(Math.sin(aMid - 0.08) * 56).toFixed(1)}`,
      `Q ${(Math.cos(aMid - 0.12) * 116).toFixed(1)} ${(Math.sin(aMid - 0.12) * 116).toFixed(1)} ${(Math.cos(aMid) * 144).toFixed(1)} ${(Math.sin(aMid) * 144).toFixed(1)}`,
      `Q ${(Math.cos(aMid + 0.12) * 116).toFixed(1)} ${(Math.sin(aMid + 0.12) * 116).toFixed(1)} ${(Math.cos(aMid + 0.08) * 56).toFixed(1)} ${(Math.sin(aMid + 0.08) * 56).toFixed(1)}`
    ].join(' ')

    list.push({ idx: i, d, innerD, fillId: fillCycle[i % fillCycle.length] })
  }
  return list
}

const buildInnerLancetPetals = (): Array<{ idx: number; d: string; fillId: string }> => {
  const fillCycle = ['glassAmber', 'glassRuby', 'glassSapphire', 'glassEmerald']
  return Array.from({ length: 12 }, (_, i) => {
    const aMid = (i * 30 - 90) * (Math.PI / 180)
    const span = 11 * (Math.PI / 180)
    const r0 = 36
    const rTip = 94
    const xL = Math.cos(aMid - span) * r0
    const yL = Math.sin(aMid - span) * r0
    const xR = Math.cos(aMid + span) * r0
    const yR = Math.sin(aMid + span) * r0
    const xTip = Math.cos(aMid) * rTip
    const yTip = Math.sin(aMid) * rTip
    const cL = 72
    return {
      idx: i,
      d: `M ${xL.toFixed(1)} ${yL.toFixed(1)} Q ${(Math.cos(aMid - span * 0.72) * cL).toFixed(1)} ${(Math.sin(aMid - span * 0.72) * cL).toFixed(1)} ${xTip.toFixed(1)} ${yTip.toFixed(1)} Q ${(Math.cos(aMid + span * 0.72) * cL).toFixed(1)} ${(Math.sin(aMid + span * 0.72) * cL).toFixed(1)} ${xR.toFixed(1)} ${yR.toFixed(1)} Z`,
      fillId: fillCycle[i % fillCycle.length]
    }
  })
}

// 左右翼各 9 根弧形鎏金管风琴音管（共 18 根）
const buildOrganPipes = (): OrganPipeDef[] => {
  const pipes: OrganPipeDef[] = []
  for (let i = 0; i < 9; i++) {
    const dist = Math.abs(i - 4)
    pipes.push({
      x: 736 + i * 13.5,
      w: 10.6 - dist * 0.4,
      topY: 572 + dist * 11,
      bottomY: 806,
      mouthY: 780
    })
  }
  for (let i = 0; i < 9; i++) {
    const dist = Math.abs(i - 4)
    pipes.push({
      x: 1076 + i * 13.5,
      w: 10.6 - dist * 0.4,
      topY: 572 + dist * 11,
      bottomY: 806,
      mouthY: 780
    })
  }
  return pipes
}

const buildFloorDiamonds = (): string[] => {
  const ys = [875, 902, 938, 986, 1046, 1105]
  const xsBottom = [-80, 180, 440, 700, 960, 1220, 1480, 1740, 2000]
  const project = (xb: number, y: number) => {
    const t = (y - 540) / (1105 - 540)
    return 960 + (xb - 960) * t
  }
  const polys: string[] = []
  for (let r = 0; r < ys.length - 1; r++) {
    const y0 = ys[r]
    const y1 = ys[r + 1]
    for (let c = 0; c < xsBottom.length - 1; c++) {
      if ((r + c) % 2 !== 0) continue
      const x00 = project(xsBottom[c], y0)
      const x10 = project(xsBottom[c + 1], y0)
      const x11 = project(xsBottom[c + 1], y1)
      const x01 = project(xsBottom[c], y1)
      polys.push(`${x00.toFixed(1)},${y0} ${x10.toFixed(1)},${y0} ${x11.toFixed(1)},${y1} ${x01.toFixed(1)},${y1}`)
    }
  }
  return polys
}

const rosePetals = buildRosePetals()
const innerLancetPetals = buildInnerLancetPetals()
const organPipes = buildOrganPipes()
const floorDiamonds = buildFloorDiamonds()

const roseSpandrels = [
  { x: -198, y: -118, fillId: 'glassAmber' },
  { x: 198, y: -118, fillId: 'glassAmber' },
  { x: -196, y: 128, fillId: 'glassRuby' },
  { x: 196, y: 128, fillId: 'glassSapphire' }
]

const vaultBosses = [
  { x: 960, y: 22 },
  { x: 600, y: 92 },
  { x: 1320, y: 92 }
]

const outerOculi: PointFillDef[] = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * 30 - 75) * (Math.PI / 180)
  const fills = ['glassAmber', 'glassRuby', 'glassSapphire', 'glassAmethyst', 'glassEmerald']
  return {
    idx: i,
    x: Number((Math.cos(angle) * 172).toFixed(1)),
    y: Number((Math.sin(angle) * 172).toFixed(1)),
    fillId: fills[i % fills.length]
  }
})

const sixfoilPts: PointFillDef[] = Array.from({ length: 6 }, (_, i) => {
  const angle = (i * 60 - 90) * (Math.PI / 180)
  const fills = ['glassRuby', 'glassAmber', 'glassEmerald']
  return {
    idx: i,
    x: Number((Math.cos(angle) * 19).toFixed(1)),
    y: Number((Math.sin(angle) * 19).toFixed(1)),
    fillId: fills[i % fills.length]
  }
})

const outerBeads = Array.from({ length: 24 }, (_, i) => {
  const angle = (i * 15 - 90) * (Math.PI / 180)
  return {
    idx: i,
    x: Number((Math.cos(angle) * 210).toFixed(1)),
    y: Number((Math.sin(angle) * 210).toFixed(1))
  }
})

const filigreeSpokes = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * 30 - 75) * (Math.PI / 180)
  return {
    idx: i,
    x1: Number((Math.cos(angle) * 102).toFixed(1)),
    y1: Number((Math.sin(angle) * 102).toFixed(1)),
    x2: Number((Math.cos(angle) * 146).toFixed(1)),
    y2: Number((Math.sin(angle) * 146).toFixed(1))
  }
})

const crossSunRays = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * 30) * (Math.PI / 180)
  return {
    idx: i,
    x2: Number((960 + Math.cos(angle) * 64).toFixed(1)),
    y2: Number((676 + Math.sin(angle) * 64).toFixed(1))
  }
})

const triforiumXs = [590, 650, 710, 770, 830, 890, 1030, 1090, 1150, 1210, 1270, 1330]
const altarEmbroideryXs = [760, 804, 848, 892, 1028, 1072, 1116, 1160]
const railLeftXs = [580, 616, 652, 688, 724, 760, 796, 828]
const railRightXs = [1092, 1124, 1160, 1196, 1232, 1268, 1304, 1340]
const outerLancetRows = [370, 444, 518, 592]
const apseLancetRows = [536, 612, 688]

const floorPerspectiveRays = [
  { xBottom: -80 },
  { xBottom: 180 },
  { xBottom: 440 },
  { xBottom: 700 },
  { xBottom: 960 },
  { xBottom: 1220 },
  { xBottom: 1480 },
  { xBottom: 1740 },
  { xBottom: 2000 }
]
const floorHorizontals = [902, 938, 986, 1046]

// 悬吊红宝石圣所长明灯
const sanctuaryLampsSvg = [
  { x: 638, y: 468 },
  { x: 1282, y: 468 }
]

// 双侧巴洛克三枝吊灯（6 支蜡烛）
const sideChandeliers = [
  {
    id: 'left',
    cx: 425,
    tapers: [
      { dx: -60, wickY: 294, topY: 300, cupY: 336 },
      { dx: 0, wickY: 274, topY: 280, cupY: 318 },
      { dx: 60, wickY: 294, topY: 300, cupY: 336 }
    ]
  },
  {
    id: 'right',
    cx: 1495,
    tapers: [
      { dx: -60, wickY: 294, topY: 300, cupY: 336 },
      { dx: 0, wickY: 274, topY: 280, cupY: 318 },
      { dx: 60, wickY: 294, topY: 300, cupY: 336 }
    ]
  }
]

// 中央皇冠吊灯 Corona Lucis（7 支长烛）
const centralChandelierTapers = [
  { x: 820, wickY: 478, topY: 483, cupY: 514 },
  { x: 866, wickY: 486, topY: 491, cupY: 524 },
  { x: 912, wickY: 492, topY: 497, cupY: 532 },
  { x: 960, wickY: 484, topY: 489, cupY: 534 },
  { x: 1008, wickY: 492, topY: 497, cupY: 532 },
  { x: 1054, wickY: 486, topY: 491, cupY: 524 },
  { x: 1100, wickY: 478, topY: 483, cupY: 514 }
]

// 6 支高脚鎏金祭坛烛台（baseY: 810）
const centralAltarCandles = [
  { x: 764, wickY: 756, topY: 761 },
  { x: 820, wickY: 744, topY: 749 },
  { x: 876, wickY: 734, topY: 739 },
  { x: 1044, wickY: 734, topY: 739 },
  { x: 1100, wickY: 744, topY: 749 },
  { x: 1156, wickY: 756, topY: 761 }
]

// 前景五枝巴洛克落地烛台（10 支）
const candelabras = [
  {
    id: 'left',
    cx: 236,
    branches: [
      { dx: -78, w: 11, wickY: 744, topY: 750, cupY: 790, dripL: 19, dripR: 11 },
      { dx: -40, w: 11, wickY: 720, topY: 726, cupY: 770, dripL: 14, dripR: 22 },
      { dx: 0, w: 12, wickY: 694, topY: 700, cupY: 760, dripL: 24, dripR: 16 },
      { dx: 40, w: 11, wickY: 720, topY: 726, cupY: 770, dripL: 21, dripR: 12 },
      { dx: 78, w: 11, wickY: 744, topY: 750, cupY: 790, dripL: 13, dripR: 18 }
    ]
  },
  {
    id: 'right',
    cx: 1684,
    branches: [
      { dx: -78, w: 11, wickY: 744, topY: 750, cupY: 790, dripL: 16, dripR: 11 },
      { dx: -40, w: 11, wickY: 720, topY: 726, cupY: 770, dripL: 20, dripR: 13 },
      { dx: 0, w: 12, wickY: 694, topY: 700, cupY: 760, dripL: 15, dripR: 24 },
      { dx: 40, w: 11, wickY: 720, topY: 726, cupY: 770, dripL: 12, dripR: 19 },
      { dx: 78, w: 11, wickY: 744, topY: 750, cupY: 790, dripL: 18, dripR: 12 }
    ]
  }
]

// 8 支祭坛粗蜂蜡柱与中通道祈愿柱
const altarPillars = [
  { x: 98, w: 28, wickY: 818, topY: 824, baseY: 912, dripL: 34, dripR: 22 },
  { x: 134, w: 24, wickY: 856, topY: 862, baseY: 926, dripL: 22, dripR: 30 },
  { x: 356, w: 26, wickY: 844, topY: 850, baseY: 920, dripL: 28, dripR: 18 },
  { x: 528, w: 20, wickY: 876, topY: 882, baseY: 932, dripL: 18, dripR: 13 },
  { x: 1392, w: 20, wickY: 876, topY: 882, baseY: 932, dripL: 15, dripR: 19 },
  { x: 1564, w: 26, wickY: 844, topY: 850, baseY: 920, dripL: 20, dripR: 30 },
  { x: 1786, w: 24, wickY: 856, topY: 862, baseY: 926, dripL: 26, dripR: 18 },
  { x: 1822, w: 28, wickY: 818, topY: 824, baseY: 912, dripL: 24, dripR: 36 }
]

// ---------- 39 盏像素锁定烛光锚点（15 盏 compactKeep） ----------
interface CandleAnchor {
  x: number
  y: number
  parallax: number
  flameScale: number
  haloRadius: number
  reflectsOnFloor: boolean
  compactKeep: boolean
  phase: number
  f1: number
  f2: number
  f3: number
  s1: number
  s2: number
}

const buildCandleAnchors = (): CandleAnchor[] => {
  const rng = createRng(528419)
  const make = (
    x: number,
    y: number,
    parallax: number,
    flameScale: number,
    haloRadius: number,
    reflectsOnFloor: boolean,
    compactKeep: boolean
  ): CandleAnchor => ({
    x,
    y,
    parallax,
    flameScale,
    haloRadius,
    reflectsOnFloor,
    compactKeep,
    phase: rng() * Math.PI * 2,
    f1: 2.3 + rng() * 1.4,
    f2: 5.7 + rng() * 2.8,
    f3: 11.4 + rng() * 4.5,
    s1: 1.9 + rng() * 1.1,
    s2: 4.3 + rng() * 2.2
  })

  return [
    // 双侧三枝吊灯（6）
    make(365, 294, PARALLAX_FAR, 0.48, 88, false, false),
    make(425, 274, PARALLAX_FAR, 0.56, 108, false, true),
    make(485, 294, PARALLAX_FAR, 0.48, 88, false, false),
    make(1435, 294, PARALLAX_FAR, 0.48, 88, false, false),
    make(1495, 274, PARALLAX_FAR, 0.56, 108, false, true),
    make(1555, 294, PARALLAX_FAR, 0.48, 88, false, false),
    // 中央皇冠吊灯 Corona Lucis（7）
    make(820, 478, PARALLAX_FAR, 0.38, 68, false, false),
    make(866, 486, PARALLAX_FAR, 0.4, 74, false, true),
    make(912, 492, PARALLAX_FAR, 0.42, 76, false, false),
    make(960, 484, PARALLAX_FAR, 0.46, 86, false, true),
    make(1008, 492, PARALLAX_FAR, 0.42, 76, false, false),
    make(1054, 486, PARALLAX_FAR, 0.4, 74, false, true),
    make(1100, 478, PARALLAX_FAR, 0.38, 68, false, false),
    // 6 支高脚鎏金祭坛烛台（6）
    make(764, 756, PARALLAX_FAR, 0.44, 76, true, false),
    make(820, 744, PARALLAX_FAR, 0.48, 84, true, true),
    make(876, 734, PARALLAX_FAR, 0.5, 90, true, false),
    make(1044, 734, PARALLAX_FAR, 0.5, 90, true, false),
    make(1100, 744, PARALLAX_FAR, 0.48, 84, true, true),
    make(1156, 756, PARALLAX_FAR, 0.44, 76, true, false),
    // 左右石柱壁灯（2）
    make(178, 512, PARALLAX_MID, 0.62, 134, false, true),
    make(1742, 512, PARALLAX_MID, 0.62, 134, false, true),
    // 左五枝落地烛台（5）
    make(158, 744, PARALLAX_MID, 0.58, 122, true, false),
    make(196, 720, PARALLAX_MID, 0.64, 136, true, true),
    make(236, 694, PARALLAX_MID, 0.78, 170, true, true),
    make(276, 720, PARALLAX_MID, 0.64, 136, true, false),
    make(314, 744, PARALLAX_MID, 0.58, 122, true, false),
    // 右五枝落地烛台（5）
    make(1606, 744, PARALLAX_MID, 0.58, 122, true, false),
    make(1644, 720, PARALLAX_MID, 0.64, 136, true, false),
    make(1684, 694, PARALLAX_MID, 0.78, 170, true, true),
    make(1724, 720, PARALLAX_MID, 0.64, 136, true, true),
    make(1762, 744, PARALLAX_MID, 0.58, 122, true, false),
    // 8 支祭坛粗蜂蜡柱与中通道祈愿柱（8）
    make(98, 818, PARALLAX_MID, 0.84, 178, true, true),
    make(134, 856, PARALLAX_MID, 0.74, 152, true, false),
    make(356, 844, PARALLAX_MID, 0.78, 164, true, false),
    make(528, 876, PARALLAX_MID, 0.62, 126, true, false),
    make(1392, 876, PARALLAX_MID, 0.62, 126, true, false),
    make(1564, 844, PARALLAX_MID, 0.78, 164, true, false),
    make(1786, 856, PARALLAX_MID, 0.74, 152, true, false),
    make(1822, 818, PARALLAX_MID, 0.84, 178, true, true)
  ]
}

const CANDLE_ANCHORS = buildCandleAnchors()

const SANCTUARY_LAMPS: readonly { x: number; y: number; phase: number }[] = [
  { x: 638, y: 468, phase: 0.4 },
  { x: 1282, y: 468, phase: 2.3 }
]

const CRYSTAL_GLINTS: readonly { x: number; y: number; size: number; freq: number; phase: number }[] = [
  { x: 866, y: 550, size: 17, freq: 1.5, phase: 0.2 },
  { x: 912, y: 556, size: 18, freq: 1.7, phase: 1.5 },
  { x: 960, y: 562, size: 22, freq: 1.3, phase: 2.8 },
  { x: 1008, y: 556, size: 18, freq: 1.6, phase: 4.1 },
  { x: 1054, y: 550, size: 17, freq: 1.4, phase: 5.2 },
  { x: 960, y: 434, size: 16, freq: 1.8, phase: 3.4 },
  { x: 425, y: 408, size: 19, freq: 1.45, phase: 0.9 },
  { x: 1495, y: 408, size: 19, freq: 1.55, phase: 3.7 }
]

interface CandleRenderState {
  wx: number
  wy: number
  sc: number
  flicker: number
  sway: number
  flameScale: number
}

const candleRenderStates: CandleRenderState[] = CANDLE_ANCHORS.map((a) => ({
  wx: 0,
  wy: 0,
  sc: 1,
  flicker: 1,
  sway: 0,
  flameScale: a.flameScale
}))

interface ShaftDef {
  originType: 'rose' | 'leftLancet' | 'rightLancet' | 'crown'
  offsetX: number
  offsetY: number
  angle: number
  bw: number
  bh: number
  spriteIdx: number
  baseAlpha: number
  ampAlpha: number
  freq: number
  phase: number
  useCos: boolean
}

const SHAFT_DEFS: readonly ShaftDef[] = [
  { originType: 'rose', offsetX: -42, offsetY: 36, angle: -0.24, bw: 248, bh: 750, spriteIdx: 0, baseAlpha: 0.19, ampAlpha: 0.03, freq: 0.42, phase: 0, useCos: false },
  { originType: 'rose', offsetX: 0, offsetY: 26, angle: 0, bw: 300, bh: 800, spriteIdx: 1, baseAlpha: 0.17, ampAlpha: 0.03, freq: 0.36, phase: 0.8, useCos: true },
  { originType: 'rose', offsetX: 42, offsetY: 36, angle: 0.24, bw: 248, bh: 750, spriteIdx: 2, baseAlpha: 0.17, ampAlpha: 0.03, freq: 0.38, phase: 2.1, useCos: false },
  { originType: 'leftLancet', offsetX: 0, offsetY: -40, angle: 0.28, bw: 185, bh: 620, spriteIdx: 2, baseAlpha: 0.15, ampAlpha: 0.025, freq: 0.31, phase: 1.4, useCos: false },
  { originType: 'rightLancet', offsetX: 0, offsetY: -40, angle: -0.28, bw: 185, bh: 620, spriteIdx: 3, baseAlpha: 0.15, ampAlpha: 0.025, freq: 0.33, phase: 0.4, useCos: true },
  { originType: 'crown', offsetX: -26, offsetY: 16, angle: 0.22, bw: 168, bh: 520, spriteIdx: 0, baseAlpha: 0.14, ampAlpha: 0.02, freq: 0.44, phase: 0.9, useCos: false },
  { originType: 'crown', offsetX: 26, offsetY: 16, angle: -0.22, bw: 168, bh: 520, spriteIdx: 0, baseAlpha: 0.14, ampAlpha: 0.02, freq: 0.41, phase: 2.4, useCos: true }
]

// ---------- Canvas 粒子与离屏缓冲（全部实例作用域） ----------
interface ViewportMetrics {
  width: number
  height: number
  dpr: number
  isCompact: boolean
}

interface DustEmber {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  life: number
  maxLife: number
  wobblePhase: number
  wobbleFreq: number
  kind: 'dust' | 'ember' | 'sparkle'
}

interface TrailPoint {
  x: number
  y: number
}

interface CandlelightWisp {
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

const WISP_TRAIL_LENGTH = 8

const metrics: ViewportMetrics = {
  width: 1280,
  height: 800,
  dpr: 1,
  isCompact: false
}

let mainCtx: CanvasRenderingContext2D | null = null
let incenseVeilCanvas: HTMLCanvasElement | null = null
let haloSprites: HTMLCanvasElement[] = []
let flameSprite: HTMLCanvasElement | null = null
let sparkleSprites: HTMLCanvasElement[] = []
let beamSprites: HTMLCanvasElement[] = []

let dustEmbers: DustEmber[] = []
let wisps: CandlelightWisp[] = []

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

const buildFilmGrainDataUrl = (): string => {
  const size = 128
  const offscreen = document.createElement('canvas')
  offscreen.width = size
  offscreen.height = size
  const ctx = offscreen.getContext('2d')
  if (!ctx) return ''

  const img = ctx.createImageData(size, size)
  const data = img.data
  const rng = createRng(618307)
  for (let i = 0; i < data.length; i += 4) {
    const v = 122 + Math.floor((rng() - 0.5) * 74)
    data[i] = v
    data[i + 1] = Math.max(0, v - 4)
    data[i + 2] = Math.max(0, v - 8)
    data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const url = offscreen.toDataURL('image/png')
  releaseCanvas(offscreen)
  return url
}

// 预烘焙全套光晕[6]、物理分层火焰、星芒[2]与体积丁达尔光柱[4]精灵
const buildSpriteAtlas = () => {
  haloSprites.forEach(releaseCanvas)
  sparkleSprites.forEach(releaseCanvas)
  beamSprites.forEach(releaseCanvas)
  releaseCanvas(flameSprite)

  // 0: 烛光琥珀金, 1: 炽热橘琥珀, 2: 象牙白焰芯, 3: 彩绘绯红, 4: 沙特尔宝蓝, 5: 教堂翡翠青
  const haloPalette: ReadonlyArray<readonly [number, number, number]> = [
    [255, 208, 112],
    [255, 130, 40],
    [255, 248, 224],
    [206, 36, 66],
    [72, 130, 238],
    [40, 178, 158]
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
      grad.addColorStop(0, `rgba(${Math.min(255, r + 34)}, ${Math.min(255, g + 34)}, ${Math.min(255, b + 34)}, 0.96)`)
      grad.addColorStop(0.22, `rgba(${r}, ${g}, ${b}, 0.62)`)
      grad.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.2)`)
      grad.addColorStop(0.8, `rgba(${r}, ${g}, ${b}, 0.04)`)
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, size, size)
    }
    return c
  })

  // 物理分层烛火火焰精灵 (48x96，烛芯基准锚点 24, 82)
  const fw = 48
  const fh = 96
  const fc = document.createElement('canvas')
  fc.width = fw
  fc.height = fh
  const fctx = fc.getContext('2d')
  if (fctx) {
    const outer = fctx.createRadialGradient(24, 62, 2, 24, 58, 24)
    outer.addColorStop(0, 'rgba(255, 198, 92, 0.72)')
    outer.addColorStop(0.5, 'rgba(255, 112, 24, 0.34)')
    outer.addColorStop(1, 'rgba(255, 80, 0, 0)')
    fctx.fillStyle = outer
    fctx.fillRect(0, 26, fw, 62)

    const bodyGrad = fctx.createLinearGradient(24, 82, 24, 16)
    bodyGrad.addColorStop(0, 'rgba(255, 108, 20, 0.9)')
    bodyGrad.addColorStop(0.26, 'rgba(255, 168, 42, 0.98)')
    bodyGrad.addColorStop(0.62, 'rgba(255, 224, 116, 0.96)')
    bodyGrad.addColorStop(1, 'rgba(255, 150, 40, 0.2)')
    fctx.fillStyle = bodyGrad
    fctx.beginPath()
    fctx.moveTo(24, 82)
    fctx.bezierCurveTo(10, 80, 8, 56, 24, 16)
    fctx.bezierCurveTo(40, 56, 38, 80, 24, 82)
    fctx.closePath()
    fctx.fill()

    const coreGrad = fctx.createLinearGradient(24, 76, 24, 38)
    coreGrad.addColorStop(0, 'rgba(255, 232, 162, 0.95)')
    coreGrad.addColorStop(0.42, 'rgba(255, 252, 230, 1)')
    coreGrad.addColorStop(1, 'rgba(255, 218, 128, 0)')
    fctx.fillStyle = coreGrad
    fctx.beginPath()
    fctx.moveTo(24, 76)
    fctx.bezierCurveTo(16, 74, 16, 56, 24, 36)
    fctx.bezierCurveTo(32, 56, 32, 74, 24, 76)
    fctx.closePath()
    fctx.fill()

    const blueBase = fctx.createRadialGradient(24, 79, 0.5, 24, 78, 7)
    blueBase.addColorStop(0, 'rgba(130, 178, 255, 0.72)')
    blueBase.addColorStop(0.55, 'rgba(84, 116, 224, 0.28)')
    blueBase.addColorStop(1, 'rgba(84, 116, 224, 0)')
    fctx.fillStyle = blueBase
    fctx.beginPath()
    fctx.arc(24, 78, 7, 0, Math.PI * 2)
    fctx.fill()
  }
  flameSprite = fc

  // 2 款四芒鎏金/香槟星芒精灵
  const sparkleConfigs: ReadonlyArray<readonly [number, number, number]> = [
    [243, 213, 152],
    [255, 248, 228]
  ]
  sparkleSprites = sparkleConfigs.map(([r, g, b]) => {
    const size = 48
    const half = size / 2
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (ctx) {
      const glow = ctx.createRadialGradient(half, half, 0, half, half, half * 0.58)
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.98)')
      glow.addColorStop(0.24, `rgba(${r}, ${g}, ${b}, 0.76)`)
      glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, size, size)

      const hGrad = ctx.createLinearGradient(0, half, size, half)
      hGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
      hGrad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.5)`)
      hGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.96)')
      hGrad.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.5)`)
      hGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = hGrad
      ctx.fillRect(0, half - 0.9, size, 1.8)

      const vGrad = ctx.createLinearGradient(half, 0, half, size)
      vGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
      vGrad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.48)`)
      vGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)')
      vGrad.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.48)`)
      vGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = vGrad
      ctx.fillRect(half - 0.9, 0, 1.8, size)
    }
    return c
  })

  // 4 款羽化丁达尔体积光柱精灵 (140x320: 暖金 / 彩窗绯红 / 沙特尔宝蓝 / 翡翠绯红)
  const beamPalette: ReadonlyArray<readonly [number, number, number]> = [
    [245, 200, 110],
    [198, 42, 74],
    [68, 126, 228],
    [48, 168, 152]
  ]
  beamSprites = beamPalette.map(([r, g, b]) => {
    const bw = 140
    const bh = 320
    const c = document.createElement('canvas')
    c.width = bw
    c.height = bh
    const ctx = c.getContext('2d')
    if (ctx) {
      const vGrad = ctx.createLinearGradient(0, 0, 0, bh)
      vGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.68)`)
      vGrad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, 0.36)`)
      vGrad.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, 0.1)`)
      vGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)

      ctx.save()
      ctx.beginPath()
      ctx.moveTo(bw * 0.34, 0)
      ctx.lineTo(bw * 0.66, 0)
      ctx.lineTo(bw * 0.98, bh)
      ctx.lineTo(bw * 0.02, bh)
      ctx.closePath()
      ctx.fillStyle = vGrad
      ctx.fill()

      ctx.globalCompositeOperation = 'destination-in'
      const hMask = ctx.createLinearGradient(0, 0, bw, 0)
      hMask.addColorStop(0, 'rgba(0, 0, 0, 0)')
      hMask.addColorStop(0.24, 'rgba(0, 0, 0, 0.72)')
      hMask.addColorStop(0.5, 'rgba(0, 0, 0, 1)')
      hMask.addColorStop(0.76, 'rgba(0, 0, 0, 0.72)')
      hMask.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = hMask
      ctx.fillRect(0, 0, bw, bh)
      ctx.restore()
    }
    return c
  })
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
  grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${alpha * 0.45})`)
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

// 预烘焙超轻量焚香薄雾缓冲（0.25x 分辨率，封顶 560x315）
const buildIncenseVeilBuffer = () => {
  const vw = Math.max(160, Math.min(560, Math.round(metrics.width * 0.25)))
  const vh = Math.max(100, Math.min(315, Math.round(metrics.height * 0.25)))

  if (!incenseVeilCanvas) incenseVeilCanvas = document.createElement('canvas')
  incenseVeilCanvas.width = vw
  incenseVeilCanvas.height = vh
  const ctx = incenseVeilCanvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, vw, vh)
  paintMistPuff(ctx, vw * 0.14, vh * 0.78, vw * 0.24, vh * 0.26, 228, 178, 114, 0.24)
  paintMistPuff(ctx, vw * 0.34, vh * 0.72, vw * 0.22, vh * 0.2, 198, 168, 186, 0.16)
  paintMistPuff(ctx, vw * 0.5, vh * 0.62, vw * 0.28, vh * 0.26, 214, 178, 152, 0.2)
  paintMistPuff(ctx, vw * 0.56, vh * 0.82, vw * 0.26, vh * 0.24, 196, 150, 146, 0.18)
  paintMistPuff(ctx, vw * 0.82, vh * 0.76, vw * 0.24, vh * 0.26, 228, 178, 114, 0.24)
  paintMistPuff(ctx, vw * 0.5, vh * 0.34, vw * 0.24, vh * 0.2, 169, 48, 76, 0.13)
}

const respawnDustEmber = (p: DustEmber, randomY: boolean) => {
  const roll = Math.random()
  const kind: DustEmber['kind'] = roll > 0.78 ? 'ember' : roll > 0.66 ? 'sparkle' : 'dust'
  p.kind = kind
  p.life = randomY ? Math.floor(Math.random() * 140) : 0
  p.wobblePhase = Math.random() * Math.PI * 2
  p.wobbleFreq = 0.8 + Math.random() * 1.4

  if (kind === 'ember') {
    const zoneRoll = Math.random()
    if (zoneRoll < 0.28) {
      p.x = metrics.width * (0.34 + Math.random() * 0.32)
      p.y = randomY ? metrics.height * (0.24 + Math.random() * 0.56) : metrics.height * (0.5 + Math.random() * 0.26)
    } else if (zoneRoll < 0.64) {
      p.x = metrics.width * (0.05 + Math.random() * 0.18)
      p.y = randomY ? metrics.height * (0.28 + Math.random() * 0.62) : metrics.height * (0.66 + Math.random() * 0.22)
    } else {
      p.x = metrics.width * (0.77 + Math.random() * 0.18)
      p.y = randomY ? metrics.height * (0.28 + Math.random() * 0.62) : metrics.height * (0.66 + Math.random() * 0.22)
    }
    p.vx = (Math.random() - 0.5) * 14
    p.vy = -(22 + Math.random() * 24)
    p.size = 1.6 + Math.random() * 2.1
    p.maxLife = 4.2 + Math.random() * 3.2
    p.alpha = 0.7 + Math.random() * 0.3
  } else if (kind === 'sparkle') {
    p.x = Math.random() * metrics.width
    p.y = Math.random() * metrics.height * 0.88
    p.vx = (Math.random() - 0.5) * 6
    p.vy = -(4 + Math.random() * 10)
    p.size = 8 + Math.random() * 8
    p.maxLife = 2.6 + Math.random() * 2.2
    p.alpha = 0.55 + Math.random() * 0.45
  } else {
    p.x = Math.random() * metrics.width
    p.y = randomY ? Math.random() * metrics.height : metrics.height * (0.72 + Math.random() * 0.32)
    p.vx = (Math.random() - 0.5) * 10
    p.vy = -(6 + Math.random() * 11)
    p.size = 2.2 + Math.random() * 3.2
    p.maxLife = 8 + Math.random() * 6
    p.alpha = 0.35 + Math.random() * 0.45
  }
}

const initParticlePools = () => {
  const dustCount = metrics.isCompact ? 28 : 72
  dustEmbers = Array.from({ length: dustCount }, () => {
    const p: DustEmber = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 2,
      alpha: 0.5,
      life: 0,
      maxLife: 8,
      wobblePhase: 0,
      wobbleFreq: 1,
      kind: 'dust'
    }
    respawnDustEmber(p, true)
    p.life = Math.random() * p.maxLife
    return p
  })

  const wispCount = metrics.isCompact ? 3 : 6
  const rng = createRng(993412)
  wisps = Array.from({ length: wispCount }, (_, i) => {
    const fromLeft = i % 2 === 0
    const startX = metrics.width * (0.08 + rng() * 0.84)
    const startY = metrics.height * (0.24 + rng() * 0.58)
    const speed = 16 + rng() * 16
    const dir = fromLeft ? 1 : -1
    const trail: TrailPoint[] = Array.from({ length: WISP_TRAIL_LENGTH }, () => ({ x: startX, y: startY }))
    return {
      x: startX,
      y: startY,
      vx: dir * speed * (0.75 + rng() * 0.35),
      vy: -speed * (0.2 + rng() * 0.28),
      size: 4.5 + rng() * 3.2,
      phase: rng() * Math.PI * 2,
      pulseSpeed: 1.8 + rng() * 1.6,
      head: 0,
      count: 1,
      trail
    }
  })
}

const projectSvgPoint = (vx: number, vy: number, parallaxFactor: number) => {
  const svgW = metrics.width + SVG_BLEED * 2
  const svgH = metrics.height + SVG_BLEED * 2
  const scale = Math.max(svgW / SVG_WIDTH, svgH / SVG_HEIGHT)
  const renderedW = SVG_WIDTH * scale
  const renderedH = SVG_HEIGHT * scale
  const originX = -SVG_BLEED + (svgW - renderedW) / 2
  const originY = -SVG_BLEED + (svgH - renderedH) / 2

  return {
    x: originX + vx * scale + currentPx * parallaxFactor,
    y: originY + vy * scale + currentPy * parallaxFactor,
    scale
  }
}

const syncCanvasSize = (rebuildVeilNow = false) => {
  const el = containerRef.value
  const canvas = candlelightCanvas.value
  if (!el || !canvas) return

  const rect = el.getBoundingClientRect()
  const w = Math.max(160, Math.round(rect.width))
  const h = Math.max(120, Math.round(rect.height))

  // 智能光影 DPR 封顶 1.25（搭配 2560x1440 像素面积上限，大幅削减高分屏 GPU 填充开销）
  const rawDpr = Math.min(window.devicePixelRatio || 1, 1.25)
  const maxPixels = 2560 * 1440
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

  if (rebuildVeilNow) {
    buildIncenseVeilBuffer()
  } else {
    if (veilRebuildTimer !== null) {
      window.clearTimeout(veilRebuildTimer)
    }
    veilRebuildTimer = window.setTimeout(() => {
      veilRebuildTimer = null
      if (!isDisposed) {
        buildIncenseVeilBuffer()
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

  // 1. 清屏（确保基准变换矩阵干净）
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
  ctx.clearRect(0, 0, w, h)

  const targetMotion = playerStore.isPlaying ? 1.15 : 0.78
  if (dt > 0) {
    currentMotionFactor += (targetMotion - currentMotionFactor) * Math.min(1, dt * 2.4)
  }

  // 2. 飘渺焚香薄雾（两次反向轻缓漂移）
  if (incenseVeilCanvas) {
    ctx.globalCompositeOperation = 'screen'
    const drift1 = Math.sin(timeSec * 0.14) * 32 + currentPx * 0.16
    ctx.globalAlpha = 0.25 + Math.sin(timeSec * 0.22) * 0.06
    ctx.drawImage(incenseVeilCanvas, -38 + drift1, h * 0.12, w + 76, h * 0.94)

    const drift2 = Math.cos(timeSec * 0.11 + 1.2) * 44 + currentPx * 0.3
    ctx.globalAlpha = 0.19 + Math.cos(timeSec * 0.19) * 0.05
    ctx.drawImage(incenseVeilCanvas, -48 + drift2, h * 0.26, w + 96, h * 0.8)
  }

  // 3. 7 道彩绘体积丁达尔光柱（直接 setTransform，零 save/restore，零堆分配）
  ctx.globalCompositeOperation = 'lighter'
  if (!metrics.isCompact && beamSprites.length === 4) {
    const rosePt = projectSvgPoint(ROSE_CENTER_SVG_X, ROSE_CENTER_SVG_Y, PARALLAX_FAR)
    const leftLancet = projectSvgPoint(290, 355, PARALLAX_FAR)
    const rightLancet = projectSvgPoint(1630, 355, PARALLAX_FAR)
    const crownPt = projectSvgPoint(960, 516, PARALLAX_FAR)
    const sc = rosePt.scale

    for (let i = 0; i < SHAFT_DEFS.length; i++) {
      const sd = SHAFT_DEFS[i]
      const origin =
        sd.originType === 'rose'
          ? rosePt
          : sd.originType === 'leftLancet'
            ? leftLancet
            : sd.originType === 'rightLancet'
              ? rightLancet
              : crownPt
      const wave = sd.useCos
        ? Math.cos(timeSec * sd.freq + sd.phase)
        : Math.sin(timeSec * sd.freq + sd.phase)
      const bw = sd.bw * sc
      const bh = sd.bh * sc
      const ox = origin.x + sd.offsetX * sc
      const oy = origin.y + sd.offsetY * sc
      const cos = Math.cos(sd.angle) * dpr
      const sin = Math.sin(sd.angle) * dpr
      ctx.setTransform(cos, sin, -sin, cos, ox * dpr, oy * dpr)
      ctx.globalAlpha = sd.baseAlpha + wave * sd.ampAlpha
      ctx.drawImage(beamSprites[sd.spriteIdx], -bw / 2, 0, bw, bh)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // 4. 大教堂彩窗地毯光斑（绯红/宝蓝/翡翠青/鎏金）与红宝石圣灯呼吸光晕
  const floorHorizon = projectSvgPoint(960, FLOOR_HORIZON_SVG_Y, PARALLAX_MID)
  const medallionPt = projectSvgPoint(960, 968, PARALLAX_MID)
  const fScale = floorHorizon.scale
  if (haloSprites.length >= 6) {
    ctx.globalAlpha = 0.26 + Math.sin(timeSec * 0.35) * 0.04
    ctx.drawImage(haloSprites[3], medallionPt.x - 310 * fScale, medallionPt.y - 80 * fScale, 620 * fScale, 160 * fScale)
    ctx.globalAlpha = 0.18 + Math.cos(timeSec * 0.3) * 0.03
    ctx.drawImage(haloSprites[4], medallionPt.x - 220 * fScale, medallionPt.y - 62 * fScale, 440 * fScale, 124 * fScale)
    ctx.globalAlpha = 0.13 + Math.sin(timeSec * 0.28 + 1.8) * 0.03
    ctx.drawImage(haloSprites[5], medallionPt.x - 165 * fScale, medallionPt.y - 44 * fScale, 330 * fScale, 88 * fScale)
    ctx.globalAlpha = 0.22 + Math.sin(timeSec * 0.46) * 0.04
    ctx.drawImage(haloSprites[0], medallionPt.x - 160 * fScale, medallionPt.y - 52 * fScale, 320 * fScale, 104 * fScale)
    ctx.globalAlpha = 0.16 + Math.sin(timeSec * 0.52 + 1.1) * 0.03
    ctx.drawImage(haloSprites[1], floorHorizon.x - 260 * fScale, floorHorizon.y - 24 * fScale, 520 * fScale, 112 * fScale)

    // 悬吊红宝石圣所长明灯呼吸
    for (let i = 0; i < SANCTUARY_LAMPS.length; i++) {
      const lamp = SANCTUARY_LAMPS[i]
      const lpt = projectSvgPoint(lamp.x, lamp.y, PARALLAX_FAR)
      const pulse = 0.85 + Math.sin(timeSec * 1.45 + lamp.phase) * 0.15
      const rOuter = 68 * lpt.scale * pulse
      const rCore = 22 * lpt.scale * pulse
      ctx.globalAlpha = 0.44 * pulse
      ctx.drawImage(haloSprites[3], lpt.x - rOuter, lpt.y - rOuter, rOuter * 2, rOuter * 2)
      ctx.globalAlpha = 0.62 * pulse
      ctx.drawImage(haloSprites[0], lpt.x - rCore, lpt.y - rCore, rCore * 2, rCore * 2)
    }
  }

  // 5. 计算 39 盏烛光实时摇曳参数 + 光晕与地面倒影（零堆分配）
  let activeCandleCount = 0
  for (let i = 0; i < CANDLE_ANCHORS.length; i++) {
    const a = CANDLE_ANCHORS[i]
    if (metrics.isCompact && !a.compactKeep) continue

    const flicker =
      1 +
      0.06 * Math.sin(timeSec * a.f1 + a.phase) +
      0.035 * Math.sin(timeSec * a.f2 + a.phase * 1.7) +
      0.02 * Math.sin(timeSec * a.f3 + a.phase * 0.6)
    const sway =
      (0.045 * Math.sin(timeSec * a.s1 + a.phase) + 0.025 * Math.cos(timeSec * a.s2 + a.phase * 1.3)) *
      currentMotionFactor
    const pt = projectSvgPoint(a.x, a.y, a.parallax)

    const st = candleRenderStates[activeCandleCount++]
    st.wx = pt.x
    st.wy = pt.y
    st.sc = pt.scale
    st.flicker = flicker
    st.sway = sway
    st.flameScale = a.flameScale

    if (a.reflectsOnFloor && haloSprites[1]) {
      const distBelow = Math.max(18, (floorHorizon.y - pt.y) * 0.62)
      const ry = floorHorizon.y + distBelow * 0.48
      const rw = (a.haloRadius * 0.7 + Math.sin(timeSec * 2.1 + a.phase) * 7) * pt.scale * flicker
      const rh = (96 + distBelow * 0.66) * pt.scale
      ctx.globalAlpha = 0.13 * flicker
      ctx.drawImage(haloSprites[1], pt.x - rw / 2, ry - rh * 0.3, rw, rh)
    }

    const outerR = a.haloRadius * pt.scale * flicker
    ctx.globalAlpha = 0.24 * flicker
    ctx.drawImage(haloSprites[1], pt.x - outerR, pt.y - outerR, outerR * 2, outerR * 2)

    const innerR = a.haloRadius * 0.42 * pt.scale * flicker
    ctx.globalAlpha = 0.4 * flicker
    ctx.drawImage(haloSprites[0], pt.x - innerR, pt.y - innerR + 6 * pt.scale, innerR * 2, innerR * 2)
  }

  // 6. 物理摇曳烛火精灵（直接 setTransform，零 save/restore）
  if (flameSprite) {
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 0.96
    for (let i = 0; i < activeCandleCount; i++) {
      const c = candleRenderStates[i]
      const sx = c.flameScale * c.sc * (0.94 + (c.flicker - 1) * 0.5)
      const sy = c.flameScale * c.sc * (0.96 + (c.flicker - 1) * 1.15)
      const cos = Math.cos(c.sway)
      const sin = Math.sin(c.sway)
      ctx.setTransform(
        cos * sx * dpr,
        sin * sx * dpr,
        -sin * sy * dpr,
        cos * sy * dpr,
        c.wx * dpr,
        c.wy * dpr
      )
      ctx.drawImage(flameSprite, -24, -82, 48, 96)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // 7. 吊灯水晶泪滴交错微芒闪烁（接管原 CSS .crystal-shimmer）
  ctx.globalCompositeOperation = 'lighter'
  if (sparkleSprites[1]) {
    for (let i = 0; i < CRYSTAL_GLINTS.length; i++) {
      const g = CRYSTAL_GLINTS[i]
      const glint = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(timeSec * g.freq + g.phase), 2)
      const gpt = projectSvgPoint(g.x, g.y, PARALLAX_FAR)
      const sz = g.size * gpt.scale * (0.7 + glint * 0.45)
      ctx.globalAlpha = glint * 0.85
      ctx.drawImage(sparkleSprites[1], gpt.x - sz / 2, gpt.y - sz / 2, sz, sz)
    }
  }

  // 8. 圣所浮游金尘、烛台余烬与四芒闪光
  const roseCenterX = w * 0.5
  const roseCenterY = h * 0.28
  const roseLightSq = (Math.min(w, h) * 0.38) ** 2

  for (let i = 0; i < dustEmbers.length; i++) {
    const p = dustEmbers[i]
    if (dt > 0) {
      p.life += dt
      p.wobblePhase += dt * p.wobbleFreq
      p.x += (p.vx + Math.sin(p.wobblePhase) * (p.kind === 'ember' ? 18 : 8)) * dt
      p.y += p.vy * dt
      if (p.life >= p.maxLife || p.y < -36 || p.x < -36 || p.x > w + 36) {
        respawnDustEmber(p, false)
        continue
      }
    }

    const lifeRatio = p.life / p.maxLife
    const lifeFade = Math.sin(Math.min(1, lifeRatio) * Math.PI)

    if (p.kind === 'ember') {
      const sz = p.size * 6.4
      ctx.globalAlpha = lifeFade * p.alpha * 0.85
      ctx.drawImage(haloSprites[1], p.x - sz / 2, p.y - sz / 2, sz, sz)
      const coreSz = p.size * 2.4
      ctx.globalAlpha = lifeFade * p.alpha
      ctx.drawImage(haloSprites[2], p.x - coreSz / 2, p.y - coreSz / 2, coreSz, coreSz)
    } else if (p.kind === 'sparkle') {
      const twinkle = 0.45 + 0.55 * Math.sin(timeSec * 3.2 + p.wobblePhase * 2)
      const sp = sparkleSprites[i % 2]
      const sz = p.size * (0.72 + twinkle * 0.42)
      ctx.globalAlpha = lifeFade * p.alpha * twinkle * 0.72
      ctx.drawImage(sp, p.x - sz / 2, p.y - sz / 2, sz, sz)
    } else {
      const dxR = p.x - roseCenterX
      const dyR = p.y - roseCenterY
      const inRose = dxR * dxR + dyR * dyR < roseLightSq
      const inCentralChoir = p.x > w * 0.3 && p.x < w * 0.7 && p.y > h * 0.35 && p.y < h * 0.88
      const inSideCandles = (p.x < w * 0.28 || p.x > w * 0.72) && p.y > h * 0.42
      const lightBoost = inRose || inSideCandles ? 1.0 : inCentralChoir ? 0.78 : 0.34
      const sz = p.size * (inRose || inSideCandles || inCentralChoir ? 4.2 : 2.8)
      ctx.globalAlpha = lifeFade * p.alpha * lightBoost * 0.65
      ctx.drawImage(inRose || inSideCandles || inCentralChoir ? haloSprites[0] : haloSprites[2], p.x - sz / 2, p.y - sz / 2, sz, sz)
    }
  }

  // 9. 鎏金流萤（固定环形尾迹缓冲，长度 8）
  for (let i = 0; i < wisps.length; i++) {
    const wf = wisps[i]
    if (dt > 0) {
      wf.phase += dt * wf.pulseSpeed
      wf.x += (wf.vx + Math.sin(wf.phase * 0.62) * 14) * dt
      wf.y += (wf.vy + Math.cos(wf.phase * 0.48) * 12) * dt

      wf.head = (wf.head + 1) % WISP_TRAIL_LENGTH
      wf.trail[wf.head].x = wf.x
      wf.trail[wf.head].y = wf.y
      if (wf.count < WISP_TRAIL_LENGTH) wf.count++

      if (wf.x < -80 || wf.x > w + 80 || wf.y < -80 || wf.y > h + 80) {
        const fromLeft = Math.random() < 0.5
        wf.x = fromLeft ? -28 : w + 28
        wf.y = h * (0.18 + Math.random() * 0.68)
        const speed = 16 + Math.random() * 16
        wf.vx = (fromLeft ? 1 : -1) * speed
        wf.vy = -speed * (0.18 + Math.random() * 0.32)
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
      const sz = wf.size * (t === 0 ? 5.6 : 3.8 * falloff + 1.2)
      ctx.globalAlpha = pulse * falloff * (t === 0 ? 0.85 : 0.38)
      ctx.drawImage(haloSprites[0], pt.x - sz / 2, pt.y - sz / 2, sz, sz)
    }

    const coreSz = wf.size * 2.1
    ctx.globalAlpha = pulse * 0.96
    ctx.drawImage(haloSprites[2], wf.x - coreSz / 2, wf.y - coreSz / 2, coreSz, coreSz)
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

  grainTextureUrl.value = buildFilmGrainDataUrl()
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

  releaseCanvas(candlelightCanvas.value)
  releaseCanvas(incenseVeilCanvas)
  haloSprites.forEach(releaseCanvas)
  sparkleSprites.forEach(releaseCanvas)
  beamSprites.forEach(releaseCanvas)
  releaseCanvas(flameSprite)

  mainCtx = null
  incenseVeilCanvas = null
  haloSprites = []
  sparkleSprites = []
  beamSprites = []
  flameSprite = null
  dustEmbers = []
  wisps = []
})
</script>

<style lang="scss" scoped>
.gothic-background {
  --px: 0px;
  --py: 0px;

  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: -1;
  pointer-events: none;
  background: #08050b;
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

.sanctuary-backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  background:
    radial-gradient(ellipse 46% 36% at 50% 23%, rgba(178, 30, 58, 0.22) 0%, rgba(38, 86, 186, 0.24) 44%, rgba(232, 182, 86, 0.09) 70%, transparent 100%),
    radial-gradient(ellipse 52% 44% at 50% 62%, rgba(218, 152, 62, 0.16) 0%, rgba(148, 34, 48, 0.14) 46%, transparent 100%),
    radial-gradient(ellipse 38% 38% at 15% 86%, rgba(223, 152, 58, 0.18) 0%, rgba(120, 48, 22, 0.08) 54%, transparent 100%),
    radial-gradient(ellipse 38% 38% at 85% 86%, rgba(223, 152, 58, 0.18) 0%, rgba(120, 48, 22, 0.08) 54%, transparent 100%),
    linear-gradient(180deg, #060409 0%, #100812 32%, #180c12 64%, #080407 100%);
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
    transform: translate3d(calc(var(--px) * 0.48), calc(var(--py) * 0.48), 0);
  }
}

.candlelight-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 3;
  pointer-events: none;
}

.sanctuary-frame {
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
  width: min(280px, 34vw);
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(223, 180, 100, 0.3) 24%,
    rgba(243, 213, 152, 0.54) 50%,
    rgba(223, 180, 100, 0.3) 76%,
    transparent 100%
  );

  &::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 6px;
    height: 6px;
    transform: translate(-50%, -50%) rotate(45deg);
    background: #dfb464;
    opacity: 0.76;
  }

  &.divider-top {
    top: 18px;
  }

  &.divider-bottom {
    bottom: 18px;
  }
}

@media (max-width: 520px), (max-height: 420px) {
  .sanctuary-frame {
    display: none;
  }
}

.velvet-grain {
  position: absolute;
  inset: 0;
  z-index: 5;
  opacity: 0.026;
  mix-blend-mode: overlay;
  background-repeat: repeat;
  background-size: 128px 128px;
  pointer-events: none;
}

.sanctuary-vignette {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  background:
    radial-gradient(
      ellipse 84% 78% at 50% 46%,
      transparent 40%,
      rgba(10, 5, 8, 0.34) 74%,
      rgba(5, 2, 4, 0.78) 100%
    ),
    linear-gradient(
      180deg,
      rgba(6, 3, 6, 0.34) 0%,
      transparent 16%,
      transparent 80%,
      rgba(6, 3, 5, 0.5) 100%
    );
}
</style>
