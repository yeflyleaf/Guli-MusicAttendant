<template>
  <div
    ref="containerRef"
    class="interstellar-background"
    :class="{ embedded, 'is-paused': isAnimationPaused }"
    aria-hidden="true"
  >
    <!-- 第1层：单统一深空动态画布（离屏预烘焙星云 + 极光纱幕 + 多光谱星海 + 3D 巡航星流 + 离子流星） -->
    <canvas ref="cosmosCanvas" class="cosmos-canvas"></canvas>

    <!-- 第2层：远景天文星盘航线、深空星门中继环、紫冰残月与远航探索舰剪影 -->
    <svg
      class="scene-svg layer-far"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="`${uid}-arcCyan`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00f2fe" stop-opacity="0" />
          <stop offset="35%" stop-color="#38bdf8" stop-opacity="0.24" />
          <stop offset="68%" stop-color="#a78bfa" stop-opacity="0.2" />
          <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-arcSoft`" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#7dd3fc" stop-opacity="0" />
          <stop offset="45%" stop-color="#7dd3fc" stop-opacity="0.19" />
          <stop offset="100%" stop-color="#fde68a" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-warpArc`" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0" />
          <stop offset="28%" stop-color="#00f2fe" stop-opacity="0.22" />
          <stop offset="62%" stop-color="#a78bfa" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#fde68a" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-relayRing`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#e0faff" stop-opacity="0.62" />
          <stop offset="28%" stop-color="#38bdf8" stop-opacity="0.34" />
          <stop offset="62%" stop-color="#6366f1" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0.1" />
        </linearGradient>

        <linearGradient :id="`${uid}-relayBack`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00f2fe" stop-opacity="0.26" />
          <stop offset="55%" stop-color="#4338ca" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0.06" />
        </linearGradient>

        <radialGradient :id="`${uid}-relayCore`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#e0faff" stop-opacity="0.3" />
          <stop offset="30%" stop-color="#00f2fe" stop-opacity="0.22" />
          <stop offset="65%" stop-color="#7c3aed" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0" />
        </radialGradient>

        <radialGradient :id="`${uid}-farMoonGrad`" cx="28%" cy="28%" r="76%">
          <stop offset="0%" stop-color="#f0f9ff" stop-opacity="0.92" />
          <stop offset="24%" stop-color="#a5f3fc" stop-opacity="0.72" />
          <stop offset="54%" stop-color="#4c1d95" stop-opacity="0.45" />
          <stop offset="84%" stop-color="#0b1026" stop-opacity="0.92" />
          <stop offset="100%" stop-color="#050816" stop-opacity="0.98" />
        </radialGradient>

        <!-- 碧海冰环星（远景）渐变与裁剪 -->
        <radialGradient :id="`${uid}-oceanHalo`" cx="44%" cy="42%" r="54%">
          <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.34" />
          <stop offset="34%" stop-color="#0ea5e9" stop-opacity="0.18" />
          <stop offset="68%" stop-color="#0f766e" stop-opacity="0.07" />
          <stop offset="100%" stop-color="#020617" stop-opacity="0" />
        </radialGradient>

        <radialGradient :id="`${uid}-oceanBody`" cx="26%" cy="22%" r="82%" fx="22%" fy="20%">
          <stop offset="0%" stop-color="#ccfbf1" />
          <stop offset="18%" stop-color="#2dd4bf" />
          <stop offset="40%" stop-color="#0284c7" />
          <stop offset="66%" stop-color="#0f3a60" />
          <stop offset="88%" stop-color="#061428" />
          <stop offset="100%" stop-color="#020714" />
        </radialGradient>

        <radialGradient :id="`${uid}-oceanShadow`" cx="18%" cy="16%" r="90%">
          <stop offset="0%" stop-color="#020617" stop-opacity="0" />
          <stop offset="44%" stop-color="#041022" stop-opacity="0.12" />
          <stop offset="68%" stop-color="#030b1a" stop-opacity="0.62" />
          <stop offset="88%" stop-color="#020510" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#01030a" stop-opacity="0.96" />
        </radialGradient>

        <linearGradient :id="`${uid}-oceanRingFront`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#99f6e4" stop-opacity="0.3" />
          <stop offset="28%" stop-color="#e0f2fe" stop-opacity="0.66" />
          <stop offset="56%" stop-color="#5eead4" stop-opacity="0.52" />
          <stop offset="82%" stop-color="#38bdf8" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#0c4a6e" stop-opacity="0.14" />
        </linearGradient>

        <linearGradient :id="`${uid}-oceanRingBack`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#5eead4" stop-opacity="0.28" />
          <stop offset="36%" stop-color="#7dd3fc" stop-opacity="0.34" />
          <stop offset="72%" stop-color="#0e7490" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#082f49" stop-opacity="0.06" />
        </linearGradient>

        <linearGradient :id="`${uid}-oceanRim`" x1="0%" y1="0%" x2="90%" y2="90%">
          <stop offset="0%" stop-color="#f0fdfa" stop-opacity="0.9" />
          <stop offset="26%" stop-color="#5eead4" stop-opacity="0.68" />
          <stop offset="56%" stop-color="#38bdf8" stop-opacity="0.24" />
          <stop offset="80%" stop-color="#0284c7" stop-opacity="0" />
        </linearGradient>

        <clipPath :id="`${uid}-oceanClip`">
          <circle cx="0" cy="0" r="74" />
        </clipPath>

        <!-- 小行星带尘埃弧渐变 -->
        <linearGradient :id="`${uid}-beltDust`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0" />
          <stop offset="22%" stop-color="#7dd3fc" stop-opacity="0.14" />
          <stop offset="50%" stop-color="#c4b5fd" stop-opacity="0.16" />
          <stop offset="78%" stop-color="#67e8f9" stop-opacity="0.13" />
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-shipTrail`" x1="100%" y1="50%" x2="0%" y2="50%">
          <stop offset="0%" stop-color="#e0faff" stop-opacity="0.75" />
          <stop offset="25%" stop-color="#00f2fe" stop-opacity="0.42" />
          <stop offset="70%" stop-color="#6366f1" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#6366f1" stop-opacity="0" />
        </linearGradient>

        <radialGradient :id="`${uid}-beaconCyan`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#e0faff" stop-opacity="1" />
          <stop offset="35%" stop-color="#00f2fe" stop-opacity="0.58" />
          <stop offset="100%" stop-color="#00f2fe" stop-opacity="0" />
        </radialGradient>

        <radialGradient :id="`${uid}-beaconGold`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef9c3" stop-opacity="1" />
          <stop offset="38%" stop-color="#f59e0b" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- 精密天文星盘航线与轨道圆弧 -->
      <g class="astrolabe-guides" fill="none">
        <circle
          cx="478"
          cy="174"
          r="230"
          :stroke="`url(#${uid}-arcSoft)`"
          stroke-width="1"
          stroke-dasharray="3 10"
        />
        <circle
          cx="478"
          cy="174"
          r="410"
          :stroke="`url(#${uid}-arcCyan)`"
          stroke-width="0.95"
          stroke-dasharray="22 14 2 14"
          opacity="0.92"
        />
        <path
          d="M 1110 -40 A 980 980 0 0 0 1980 715"
          :stroke="`url(#${uid}-arcCyan)`"
          stroke-width="1.05"
        />
        <path
          d="M 1190 -40 A 860 860 0 0 0 1980 620"
          :stroke="`url(#${uid}-arcSoft)`"
          stroke-width="0.85"
          stroke-dasharray="4 16"
        />
        <!-- 贯穿中景的星际跃迁虚线航道弧 -->
        <path
          d="M 220 790 Q 760 495 1560 278"
          :stroke="`url(#${uid}-warpArc)`"
          stroke-width="1"
          stroke-dasharray="10 14 2 14"
        />
        <!-- 星盘微刻度 -->
        <g stroke="#7dd3fc" stroke-opacity="0.24" stroke-width="1">
          <line x1="1520" y1="84" x2="1520" y2="96" />
          <line x1="1548" y1="88" x2="1547" y2="96" />
          <line x1="1576" y1="95" x2="1574" y2="103" />
          <line x1="1604" y1="104" x2="1600" y2="115" />
          <line x1="696" y1="102" x2="703" y2="97" />
          <line x1="704" y1="136" x2="713" y2="134" />
          <line x1="708" y1="174" x2="719" y2="174" />
          <line x1="704" y1="212" x2="713" y2="214" />
        </g>

        <!-- 星座连线：右上象限 -->
        <g class="constellation" stroke="#bae6fd" stroke-opacity="0.22" stroke-width="0.95">
          <polyline points="1238,162 1296,126 1356,148 1396,112 1458,136" />
          <line x1="1296" y1="126" x2="1316" y2="188" />
          <line x1="1356" y1="148" x2="1346" y2="206" />
        </g>
        <g fill="#e0f2fe" fill-opacity="0.62">
          <circle cx="1238" cy="162" r="1.9" />
          <circle cx="1296" cy="126" r="2.3" />
          <circle cx="1356" cy="148" r="2.0" />
          <circle cx="1396" cy="112" r="2.5" />
          <circle cx="1458" cy="136" r="1.7" />
          <circle cx="1316" cy="188" r="1.5" />
          <circle cx="1346" cy="206" r="1.6" />
        </g>

        <!-- 星座连线：中左偏低空域 -->
        <g class="constellation" stroke="#a5b4fc" stroke-opacity="0.2" stroke-width="0.9">
          <polyline points="154,538 208,488 268,452 292,516" />
          <line x1="208" y1="488" x2="218" y2="574" />
        </g>
        <g fill="#ddd6fe" fill-opacity="0.56">
          <circle cx="154" cy="538" r="1.7" />
          <circle cx="208" cy="488" r="2.2" />
          <circle cx="268" cy="452" r="1.9" />
          <circle cx="292" cy="516" r="1.6" />
          <circle cx="218" cy="574" r="1.5" />
        </g>

        <!-- 星座连线：中下开阔空域（第 3 组） -->
        <g class="constellation" stroke="#7dd3fc" stroke-opacity="0.2" stroke-width="0.9">
          <polyline points="688,738 746,684 818,698 874,656 936,692" />
          <line x1="746" y1="684" x2="774" y2="764" />
          <line x1="818" y1="698" x2="848" y2="754" />
        </g>
        <g fill="#e0faff" fill-opacity="0.58">
          <circle cx="688" cy="738" r="1.7" />
          <circle cx="746" cy="684" r="2.3" />
          <circle cx="818" cy="698" r="2.1" />
          <circle cx="874" cy="656" r="2.4" />
          <circle cx="936" cy="692" r="1.8" />
          <circle cx="774" cy="764" r="1.5" />
          <circle cx="848" cy="754" r="1.6" />
        </g>
      </g>

      <!-- 新增远景行星 2：中上偏右「碧海冰环星 / Emerald-Teal Ocean World」 -->
      <g class="ocean-planet-group" transform="translate(1092 192)">
        <circle cx="-6" cy="-6" r="142" :fill="`url(#${uid}-oceanHalo)`" />

        <!-- 后半冰晶星环（反倾 +22°） -->
        <g transform="rotate(22)">
          <path
            d="M -128 0 A 128 31 0 0 1 128 0"
            fill="none"
            stroke="#5eead4"
            stroke-opacity="0.18"
            stroke-width="11"
          />
          <path
            d="M -156 0 A 156 38 0 0 1 156 0"
            fill="none"
            :stroke="`url(#${uid}-oceanRingBack)`"
            stroke-width="15"
          />
          <path
            d="M -148 0 A 148 36 0 0 1 148 0"
            fill="none"
            stroke="#ccfbf1"
            stroke-opacity="0.24"
            stroke-width="1.2"
          />
          <!-- 行星本体投射在右后方星环的暗影 -->
          <path d="M 52 -24 L 168 -4 L 168 10 L 66 2 Z" fill="#020617" fill-opacity="0.72" />
        </g>

        <!-- 球体本体（裁剪海洋气旋云带与北极冰冠） -->
        <g>
          <circle cx="0" cy="0" r="74" :fill="`url(#${uid}-oceanBody)`" />
          <g :clip-path="`url(#${uid}-oceanClip)`">
            <g transform="rotate(14)">
              <path
                d="M -86 -42 Q -6 -58 86 -38 L 86 -26 Q -6 -46 -86 -30 Z"
                fill="#ccfbf1"
                fill-opacity="0.26"
              />
              <path
                d="M -88 -12 Q 2 -28 88 -8 L 88 2 Q 2 -18 -88 -2 Z"
                fill="#e0f2fe"
                fill-opacity="0.2"
              />
              <path
                d="M -86 16 Q -4 4 86 20 L 86 30 Q -4 14 -86 26 Z"
                fill="#5eead4"
                fill-opacity="0.22"
              />
              <path
                d="M -82 40 Q 0 32 82 44 L 82 54 Q 0 42 -82 50 Z"
                fill="#bae6fd"
                fill-opacity="0.16"
              />
              <!-- 北极冰冠高光 -->
              <ellipse cx="-14" cy="-64" rx="34" ry="12" fill="#f0fdfa" fill-opacity="0.4" />
            </g>
            <circle cx="0" cy="0" r="74" :fill="`url(#${uid}-oceanShadow)`" />
          </g>
          <!-- 左上冰青菲涅尔亮边 -->
          <path
            d="M -52 52 A 74 74 0 0 1 52 -52"
            fill="none"
            :stroke="`url(#${uid}-oceanRim)`"
            stroke-width="2.4"
            stroke-linecap="round"
          />
          <circle cx="0" cy="0" r="74" fill="none" stroke="#5eead4" stroke-opacity="0.18" stroke-width="0.9" />
        </g>

        <!-- 前半冰晶星环 -->
        <g transform="rotate(22)">
          <path
            d="M -128 0 A 128 31 0 0 0 128 0"
            fill="none"
            stroke="#99f6e4"
            stroke-opacity="0.34"
            stroke-width="11"
          />
          <path
            d="M -156 0 A 156 38 0 0 0 156 0"
            fill="none"
            :stroke="`url(#${uid}-oceanRingFront)`"
            stroke-width="15"
          />
          <path
            d="M -146 0 A 146 35.5 0 0 0 146 0"
            fill="none"
            stroke="#f0fdfa"
            stroke-opacity="0.42"
            stroke-width="1.2"
          />
        </g>

        <!-- 微型冰晶卫星 -->
        <g transform="translate(-118 62)">
          <circle cx="0" cy="0" r="11" fill="#5eead4" fill-opacity="0.14" />
          <circle cx="0" cy="0" r="7.5" :fill="`url(#${uid}-farMoonGrad)`" />
        </g>
      </g>

      <!-- 远景深空星环中继巨构（右上空域，增强内部跃迁光晕） -->
      <g class="orbital-relay" transform="translate(1635 248) rotate(-24)">
        <!-- 星门内部电离青紫能源跃迁光晕 -->
        <ellipse cx="0" cy="0" rx="168" ry="52" :fill="`url(#${uid}-relayCore)`" />
        <!-- 后半远侧环弧 -->
        <path
          d="M -198 0 A 198 64 0 0 1 198 0"
          fill="none"
          :stroke="`url(#${uid}-relayBack)`"
          stroke-width="12"
        />
        <path
          d="M -168 0 A 168 50 0 0 1 168 0"
          fill="none"
          stroke="#7dd3fc"
          stroke-opacity="0.2"
          stroke-width="1.4"
          stroke-dasharray="10 8"
        />
        <!-- 内环能源轨道薄纱 -->
        <ellipse
          cx="0"
          cy="0"
          rx="142"
          ry="40"
          fill="none"
          stroke="#00f2fe"
          stroke-opacity="0.1"
          stroke-width="24"
        />
        <!-- 中央锚定节点与细支桁架 -->
        <g stroke="#93c5fd" stroke-opacity="0.24" stroke-width="1.4">
          <line x1="-194" y1="0" x2="-152" y2="0" />
          <line x1="152" y1="0" x2="194" y2="0" />
          <line x1="0" y1="-62" x2="0" y2="-45" />
          <line x1="0" y1="45" x2="0" y2="62" />
        </g>
        <!-- 前半近侧主环弧 -->
        <path
          d="M -198 0 A 198 64 0 0 0 198 0"
          fill="none"
          :stroke="`url(#${uid}-relayRing)`"
          stroke-width="11"
        />
        <path
          d="M -198 0 A 198 64 0 0 0 198 0"
          fill="none"
          stroke="#e0faff"
          stroke-opacity="0.46"
          stroke-width="1.4"
        />
        <path
          d="M -170 0 A 170 51 0 0 0 170 0"
          fill="none"
          stroke="#c4b5fd"
          stroke-opacity="0.3"
          stroke-width="1.2"
          stroke-dasharray="16 12"
        />
        <!-- 中继环桁架舱段高光节点 -->
        <rect x="-152" y="-3" width="12" height="6" rx="1.5" fill="#0f172a" stroke="#7dd3fc" stroke-opacity="0.48" stroke-width="1" />
        <rect x="140" y="-3" width="12" height="6" rx="1.5" fill="#0f172a" stroke="#7dd3fc" stroke-opacity="0.48" stroke-width="1" />
        <rect x="-8" y="57" width="16" height="7" rx="1.5" fill="#0f172a" stroke="#a5b4fc" stroke-opacity="0.44" stroke-width="1" />

        <!-- 缓慢呼吸的 3 颗中继航标灯 -->
        <g class="relay-beacon beacon-a">
          <circle cx="-182" cy="18" r="12" :fill="`url(#${uid}-beaconCyan)`" />
          <circle cx="-182" cy="18" r="2.0" fill="#e0faff" />
        </g>
        <g class="relay-beacon beacon-b">
          <circle cx="0" cy="61" r="11" :fill="`url(#${uid}-beaconGold)`" />
          <circle cx="0" cy="61" r="1.9" fill="#fef08a" />
        </g>
        <g class="relay-beacon beacon-c">
          <circle cx="174" cy="24" r="12" :fill="`url(#${uid}-beaconCyan)`" />
          <circle cx="174" cy="24" r="1.9" fill="#e0faff" />
        </g>
      </g>

      <!-- 远景紫冰残月（微移避让主双星） -->
      <g class="far-ice-moon">
        <circle cx="688" cy="146" r="32" fill="#38bdf8" fill-opacity="0.08" />
        <circle cx="688" cy="146" r="24" :fill="`url(#${uid}-farMoonGrad)`" />
        <path
          d="M 670 162 A 24 24 0 0 1 704 128"
          fill="none"
          stroke="#e0faff"
          stroke-opacity="0.56"
          stroke-width="1.2"
          stroke-linecap="round"
        />
      </g>

      <!-- 中下弧形小行星与冰晶碎石带（填补底部中央 x: 330..1240, y: 740..930 空白） -->
      <g class="asteroid-belt">
        <path
          d="M 300 915 Q 765 735 1290 858"
          fill="none"
          :stroke="`url(#${uid}-beltDust)`"
          stroke-width="34"
          stroke-linecap="round"
        />
        <path
          d="M 320 910 Q 765 742 1270 856"
          fill="none"
          stroke="#bae6fd"
          stroke-opacity="0.1"
          stroke-width="1"
          stroke-dasharray="6 18"
        />

        <!-- 26 块带暗面剪影与朝向主星高光棱边的岩块/冰晶碎石 -->
        <g transform="translate(342 892) rotate(-14)">
          <polygon points="-7,-3 -1,-6 6,-2 5,5 -3,6 -8,2" fill="#0d142b" stroke="#67e8f9" stroke-opacity="0.34" stroke-width="0.9" />
          <polyline points="-7,-3 -1,-6 6,-2" fill="none" stroke="#e0faff" stroke-opacity="0.52" stroke-width="0.9" />
        </g>
        <g transform="translate(384 868) rotate(22)">
          <polygon points="-4,-2 1,-4 4,0 2,4 -3,3" fill="#101833" stroke="#93c5fd" stroke-opacity="0.32" stroke-width="0.8" />
        </g>
        <g transform="translate(422 878) rotate(-8)">
          <polygon points="-5,-3 2,-5 6,1 1,5 -5,3" fill="#0b1124" stroke="#a78bfa" stroke-opacity="0.3" stroke-width="0.8" />
        </g>
        <g class="asteroid-drift" transform="translate(466 844) rotate(16)">
          <polygon points="-10,-4 -2,-8 8,-3 10,4 2,7 -7,5" fill="#0f172f" stroke="#7dd3fc" stroke-opacity="0.36" stroke-width="1" />
          <polyline points="-10,-4 -2,-8 8,-3" fill="none" stroke="#e0faff" stroke-opacity="0.56" stroke-width="1" />
        </g>
        <g transform="translate(514 860) rotate(-32)">
          <polygon points="-3,-2 2,-3 4,1 0,3 -3,2" fill="#121c3a" stroke="#fde68a" stroke-opacity="0.36" stroke-width="0.7" />
        </g>
        <g transform="translate(548 824) rotate(11)">
          <polygon points="-6,-2 0,-5 6,-1 4,4 -4,5" fill="#0d152e" stroke="#67e8f9" stroke-opacity="0.34" stroke-width="0.85" />
        </g>
        <g transform="translate(588 848) rotate(40)">
          <polygon points="-4,-3 2,-4 5,1 -1,4 -4,2" fill="#141938" stroke="#c4b5fd" stroke-opacity="0.32" stroke-width="0.8" />
        </g>
        <g transform="translate(626 806) rotate(-18)">
          <polygon points="-11,-3 -3,-7 7,-4 11,2 4,7 -6,5" fill="#0d1329" stroke="#7dd3fc" stroke-opacity="0.38" stroke-width="1" />
          <polyline points="-11,-3 -3,-7 7,-4" fill="none" stroke="#fef3c7" stroke-opacity="0.46" stroke-width="0.95" />
        </g>
        <g transform="translate(672 824) rotate(28)">
          <polygon points="-5,-2 0,-5 5,0 3,4 -3,4" fill="#101936" stroke="#a5f3fc" stroke-opacity="0.34" stroke-width="0.8" />
        </g>
        <g transform="translate(708 794) rotate(-6)">
          <polygon points="-3,-3 3,-2 4,2 -1,4 -4,1" fill="#162040" stroke="#e0faff" stroke-opacity="0.36" stroke-width="0.75" />
        </g>
        <g transform="translate(744 832) rotate(14)">
          <polygon points="-6,-3 1,-6 6,-1 3,5 -4,4" fill="#0e1630" stroke="#93c5fd" stroke-opacity="0.34" stroke-width="0.85" />
        </g>
        <g class="asteroid-drift drift-alt" transform="translate(788 792) rotate(-24)">
          <polygon points="-9,-4 -1,-8 8,-2 7,5 -2,7 -8,3" fill="#0e152c" stroke="#67e8f9" stroke-opacity="0.4" stroke-width="1" />
          <polyline points="-9,-4 -1,-8 8,-2" fill="none" stroke="#e0faff" stroke-opacity="0.58" stroke-width="0.95" />
        </g>
        <g transform="translate(830 818) rotate(35)">
          <polygon points="-4,-2 2,-4 5,1 0,4 -4,2" fill="#151b3b" stroke="#c4b5fd" stroke-opacity="0.36" stroke-width="0.8" />
        </g>
        <g transform="translate(868 784) rotate(-12)">
          <polygon points="-6,-3 2,-5 6,0 2,5 -5,3" fill="#0c142c" stroke="#7dd3fc" stroke-opacity="0.34" stroke-width="0.85" />
        </g>
        <g transform="translate(908 824) rotate(18)">
          <polygon points="-3,-2 2,-3 4,2 -1,3 -4,1" fill="#131c38" stroke="#fde68a" stroke-opacity="0.38" stroke-width="0.7" />
        </g>
        <g transform="translate(946 798) rotate(-28)">
          <polygon points="-8,-4 0,-7 8,-2 6,5 -3,6 -7,2" fill="#0d142b" stroke="#a5f3fc" stroke-opacity="0.36" stroke-width="0.95" />
          <polyline points="-8,-4 0,-7 8,-2" fill="none" stroke="#e0faff" stroke-opacity="0.5" stroke-width="0.9" />
        </g>
        <g transform="translate(992 830) rotate(9)">
          <polygon points="-5,-2 1,-4 5,0 2,4 -4,3" fill="#111834" stroke="#93c5fd" stroke-opacity="0.32" stroke-width="0.8" />
        </g>
        <g transform="translate(1034 804) rotate(38)">
          <polygon points="-3,-3 3,-2 4,3 -2,4 -4,0" fill="#162140" stroke="#e0faff" stroke-opacity="0.38" stroke-width="0.75" />
        </g>
        <g class="asteroid-drift" transform="translate(1078 836) rotate(-16)">
          <polygon points="-10,-5 -2,-8 9,-3 8,4 -1,8 -9,3" fill="#0e142a" stroke="#67e8f9" stroke-opacity="0.38" stroke-width="1" />
          <polyline points="-10,-5 -2,-8 9,-3" fill="none" stroke="#e0faff" stroke-opacity="0.54" stroke-width="0.9" />
        </g>
        <g transform="translate(1122 818) rotate(24)">
          <polygon points="-5,-3 2,-4 6,1 1,5 -4,3" fill="#111936" stroke="#c4b5fd" stroke-opacity="0.32" stroke-width="0.8" />
        </g>
        <g transform="translate(1158 848) rotate(-8)">
          <polygon points="-4,-2 1,-4 5,0 2,4 -3,3" fill="#0d152e" stroke="#7dd3fc" stroke-opacity="0.34" stroke-width="0.8" />
        </g>
        <g transform="translate(1196 832) rotate(30)">
          <polygon points="-6,-3 1,-5 6,0 3,5 -4,4" fill="#131938" stroke="#fde68a" stroke-opacity="0.32" stroke-width="0.8" />
        </g>
        <g transform="translate(1234 862) rotate(-20)">
          <polygon points="-4,-2 2,-3 4,2 -2,4 -4,1" fill="#0f1730" stroke="#67e8f9" stroke-opacity="0.3" stroke-width="0.75" />
        </g>
        <!-- 微米级冰晶碎芒 -->
        <g fill="#e0faff" fill-opacity="0.52">
          <circle cx="448" cy="862" r="1.4" />
          <circle cx="606" cy="832" r="1.6" />
          <circle cx="766" cy="806" r="1.5" />
          <circle cx="972" cy="816" r="1.7" />
          <circle cx="1104" cy="826" r="1.4" />
        </g>
      </g>

      <!-- 远景双舰星际巡航编队（主探索舰 + 护航僚机） -->
      <g class="cruiser-track">
        <!-- 主探索舰 -->
        <g class="cruiser-ship" transform="translate(795 295) rotate(-5)">
          <path d="M -6 0 L -166 -2.6 L -166 2.6 Z" :fill="`url(#${uid}-shipTrail)`" />
          <path d="M -6 0 L -80 -1 L -80 1 Z" fill="#e0faff" fill-opacity="0.58" />
          <ellipse cx="-5" cy="0" rx="4.5" ry="2.2" fill="#e0faff" />
          <circle cx="-5" cy="0" r="7" :fill="`url(#${uid}-beaconCyan)`" />
          <path
            d="M 38 0 L 14 -4.6 L -4 -5.8 L -7 -13 L -15 -13 L -11 -4.2 L -2 -3.2 L -2 3.2 L -11 4.2 L -15 13 L -7 13 L -4 5.8 L 14 4.6 Z"
            fill="#070d20"
            stroke="#7dd3fc"
            stroke-opacity="0.4"
            stroke-width="0.95"
          />
          <path d="M 37 -0.4 L 14 -4.4 L -4 -5.4" fill="none" stroke="#e0faff" stroke-opacity="0.68" stroke-width="0.95" />
          <rect x="8" y="-1.3" width="6" height="2" rx="0.8" fill="#bae6fd" fill-opacity="0.72" />
          <g class="nav-strobe">
            <circle cx="-11" cy="-12.5" r="5" :fill="`url(#${uid}-beaconCyan)`" />
            <circle cx="-11" cy="-12.5" r="1.2" fill="#ffffff" />
          </g>
        </g>

        <!-- 护航僚机（错落伴飞） -->
        <g class="escort-ship" transform="translate(722 332) rotate(-5) scale(0.62)">
          <path d="M -5 0 L -132 -2.2 L -132 2.2 Z" :fill="`url(#${uid}-shipTrail)`" />
          <ellipse cx="-4" cy="0" rx="3.8" ry="1.9" fill="#e0faff" />
          <circle cx="-4" cy="0" r="6" :fill="`url(#${uid}-beaconCyan)`" />
          <path
            d="M 34 0 L 12 -4 L -3 -5 L -6 -11 L -13 -11 L -9 -3.6 L -2 -2.6 L -2 2.6 L -9 3.6 L -13 11 L -6 11 L -3 5 L 12 4 Z"
            fill="#070d20"
            stroke="#a5b4fc"
            stroke-opacity="0.42"
            stroke-width="1"
          />
          <path d="M 33 -0.3 L 12 -3.8 L -3 -4.6" fill="none" stroke="#e0faff" stroke-opacity="0.62" stroke-width="0.9" />
          <g class="nav-strobe strobe-alt">
            <circle cx="-9.5" cy="10.5" r="4.5" :fill="`url(#${uid}-beaconGold)`" />
            <circle cx="-9.5" cy="10.5" r="1.2" fill="#fef08a" />
          </g>
        </g>
      </g>
    </svg>

    <!-- 中景层：史诗级三层遮挡带环气态巨行星「以太主星」+ 左下日蚀黑曜蓝星 -->
    <svg
      class="scene-svg layer-mid"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <!-- 以太主星外层日冕光晕 -->
        <radialGradient :id="`${uid}-titanHalo`" cx="46%" cy="44%" r="54%">
          <stop offset="0%" stop-color="#00f2fe" stop-opacity="0.34" />
          <stop offset="32%" stop-color="#38bdf8" stop-opacity="0.22" />
          <stop offset="56%" stop-color="#6366f1" stop-opacity="0.14" />
          <stop offset="78%" stop-color="#8b5cf6" stop-opacity="0.06" />
          <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0" />
        </radialGradient>

        <!-- 以太主星球体基色（统一左上光源） -->
        <radialGradient :id="`${uid}-titanBase`" cx="26%" cy="22%" r="82%" fx="22%" fy="20%">
          <stop offset="0%" stop-color="#a5f3fc" />
          <stop offset="13%" stop-color="#38bdf8" />
          <stop offset="30%" stop-color="#1d4ed8" />
          <stop offset="52%" stop-color="#2e1a6b" />
          <stop offset="76%" stop-color="#0d1230" />
          <stop offset="100%" stop-color="#030510" />
        </radialGradient>

        <!-- 球体云带裁剪路径 -->
        <clipPath :id="`${uid}-titanClip`">
          <circle cx="0" cy="0" r="225" />
        </clipPath>

        <!-- 弧形大气云带渐变 -->
        <linearGradient :id="`${uid}-bandCyan`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#e0faff" stop-opacity="0.48" />
          <stop offset="35%" stop-color="#38bdf8" stop-opacity="0.34" />
          <stop offset="68%" stop-color="#6366f1" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-bandViolet`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ddd6fe" stop-opacity="0.34" />
          <stop offset="38%" stop-color="#8b5cf6" stop-opacity="0.26" />
          <stop offset="72%" stop-color="#3b0764" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#020617" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-bandGold`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.34" />
          <stop offset="30%" stop-color="#f59e0b" stop-opacity="0.16" />
          <stop offset="65%" stop-color="#a855f7" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#020617" stop-opacity="0" />
        </linearGradient>

        <!-- 行星右下半球深绒夜面明暗交界线（Terminator） -->
        <radialGradient :id="`${uid}-titanShadow`" cx="16%" cy="14%" r="92%">
          <stop offset="0%" stop-color="#02040c" stop-opacity="0" />
          <stop offset="38%" stop-color="#040818" stop-opacity="0.08" />
          <stop offset="62%" stop-color="#04081a" stop-opacity="0.56" />
          <stop offset="82%" stop-color="#02040e" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#010208" stop-opacity="0.96" />
        </radialGradient>

        <!-- 左上大气菲涅尔散射亮边 -->
        <linearGradient :id="`${uid}-titanRim`" x1="0%" y1="0%" x2="88%" y2="88%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92" />
          <stop offset="18%" stop-color="#67e8f9" stop-opacity="0.72" />
          <stop offset="42%" stop-color="#818cf8" stop-opacity="0.28" />
          <stop offset="66%" stop-color="#8b5cf6" stop-opacity="0" />
        </linearGradient>

        <!-- 北极微光极光弧 -->
        <linearGradient :id="`${uid}-polarAurora`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00f2fe" stop-opacity="0" />
          <stop offset="38%" stop-color="#22d3ee" stop-opacity="0.55" />
          <stop offset="62%" stop-color="#c084fc" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#c084fc" stop-opacity="0" />
        </linearGradient>

        <!-- 星环多层精细渐变（前半向光更亮，后半柔和深邃） -->
        <linearGradient :id="`${uid}-ringAFront`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.42" />
          <stop offset="22%" stop-color="#e0faff" stop-opacity="0.72" />
          <stop offset="48%" stop-color="#67e8f9" stop-opacity="0.62" />
          <stop offset="72%" stop-color="#c4b5fd" stop-opacity="0.48" />
          <stop offset="100%" stop-color="#6366f1" stop-opacity="0.22" />
        </linearGradient>

        <linearGradient :id="`${uid}-ringBFront`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#a5f3fc" stop-opacity="0.32" />
          <stop offset="28%" stop-color="#fef3c7" stop-opacity="0.58" />
          <stop offset="52%" stop-color="#7dd3fc" stop-opacity="0.66" />
          <stop offset="78%" stop-color="#a78bfa" stop-opacity="0.38" />
          <stop offset="100%" stop-color="#4f46e5" stop-opacity="0.16" />
        </linearGradient>

        <linearGradient :id="`${uid}-ringABack`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.38" />
          <stop offset="26%" stop-color="#67e8f9" stop-opacity="0.46" />
          <stop offset="54%" stop-color="#818cf8" stop-opacity="0.3" />
          <stop offset="78%" stop-color="#1e1b4b" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#090d22" stop-opacity="0.06" />
        </linearGradient>

        <linearGradient :id="`${uid}-ringBBack`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#e0faff" stop-opacity="0.32" />
          <stop offset="30%" stop-color="#fde68a" stop-opacity="0.26" />
          <stop offset="58%" stop-color="#6366f1" stop-opacity="0.2" />
          <stop offset="100%" stop-color="#0b1024" stop-opacity="0.04" />
        </linearGradient>

        <!-- 行星本体投射到后半星环右下方的阴影 -->
        <linearGradient :id="`${uid}-ringCastShadow`" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#02040c" stop-opacity="0.92" />
          <stop offset="65%" stop-color="#02040c" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#02040c" stop-opacity="0" />
        </linearGradient>

        <!-- 冰晶星环闪点 -->
        <radialGradient :id="`${uid}-ringSparkle`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="1" />
          <stop offset="35%" stop-color="#67e8f9" stop-opacity="0.65" />
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
        </radialGradient>

        <!-- 牧羊人卫星 -->
        <radialGradient :id="`${uid}-shepherdMoon`" cx="26%" cy="24%" r="80%">
          <stop offset="0%" stop-color="#f8fafc" />
          <stop offset="28%" stop-color="#7dd3fc" />
          <stop offset="58%" stop-color="#312e81" />
          <stop offset="86%" stop-color="#090d22" />
          <stop offset="100%" stop-color="#030510" />
        </radialGradient>

        <!-- 左下日蚀黑曜蓝星 -->
        <radialGradient :id="`${uid}-eclipseHalo`" cx="58%" cy="40%" r="56%">
          <stop offset="0%" stop-color="#00f2fe" stop-opacity="0.42" />
          <stop offset="26%" stop-color="#38bdf8" stop-opacity="0.24" />
          <stop offset="54%" stop-color="#7c3aed" stop-opacity="0.14" />
          <stop offset="80%" stop-color="#1e1b4b" stop-opacity="0.04" />
          <stop offset="100%" stop-color="#02040b" stop-opacity="0" />
        </radialGradient>

        <radialGradient :id="`${uid}-eclipseBody`" cx="68%" cy="32%" r="76%">
          <stop offset="0%" stop-color="#15264f" />
          <stop offset="22%" stop-color="#0b1430" />
          <stop offset="54%" stop-color="#050816" />
          <stop offset="100%" stop-color="#020309" />
        </radialGradient>

        <linearGradient :id="`${uid}-eclipseRim`" x1="100%" y1="0%" x2="10%" y2="85%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />
          <stop offset="24%" stop-color="#00f2fe" stop-opacity="0.82" />
          <stop offset="52%" stop-color="#818cf8" stop-opacity="0.42" />
          <stop offset="78%" stop-color="#a855f7" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0" />
        </linearGradient>

        <clipPath :id="`${uid}-eclipseClip`">
          <circle cx="0" cy="0" r="142" />
        </clipPath>

        <!-- 新增中景行星 1：左上角「赤金星环界 / Amber-Rose Sovereign」渐变与裁剪 -->
        <radialGradient :id="`${uid}-amberHalo`" cx="56%" cy="44%" r="54%">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.34" />
          <stop offset="30%" stop-color="#fb7185" stop-opacity="0.2" />
          <stop offset="62%" stop-color="#9d174d" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0" />
        </radialGradient>

        <radialGradient :id="`${uid}-amberBody`" cx="74%" cy="22%" r="84%" fx="78%" fy="20%">
          <stop offset="0%" stop-color="#fef3c7" />
          <stop offset="16%" stop-color="#f59e0b" />
          <stop offset="36%" stop-color="#e11d48" />
          <stop offset="62%" stop-color="#4c0519" />
          <stop offset="86%" stop-color="#180513" />
          <stop offset="100%" stop-color="#070209" />
        </radialGradient>

        <radialGradient :id="`${uid}-amberShadow`" cx="84%" cy="16%" r="92%">
          <stop offset="0%" stop-color="#070208" stop-opacity="0" />
          <stop offset="40%" stop-color="#1a0510" stop-opacity="0.12" />
          <stop offset="64%" stop-color="#14030c" stop-opacity="0.58" />
          <stop offset="84%" stop-color="#080107" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#030005" stop-opacity="0.96" />
        </radialGradient>

        <linearGradient :id="`${uid}-amberRim`" x1="100%" y1="0%" x2="10%" y2="90%">
          <stop offset="0%" stop-color="#fffbeb" stop-opacity="0.95" />
          <stop offset="22%" stop-color="#fde68a" stop-opacity="0.78" />
          <stop offset="48%" stop-color="#fb7185" stop-opacity="0.34" />
          <stop offset="76%" stop-color="#be123c" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-amberRingFront`" x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.62" />
          <stop offset="26%" stop-color="#fde68a" stop-opacity="0.72" />
          <stop offset="56%" stop-color="#fb7185" stop-opacity="0.48" />
          <stop offset="84%" stop-color="#a855f7" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#4c0519" stop-opacity="0.14" />
        </linearGradient>

        <linearGradient :id="`${uid}-amberRingBack`" x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#fde68a" stop-opacity="0.42" />
          <stop offset="32%" stop-color="#fb923c" stop-opacity="0.36" />
          <stop offset="68%" stop-color="#9f1239" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#1a0510" stop-opacity="0.06" />
        </linearGradient>

        <linearGradient :id="`${uid}-lavaVein`" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.52" />
          <stop offset="50%" stop-color="#fb923c" stop-opacity="0.44" />
          <stop offset="100%" stop-color="#ef4444" stop-opacity="0.14" />
        </linearGradient>

        <radialGradient :id="`${uid}-amberMoon`" cx="74%" cy="24%" r="78%">
          <stop offset="0%" stop-color="#fffbeb" />
          <stop offset="30%" stop-color="#fcd34d" />
          <stop offset="64%" stop-color="#7c2d12" />
          <stop offset="100%" stop-color="#110409" />
        </radialGradient>

        <clipPath :id="`${uid}-amberClip`">
          <circle cx="0" cy="0" r="112" />
        </clipPath>

        <!-- 新增中景行星 3：中左空域「紫晶极环星 / Amethyst Polar-Ringed World」 -->
        <radialGradient :id="`${uid}-amethystHalo`" cx="58%" cy="38%" r="54%">
          <stop offset="0%" stop-color="#e879f9" stop-opacity="0.32" />
          <stop offset="36%" stop-color="#8b5cf6" stop-opacity="0.2" />
          <stop offset="70%" stop-color="#312e81" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#050816" stop-opacity="0" />
        </radialGradient>

        <radialGradient :id="`${uid}-amethystBody`" cx="72%" cy="22%" r="82%" fx="76%" fy="20%">
          <stop offset="0%" stop-color="#fae8ff" />
          <stop offset="20%" stop-color="#e879f9" />
          <stop offset="44%" stop-color="#7c3aed" />
          <stop offset="70%" stop-color="#2e1065" />
          <stop offset="92%" stop-color="#0b0820" />
          <stop offset="100%" stop-color="#040310" />
        </radialGradient>

        <radialGradient :id="`${uid}-amethystShadow`" cx="80%" cy="18%" r="90%">
          <stop offset="0%" stop-color="#040310" stop-opacity="0" />
          <stop offset="46%" stop-color="#12082b" stop-opacity="0.16" />
          <stop offset="72%" stop-color="#0a041d" stop-opacity="0.62" />
          <stop offset="92%" stop-color="#04020e" stop-opacity="0.92" />
          <stop offset="100%" stop-color="#020109" stop-opacity="0.97" />
        </radialGradient>

        <linearGradient :id="`${uid}-amethystRim`" x1="100%" y1="0%" x2="10%" y2="90%">
          <stop offset="0%" stop-color="#fdf4ff" stop-opacity="0.92" />
          <stop offset="28%" stop-color="#e879f9" stop-opacity="0.68" />
          <stop offset="56%" stop-color="#a78bfa" stop-opacity="0.28" />
          <stop offset="82%" stop-color="#6366f1" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-polarRingFront`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#a78bfa" stop-opacity="0.28" />
          <stop offset="30%" stop-color="#f5d0fe" stop-opacity="0.68" />
          <stop offset="62%" stop-color="#67e8f9" stop-opacity="0.5" />
          <stop offset="86%" stop-color="#c084fc" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#312e81" stop-opacity="0.14" />
        </linearGradient>

        <linearGradient :id="`${uid}-polarRingBack`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#c084fc" stop-opacity="0.24" />
          <stop offset="40%" stop-color="#e879f9" stop-opacity="0.34" />
          <stop offset="76%" stop-color="#4338ca" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0.06" />
        </linearGradient>

        <clipPath :id="`${uid}-amethystClip`">
          <circle cx="0" cy="0" r="64" />
        </clipPath>
      </defs>

      <!-- 新增中景行星 1：左上角「赤金星环界 / Amber-Rose Sovereign」 -->
      <g class="amber-planet-group" transform="translate(156 226)">
        <circle cx="14" cy="-10" r="230" :fill="`url(#${uid}-amberHalo)`" />

        <!-- 后半暖金星尘环（rotate(16)） -->
        <g transform="rotate(16)">
          <path
            d="M -178 0 A 178 42 0 0 1 178 0"
            fill="none"
            stroke="#fb7185"
            stroke-opacity="0.18"
            stroke-width="18"
          />
          <path
            d="M -218 0 A 218 52 0 0 1 218 0"
            fill="none"
            :stroke="`url(#${uid}-amberRingBack)`"
            stroke-width="24"
          />
          <path
            d="M -204 0 A 204 48.5 0 0 1 204 0"
            fill="none"
            stroke="#fef3c7"
            stroke-opacity="0.24"
            stroke-width="1.3"
          />
          <!-- 左下行星投影暗影 -->
          <path d="M -230 -8 L -82 -34 L -88 8 L -230 22 Z" fill="#09020a" fill-opacity="0.72" />
        </g>

        <!-- 行星球体本体（右上向光，左下夜面熔岩微裂纹） -->
        <g>
          <circle cx="0" cy="0" r="112" :fill="`url(#${uid}-amberBody)`" />
          <g :clip-path="`url(#${uid}-amberClip)`">
            <g transform="rotate(14)">
              <path d="M -130 -64 Q -10 -86 130 -58 L 130 -40 Q -10 -68 -130 -46 Z" fill="#fde68a" fill-opacity="0.3" />
              <path d="M -130 -28 Q 0 -52 130 -22 L 130 -8 Q 0 -36 -130 -14 Z" fill="#fb7185" fill-opacity="0.26" />
              <path d="M -130 6 Q -6 -16 130 12 L 130 28 Q -6 0 -130 22 Z" fill="#fb923c" fill-opacity="0.28" />
              <path d="M -126 42 Q 0 22 126 48 L 126 62 Q 0 36 -126 56 Z" fill="#f43f5e" fill-opacity="0.2" />
              <path d="M -120 74 Q 4 58 120 78 L 120 90 Q 4 70 -120 86 Z" fill="#fde68a" fill-opacity="0.16" />
            </g>

            <!-- 左下夜面极细熔岩裂谷微光 -->
            <g fill="none" :stroke="`url(#${uid}-lavaVein)`" stroke-linecap="round">
              <path d="M -82 32 Q -56 44 -38 36 Q -22 48 -14 66" stroke-width="1.4" opacity="0.58" />
              <path d="M -64 68 Q -42 74 -26 60 Q -12 72 -4 88" stroke-width="1.1" opacity="0.48" />
              <path d="M -94 12 Q -76 22 -66 36" stroke-width="0.9" opacity="0.4" />
            </g>

            <!-- 左下半球深酒红夜面明暗交界线 -->
            <circle cx="0" cy="0" r="112" :fill="`url(#${uid}-amberShadow)`" />
          </g>

          <!-- 右上香槟金菲涅尔亮边 -->
          <path
            d="M -78 -80 A 112 112 0 0 1 80 78"
            fill="none"
            :stroke="`url(#${uid}-amberRim)`"
            stroke-width="3.2"
            stroke-linecap="round"
          />
          <circle cx="0" cy="0" r="112" fill="none" stroke="#fbbf24" stroke-opacity="0.18" stroke-width="0.9" />
        </g>

        <!-- 前半暖金星尘环 -->
        <g transform="rotate(16)">
          <path
            d="M -178 0 A 178 42 0 0 0 178 0"
            fill="none"
            stroke="#fb7185"
            stroke-opacity="0.24"
            stroke-width="16"
          />
          <path
            d="M -218 0 A 218 52 0 0 0 218 0"
            fill="none"
            :stroke="`url(#${uid}-amberRingFront)`"
            stroke-width="24"
          />
          <path
            d="M -204 0 A 204 48.5 0 0 0 204 0"
            fill="none"
            stroke="#fffbeb"
            stroke-opacity="0.42"
            stroke-width="1.5"
          />
          <path
            d="M -234 0 A 234 56 0 0 0 234 0"
            fill="none"
            stroke="#fde68a"
            stroke-opacity="0.26"
            stroke-width="1.2"
            stroke-dasharray="24 12"
          />
          <!-- 冰金反光微芒 -->
          <g class="ring-glint glint-3" transform="translate(132 41)">
            <circle cx="0" cy="0" r="10" :fill="`url(#${uid}-ringSparkle)`" />
            <path d="M -7 0 L 7 0 M 0 -7 L 0 7" stroke="#fef3c7" stroke-width="0.9" stroke-linecap="round" opacity="0.88" />
          </g>
        </g>

        <!-- 暖金微亮小伴星 -->
        <g transform="translate(152 112)">
          <circle cx="0" cy="0" r="16" fill="#fbbf24" fill-opacity="0.14" />
          <circle cx="0" cy="0" r="10.5" :fill="`url(#${uid}-amberMoon)`" />
        </g>
      </g>

      <!-- 新增中景行星 3：中左空域「紫晶极环星 / Amethyst Polar-Ringed World」 -->
      <g class="amethyst-planet-group" transform="translate(356 568)">
        <circle cx="10" cy="-10" r="128" :fill="`url(#${uid}-amethystHalo)`" />

        <!-- 后半极地星环（大倾角 -64°） -->
        <g transform="rotate(-64)">
          <path
            d="M -102 0 A 102 26 0 0 1 102 0"
            fill="none"
            stroke="#a78bfa"
            stroke-opacity="0.18"
            stroke-width="8"
          />
          <path
            d="M -126 0 A 126 34 0 0 1 126 0"
            fill="none"
            :stroke="`url(#${uid}-polarRingBack)`"
            stroke-width="13"
          />
          <path
            d="M -118 0 A 118 32 0 0 1 118 0"
            fill="none"
            stroke="#f5d0fe"
            stroke-opacity="0.24"
            stroke-width="1.1"
          />
          <!-- 左后阴影 -->
          <path d="M -134 -6 L -50 -20 L -54 8 L -134 14 Z" fill="#060214" fill-opacity="0.7" />
        </g>

        <!-- 紫晶球体本体（右上向光） -->
        <g>
          <circle cx="0" cy="0" r="64" :fill="`url(#${uid}-amethystBody)`" />
          <g :clip-path="`url(#${uid}-amethystClip)`">
            <g transform="rotate(-22)">
              <path
                d="M -72 -32 Q -6 -48 72 -26 L 72 -16 Q -6 -38 -72 -22 Z"
                fill="#f5d0fe"
                fill-opacity="0.3"
              />
              <path
                d="M -74 -2 Q 4 -18 74 4 L 74 14 Q 4 -8 -74 8 Z"
                fill="#c084fc"
                fill-opacity="0.26"
              />
              <path
                d="M -68 28 Q 2 14 68 32 L 68 42 Q 2 24 -68 38 Z"
                fill="#67e8f9"
                fill-opacity="0.18"
              />
            </g>
            <circle cx="0" cy="0" r="64" :fill="`url(#${uid}-amethystShadow)`" />
          </g>
          <path
            d="M -44 -46 A 64 64 0 0 1 46 44"
            fill="none"
            :stroke="`url(#${uid}-amethystRim)`"
            stroke-width="2.4"
            stroke-linecap="round"
          />
          <circle cx="0" cy="0" r="64" fill="none" stroke="#c084fc" stroke-opacity="0.2" stroke-width="0.9" />
        </g>

        <!-- 前半极地星环 -->
        <g transform="rotate(-64)">
          <path
            d="M -102 0 A 102 26 0 0 0 102 0"
            fill="none"
            stroke="#c4b5fd"
            stroke-opacity="0.3"
            stroke-width="8"
          />
          <path
            d="M -126 0 A 126 34 0 0 0 126 0"
            fill="none"
            :stroke="`url(#${uid}-polarRingFront)`"
            stroke-width="13"
          />
          <path
            d="M -117 0 A 117 31.5 0 0 0 117 0"
            fill="none"
            stroke="#fdf4ff"
            stroke-opacity="0.44"
            stroke-width="1.2"
          />
        </g>

        <!-- 近轨微卫星 -->
        <g transform="translate(96 -54)">
          <circle cx="0" cy="0" r="10" fill="#e879f9" fill-opacity="0.16" />
          <circle cx="0" cy="0" r="6.5" :fill="`url(#${uid}-shepherdMoon)`" />
        </g>
      </g>

      <!-- 主天体：右下角带环气态巨行星「以太主星」 -->
      <g class="titan-planet-group" transform="translate(1635 815)">
        <!-- 1. 外层大气日冕光晕 -->
        <circle cx="-16" cy="-16" r="445" :fill="`url(#${uid}-titanHalo)`" />

        <!-- 2. 后半星环（位于行星本体之后，含卡西尼缝与本体投影阴影） -->
        <g transform="rotate(-21)">
          <!-- C 环（最内侧半透明纱环） -->
          <path
            d="M -292 0 A 292 78 0 0 1 292 0"
            fill="none"
            stroke="#38bdf8"
            stroke-opacity="0.1"
            stroke-width="26"
          />
          <!-- B 环（密集高亮冰晶主环） -->
          <path
            d="M -342 0 A 342 92 0 0 1 342 0"
            fill="none"
            :stroke="`url(#${uid}-ringBBack)`"
            stroke-width="34"
          />
          <path
            d="M -334 0 A 334 89 0 0 1 334 0"
            fill="none"
            stroke="#e0faff"
            stroke-opacity="0.18"
            stroke-width="2"
          />
          <path
            d="M -352 0 A 352 95 0 0 1 352 0"
            fill="none"
            stroke="#fde68a"
            stroke-opacity="0.18"
            stroke-width="1.5"
          />
          <!-- 卡西尼暗缝自然留白（359..382） -->
          <!-- A 环（外侧清冷银青环带） -->
          <path
            d="M -416 0 A 416 112 0 0 1 416 0"
            fill="none"
            :stroke="`url(#${uid}-ringABack)`"
            stroke-width="38"
          />
          <path
            d="M -402 0 A 402 108 0 0 1 402 0"
            fill="none"
            stroke="#bae6fd"
            stroke-opacity="0.22"
            stroke-width="1.5"
          />
          <!-- 恩克细缝外缘 F 环发丝 -->
          <path
            d="M -458 0 A 458 124 0 0 1 458 0"
            fill="none"
            stroke="#c4b5fd"
            stroke-opacity="0.24"
            stroke-width="2.4"
          />
          <path
            d="M -476 0 A 476 129 0 0 1 476 0"
            fill="none"
            stroke="#7dd3fc"
            stroke-opacity="0.1"
            stroke-width="1"
            stroke-dasharray="28 16"
          />

          <!-- 行星本体投射到右后方星环上的清晰暗影 -->
          <path
            d="M 122 -74 L 492 -12 L 492 22 L 154 2 Z"
            :fill="`url(#${uid}-ringCastShadow)`"
          />
        </g>

        <!-- 3. 行星球体本体（精准裁剪弧形大气云带与昼夜明暗交界线） -->
        <g>
          <circle cx="0" cy="0" r="225" :fill="`url(#${uid}-titanBase)`" />

          <g :clip-path="`url(#${uid}-titanClip)`">
            <g transform="rotate(-18)">
              <!-- 7 条流线弧形大气云带与风暴细纹 -->
              <path d="M -260 -132 Q -20 -178 260 -124 L 260 -92 Q -20 -146 -260 -100 Z" :fill="`url(#${uid}-bandCyan)`" />
              <path d="M -260 -82 Q -10 -128 260 -74 L 260 -52 Q -10 -102 -260 -62 Z" :fill="`url(#${uid}-bandViolet)`" />
              <path d="M -260 -42 Q 0 -86 260 -34 L 260 -20 Q 0 -66 -260 -26 Z" :fill="`url(#${uid}-bandGold)`" />
              <path d="M -260 -4 Q 10 -48 260 6 L 260 36 Q 10 -14 -260 28 Z" :fill="`url(#${uid}-bandCyan)`" opacity="0.88" />
              <path d="M -260 44 Q 0 8 260 54 L 260 72 Q 0 26 -260 64 Z" :fill="`url(#${uid}-bandViolet)`" opacity="0.72" />
              <path d="M -260 88 Q 10 56 260 96 L 260 112 Q 10 72 -260 104 Z" :fill="`url(#${uid}-bandCyan)`" opacity="0.44" />
              <path d="M -260 132 Q 0 106 260 140 L 260 158 Q 0 124 -260 148 Z" :fill="`url(#${uid}-bandGold)`" opacity="0.45" />

              <!-- 大风暴气旋椭圆眼（位于向光面中偏下） -->
              <ellipse cx="-78" cy="-8" rx="34" ry="13" fill="#a5f3fc" fill-opacity="0.22" />
              <ellipse cx="-81" cy="-9" rx="22" ry="7.5" fill="#e0faff" fill-opacity="0.26" />
              <ellipse cx="-83" cy="-9" rx="10" ry="3.2" fill="#fde68a" fill-opacity="0.32" />

              <!-- 北极青紫极光微弧 -->
              <path
                d="M -112 -184 Q -24 -208 66 -180"
                fill="none"
                :stroke="`url(#${uid}-polarAurora)`"
                stroke-width="6"
                stroke-linecap="round"
                opacity="0.62"
              />
              <path
                d="M -88 -194 Q -18 -214 50 -190"
                fill="none"
                :stroke="`url(#${uid}-polarAurora)`"
                stroke-width="2"
                stroke-linecap="round"
                opacity="0.75"
              />
            </g>

            <!-- 右下半球深绒夜面明暗交界线（Terminator） -->
            <circle cx="0" cy="0" r="225" :fill="`url(#${uid}-titanShadow)`" />
          </g>

          <!-- 左上向光面大气菲涅尔散射亮边（Fresnel Rim） -->
          <path
            d="M -154 164 A 225 225 0 0 1 164 -154"
            fill="none"
            :stroke="`url(#${uid}-titanRim)`"
            stroke-width="4.5"
            stroke-linecap="round"
          />
          <path
            d="M -162 155 A 225 225 0 0 1 155 -162"
            fill="none"
            stroke="#e0faff"
            stroke-opacity="0.28"
            stroke-width="11"
            stroke-linecap="round"
          />
          <!-- 球体极细边缘轮廓 -->
          <circle cx="0" cy="0" r="225" fill="none" stroke="#38bdf8" stroke-opacity="0.16" stroke-width="1" />
        </g>

        <!-- 4. 前半星环（穿越行星本体正前方，呈现真实空间纵深） -->
        <g transform="rotate(-21)">
          <!-- C 环前半 -->
          <path
            d="M -292 0 A 292 78 0 0 0 292 0"
            fill="none"
            stroke="#67e8f9"
            stroke-opacity="0.15"
            stroke-width="24"
          />
          <!-- B 环前半（暖金与冰青交织高亮主环） -->
          <path
            d="M -342 0 A 342 92 0 0 0 342 0"
            fill="none"
            :stroke="`url(#${uid}-ringBFront)`"
            stroke-width="34"
          />
          <path
            d="M -328 0 A 328 87 0 0 0 328 0"
            fill="none"
            stroke="#e0faff"
            stroke-opacity="0.34"
            stroke-width="2.2"
          />
          <path
            d="M -354 0 A 354 96 0 0 0 354 0"
            fill="none"
            stroke="#fef3c7"
            stroke-opacity="0.36"
            stroke-width="1.6"
          />
          <!-- A 环前半（清冷宽环） -->
          <path
            d="M -416 0 A 416 112 0 0 0 416 0"
            fill="none"
            :stroke="`url(#${uid}-ringAFront)`"
            stroke-width="38"
          />
          <path
            d="M -399 0 A 399 107 0 0 0 399 0"
            fill="none"
            stroke="#ffffff"
            stroke-opacity="0.44"
            stroke-width="1.8"
          />
          <path
            d="M -428 0 A 428 115 0 0 0 428 0"
            fill="none"
            stroke="#c4b5fd"
            stroke-opacity="0.28"
            stroke-width="1.4"
          />
          <!-- F 环外圈极细星冰丝带 -->
          <path
            d="M -458 0 A 458 124 0 0 0 458 0"
            fill="none"
            stroke="#a5f3fc"
            stroke-opacity="0.44"
            stroke-width="2.6"
          />
          <path
            d="M -476 0 A 476 129 0 0 0 476 0"
            fill="none"
            stroke="#e0faff"
            stroke-opacity="0.22"
            stroke-width="1.1"
            stroke-dasharray="32 14 4 14"
          />

          <!-- 星环冰晶反光微芒（仅动画 opacity 与 transform） -->
          <g class="ring-glint glint-1" transform="translate(-262 66)">
            <circle cx="0" cy="0" r="14" :fill="`url(#${uid}-ringSparkle)`" />
            <path d="M -9 0 L 9 0 M 0 -9 L 0 9" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="0.85" />
          </g>
          <g class="ring-glint glint-2" transform="translate(116 105)">
            <circle cx="0" cy="0" r="11" :fill="`url(#${uid}-ringSparkle)`" />
            <path d="M -7 0 L 7 0 M 0 -7 L 0 7" stroke="#fef9c3" stroke-width="0.9" stroke-linecap="round" opacity="0.8" />
          </g>
        </g>

        <!-- 5. 两颗牧羊人卫星（同步左上受光） -->
        <g class="shepherd-moon-a" transform="translate(-312 -184)">
          <circle cx="0" cy="0" r="24" fill="#38bdf8" fill-opacity="0.1" />
          <circle cx="0" cy="0" r="18" :fill="`url(#${uid}-shepherdMoon)`" />
          <path d="M -13 13 A 18 18 0 0 1 13 -13" fill="none" stroke="#e0faff" stroke-opacity="0.65" stroke-width="1.2" />
        </g>
        <g class="shepherd-moon-b" transform="translate(198 -254)">
          <circle cx="0" cy="0" r="12" fill="#a78bfa" fill-opacity="0.12" />
          <circle cx="0" cy="0" r="8.5" :fill="`url(#${uid}-shepherdMoon)`" />
        </g>
      </g>

      <!-- 副天体：左下角日蚀黑曜蓝星（克制对角平衡，留白底部中央给播放控制栏） -->
      <g class="eclipse-planet-group" transform="translate(132 938)">
        <circle cx="24" cy="-28" r="250" :fill="`url(#${uid}-eclipseHalo)`" />
        <circle cx="0" cy="0" r="142" :fill="`url(#${uid}-eclipseBody)`" />

        <!-- 夜面轨道微光灯火群 -->
        <g :clip-path="`url(#${uid}-eclipseClip)`">
          <g fill="#fde68a" class="night-city-lights">
            <circle cx="32" cy="-26" r="1.4" opacity="0.52" />
            <circle cx="38" cy="-23" r="1.0" opacity="0.38" />
            <circle cx="44" cy="-28" r="0.9" opacity="0.34" />
            <circle cx="25" cy="-19" r="0.8" opacity="0.28" />
            <circle cx="62" cy="8" r="1.2" opacity="0.4" />
            <circle cx="68" cy="12" r="0.9" opacity="0.3" />
            <circle cx="72" cy="6" r="0.8" opacity="0.24" />
            <circle cx="-12" cy="-54" r="1.1" opacity="0.32" />
            <circle cx="-6" cy="-50" r="0.8" opacity="0.25" />
          </g>
        </g>

        <!-- 右上日蚀电离青紫光环 -->
        <path
          d="M -92 -108 A 142 142 0 0 1 136 42"
          fill="none"
          stroke="#00f2fe"
          stroke-opacity="0.24"
          stroke-width="11"
          stroke-linecap="round"
        />
        <path
          d="M -84 -114 A 142 142 0 0 1 132 50"
          fill="none"
          :stroke="`url(#${uid}-eclipseRim)`"
          stroke-width="3.6"
          stroke-linecap="round"
        />
        <circle cx="0" cy="0" r="142" fill="none" stroke="#6366f1" stroke-opacity="0.18" stroke-width="1" />
      </g>
    </svg>

    <!-- 第3层：近景星舰观景桥精密 HUD 边框（小窗自动隐藏） -->
    <div class="observatory-hud">
      <!-- 四角独立航电角标（绝不随宽高比裁剪） -->
      <svg class="hud-corner top-left" viewBox="0 0 112 112" fill="none">
        <path d="M 2 76 L 2 22 L 22 2 L 76 2" stroke="#00f2fe" stroke-opacity="0.28" stroke-width="1.3" />
        <path d="M 9 54 L 9 25 L 25 9 L 54 9" stroke="#a78bfa" stroke-opacity="0.18" stroke-width="0.9" />
        <path d="M 22 16 L 26 20 L 22 24 L 18 20 Z" fill="#00f2fe" fill-opacity="0.45" class="hud-diamond" />
        <g stroke="#7dd3fc" stroke-opacity="0.26" stroke-width="1">
          <line x1="36" y1="2" x2="36" y2="7" />
          <line x1="48" y1="2" x2="48" y2="6" />
          <line x1="60" y1="2" x2="60" y2="7" />
          <line x1="2" y1="36" x2="7" y2="36" />
          <line x1="2" y1="48" x2="6" y2="48" />
          <line x1="2" y1="60" x2="7" y2="60" />
        </g>
      </svg>

      <svg class="hud-corner top-right" viewBox="0 0 112 112" fill="none">
        <path d="M 110 76 L 110 22 L 90 2 L 36 2" stroke="#00f2fe" stroke-opacity="0.28" stroke-width="1.3" />
        <path d="M 103 54 L 103 25 L 87 9 L 58 9" stroke="#a78bfa" stroke-opacity="0.18" stroke-width="0.9" />
        <path d="M 90 16 L 94 20 L 90 24 L 86 20 Z" fill="#00f2fe" fill-opacity="0.45" class="hud-diamond" />
        <g stroke="#7dd3fc" stroke-opacity="0.26" stroke-width="1">
          <line x1="76" y1="2" x2="76" y2="7" />
          <line x1="64" y1="2" x2="64" y2="6" />
          <line x1="52" y1="2" x2="52" y2="7" />
          <line x1="110" y1="36" x2="105" y2="36" />
          <line x1="110" y1="48" x2="106" y2="48" />
          <line x1="110" y1="60" x2="105" y2="60" />
        </g>
      </svg>

      <svg class="hud-corner bottom-left" viewBox="0 0 112 112" fill="none">
        <path d="M 2 36 L 2 90 L 22 110 L 76 110" stroke="#00f2fe" stroke-opacity="0.24" stroke-width="1.3" />
        <path d="M 9 58 L 9 87 L 25 103 L 54 103" stroke="#a78bfa" stroke-opacity="0.16" stroke-width="0.9" />
        <path d="M 22 88 L 26 92 L 22 96 L 18 92 Z" fill="#a78bfa" fill-opacity="0.42" class="hud-diamond" />
        <g stroke="#7dd3fc" stroke-opacity="0.22" stroke-width="1">
          <line x1="36" y1="110" x2="36" y2="105" />
          <line x1="48" y1="110" x2="48" y2="106" />
          <line x1="60" y1="110" x2="60" y2="105" />
          <line x1="2" y1="76" x2="7" y2="76" />
          <line x1="2" y1="64" x2="6" y2="64" />
        </g>
      </svg>

      <svg class="hud-corner bottom-right" viewBox="0 0 112 112" fill="none">
        <path d="M 110 36 L 110 90 L 90 110 L 36 110" stroke="#00f2fe" stroke-opacity="0.24" stroke-width="1.3" />
        <path d="M 103 58 L 103 87 L 87 103 L 58 103" stroke="#a78bfa" stroke-opacity="0.16" stroke-width="0.9" />
        <path d="M 90 88 L 94 92 L 90 96 L 86 92 Z" fill="#a78bfa" fill-opacity="0.42" class="hud-diamond" />
        <g stroke="#7dd3fc" stroke-opacity="0.22" stroke-width="1">
          <line x1="76" y1="110" x2="76" y2="105" />
          <line x1="64" y1="110" x2="64" y2="106" />
          <line x1="52" y1="110" x2="52" y2="105" />
          <line x1="110" y1="76" x2="105" y2="76" />
          <line x1="110" y1="64" x2="106" y2="64" />
        </g>
      </svg>

      <!-- 顶/底极细星航罗盘刻度线 -->
      <div class="hud-compass compass-top"></div>
      <div class="hud-compass compass-bottom"></div>
    </div>

    <!-- 第4层：轻量防色带胶片噪点（挂载时离屏生成一次 128x128） -->
    <div
      v-if="grainTextureUrl"
      class="film-grain"
      :style="{ backgroundImage: `url(${grainTextureUrl})` }"
    ></div>

    <!-- 第5层：深空柔和暗角 -->
    <div class="cinema-vignette"></div>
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

const uid = `ic-${Math.random().toString(36).slice(2, 9)}`

const SVG_WIDTH = 1920
const SVG_HEIGHT = 1080
const SVG_BLEED = 24
// 左上方统一主光源脉冲双星 SVG 锚点（微移以舒展左上赤金星环界）
const BEACON_STAR_SVG_X = 478
const BEACON_STAR_SVG_Y = 174

const containerRef = ref<HTMLElement | null>(null)
const cosmosCanvas = ref<HTMLCanvasElement | null>(null)
const grainTextureUrl = ref('')

const settingsStore = useSettingsStore()
const playerStore = usePlayerStore()

const isDocumentHidden = ref(typeof document !== 'undefined' ? document.hidden : false)
const prefersReducedMotion = ref(false)

// 真正零唤醒暂停条件：低内存 / 页面不可见 / 减少动态效果 / 歌词全屏覆盖时暂停根部背景实例
const isAnimationPaused = computed(() => {
  return (
    isLowMemoryMode.value ||
    isDocumentHidden.value ||
    prefersReducedMotion.value ||
    (!props.embedded && playerStore.showLyrics)
  )
})

interface ViewportMetrics {
  width: number
  height: number
  dpr: number
  isCompact: boolean
}

interface BackgroundStar {
  u: number
  v: number
  depth: number
  size: number
  alpha: number
  colorIdx: number
  twinkleSpeed: number
  twinklePhase: number
  hasSpike: boolean
  spikeWarm: boolean
}

interface CruiseStar {
  x: number
  y: number
  z: number
  prevZ: number
  size: number
  colorIdx: number
}

interface Comet {
  active: boolean
  x: number
  y: number
  vx: number
  vy: number
  length: number
  age: number
  life: number
  tone: 0 | 1 | 2 // 0: 青白, 1: 星金, 2: 紫电
  cooldown: number
}

const GLOW_COLORS: ReadonlyArray<readonly [number, number, number]> = [
  [245, 250, 255], // 纯星白
  [0, 242, 254],   // 电光青
  [125, 211, 252], // 冰晶蓝
  [167, 139, 250], // 紫水晶
  [244, 114, 182], // 星云玫瑰
  [253, 230, 138]  // 恒星金
]

const STAR_FILL_STYLES: ReadonlyArray<string> = [
  'rgb(245, 250, 255)',
  'rgb(186, 230, 253)',
  'rgb(125, 211, 252)',
  'rgb(196, 181, 253)',
  'rgb(249, 168, 212)',
  'rgb(254, 243, 199)'
]

// 确定性 PRNG，确保每次进入主题构图协调稳定
const createRng = (seed: number) => {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const metrics: ViewportMetrics = {
  width: 1280,
  height: 800,
  dpr: 1,
  isCompact: false
}

let cosmosCtx: CanvasRenderingContext2D | null = null
let skyNebulaCanvas: HTMLCanvasElement | null = null
let nebulaDriftCanvas: HTMLCanvasElement | null = null
let glowSprites: HTMLCanvasElement[] = []
let spikeSprites: HTMLCanvasElement[] = []
let flareSprite: HTMLCanvasElement | null = null

let backgroundStars: BackgroundStar[] = []
let cruiseStars: CruiseStar[] = []
const comets: Comet[] = [
  { active: false, x: 0, y: 0, vx: 0, vy: 0, length: 180, age: 0, life: 1.2, tone: 0, cooldown: 2.2 },
  { active: false, x: 0, y: 0, vx: 0, vy: 0, length: 155, age: 0, life: 1.0, tone: 1, cooldown: 4.5 },
  { active: false, x: 0, y: 0, vx: 0, vy: 0, length: 165, age: 0, life: 1.1, tone: 2, cooldown: 6.4 }
]

let targetPx = 0
let targetPy = 0
let currentPx = 0
let currentPy = 0
let lastWrittenPx = 999
let lastWrittenPy = 999
let currentCruiseFactor = 1.0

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

const buildFilmGrainDataUrl = (): string => {
  const size = 128
  const offscreen = document.createElement('canvas')
  offscreen.width = size
  offscreen.height = size
  const ctx = offscreen.getContext('2d')
  if (!ctx) return ''

  const img = ctx.createImageData(size, size)
  const data = img.data
  const rng = createRng(902107)
  for (let i = 0; i < data.length; i += 4) {
    const v = 116 + Math.floor((rng() - 0.5) * 84)
    data[i] = v
    data[i + 1] = v
    data[i + 2] = v
    data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const url = offscreen.toDataURL('image/png')
  releaseCanvas(offscreen)
  return url
}

// 预烘焙光晕、哈勃四芒衍射十字星芒及变形宽银幕眩光雪碧图集
const buildSpriteAtlas = () => {
  glowSprites.forEach(releaseCanvas)
  spikeSprites.forEach(releaseCanvas)
  releaseCanvas(flareSprite)

  glowSprites = GLOW_COLORS.map(([r, g, b]) => {
    const size = 48
    const half = size / 2
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (ctx) {
      const grad = ctx.createRadialGradient(half, half, 0, half, half, half)
      grad.addColorStop(0, `rgba(255, 255, 255, 1)`)
      grad.addColorStop(0.14, `rgba(${r}, ${g}, ${b}, 0.92)`)
      grad.addColorStop(0.36, `rgba(${r}, ${g}, ${b}, 0.36)`)
      grad.addColorStop(0.68, `rgba(${r}, ${g}, ${b}, 0.08)`)
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, size, size)
    }
    return c
  })

  const spikeConfigs: ReadonlyArray<readonly [number, number, number]> = [
    [165, 243, 252], // 冷青白星芒
    [253, 230, 138]  // 暖金白星芒
  ]
  spikeSprites = spikeConfigs.map(([r, g, b]) => {
    const size = 64
    const half = size / 2
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (ctx) {
      const core = ctx.createRadialGradient(half, half, 0, half, half, half * 0.65)
      core.addColorStop(0, 'rgba(255, 255, 255, 1)')
      core.addColorStop(0.18, `rgba(${r}, ${g}, ${b}, 0.8)`)
      core.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.16)`)
      core.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = core
      ctx.fillRect(0, 0, size, size)

      // 水平与垂直细锐四芒衍射尖刺
      const hGrad = ctx.createLinearGradient(0, half, size, half)
      hGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
      hGrad.addColorStop(0.38, `rgba(${r}, ${g}, ${b}, 0.45)`)
      hGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.96)')
      hGrad.addColorStop(0.62, `rgba(${r}, ${g}, ${b}, 0.45)`)
      hGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = hGrad
      ctx.fillRect(0, half - 1, size, 2)

      const vGrad = ctx.createLinearGradient(half, 0, half, size)
      vGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
      vGrad.addColorStop(0.38, `rgba(${r}, ${g}, ${b}, 0.42)`)
      vGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.94)')
      vGrad.addColorStop(0.62, `rgba(${r}, ${g}, ${b}, 0.42)`)
      vGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      ctx.fillStyle = vGrad
      ctx.fillRect(half - 1, 0, 2, size)
    }
    return c
  })

  // 脉冲双星日冕 + 变形宽银幕水平眩光（Anamorphic Lens Flare）
  const fw = 280
  const fh = 112
  const fc = document.createElement('canvas')
  fc.width = fw
  fc.height = fh
  const fctx = fc.getContext('2d')
  if (fctx) {
    const cx = fw / 2
    const cy = fh / 2
    const halo = fctx.createRadialGradient(cx, cy, 0, cx, cy, fh * 0.5)
    halo.addColorStop(0, 'rgba(255, 255, 255, 1)')
    halo.addColorStop(0.12, 'rgba(224, 250, 255, 0.92)')
    halo.addColorStop(0.32, 'rgba(56, 189, 248, 0.42)')
    halo.addColorStop(0.6, 'rgba(139, 92, 246, 0.14)')
    halo.addColorStop(1, 'rgba(15, 23, 42, 0)')
    fctx.fillStyle = halo
    fctx.fillRect(0, 0, fw, fh)

    // 柔和青色宽银幕水平光条
    fctx.save()
    fctx.translate(cx, cy)
    fctx.scale(1, 0.085)
    const streak = fctx.createRadialGradient(0, 0, 0, 0, 0, fw * 0.49)
    streak.addColorStop(0, 'rgba(255, 255, 255, 0.92)')
    streak.addColorStop(0.24, 'rgba(0, 242, 254, 0.55)')
    streak.addColorStop(0.58, 'rgba(99, 102, 241, 0.18)')
    streak.addColorStop(1, 'rgba(0, 0, 0, 0)')
    fctx.fillStyle = streak
    fctx.beginPath()
    fctx.arc(0, 0, fw * 0.49, 0, Math.PI * 2)
    fctx.fill()
    fctx.restore()

    // 垂直微弱星芒
    const vStreak = fctx.createLinearGradient(cx, cy - 42, cx, cy + 42)
    vStreak.addColorStop(0, 'rgba(186, 230, 253, 0)')
    vStreak.addColorStop(0.45, 'rgba(224, 250, 255, 0.58)')
    vStreak.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)')
    vStreak.addColorStop(0.55, 'rgba(253, 230, 138, 0.52)')
    vStreak.addColorStop(1, 'rgba(186, 230, 253, 0)')
    fctx.fillStyle = vStreak
    fctx.fillRect(cx - 1.1, cy - 42, 2.2, 84)
  }
  flareSprite = fc
}

const paintNebulaPuff = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  angle: number,
  r: number,
  g: number,
  b: number,
  alpha: number
) => {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(1, ry / rx)
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`)
  grad.addColorStop(0.38, `rgba(${r}, ${g}, ${b}, ${alpha * 0.56})`)
  grad.addColorStop(0.74, `rgba(${r}, ${g}, ${b}, ${alpha * 0.16})`)
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

// 构建离屏静态深空体积星云缓冲（缓冲 A）与缓慢呼吸极光纱幕缓冲（缓冲 B）
const buildNebulaBuffers = () => {
  const bw = Math.max(240, Math.min(960, Math.round(metrics.width * 0.4)))
  const bh = Math.max(160, Math.min(540, Math.round(metrics.height * 0.4)))

  if (!skyNebulaCanvas) skyNebulaCanvas = document.createElement('canvas')
  skyNebulaCanvas.width = bw
  skyNebulaCanvas.height = bh
  const sctx = skyNebulaCanvas.getContext('2d', { alpha: false })

  if (sctx) {
    // 不透明深空蓝黑底色渐变
    const bgGrad = sctx.createLinearGradient(0, 0, bw * 0.85, bh)
    bgGrad.addColorStop(0, '#02040b')
    bgGrad.addColorStop(0.34, '#060c1f')
    bgGrad.addColorStop(0.68, '#0a1330')
    bgGrad.addColorStop(1, '#030612')
    sctx.fillStyle = bgGrad
    sctx.fillRect(0, 0, bw, bh)

    // 左上方主光源区域微暖蓝靛散射底晕（对齐新双星位置）
    paintNebulaPuff(sctx, bw * 0.25, bh * 0.16, bw * 0.34, bh * 0.42, 0.2, 14, 116, 144, 0.28)
    paintNebulaPuff(sctx, bw * 0.25, bh * 0.16, bw * 0.18, bh * 0.24, 0, 56, 189, 248, 0.22)

    const rng = createRng(20261223)

    // 沿左下 -> 右上 S 形斜带绘制船底座/猎户座风格体积星云
    const nebulaPalette: ReadonlyArray<readonly [number, number, number, number]> = [
      [30, 27, 75, 0.34],   // 深靛紫
      [49, 46, 129, 0.28],  // 靛蓝
      [2, 132, 199, 0.24],  // 电离青蓝
      [0, 242, 254, 0.15],  // 电光青
      [56, 189, 248, 0.2],  // 天空冰蓝
      [124, 58, 237, 0.22], // 堇紫
      [192, 38, 211, 0.12], // 星云紫玫（克制）
      [236, 72, 153, 0.09], // 绯粉点缀
      [245, 158, 11, 0.11], // 星诞暖金尘丝
      [253, 230, 138, 0.08] // 淡金微晕
    ]

    sctx.globalCompositeOperation = 'screen'
    for (let i = 0; i < 62; i++) {
      const t = i / 61
      const bandX = bw * (-0.06 + t * 1.14)
      const sCurve = Math.sin(t * Math.PI * 1.55 - 0.55) * bh * 0.16
      const bandY = bh * (0.86 - t * 0.72) + sCurve
      const jitterX = (rng() - 0.5) * bw * 0.28
      const jitterY = (rng() - 0.5) * bh * 0.3
      const rx = bw * (0.09 + rng() * 0.18)
      const ry = bh * (0.06 + rng() * 0.14)
      const angle = -0.58 + (rng() - 0.5) * 0.7
      const [r, g, b, baseA] = nebulaPalette[Math.floor(rng() * nebulaPalette.length)]
      // 中央柔和系数提升至 0.74，充实深空同时保持前景卡片清晰
      const distCenter = Math.hypot((bandX + jitterX) / bw - 0.5, (bandY + jitterY) / bh - 0.5)
      const centerSoft = 0.74 + Math.min(0.26, distCenter * 0.55)
      paintNebulaPuff(sctx, bandX + jitterX, bandY + jitterY, rx, ry, angle, r, g, b, baseA * (0.68 + rng() * 0.55) * centerSoft)
    }

    // 四象限呼应各行星氛围的体积星云气团
    // 左上：赤金暖玫星云（呼应赤金星环界）
    paintNebulaPuff(sctx, bw * 0.08, bh * 0.22, bw * 0.26, bh * 0.28, -0.35, 225, 29, 72, 0.16)
    paintNebulaPuff(sctx, bw * 0.14, bh * 0.18, bw * 0.22, bh * 0.22, 0.22, 245, 158, 11, 0.14)
    // 中上：碧青电离星云（呼应碧海冰环星）
    paintNebulaPuff(sctx, bw * 0.58, bh * 0.18, bw * 0.26, bh * 0.2, -0.2, 20, 184, 166, 0.18)
    paintNebulaPuff(sctx, bw * 0.64, bh * 0.14, bw * 0.2, bh * 0.16, 0.12, 56, 189, 248, 0.14)
    // 中左：紫晶星云（呼应紫晶极环星）
    paintNebulaPuff(sctx, bw * 0.19, bh * 0.54, bw * 0.22, bh * 0.24, -0.42, 168, 85, 247, 0.18)
    paintNebulaPuff(sctx, bw * 0.26, bh * 0.58, bw * 0.16, bh * 0.18, 0.25, 124, 58, 237, 0.15)
    // 中下：靛紫星云带（承托小行星带与星座）
    paintNebulaPuff(sctx, bw * 0.46, bh * 0.82, bw * 0.3, bh * 0.2, -0.14, 79, 70, 229, 0.2)
    paintNebulaPuff(sctx, bw * 0.56, bh * 0.78, bw * 0.22, bh * 0.16, 0.1, 14, 165, 233, 0.14)

    // 右下以太主星背后紫青散射晕底
    paintNebulaPuff(sctx, bw * 0.84, bh * 0.76, bw * 0.34, bh * 0.38, -0.3, 67, 56, 202, 0.28)
    paintNebulaPuff(sctx, bw * 0.82, bh * 0.7, bw * 0.22, bh * 0.22, -0.2, 0, 212, 230, 0.18)

    // 远景倾斜旋涡星系（Andromeda 风格，填补碧海冰环星、星门与以太主星之间的开阔空域）
    sctx.save()
    sctx.translate(bw * 0.6, bh * 0.48)
    sctx.rotate(-0.42) // 约 -24°
    // 外围星系盘面雾晕
    paintNebulaPuff(sctx, 0, 0, bw * 0.145, bw * 0.048, 0, 99, 102, 241, 0.26)
    paintNebulaPuff(sctx, 0, 0, bw * 0.105, bw * 0.032, 0, 56, 189, 248, 0.22)
    // 两条柔和青蓝/堇紫/淡玫对数旋臂云丝
    const armColors: ReadonlyArray<readonly [number, number, number]> = [
      [56, 189, 248],
      [167, 139, 250],
      [244, 114, 182]
    ]
    for (let arm = 0; arm < 2; arm++) {
      const baseAngle = arm * Math.PI
      for (let step = 1; step <= 14; step++) {
        const u = step / 14
        const theta = baseAngle + u * Math.PI * 1.45
        const radX = bw * (0.012 + u * 0.118)
        const radY = bw * (0.004 + u * 0.039)
        const px = Math.cos(theta) * radX
        const py = Math.sin(theta) * radY
        const [ar, ag, ab] = armColors[(step + arm) % armColors.length]
        paintNebulaPuff(
          sctx,
          px,
          py,
          bw * (0.016 + (1 - u * 0.45) * 0.014),
          bw * (0.008 + (1 - u * 0.45) * 0.006),
          theta,
          ar,
          ag,
          ab,
          0.18 * (1 - u * 0.52)
        )
      }
    }
    // 温暖珍珠金-白核心核球
    paintNebulaPuff(sctx, 0, 0, bw * 0.048, bw * 0.02, 0, 253, 230, 138, 0.36)
    paintNebulaPuff(sctx, 0, 0, bw * 0.02, bw * 0.011, 0, 255, 251, 235, 0.72)
    // 旋臂微星亮点（约 36 颗）
    for (let i = 0; i < 36; i++) {
      const arm = i % 2
      const u = 0.14 + rng() * 0.86
      const theta = arm * Math.PI + u * Math.PI * 1.45 + (rng() - 0.5) * 0.38
      const px = Math.cos(theta) * bw * (0.012 + u * 0.115)
      const py = Math.sin(theta) * bw * (0.004 + u * 0.038)
      sctx.fillStyle = rng() < 0.65 ? `rgba(224, 242, 254, ${0.42 + rng() * 0.42})` : `rgba(253, 230, 138, ${0.38 + rng() * 0.36})`
      sctx.fillRect(px, py, rng() < 0.8 ? 0.85 : 1.3, rng() < 0.8 ? 0.85 : 1.3)
    }
    sctx.restore()

    // 深色宇宙尘埃吸收带（赋予真实深空摄影立体层次）
    sctx.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 18; i++) {
      const t = i / 17
      const x = bw * (0.02 + t * 0.96) + (rng() - 0.5) * bw * 0.12
      const y = bh * (0.8 - t * 0.62) + Math.sin(t * Math.PI * 1.5 - 0.4) * bh * 0.13 + (rng() - 0.5) * bh * 0.1
      const rx = bw * (0.06 + rng() * 0.11)
      const ry = bh * (0.02 + rng() * 0.036)
      paintNebulaPuff(sctx, x, y, rx, ry, -0.52 + (rng() - 0.5) * 0.3, 2, 4, 14, 0.38 + rng() * 0.18)
    }

    // 预烘焙 520 颗极细微远景背景星团尘点（零逐帧成本）
    for (let i = 0; i < 520; i++) {
      const alongBand = rng() < 0.62
      let sx: number
      let sy: number
      if (alongBand) {
        const t = rng()
        sx = bw * (-0.04 + t * 1.08) + (rng() - 0.5) * bw * 0.3
        sy = bh * (0.88 - t * 0.76) + Math.sin(t * Math.PI * 1.55 - 0.55) * bh * 0.16 + (rng() - 0.5) * bh * 0.3
      } else {
        sx = rng() * bw
        sy = rng() * bh
      }
      const size = rng() < 0.84 ? 0.72 : 1.25
      const alpha = 0.2 + rng() * 0.48
      const tintPick = rng()
      if (tintPick < 0.52) {
        sctx.fillStyle = `rgba(226, 240, 255, ${alpha})`
      } else if (tintPick < 0.76) {
        sctx.fillStyle = `rgba(125, 211, 252, ${alpha})`
      } else if (tintPick < 0.91) {
        sctx.fillStyle = `rgba(196, 181, 253, ${alpha})`
      } else {
        sctx.fillStyle = `rgba(253, 230, 138, ${alpha})`
      }
      sctx.fillRect(sx, sy, size, size)
    }

    // 3 处致密球状星团（零逐帧成本）
    sctx.globalCompositeOperation = 'screen'
    const clusters: ReadonlyArray<readonly [number, number, number, number]> = [
      [0.42, 0.78, 0.055, 58],
      [0.36, 0.34, 0.048, 52],
      [0.9, 0.48, 0.046, 48]
    ]
    for (const [cu, cv, cr, count] of clusters) {
      const cx = bw * cu
      const cy = bh * cv
      const rad = bw * cr
      paintNebulaPuff(sctx, cx, cy, rad, rad * 0.86, 0, 186, 230, 253, 0.16)
      paintNebulaPuff(sctx, cx, cy, rad * 0.42, rad * 0.42, 0, 254, 243, 199, 0.26)
      for (let k = 0; k < count; k++) {
        const ang = rng() * Math.PI * 2
        const dist = Math.pow(rng(), 1.8) * rad
        const px = cx + Math.cos(ang) * dist
        const py = cy + Math.sin(ang) * dist * 0.86
        const alpha = (1 - dist / rad) * 0.62 + 0.16
        sctx.fillStyle = k % 5 === 0 ? `rgba(253, 230, 138, ${alpha})` : `rgba(240, 249, 255, ${alpha})`
        sctx.fillRect(px, py, k < 6 ? 1.2 : 0.75, k < 6 ? 1.2 : 0.75)
      }
    }
    sctx.globalCompositeOperation = 'source-over'
  }

  // 离屏缓冲 B：飘逸青紫电离星云极光纱幕（9 处微光云丝）
  const dw = Math.max(180, Math.min(720, Math.round(metrics.width * 0.3)))
  const dh = Math.max(120, Math.min(405, Math.round(metrics.height * 0.3)))
  if (!nebulaDriftCanvas) nebulaDriftCanvas = document.createElement('canvas')
  nebulaDriftCanvas.width = dw
  nebulaDriftCanvas.height = dh
  const dctx = nebulaDriftCanvas.getContext('2d')
  if (dctx) {
    dctx.clearRect(0, 0, dw, dh)
    paintNebulaPuff(dctx, dw * 0.14, dh * 0.26, dw * 0.26, dh * 0.18, -0.35, 251, 146, 60, 0.2)
    paintNebulaPuff(dctx, dw * 0.28, dh * 0.2, dw * 0.24, dh * 0.16, -0.25, 0, 242, 254, 0.28)
    paintNebulaPuff(dctx, dw * 0.56, dh * 0.2, dw * 0.25, dh * 0.15, -0.32, 45, 212, 191, 0.24)
    paintNebulaPuff(dctx, dw * 0.82, dh * 0.22, dw * 0.24, dh * 0.16, -0.48, 56, 189, 248, 0.24)
    paintNebulaPuff(dctx, dw * 0.18, dh * 0.58, dw * 0.22, dh * 0.18, -0.42, 168, 85, 247, 0.24)
    paintNebulaPuff(dctx, dw * 0.48, dh * 0.5, dw * 0.26, dh * 0.15, -0.3, 139, 92, 246, 0.2)
    paintNebulaPuff(dctx, dw * 0.68, dh * 0.66, dw * 0.22, dh * 0.16, -0.26, 236, 72, 153, 0.15)
    paintNebulaPuff(dctx, dw * 0.36, dh * 0.82, dw * 0.28, dh * 0.18, -0.2, 99, 102, 241, 0.24)
    paintNebulaPuff(dctx, dw * 0.88, dh * 0.52, dw * 0.2, dh * 0.22, -0.3, 0, 242, 254, 0.18)
  }
}

const initStarPools = () => {
  const rng = createRng(774123)
  const bgCount = metrics.isCompact ? 85 : 230
  const spikeQuota = metrics.isCompact ? 8 : 22

  backgroundStars = Array.from({ length: bgCount }, (_, idx) => {
    const isBright = idx < spikeQuota
    const roll = rng()
    let colorIdx = 0
    if (roll > 0.88) colorIdx = 5
    else if (roll > 0.77) colorIdx = 4
    else if (roll > 0.62) colorIdx = 3
    else if (roll > 0.44) colorIdx = 2
    else if (roll > 0.28) colorIdx = 1

    return {
      u: rng(),
      v: rng(),
      depth: 0.18 + rng() * 0.82,
      size: isBright ? 2.1 + rng() * 1.1 : 0.7 + rng() * 1.65,
      alpha: isBright ? 0.82 + rng() * 0.18 : 0.32 + rng() * 0.55,
      colorIdx,
      twinkleSpeed: 0.9 + rng() * 2.2,
      twinklePhase: rng() * Math.PI * 2,
      hasSpike: isBright,
      spikeWarm: colorIdx === 5 || (isBright && idx % 4 === 0)
    }
  })

  const cruiseCount = metrics.isCompact ? 42 : 115
  cruiseStars = Array.from({ length: cruiseCount }, () => {
    const z = 0.08 + Math.random() * 0.92
    const roll = Math.random()
    const colorIdx = roll < 0.46 ? 0 : roll < 0.74 ? 1 : roll < 0.88 ? 2 : roll < 0.96 ? 3 : 5
    return {
      x: (Math.random() - 0.5) * 2.1,
      y: (Math.random() - 0.5) * 2.1,
      z,
      prevZ: z,
      size: 0.8 + Math.random() * 1.4,
      colorIdx
    }
  })
}

const respawnCruiseStar = (star: CruiseStar) => {
  // 适度远离正中心灭点，确保前景中央阅读区干净通透
  const angle = Math.random() * Math.PI * 2
  const radius = 0.14 + Math.random() * 0.98
  star.x = Math.cos(angle) * radius * 1.25
  star.y = Math.sin(angle) * radius * 0.9
  star.z = 0.96 + Math.random() * 0.14
  star.prevZ = star.z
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

const syncCanvasSize = (rebuildNebulaNow = false) => {
  const el = containerRef.value
  const canvas = cosmosCanvas.value
  if (!el || !canvas) return

  const rect = el.getBoundingClientRect()
  const w = Math.max(160, Math.round(rect.width))
  const h = Math.max(120, Math.round(rect.height))

  // 智能 DPR 上限与像素总面积封顶（保证 1080p/2K 清晰度同时限制 4K/5K 显存占用）
  const rawDpr = Math.min(window.devicePixelRatio || 1, 1.5)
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
  cosmosCtx = canvas.getContext('2d', { alpha: false })
  if (cosmosCtx) {
    cosmosCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  if (compactChanged) {
    initStarPools()
  }

  if (rebuildNebulaNow) {
    buildNebulaBuffers()
  } else {
    if (nebulaRebuildTimer !== null) {
      window.clearTimeout(nebulaRebuildTimer)
    }
    nebulaRebuildTimer = window.setTimeout(() => {
      nebulaRebuildTimer = null
      if (!isDisposed) {
        buildNebulaBuffers()
        if (isAnimationPaused.value) {
          renderFrame(performance.now() * 0.001, 0)
        }
      }
    }, 120)
  }
}

const renderFrame = (timeSec: number, dt: number) => {
  const ctx = cosmosCtx
  if (!ctx) return

  const w = metrics.width
  const h = metrics.height

  // 1. 静态预烘焙深空体积星云底图（不透明覆盖，无需 clearRect）
  if (skyNebulaCanvas) {
    ctx.drawImage(skyNebulaCanvas, 0, 0, w, h)
  } else {
    ctx.fillStyle = '#030612'
    ctx.fillRect(0, 0, w, h)
  }

  // 2. 缓慢呼吸极光星云纱幕（单次 drawImage screen 混合）
  if (nebulaDriftCanvas) {
    const breathAlpha = 0.32 + Math.sin(timeSec * 0.22) * 0.09
    const shiftX = Math.sin(timeSec * 0.11) * 14 + currentPx * 0.16
    const shiftY = Math.cos(timeSec * 0.09) * 8 + currentPy * 0.16
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.globalAlpha = breathAlpha
    ctx.drawImage(nebulaDriftCanvas, -22 + shiftX, -14 + shiftY, w + 44, h + 28)
    ctx.restore()
  }

  // 3. 左上方统一主光源脉冲双星（哈勃日冕 + 变形宽银幕眩光雪碧图）
  if (flareSprite && !metrics.isCompact) {
    const beacon = projectSvgPoint(BEACON_STAR_SVG_X, BEACON_STAR_SVG_Y, 0.26)
    const pulse = 0.9 + Math.sin(timeSec * 1.15) * 0.1
    const fw = 280 * Math.max(0.75, Math.min(1.25, beacon.scale * 1.05)) * pulse
    const fh = 112 * Math.max(0.75, Math.min(1.25, beacon.scale * 1.05)) * pulse
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.globalAlpha = 0.85 + Math.sin(timeSec * 0.8) * 0.12
    ctx.drawImage(flareSprite, beacon.x - fw / 2, beacon.y - fh / 2, fw, fh)
    ctx.restore()
  }

  // 4. 远景多光谱闪烁星海（微弱星直接 fillRect，中亮星用雪碧图，一等星用四芒星芒）
  for (let i = 0; i < backgroundStars.length; i++) {
    const s = backgroundStars[i]
    const twinkle = 0.62 + 0.38 * Math.sin(timeSec * s.twinkleSpeed + s.twinklePhase)
    const alpha = s.alpha * twinkle
    const sx = s.u * w + currentPx * s.depth * 0.24
    const sy = s.v * h + currentPy * s.depth * 0.24

    if (s.hasSpike) {
      const sprite = s.spikeWarm ? spikeSprites[1] : spikeSprites[0]
      if (sprite) {
        const spSize = (18 + s.size * 7) * (0.9 + twinkle * 0.2)
        ctx.globalAlpha = alpha
        ctx.drawImage(sprite, sx - spSize / 2, sy - spSize / 2, spSize, spSize)
      }
    } else if (s.size > 1.38) {
      const sprite = glowSprites[s.colorIdx]
      if (sprite) {
        const spSize = s.size * 6.5
        ctx.globalAlpha = alpha * 0.82
        ctx.drawImage(sprite, sx - spSize / 2, sy - spSize / 2, spSize, spSize)
      }
    } else {
      ctx.globalAlpha = alpha
      ctx.fillStyle = STAR_FILL_STYLES[s.colorIdx]
      ctx.fillRect(sx, sy, s.size, s.size)
    }
  }
  ctx.globalAlpha = 1

  // 5. 真 3D 透视星际巡航流光星场（与播放状态平滑联动）
  const targetSpeed = playerStore.isPlaying ? 1.35 : 0.6
  if (dt > 0) {
    currentCruiseFactor += (targetSpeed - currentCruiseFactor) * Math.min(1, dt * 2.2)
  }

  const vpX = w * 0.44 + currentPx * 0.35
  const vpY = h * 0.4 + currentPy * 0.35
  const fov = Math.min(w, h) * 0.64
  const zSpeed = 0.088 * currentCruiseFactor * dt

  ctx.lineCap = 'round'
  for (let i = 0; i < cruiseStars.length; i++) {
    const st = cruiseStars[i]
    if (dt > 0) {
      st.prevZ = st.z
      st.z -= zSpeed
      if (st.z <= 0.05) {
        respawnCruiseStar(st)
      }
    }

    const sx = vpX + (st.x / st.z) * fov
    const sy = vpY + (st.y / st.z) * fov
    if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) {
      if (dt > 0) respawnCruiseStar(st)
      continue
    }

    // 根据近远计算平滑淡入，靠近灭点时保持低亮度不扰阅读
    const depthAlpha = Math.max(0, Math.min(1, (1 - st.z) * 1.45))
    const tailZ = dt > 0 ? Math.min(1.08, st.z + 0.026 * currentCruiseFactor) : st.z + 0.018
    const tx = vpX + (st.x / tailZ) * fov
    const ty = vpY + (st.y / tailZ) * fov

    ctx.globalAlpha = depthAlpha * 0.72
    ctx.strokeStyle = STAR_FILL_STYLES[st.colorIdx]
    ctx.lineWidth = Math.max(0.65, st.size * (1.25 - st.z * 0.85))
    ctx.beginPath()
    ctx.moveTo(tx, ty)
    ctx.lineTo(sx, sy)
    ctx.stroke()

    if (st.z < 0.46) {
      const sprite = glowSprites[st.colorIdx]
      if (sprite) {
        const spSize = (1 - st.z) * 11 + 4
        ctx.globalAlpha = depthAlpha * 0.48
        ctx.drawImage(sprite, sx - spSize / 2, sy - spSize / 2, spSize, spSize)
      }
    }
  }
  ctx.globalAlpha = 1

  // 6. 高空流星 / 离子彗星（固定 3 槽对象池，青白 / 星金 / 紫电三色）
  if (!metrics.isCompact && dt > 0) {
    for (let i = 0; i < comets.length; i++) {
      const c = comets[i]
      if (!c.active) {
        c.cooldown -= dt
        if (c.cooldown <= 0) {
          c.active = true
          c.age = 0
          c.life = 0.85 + Math.random() * 0.55
          const toneRoll = Math.random()
          c.tone = toneRoll < 0.45 ? 0 : toneRoll < 0.75 ? 1 : 2
          c.length = 140 + Math.random() * 115
          const fromRight = Math.random() < 0.55
          if (fromRight) {
            c.x = w * (0.68 + Math.random() * 0.32)
            c.y = h * (0.04 + Math.random() * 0.34)
            const speed = Math.max(w, h) * (0.42 + Math.random() * 0.2)
            c.vx = -speed * 0.92
            c.vy = speed * 0.39
          } else {
            c.x = w * (0.1 + Math.random() * 0.45)
            c.y = h * (0.02 + Math.random() * 0.28)
            const speed = Math.max(w, h) * (0.42 + Math.random() * 0.18)
            c.vx = speed * 0.88
            c.vy = speed * 0.46
          }
        }
        continue
      }

      c.age += dt
      c.x += c.vx * dt
      c.y += c.vy * dt
      const progress = c.age / c.life
      if (progress >= 1 || c.x < -220 || c.x > w + 220 || c.y > h + 160) {
        c.active = false
        c.cooldown = 2.4 + Math.random() * 3.0
        continue
      }

      const fade = Math.sin(progress * Math.PI)
      const mag = Math.hypot(c.vx, c.vy) || 1
      const tailX = c.x - (c.vx / mag) * c.length
      const tailY = c.y - (c.vy / mag) * c.length

      const grad = ctx.createLinearGradient(c.x, c.y, tailX, tailY)
      if (c.tone === 1) {
        grad.addColorStop(0, `rgba(255, 251, 235, ${fade * 0.95})`)
        grad.addColorStop(0.24, `rgba(253, 224, 71, ${fade * 0.62})`)
        grad.addColorStop(1, 'rgba(139, 92, 246, 0)')
      } else if (c.tone === 2) {
        grad.addColorStop(0, `rgba(250, 232, 255, ${fade * 0.95})`)
        grad.addColorStop(0.26, `rgba(192, 132, 252, ${fade * 0.64})`)
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)')
      } else {
        grad.addColorStop(0, `rgba(240, 249, 255, ${fade * 0.95})`)
        grad.addColorStop(0.24, `rgba(0, 242, 254, ${fade * 0.64})`)
        grad.addColorStop(1, 'rgba(99, 102, 241, 0)')
      }

      ctx.strokeStyle = grad
      ctx.lineWidth = 1.9
      ctx.beginPath()
      ctx.moveTo(c.x, c.y)
      ctx.lineTo(tailX, tailY)
      ctx.stroke()

      const headSprite = c.tone === 1 ? spikeSprites[1] : spikeSprites[0]
      if (headSprite) {
        const hs = 26 * (0.7 + fade * 0.45)
        ctx.globalAlpha = fade
        ctx.drawImage(headSprite, c.x - hs / 2, c.y - hs / 2, hs, hs)
        ctx.globalAlpha = 1
      }
    }
  }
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

  // 鼠标视差平滑插值，变化小于 0.05px 时不写入 CSS 变量（零静止重算开销）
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
  targetPx = (nx - 0.5) * -22
  targetPy = (ny - 0.5) * -14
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
  initStarPools()

  // 立即静绘首帧（确保减少动态效果或暂停态下依然呈现完整电影级星海）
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

  // 显式清空全部主画布与离屏缓冲/精灵画布尺寸，立即释放显存
  releaseCanvas(cosmosCanvas.value)
  releaseCanvas(skyNebulaCanvas)
  releaseCanvas(nebulaDriftCanvas)
  glowSprites.forEach(releaseCanvas)
  spikeSprites.forEach(releaseCanvas)
  releaseCanvas(flareSprite)

  cosmosCtx = null
  skyNebulaCanvas = null
  nebulaDriftCanvas = null
  glowSprites = []
  spikeSprites = []
  flareSprite = null
  backgroundStars = []
  cruiseStars = []
})
</script>

<style lang="scss" scoped>
.interstellar-background {
  --px: 0px;
  --py: 0px;

  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: -1;
  pointer-events: none;
  background: #030612;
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

.cosmos-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}

.scene-svg {
  position: absolute;
  inset: -24px;
  width: calc(100% + 48px);
  height: calc(100% + 48px);
  pointer-events: none;
  will-change: transform;

  &.layer-far {
    z-index: 2;
    transform: translate3d(calc(var(--px) * 0.26), calc(var(--py) * 0.26), 0);
  }

  &.layer-mid {
    z-index: 3;
    transform: translate3d(calc(var(--px) * 0.58), calc(var(--py) * 0.58), 0);
  }
}

.cruiser-track {
  transform-box: view-box;
  animation: cruiserDrift 56s ease-in-out infinite alternate;
}

.relay-beacon {
  animation: beaconPulse 4.4s ease-in-out infinite;

  &.beacon-b {
    animation-delay: -1.6s;
  }

  &.beacon-c {
    animation-delay: -3.1s;
  }
}

.nav-strobe {
  animation: strobeBlink 2.8s steps(1, end) infinite;

  &.strobe-alt {
    animation-delay: -1.4s;
  }
}

.asteroid-drift {
  transform-box: fill-box;
  transform-origin: center;
  animation: asteroidBob 9s ease-in-out infinite alternate;

  &.drift-alt {
    animation-duration: 11.5s;
    animation-delay: -4s;
  }
}

.ring-glint {
  transform-box: fill-box;
  transform-origin: center;
  animation: glintShimmer 5.6s ease-in-out infinite;

  &.glint-2 {
    animation-delay: -2.8s;
  }

  &.glint-3 {
    animation-delay: -1.4s;
  }
}

.night-city-lights {
  animation: cityLightPulse 7.5s ease-in-out infinite;
}

.observatory-hud {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}

.hud-corner {
  position: absolute;
  width: 112px;
  height: 112px;

  &.top-left {
    top: 14px;
    left: 14px;
  }

  &.top-right {
    top: 14px;
    right: 14px;
  }

  &.bottom-left {
    bottom: 14px;
    left: 14px;
  }

  &.bottom-right {
    bottom: 14px;
    right: 14px;
  }
}

.hud-diamond {
  animation: hudBreath 4.2s ease-in-out infinite;
}

.hud-compass {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: min(260px, 34vw);
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(0, 242, 254, 0.24) 24%,
    rgba(224, 250, 255, 0.44) 50%,
    rgba(139, 92, 246, 0.24) 76%,
    transparent 100%
  );

  &::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 5px;
    height: 5px;
    transform: translate(-50%, -50%) rotate(45deg);
    background: rgba(165, 243, 252, 0.6);
  }

  &.compass-top {
    top: 18px;
  }

  &.compass-bottom {
    bottom: 18px;
  }
}

@media (max-width: 520px), (max-height: 420px) {
  .observatory-hud {
    display: none;
  }
}

.film-grain {
  position: absolute;
  inset: 0;
  z-index: 5;
  opacity: 0.032;
  mix-blend-mode: overlay;
  background-repeat: repeat;
  background-size: 128px 128px;
  pointer-events: none;
}

.cinema-vignette {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  background:
    radial-gradient(
      ellipse 84% 76% at 50% 48%,
      transparent 44%,
      rgba(3, 6, 18, 0.34) 76%,
      rgba(1, 3, 10, 0.76) 100%
    ),
    linear-gradient(
      180deg,
      rgba(2, 5, 15, 0.28) 0%,
      transparent 16%,
      transparent 82%,
      rgba(2, 4, 12, 0.44) 100%
    );
}

@keyframes cruiserDrift {
  0% {
    transform: translate3d(-14px, 4px, 0);
  }
  100% {
    transform: translate3d(42px, -9px, 0);
  }
}

@keyframes beaconPulse {
  0%,
  18%,
  100% {
    opacity: 0.32;
  }
  26% {
    opacity: 1;
  }
  34% {
    opacity: 0.36;
  }
  40% {
    opacity: 0.88;
  }
  52% {
    opacity: 0.32;
  }
}

@keyframes strobeBlink {
  0%,
  82%,
  100% {
    opacity: 0.14;
  }
  84%,
  88% {
    opacity: 1;
  }
}

@keyframes glintShimmer {
  0%,
  100% {
    opacity: 0.26;
    transform: scale(0.76);
  }
  50% {
    opacity: 0.96;
    transform: scale(1.16);
  }
}

@keyframes asteroidBob {
  0% {
    transform: translate3d(0, -3px, 0);
  }
  100% {
    transform: translate3d(0, 4px, 0);
  }
}

@keyframes cityLightPulse {
  0%,
  100% {
    opacity: 0.78;
  }
  50% {
    opacity: 1;
  }
}

@keyframes hudBreath {
  0%,
  100% {
    opacity: 0.38;
  }
  50% {
    opacity: 0.85;
  }
}
</style>
