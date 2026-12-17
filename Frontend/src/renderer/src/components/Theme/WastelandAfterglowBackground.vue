<template>
  <div ref="containerRef" class="wasteland-background" :class="{ embedded: embedded }">
    <!-- 底层：深空暮色与低矮余晖天幕 -->
    <div class="sky-dome"></div>

    <!-- 远景光学与大气层 Canvas（暮云、夕阳散射光环、耶稣光柱、远景闪电、炼油厂烟羽） -->
    <canvas ref="backCanvas" class="atmosphere-canvas back-canvas"></canvas>

    <!-- 远景平面：风化峡谷山脊、断裂高架桥、废弃冷却塔与射电望远镜 -->
    <svg
      class="scene-svg layer-far"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="`${uid}-farMesa`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2c1614" stop-opacity="0.92" />
          <stop offset="48%" stop-color="#1e0f0e" stop-opacity="0.96" />
          <stop offset="100%" stop-color="#110808" stop-opacity="1" />
        </linearGradient>

        <linearGradient :id="`${uid}-farRidge`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#3a1c17" stop-opacity="0.62" />
          <stop offset="55%" stop-color="#241110" stop-opacity="0.82" />
          <stop offset="100%" stop-color="#120909" stop-opacity="0.95" />
        </linearGradient>

        <linearGradient :id="`${uid}-farStructure`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2c1614" stop-opacity="0.92" />
          <stop offset="60%" stop-color="#1b0d0c" stop-opacity="0.96" />
          <stop offset="100%" stop-color="#100808" stop-opacity="1" />
        </linearGradient>

        <linearGradient :id="`${uid}-rimSoftL`" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffaa6c" stop-opacity="0.45" />
          <stop offset="55%" stop-color="#d45e2a" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#8d3616" stop-opacity="0" />
        </linearGradient>

        <linearGradient :id="`${uid}-rimSoftR`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffaa6c" stop-opacity="0.45" />
          <stop offset="55%" stop-color="#d45e2a" stop-opacity="0.16" />
          <stop offset="100%" stop-color="#8d3616" stop-opacity="0" />
        </linearGradient>
      </defs>

      <!-- 更远一层风化台地剪影（衬托落日盆地） -->
      <path
        :fill="`url(#${uid}-farRidge)`"
        d="M -40 1080 L -40 578 L 110 562 L 220 575 L 340 546 L 470 554 L 580 598 L 690 618 L 810 662 L 960 676 L 1090 678 L 1220 666 L 1340 622 L 1460 584 L 1580 568 L 1710 538 L 1840 552 L 1960 536 L 1960 1080 Z"
      />

      <!-- 远景左右主峡谷台地（中段下沉环抱夕阳） -->
      <path
        :fill="`url(#${uid}-farMesa)`"
        d="M -40 1080 L -40 612 L 85 596 L 195 604 L 305 588 L 410 594 L 500 634 L 615 654 L 745 686 L 860 708 L 990 714 L 1160 718 L 1290 698 L 1390 658 L 1505 632 L 1630 596 L 1755 582 L 1875 592 L 1960 574 L 1960 1080 Z"
      />
      <!-- 峡谷背光脊线高光 -->
      <path
        fill="none"
        :stroke="`url(#${uid}-rimSoftL)`"
        stroke-width="1.6"
        d="M 195 604 L 305 588 L 410 594 L 500 634 L 615 654 L 745 686"
      />
      <path
        fill="none"
        :stroke="`url(#${uid}-rimSoftR)`"
        stroke-width="1.6"
        d="M 1290 698 L 1390 658 L 1505 632 L 1630 596 L 1755 582"
      />

      <!-- 远景左侧：坍塌的高架公路桥（x: 560..1010） -->
      <g class="viaduct-ruin">
        <!-- 5座渐远透视 T 型桥墩 -->
        <path
          :fill="`url(#${uid}-farStructure)`"
          d="M 568 656 L 612 656 L 604 669 L 598 860 L 580 860 L 574 669 Z"
        />
        <path
          :fill="`url(#${uid}-farStructure)`"
          d="M 659 661 L 697 661 L 690 672 L 685 860 L 670 860 L 665 672 Z"
        />
        <path
          :fill="`url(#${uid}-farStructure)`"
          d="M 753 665 L 787 665 L 781 674 L 777 860 L 764 860 L 760 674 Z"
        />
        <path
          :fill="`url(#${uid}-farStructure)`"
          d="M 852 668 L 882 668 L 877 676 L 874 860 L 862 860 L 859 676 Z"
        />
        <path
          :fill="`url(#${uid}-farStructure)`"
          d="M 946 670 L 972 670 L 968 677 L 965 860 L 954 860 L 951 677 Z"
        />

        <!-- 完整左侧与中段桥面 + 断裂锯齿 -->
        <path
          :fill="`url(#${uid}-farStructure)`"
          d="M 548 643 L 795 654 L 791 661 L 798 665 L 789 669 L 548 658 Z"
        />
        <!-- 桥面护栏立柱 -->
        <path
          fill="none"
          stroke="#2f1714"
          stroke-width="1.3"
          d="M 552 640 L 788 651 M 575 641 L 575 645 M 615 643 L 615 647 M 655 645 L 655 649 M 695 647 L 695 651 M 735 649 L 735 653 M 775 650 L 775 654"
        />
        <!-- 断裂处垂落钢筋 -->
        <path
          fill="none"
          stroke="#3a1c17"
          stroke-width="1.1"
          d="M 795 656 Q 807 668 810 680 M 792 662 Q 804 676 802 691 M 798 665 Q 814 673 818 684"
        />

        <!-- 坍塌斜插进沙丘的残破桥板 -->
        <path
          :fill="`url(#${uid}-farStructure)`"
          d="M 796 673 L 809 669 L 864 762 L 852 770 Z"
        />
        <path
          fill="none"
          :stroke="`url(#${uid}-rimSoftL)`"
          stroke-width="1.2"
          d="M 809 669 L 864 762"
        />

        <!-- 右段残存桥面（渐入雾霭） -->
        <path
          :fill="`url(#${uid}-farStructure)`"
          opacity="0.78"
          d="M 862 660 L 1008 666 L 1008 674 L 858 669 L 865 664 Z"
        />
        <!-- 桥墩与桥面日照微弱边缘光 -->
        <path
          fill="none"
          :stroke="`url(#${uid}-rimSoftL)`"
          stroke-width="1.2"
          d="M 604 669 L 598 790 M 690 672 L 685 785 M 781 674 L 777 780 M 877 676 L 874 770 M 548 643 L 795 654"
        />
      </g>

      <!-- 远景右侧：双曲线废墟冷却塔（一座顶部塌毁）与倾斜射电望远镜 -->
      <g class="cooling-towers">
        <!-- 较远矮双曲线冷却塔 -->
        <path
          :fill="`url(#${uid}-farStructure)`"
          opacity="0.72"
          d="M 1344 624 Q 1352 678 1340 735 L 1330 870 L 1404 870 L 1393 735 Q 1381 678 1388 626 Q 1366 631 1344 624 Z"
        />
        <!-- 主冷却塔（顶部参差崩塌） -->
        <path
          :fill="`url(#${uid}-farStructure)`"
          d="M 1258 574 L 1272 586 L 1288 574 L 1303 590 L 1318 578 L 1327 584 Q 1314 662 1338 872 L 1244 872 Q 1270 662 1258 574 Z"
        />
        <!-- 冷却塔左面迎光边缘 -->
        <path
          fill="none"
          :stroke="`url(#${uid}-rimSoftR)`"
          stroke-width="1.5"
          d="M 1258 574 Q 1270 662 1249 820"
        />
        <path
          fill="none"
          :stroke="`url(#${uid}-rimSoftR)`"
          stroke-width="1.1"
          d="M 1344 624 Q 1352 678 1340 735"
        />
      </g>

      <!-- 废弃倾斜射电望远镜（x: 1410..1518） -->
      <g class="radio-telescope">
        <!-- A字型钢架底座 -->
        <path
          fill="none"
          stroke="#221110"
          stroke-width="4"
          stroke-linecap="round"
          d="M 1435 875 L 1462 732 L 1492 875 M 1442 820 L 1485 820 M 1448 776 L 1479 776"
        />
        <rect x="1450" y="720" width="24" height="16" rx="2" fill="#1e0f0e" />
        <!-- 倾斜抛物面天线主盘 -->
        <path
          :fill="`url(#${uid}-farStructure)`"
          d="M 1412 672 Q 1456 728 1514 696 Q 1474 714 1412 672 Z"
        />
        <path
          fill="none"
          stroke="#2c1614"
          stroke-width="4.5"
          d="M 1412 672 Q 1456 726 1514 696"
        />
        <!-- 馈源支架三脚杆 -->
        <path
          fill="none"
          stroke="#2f1714"
          stroke-width="1.8"
          d="M 1418 674 L 1446 638 L 1474 702 M 1510 694 L 1446 638"
        />
        <circle cx="1446" cy="637" r="3" fill="#3a1c17" />
        <!-- 天线左缘夕阳反光 -->
        <path
          fill="none"
          :stroke="`url(#${uid}-rimSoftR)`"
          stroke-width="1.4"
          d="M 1412 672 Q 1454 723 1502 701 M 1418 674 L 1446 638"
        />
      </g>
    </svg>

    <!-- 中景平面：左侧废墟炼油厂与桁架龙门吊、右侧断叶风车与高压铁塔 -->
    <svg
      class="scene-svg layer-mid"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="`${uid}-midHull`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#20100f" />
          <stop offset="55%" stop-color="#130909" />
          <stop offset="100%" stop-color="#090404" />
        </linearGradient>

        <linearGradient :id="`${uid}-midRust`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#2c1613" />
          <stop offset="50%" stop-color="#190c0b" />
          <stop offset="100%" stop-color="#0b0505" />
        </linearGradient>

        <linearGradient :id="`${uid}-rimGold`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffb677" stop-opacity="0.72" />
          <stop offset="55%" stop-color="#e86a33" stop-opacity="0.34" />
          <stop offset="100%" stop-color="#a83d18" stop-opacity="0" />
        </linearGradient>

        <radialGradient :id="`${uid}-beaconGlow`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ff8a50" stop-opacity="0.95" />
          <stop offset="35%" stop-color="#ff4b2b" stop-opacity="0.48" />
          <stop offset="100%" stop-color="#ff3314" stop-opacity="0" />
        </radialGradient>

        <radialGradient :id="`${uid}-tealSlitGlow`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#4db6ac" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#4db6ac" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- 左侧废墟炼油厂、储油罐群、桁架龙门吊与高耸烟囱（x: -20..520） -->
      <g class="left-refinery">
        <!-- 底层连续工业地基轮廓 -->
        <path
          :fill="`url(#${uid}-midHull)`"
          d="M -25 1080 L -25 710 L 18 710 L 18 665 Q 58 640 96 665 L 96 694 L 106 670 Q 134 648 162 670 L 162 710 L 184 710 L 184 686 L 266 686 L 284 704 L 348 704 L 348 745 L 434 745 L 448 776 L 516 798 L 516 1080 Z"
        />

        <!-- 双穹顶储油罐与外部铁梯结构线 -->
        <path
          :fill="`url(#${uid}-midRust)`"
          d="M 22 930 L 22 672 Q 57 645 92 672 L 92 930 Z"
        />
        <path
          :fill="`url(#${uid}-midRust)`"
          d="M 102 930 L 102 682 Q 132 658 162 682 L 162 930 Z"
        />
        <path
          fill="none"
          stroke="#3b1d18"
          stroke-width="1.3"
          d="M 22 720 L 92 720 M 22 775 L 92 775 M 22 830 L 92 830 M 102 726 L 162 726 M 102 782 L 162 782 M 26 655 L 158 655 M 38 655 L 38 664 M 76 655 L 76 664 M 118 655 L 118 670 M 148 655 L 148 670"
        />
        <!-- 罐顶迎光弧线 -->
        <path
          fill="none"
          :stroke="`url(#${uid}-rimGold)`"
          stroke-width="1.5"
          d="M 58 654 Q 78 658 92 672 L 92 790 M 132 666 Q 150 670 162 682 L 162 790"
        />

        <!-- 高架管廊桥架（连接主厂房与烟囱底座） -->
        <path
          fill="none"
          stroke="#190c0b"
          stroke-width="4"
          d="M 160 694 L 382 694 M 160 708 L 382 708"
        />
        <path
          fill="none"
          stroke="#271311"
          stroke-width="1.5"
          d="M 170 694 L 188 708 L 206 694 L 224 708 L 242 694 L 260 708 L 278 694 L 296 708 L 314 694 L 332 708 L 350 694 L 368 708"
        />

        <!-- 氧化铜绿控制室微光窄窗（低调点缀主题辅助色） -->
        <ellipse cx="222" cy="735" rx="18" ry="8" :fill="`url(#${uid}-tealSlitGlow)`" />
        <rect x="208" y="733" width="11" height="3.5" rx="1" fill="#4db6ac" fill-opacity="0.32" />
        <rect x="225" y="733" width="9" height="3.5" rx="1" fill="#4db6ac" fill-opacity="0.24" />

        <!-- 锥形重钢烟囱（精确烟囱口中心：(394, 514)） -->
        <path
          :fill="`url(#${uid}-midRust)`"
          d="M 385 514 L 403 514 L 417 878 L 371 878 Z"
        />
        <!-- 烟囱口加固圈与环箍 -->
        <rect x="383" y="512" width="22" height="6" rx="1" fill="#160a09" />
        <path
          fill="none"
          stroke="#2c1512"
          stroke-width="2"
          d="M 383 565 L 405 565 M 381 620 L 407 620 M 378 678 L 410 678 M 376 738 L 412 738 M 374 798 L 414 798"
        />
        <!-- 烟囱拉索与维修爬梯 -->
        <path
          fill="none"
          stroke="#261311"
          stroke-width="1.1"
          d="M 384 548 L 315 704 M 404 548 L 468 776"
        />
        <path
          fill="none"
          stroke="#361b17"
          stroke-width="1.2"
          stroke-dasharray="4 5"
          d="M 387 522 L 375 845"
        />
        <!-- 烟囱右侧迎光边缘高光 -->
        <path
          fill="none"
          :stroke="`url(#${uid}-rimGold)`"
          stroke-width="1.9"
          d="M 403 514 L 416 845"
        />

        <!-- 钢结构桁架龙门吊（主桅杆至 y=435，断裂斜臂伸向右上方） -->
        <g class="gantry-crane">
          <!-- 垂直主立柱与对角 X 形腹杆 -->
          <path
            fill="none"
            stroke="#1a0c0b"
            stroke-width="3.4"
            d="M 258 704 L 258 438 M 302 704 L 302 438 M 258 438 L 280 398 L 302 438"
          />
          <path
            fill="none"
            stroke="#271311"
            stroke-width="1.7"
            d="M 258 696 L 302 652 M 302 696 L 258 652 L 302 608 M 302 652 L 258 608 L 302 564 M 302 608 L 258 564 L 302 520 M 302 564 L 258 520 L 302 476 M 302 520 L 258 476 L 302 438 M 302 476 L 258 438 M 258 652 L 302 652 M 258 608 L 302 608 M 258 564 L 302 564 M 258 520 L 302 520 M 258 476 L 302 476 M 258 438 L 302 438"
          />
          <!-- 驾驶室轮廓 -->
          <path
            fill="#160a09"
            stroke="#2f1714"
            stroke-width="1.2"
            d="M 239 464 L 292 464 L 292 496 L 245 496 L 239 484 Z"
          />
          <!-- 倾斜断裂吊臂与对侧平衡臂 -->
          <path
            fill="none"
            stroke="#1b0d0c"
            stroke-width="3"
            d="M 185 450 L 258 442 L 456 410 M 192 462 L 258 456 L 444 424"
          />
          <path
            fill="none"
            stroke="#291412"
            stroke-width="1.5"
            d="M 205 449 L 222 459 L 239 444 L 256 456 M 302 435 L 325 444 L 348 428 L 371 436 L 394 420 L 416 429 L 438 413 L 452 422 M 280 398 L 444 411 M 280 398 L 194 449"
          />
          <!-- 断裂吊臂顶端弯折钢筋 -->
          <path
            fill="none"
            stroke="#321814"
            stroke-width="1.4"
            d="M 456 410 L 470 417 M 444 424 L 463 431"
          />
          <!-- 夕阳金边高光 -->
          <path
            fill="none"
            :stroke="`url(#${uid}-rimGold)`"
            stroke-width="1.4"
            d="M 302 704 L 302 438 L 280 398 M 280 398 L 456 410"
          />

          <!-- 断裂悬垂钢缆（风中微摆） -->
          <g class="hanging-cable hanging-cable-crane">
            <path
              fill="none"
              stroke="#2a1512"
              stroke-width="1.5"
              d="M 446 416 Q 452 464 442 512 Q 438 532 444 548"
            />
            <circle cx="444" cy="548" r="2.2" fill="#2a1512" />
          </g>
        </g>

        <!-- 烟囱顶端航空障碍信标灯（固定于 (394, 510)） -->
        <g class="obstruction-beacon beacon-left">
          <circle cx="394" cy="510" r="14" :fill="`url(#${uid}-beaconGlow)`" />
          <circle cx="394" cy="510" r="2.3" fill="#ff9e78" />
        </g>
      </g>

      <!-- 右侧废墟风车与高压输电铁塔（x: 1450..1960） -->
      <g class="right-structures">
        <!-- 微倾废墟风力发电机（轮毂中心：(1570, 495)） -->
        <g class="wind-turbine">
          <!-- 锥形微倾塔筒 -->
          <path
            :fill="`url(#${uid}-midRust)`"
            d="M 1565 495 L 1577 495 L 1582 985 L 1538 985 Z"
          />
          <path
            fill="none"
            stroke="#2a1512"
            stroke-width="1.3"
            d="M 1561 580 L 1578 580 M 1556 675 L 1579 675 M 1550 780 L 1580 780 M 1544 885 L 1581 885"
          />
          <!-- 塔筒左侧迎光面亮边 -->
          <path
            fill="none"
            :stroke="`url(#${uid}-rimGold)`"
            stroke-width="1.7"
            d="M 1565 495 L 1541 920"
          />
          <!-- 机舱罩 -->
          <path
            fill="#180b0a"
            stroke="#361c17"
            stroke-width="1.2"
            d="M 1557 487 L 1598 489 Q 1604 495 1598 503 L 1560 503 Z"
          />

          <!-- 缓慢旋转的三叶风轮（2枚完整流线叶片 + 1枚折断残叶） -->
          <g class="turbine-rotor">
            <!-- 叶片1：完整流线叶片（向上偏左） -->
            <path
              :fill="`url(#${uid}-midHull)`"
              stroke="#3b1d18"
              stroke-width="0.9"
              d="M 1570 495 L 1565 470 L 1556 340 Q 1559 326 1565 332 L 1573 468 Z"
            />
            <path
              fill="none"
              :stroke="`url(#${uid}-rimGold)`"
              stroke-width="1.2"
              d="M 1565 470 L 1556 340"
            />
            <!-- 叶片2：完整流线叶片（右下方） -->
            <path
              :fill="`url(#${uid}-midHull)`"
              stroke="#3b1d18"
              stroke-width="0.9"
              d="M 1570 495 L 1592 503 L 1704 567 Q 1712 576 1703 581 L 1585 513 Z"
            />
            <!-- 叶片3：折断参差残叶（左下方） -->
            <path
              :fill="`url(#${uid}-midHull)`"
              stroke="#3b1d18"
              stroke-width="0.9"
              d="M 1570 495 L 1554 510 L 1511 536 L 1518 544 L 1506 549 L 1515 554 L 1564 515 Z"
            />
            <circle cx="1570" cy="495" r="7.5" fill="#1e0e0d" stroke="#4a241d" stroke-width="1.4" />
          </g>
        </g>

        <!-- 高压钢桁架输电铁塔（塔尖：(1755, 438)） -->
        <g class="transmission-pylon">
          <!-- 避雷针尖顶与主腿骨架 -->
          <path
            fill="none"
            stroke="#180c0b"
            stroke-width="3.2"
            stroke-linejoin="round"
            d="M 1755 438 L 1738 492 L 1726 655 L 1684 985 M 1755 438 L 1772 492 L 1784 655 L 1826 985"
          />
          <!-- 水平横担臂与隔层横梁 -->
          <path
            fill="none"
            stroke="#1b0d0c"
            stroke-width="2.6"
            d="M 1692 510 L 1818 510 L 1772 492 L 1738 492 Z M 1676 582 L 1834 582 L 1778 562 L 1732 562 Z M 1666 655 L 1844 655 L 1784 632 L 1726 632 Z M 1716 742 L 1794 742 M 1705 832 L 1805 832 M 1694 920 L 1816 920"
          />
          <!-- 塔身逐级 X 形斜撑腹杆 -->
          <path
            fill="none"
            stroke="#241210"
            stroke-width="1.5"
            d="M 1738 492 L 1776 562 M 1772 492 L 1734 562 M 1732 562 L 1784 632 M 1778 562 L 1726 632 M 1726 632 L 1794 742 M 1784 632 L 1716 742 M 1716 742 L 1805 832 M 1794 742 L 1705 832 M 1705 832 L 1816 920 M 1805 832 L 1694 920 M 1694 920 L 1826 985 M 1816 920 L 1684 985 M 1692 510 L 1738 492 M 1818 510 L 1772 492 M 1676 582 L 1732 562 M 1834 582 L 1778 562 M 1666 655 L 1726 632 M 1844 655 L 1784 632"
          />
          <!-- 绝缘子串 -->
          <path
            fill="none"
            stroke="#2f1714"
            stroke-width="2.4"
            d="M 1694 510 L 1694 522 M 1816 510 L 1816 522 M 1678 582 L 1678 595 M 1832 582 L 1832 595 M 1668 655 L 1668 669 M 1842 655 L 1842 669"
          />
          <!-- 右侧伸向视口外的下垂悬链高压线 -->
          <path
            fill="none"
            stroke="#22110f"
            stroke-width="1.35"
            d="M 1816 522 Q 1890 562 1965 552 M 1832 595 Q 1900 638 1965 628 M 1842 669 Q 1905 715 1965 704"
          />
          <!-- 左侧断裂下垂电缆（随风微荡） -->
          <g class="hanging-cable hanging-cable-pylon">
            <path
              fill="none"
              stroke="#241210"
              stroke-width="1.4"
              d="M 1694 522 Q 1688 578 1676 626 M 1678 595 Q 1666 654 1656 710"
            />
          </g>
          <!-- 铁塔左侧迎光钢骨微弱金边 -->
          <path
            fill="none"
            :stroke="`url(#${uid}-rimGold)`"
            stroke-width="1.4"
            d="M 1755 438 L 1738 492 L 1726 655 L 1688 940"
          />

          <!-- 铁塔顶端航空障碍信标灯（固定于 (1755, 434)） -->
          <g class="obstruction-beacon beacon-right">
            <circle cx="1755" cy="434" r="15" :fill="`url(#${uid}-beaconGlow)`" />
            <circle cx="1755" cy="434" r="2.4" fill="#ff9e78" />
          </g>
        </g>
      </g>
    </svg>

    <!-- 近景平面：风蚀沙丘双层轮廓与两侧边缘残骸（中段保持低矮通透以衬托歌词与星轨唱盘） -->
    <svg
      class="scene-svg layer-near"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="`${uid}-duneBack`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1e0f0d" />
          <stop offset="50%" stop-color="#110808" />
          <stop offset="100%" stop-color="#080404" />
        </linearGradient>

        <linearGradient :id="`${uid}-duneFront`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#150a09" />
          <stop offset="45%" stop-color="#0c0505" />
          <stop offset="100%" stop-color="#060303" />
        </linearGradient>

        <linearGradient :id="`${uid}-duneRim`" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ff8c42" stop-opacity="0.06" />
          <stop offset="28%" stop-color="#ff9b54" stop-opacity="0.22" />
          <stop offset="58%" stop-color="#ffc078" stop-opacity="0.46" />
          <stop offset="82%" stop-color="#ff944d" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#ff7043" stop-opacity="0.08" />
        </linearGradient>
      </defs>

      <!-- 后层近景沙丘 -->
      <path
        :fill="`url(#${uid}-duneBack)`"
        d="M -40 864 Q 360 834 760 912 Q 1120 976 1490 886 Q 1730 832 1960 854 L 1960 1080 L -40 1080 Z"
      />
      <path
        fill="none"
        :stroke="`url(#${uid}-duneRim)`"
        stroke-width="1.6"
        opacity="0.7"
        d="M -40 864 Q 360 834 760 912 Q 1120 976 1490 886 Q 1730 832 1960 854"
      />

      <!-- 前层主沙丘（中间低洼开阔，留白给界面底部区域） -->
      <path
        :fill="`url(#${uid}-duneFront)`"
        d="M -40 912 Q 320 882 720 948 Q 1060 998 1440 934 Q 1720 888 1960 910 L 1960 1080 L -40 1080 Z"
      />
      <path
        fill="none"
        :stroke="`url(#${uid}-duneRim)`"
        stroke-width="1.8"
        d="M -40 912 Q 320 882 720 948 Q 1060 998 1440 934 Q 1720 888 1960 910"
      />

      <!-- 极左前景点缀：倾斜锈蚀工字钢肋与折弯天线杆（严格限制在 x < 180） -->
      <g class="fg-debris-left">
        <path fill="#0b0505" d="M 46 1080 L 74 808 L 89 810 L 66 1080 Z" />
        <path
          fill="none"
          stroke="#251210"
          stroke-width="1.4"
          d="M 88 810 L 65 1080 M 78 835 L 81 848 M 74 885 L 77 898 M 70 935 L 73 948"
        />
        <path
          fill="none"
          stroke="#130908"
          stroke-width="2.4"
          stroke-linecap="round"
          d="M 134 960 L 142 842 L 166 816"
        />
      </g>

      <!-- 极右前景点缀：风化界桩与松弛铁丝（严格限制在 x > 1750） -->
      <g class="fg-debris-right">
        <path fill="#0b0505" d="M 1785 1080 L 1796 862 L 1806 863 L 1798 1080 Z" />
        <path fill="#0b0505" d="M 1864 1080 L 1872 844 L 1882 845 L 1877 1080 Z" />
        <path
          fill="none"
          stroke="#1b0d0c"
          stroke-width="1.4"
          d="M 1802 882 Q 1838 898 1874 868 M 1800 924 Q 1836 938 1872 910 M 1874 868 Q 1916 882 1955 862"
        />
      </g>
    </svg>

    <!-- 近景风沙流、光柱尘埃微粒与余烬火星 Canvas -->
    <canvas ref="frontCanvas" class="atmosphere-canvas front-canvas"></canvas>

    <!-- 轻量胶片噪点层（挂载时离屏生成一次 128x128 纹理） -->
    <div
      v-if="grainTextureUrl"
      class="film-grain"
      :style="{ backgroundImage: `url(${grainTextureUrl})` }"
    ></div>

    <!-- 影院级四边柔和暗角 -->
    <div class="cinema-vignette"></div>
  </div>
</template>

<script setup lang="ts">
import { isLowMemoryMode } from '@/hooks/useMemoryOptimization'
import { useSettingsStore } from '@/store/settings.store'
import { onMounted, onUnmounted, ref } from 'vue'

defineProps<{
  embedded?: boolean
}>()

const uid = `wl-${Math.random().toString(36).slice(2, 9)}`

const SVG_WIDTH = 1920
const SVG_HEIGHT = 1080
const SVG_BLEED = 24
const SUN_SVG_X = 1160
const SUN_SVG_Y = 612
const STACK_SVG_X = 394
const STACK_SVG_Y = 514

const containerRef = ref<HTMLElement | null>(null)
const backCanvas = ref<HTMLCanvasElement | null>(null)
const frontCanvas = ref<HTMLCanvasElement | null>(null)
const grainTextureUrl = ref('')

const settingsStore = useSettingsStore()

interface CloudStratum {
  x: number
  yRatio: number
  widthRatio: number
  heightRatio: number
  speed: number
  opacity: number
  phase: number
}

interface GodRay {
  angle: number
  halfSpread: number
  lengthRatio: number
  phase: number
  speed: number
  alpha: number
}

interface SmokePuff {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  maxRadius: number
  age: number
  life: number
  seed: number
}

interface SandRibbon {
  x: number
  yRatio: number
  length: number
  thickness: number
  speed: number
  opacity: number
  curve: number
  phase: number
}

interface DustMote {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  alpha: number
  phase: number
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
  originSide: 'left' | 'right'
}

interface ViewportMetrics {
  width: number
  height: number
  dpr: number
}

const metrics: ViewportMetrics = {
  width: 1280,
  height: 800,
  dpr: 1
}

let targetPx = 0
let targetPy = 0
let currentPx = 0
let currentPy = 0

let animationFrameId = 0
let resizeObserver: ResizeObserver | null = null
let backCtx: CanvasRenderingContext2D | null = null
let frontCtx: CanvasRenderingContext2D | null = null

let clouds: CloudStratum[] = []
let godRays: GodRay[] = []
let smokePuffs: SmokePuff[] = []
let sandRibbons: SandRibbon[] = []
let dustMotes: DustMote[] = []
let embers: Ember[] = []

let smokeEmitAcc = 0
let lightningCooldown = 9
let lightningIntensity = 0
let lightningXRatio = 0.19

const buildFilmGrainDataUrl = (): string => {
  const size = 128
  const offscreen = document.createElement('canvas')
  offscreen.width = size
  offscreen.height = size
  const ctx = offscreen.getContext('2d')
  if (!ctx) return ''

  const img = ctx.createImageData(size, size)
  const data = img.data
  for (let i = 0; i < data.length; i += 4) {
    const v = 112 + Math.floor((Math.random() - 0.5) * 90)
    data[i] = v
    data[i + 1] = v
    data[i + 2] = v
    data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  return offscreen.toDataURL('image/png')
}

const projectSvgPoint = (vx: number, vy: number, parallaxFactor: number) => {
  const svgW = metrics.width + SVG_BLEED * 2
  const svgH = metrics.height + SVG_BLEED * 2
  const scale = Math.max(svgW / SVG_WIDTH, svgH / SVG_HEIGHT)
  const renderedW = SVG_WIDTH * scale
  const renderedH = SVG_HEIGHT * scale
  const originX = -SVG_BLEED + (svgW - renderedW) / 2
  const originY = -SVG_BLEED + (svgH - renderedH)

  return {
    x: originX + vx * scale + currentPx * parallaxFactor,
    y: originY + vy * scale + currentPy * parallaxFactor,
    scale
  }
}

const initSceneState = () => {
  clouds = [
    { x: 0.08, yRatio: 0.24, widthRatio: 0.44, heightRatio: 0.08, speed: 0.005, opacity: 0.34, phase: 0.2 },
    { x: 0.52, yRatio: 0.19, widthRatio: 0.48, heightRatio: 0.075, speed: 0.004, opacity: 0.28, phase: 1.4 },
    { x: 0.28, yRatio: 0.35, widthRatio: 0.52, heightRatio: 0.095, speed: 0.007, opacity: 0.36, phase: 2.6 },
    { x: 0.78, yRatio: 0.31, widthRatio: 0.42, heightRatio: 0.08, speed: 0.006, opacity: 0.3, phase: 3.9 },
    { x: 0.14, yRatio: 0.46, widthRatio: 0.46, heightRatio: 0.085, speed: 0.008, opacity: 0.38, phase: 4.5 },
    { x: 0.62, yRatio: 0.44, widthRatio: 0.5, heightRatio: 0.09, speed: 0.0065, opacity: 0.32, phase: 5.2 },
    { x: 0.92, yRatio: 0.51, widthRatio: 0.38, heightRatio: 0.075, speed: 0.0075, opacity: 0.28, phase: 0.9 }
  ]

  godRays = [
    { angle: -2.42, halfSpread: 0.085, lengthRatio: 0.72, phase: 0.2, speed: 0.28, alpha: 0.042 },
    { angle: -2.08, halfSpread: 0.11, lengthRatio: 0.88, phase: 1.1, speed: 0.22, alpha: 0.055 },
    { angle: -1.78, halfSpread: 0.075, lengthRatio: 0.78, phase: 2.3, speed: 0.31, alpha: 0.036 },
    { angle: -1.36, halfSpread: 0.12, lengthRatio: 0.85, phase: 3.4, speed: 0.2, alpha: 0.05 },
    { angle: -0.98, halfSpread: 0.09, lengthRatio: 0.75, phase: 4.2, speed: 0.26, alpha: 0.038 },
    { angle: -0.62, halfSpread: 0.1, lengthRatio: 0.7, phase: 5.0, speed: 0.24, alpha: 0.032 },
    { angle: -2.76, halfSpread: 0.095, lengthRatio: 0.66, phase: 2.9, speed: 0.19, alpha: 0.03 },
    { angle: -0.34, halfSpread: 0.08, lengthRatio: 0.6, phase: 1.7, speed: 0.27, alpha: 0.026 }
  ]

  smokePuffs = []
  const stackOrigin = projectSvgPoint(STACK_SVG_X, STACK_SVG_Y, 0.65)
  for (let i = 0; i < 34; i++) {
    const progress = i / 34
    const life = 7.5 + Math.random() * 3.5
    const age = progress * life
    const driftX = age * (18 + progress * 14)
    const riseY = -age * (15 - progress * 5.5)
    smokePuffs.push({
      x: stackOrigin.x + driftX + (Math.random() - 0.5) * 14,
      y: stackOrigin.y + riseY + (Math.random() - 0.5) * 10,
      vx: 16 + Math.random() * 14,
      vy: -(11 + Math.random() * 7),
      radius: 8 + progress * 44,
      maxRadius: 48 + Math.random() * 32,
      age,
      life,
      seed: Math.random() * Math.PI * 2
    })
  }

  sandRibbons = Array.from({ length: 22 }, () => ({
    x: Math.random() * (metrics.width + 300) - 150,
    yRatio: 0.64 + Math.random() * 0.34,
    length: 90 + Math.random() * 170,
    thickness: 1 + Math.random() * 1.8,
    speed: 170 + Math.random() * 210,
    opacity: 0.07 + Math.random() * 0.11,
    curve: (Math.random() - 0.5) * 18,
    phase: Math.random() * Math.PI * 2
  }))

  dustMotes = Array.from({ length: 56 }, () => ({
    x: Math.random() * metrics.width,
    y: Math.random() * metrics.height,
    vx: 14 + Math.random() * 26,
    vy: (Math.random() - 0.5) * 8,
    radius: 0.9 + Math.random() * 1.9,
    alpha: 0.14 + Math.random() * 0.32,
    phase: Math.random() * Math.PI * 2
  }))

  embers = Array.from({ length: 26 }, () => spawnEmber(true))
}

function spawnEmber(randomProgress = false): Ember {
  const originSide: 'left' | 'right' = Math.random() < 0.72 ? 'left' : 'right'
  const baseX =
    originSide === 'left'
      ? metrics.width * (0.04 + Math.random() * 0.28)
      : metrics.width * (0.74 + Math.random() * 0.22)
  const baseY = metrics.height * (0.68 + Math.random() * 0.3)
  const life = 4.2 + Math.random() * 3.8
  const age = randomProgress ? Math.random() * life : 0

  return {
    x: baseX + age * 26,
    y: baseY - age * 28,
    vx: 18 + Math.random() * 34,
    vy: -(22 + Math.random() * 34),
    size: 1.2 + Math.random() * 2.2,
    age,
    life,
    phase: Math.random() * Math.PI * 2,
    originSide
  }
}

const syncCanvasSizes = () => {
  const el = containerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const w = Math.max(320, Math.round(rect.width))
  const h = Math.max(240, Math.round(rect.height))
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

  metrics.width = w
  metrics.height = h
  metrics.dpr = dpr

  const setupCanvas = (canvas: HTMLCanvasElement | null) => {
    if (!canvas) return null
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    return ctx
  }

  backCtx = setupCanvas(backCanvas.value)
  frontCtx = setupCanvas(frontCanvas.value)
}

const drawBackAtmosphere = (ctx: CanvasRenderingContext2D, timeSec: number, dt: number) => {
  const w = metrics.width
  const h = metrics.height
  ctx.clearRect(0, 0, w, h)

  const sun = projectSvgPoint(SUN_SVG_X, SUN_SVG_Y, 0.3)
  const sunRadius = 42 * sun.scale

  // 1. 远景零星地平线热闪电微光
  lightningCooldown -= dt
  if (lightningCooldown <= 0) {
    lightningIntensity = 0.24 + Math.random() * 0.18
    lightningXRatio = 0.1 + Math.random() * 0.22
    lightningCooldown = 14 + Math.random() * 10
  }
  if (lightningIntensity > 0.004) {
    const lx = w * lightningXRatio
    const ly = h * 0.52
    const flashGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, w * 0.22)
    flashGrad.addColorStop(0, `rgba(255, 200, 155, ${lightningIntensity * 0.35})`)
    flashGrad.addColorStop(0.45, `rgba(175, 110, 82, ${lightningIntensity * 0.14})`)
    flashGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = flashGrad
    ctx.fillRect(0, 0, w, h)
    lightningIntensity *= Math.pow(0.06, dt)
  }

  // 2. 落日散射光晕（多层米氏散射）
  const outerHaloR = Math.max(w, h) * 0.44
  const outerHalo = ctx.createRadialGradient(sun.x, sun.y, sunRadius * 0.4, sun.x, sun.y, outerHaloR)
  outerHalo.addColorStop(0, 'rgba(255, 164, 96, 0.36)')
  outerHalo.addColorStop(0.24, 'rgba(228, 102, 46, 0.22)')
  outerHalo.addColorStop(0.54, 'rgba(148, 52, 26, 0.09)')
  outerHalo.addColorStop(1, 'rgba(40, 16, 12, 0)')
  ctx.fillStyle = outerHalo
  ctx.fillRect(0, 0, w, h)

  // 3. 薄雾遮掩的夕阳本体 + 热浪海市蜃楼微颤
  const sunGrad = ctx.createLinearGradient(sun.x, sun.y - sunRadius, sun.x, sun.y + sunRadius)
  sunGrad.addColorStop(0, 'rgba(255, 228, 184, 0.92)')
  sunGrad.addColorStop(0.48, 'rgba(255, 158, 86, 0.85)')
  sunGrad.addColorStop(1, 'rgba(205, 76, 36, 0.42)')

  ctx.save()
  ctx.beginPath()
  ctx.arc(sun.x, sun.y, sunRadius, 0, Math.PI * 2)
  ctx.fillStyle = sunGrad
  ctx.fill()

  // 下半部分热浪涟漪遮罩（模拟沙漠热空气折射）
  ctx.clip()
  for (let band = 0; band < 4; band++) {
    const bandY = sun.y + sunRadius * (0.12 + band * 0.2) + Math.sin(timeSec * 1.4 + band * 1.7) * 2
    const bandH = Math.max(2, sunRadius * 0.09)
    ctx.fillStyle = `rgba(92, 34, 22, ${0.14 + band * 0.06})`
    ctx.fillRect(sun.x - sunRadius, bandY, sunRadius * 2, bandH)
  }
  ctx.restore()

  // 4. 柔和体积云层（顶部暗赭灰，底缘受余晖映照）
  for (let i = 0; i < clouds.length; i++) {
    const c = clouds[i]
    c.x += c.speed * dt
    if (c.x - c.widthRatio * 0.6 > 1.05) {
      c.x = -c.widthRatio * 0.6
    }

    const cx = c.x * w + currentPx * 0.2
    const cy = c.yRatio * h + currentPy * 0.2
    const rx = c.widthRatio * w * 0.5
    const ry = c.heightRatio * h * 0.5
    const distToSun = Math.hypot(cx - sun.x, cy - sun.y)
    const warmFactor = Math.max(0.15, 1 - distToSun / (w * 0.55))

    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(1, ry / rx)
    const cloudGrad = ctx.createRadialGradient(0, rx * 0.14, rx * 0.08, 0, 0, rx)
    cloudGrad.addColorStop(0, `rgba(${Math.round(52 + warmFactor * 95)}, ${Math.round(28 + warmFactor * 38)}, 26, ${c.opacity})`)
    cloudGrad.addColorStop(0.55, `rgba(28, 16, 16, ${c.opacity * 0.62})`)
    cloudGrad.addColorStop(1, 'rgba(18, 10, 10, 0)')
    ctx.fillStyle = cloudGrad
    ctx.beginPath()
    ctx.arc(0, 0, rx, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // 5. 体积耶稣光束（从夕阳呈扇形柔和漫射）
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  const diag = Math.hypot(w, h)
  for (let i = 0; i < godRays.length; i++) {
    const ray = godRays[i]
    const angle = ray.angle + Math.sin(timeSec * ray.speed + ray.phase) * 0.035
    const breathe = 0.72 + Math.sin(timeSec * (ray.speed * 1.4) + ray.phase) * 0.28
    const len = diag * ray.lengthRatio
    const ex = sun.x + Math.cos(angle) * len
    const ey = sun.y + Math.sin(angle) * len

    const grad = ctx.createLinearGradient(sun.x, sun.y, ex, ey)
    grad.addColorStop(0, `rgba(255, 178, 112, ${ray.alpha * breathe * 1.15})`)
    grad.addColorStop(0.35, `rgba(244, 124, 66, ${ray.alpha * breathe * 0.65})`)
    grad.addColorStop(0.75, `rgba(180, 74, 34, ${ray.alpha * breathe * 0.22})`)
    grad.addColorStop(1, 'rgba(120, 42, 20, 0)')

    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.moveTo(sun.x, sun.y)
    ctx.lineTo(
      sun.x + Math.cos(angle - ray.halfSpread) * len,
      sun.y + Math.sin(angle - ray.halfSpread) * len
    )
    ctx.lineTo(
      sun.x + Math.cos(angle + ray.halfSpread) * len,
      sun.y + Math.sin(angle + ray.halfSpread) * len
    )
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()

  // 6. 炼油厂烟囱持续升腾烟羽（锚定至 SVG 烟囱口 (394, 514)）
  const stack = projectSvgPoint(STACK_SVG_X, STACK_SVG_Y, 0.65)
  smokeEmitAcc += dt
  while (smokeEmitAcc >= 0.22) {
    smokeEmitAcc -= 0.22
    if (smokePuffs.length < 44) {
      smokePuffs.push({
        x: stack.x + (Math.random() - 0.5) * 4,
        y: stack.y + (Math.random() - 0.5) * 3,
        vx: (15 + Math.random() * 14) * stack.scale,
        vy: -(13 + Math.random() * 8) * stack.scale,
        radius: 6 * stack.scale,
        maxRadius: (44 + Math.random() * 28) * stack.scale,
        age: 0,
        life: 7.5 + Math.random() * 3.5,
        seed: Math.random() * Math.PI * 2
      })
    }
  }

  for (let i = smokePuffs.length - 1; i >= 0; i--) {
    const p = smokePuffs[i]
    p.age += dt
    if (p.age >= p.life) {
      smokePuffs.splice(i, 1)
      continue
    }

    const t = p.age / p.life
    const curlX = Math.sin(timeSec * 0.8 + p.seed + t * 4.5) * 10 * dt
    const curlY = Math.cos(timeSec * 0.65 + p.seed + t * 3.5) * 6 * dt
    p.x += (p.vx * (0.75 + t * 0.75)) * dt + curlX
    p.y += (p.vy * (1 - t * 0.45)) * dt + curlY
    p.radius += (p.maxRadius - p.radius) * Math.min(1, dt * 0.55)

    const fadeIn = Math.min(1, p.age / 0.55)
    const fadeOut = 1 - Math.pow(t, 1.35)
    const alpha = fadeIn * fadeOut * 0.28

    // 烟团偏右侧向阳面受夕阳温暖染色，内部为深焦褐烟色
    const rimGrad = ctx.createRadialGradient(
      p.x + p.radius * 0.28,
      p.y + p.radius * 0.08,
      p.radius * 0.08,
      p.x,
      p.y,
      p.radius
    )
    rimGrad.addColorStop(0, `rgba(170, 96, 56, ${alpha * 0.88})`)
    rimGrad.addColorStop(0.45, `rgba(62, 34, 28, ${alpha * 0.78})`)
    rimGrad.addColorStop(1, 'rgba(26, 14, 14, 0)')

    ctx.fillStyle = rimGrad
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
    ctx.fill()
  }
}

const drawFrontAtmosphere = (ctx: CanvasRenderingContext2D, timeSec: number, dt: number) => {
  const w = metrics.width
  const h = metrics.height
  ctx.clearRect(0, 0, w, h)

  const sun = projectSvgPoint(SUN_SVG_X, SUN_SVG_Y, 0.3)
  const windGust = 1 + Math.sin(timeSec * 0.55) * 0.28 + Math.sin(timeSec * 0.21 + 1.2) * 0.18

  // 1. 贴地流动沙幕丝带（二次贝塞尔流线，顺左侧风向自左向右掠过）
  for (let i = 0; i < sandRibbons.length; i++) {
    const s = sandRibbons[i]
    s.x += s.speed * windGust * dt
    if (s.x - s.length > w + 120) {
      s.x = -s.length - Math.random() * 140
      s.yRatio = 0.65 + Math.random() * 0.33
    }

    const baseY = s.yRatio * h + Math.sin(timeSec * 1.3 + s.phase) * 6 + currentPy * 1.15
    const x0 = s.x + currentPx * 1.15
    const x1 = x0 + s.length
    const cx = x0 + s.length * 0.5
    const cy = baseY + s.curve

    const grad = ctx.createLinearGradient(x0, baseY, x1, baseY)
    grad.addColorStop(0, 'rgba(214, 148, 86, 0)')
    grad.addColorStop(0.45, `rgba(222, 152, 92, ${s.opacity})`)
    grad.addColorStop(0.85, `rgba(196, 124, 68, ${s.opacity * 0.6})`)
    grad.addColorStop(1, 'rgba(180, 108, 56, 0)')

    ctx.strokeStyle = grad
    ctx.lineWidth = s.thickness
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x0, baseY)
    ctx.quadraticCurveTo(cx, cy, x1, baseY + s.curve * 0.2)
    ctx.stroke()
  }

  // 2. 光束感悬浮微尘（靠近夕阳区域自然提亮）
  for (let i = 0; i < dustMotes.length; i++) {
    const m = dustMotes[i]
    m.x += (m.vx * (0.7 + windGust * 0.3)) * dt
    m.y += m.vy * dt + Math.sin(timeSec * 0.9 + m.phase) * 6 * dt
    if (m.x > w + 20) {
      m.x = -20
      m.y = Math.random() * h
    }
    if (m.y < -10) m.y = h + 10
    if (m.y > h + 10) m.y = -10

    const dist = Math.hypot(m.x - sun.x, m.y - sun.y)
    const beamBoost = Math.max(0, 1 - dist / (w * 0.38))
    const alpha = m.alpha * (0.55 + beamBoost * 1.15) * (0.75 + Math.sin(timeSec * 2 + m.phase) * 0.25)

    ctx.fillStyle = `rgba(255, ${Math.round(196 + beamBoost * 36)}, ${Math.round(132 + beamBoost * 46)}, ${Math.min(0.85, alpha)})`
    ctx.beginPath()
    ctx.arc(m.x, m.y, m.radius * (1 + beamBoost * 0.45), 0, Math.PI * 2)
    ctx.fill()
  }

  // 3. 废墟升腾炽热余烬（带随风拖尾与白金核心）
  for (let i = 0; i < embers.length; i++) {
    const e = embers[i]
    e.age += dt
    if (e.age >= e.life || e.y < -30 || e.x > w + 40) {
      embers[i] = spawnEmber(false)
      continue
    }

    const vx = e.vx * windGust + Math.sin(timeSec * 2.1 + e.phase) * 14
    const vy = e.vy + Math.cos(timeSec * 1.7 + e.phase) * 8
    e.x += vx * dt
    e.y += vy * dt

    const t = e.age / e.life
    const fade = Math.min(1, e.age / 0.4) * (t > 0.68 ? 1 - (t - 0.68) / 0.32 : 1)
    const flicker = 0.72 + Math.sin(timeSec * 9.5 + e.phase) * 0.28
    const alpha = fade * flicker

    const tailX = e.x - vx * 0.11
    const tailY = e.y - vy * 0.11

    const tailGrad = ctx.createLinearGradient(e.x, e.y, tailX, tailY)
    tailGrad.addColorStop(0, `rgba(255, 196, 118, ${alpha * 0.85})`)
    tailGrad.addColorStop(0.45, `rgba(255, 98, 38, ${alpha * 0.55})`)
    tailGrad.addColorStop(1, 'rgba(170, 38, 14, 0)')

    ctx.strokeStyle = tailGrad
    ctx.lineWidth = e.size * 0.9
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(e.x, e.y)
    ctx.lineTo(tailX, tailY)
    ctx.stroke()

    const halo = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.size * 3.4)
    halo.addColorStop(0, `rgba(255, 226, 170, ${alpha * 0.95})`)
    halo.addColorStop(0.35, `rgba(255, 114, 42, ${alpha * 0.6})`)
    halo.addColorStop(1, 'rgba(180, 42, 12, 0)')

    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(e.x, e.y, e.size * 3.4, 0, Math.PI * 2)
    ctx.fill()
  }
}

const handleWindowMouseMove = (event: MouseEvent) => {
  const el = containerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return

  const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
  const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
  targetPx = (nx - 0.5) * -22
  targetPy = (ny - 0.5) * -14
}

onMounted(() => {
  grainTextureUrl.value = buildFilmGrainDataUrl()
  syncCanvasSizes()
  initSceneState()

  window.addEventListener('mousemove', handleWindowMouseMove, { passive: true })
  window.addEventListener('resize', syncCanvasSizes)

  if (containerRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      syncCanvasSizes()
    })
    resizeObserver.observe(containerRef.value)
  }

  let lastDrawTime = 0
  let lastTickTime = 0

  const loop = (now: number) => {
    animationFrameId = requestAnimationFrame(loop)

    if (isLowMemoryMode.value) {
      lastTickTime = now
      return
    }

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

    if (containerRef.value) {
      containerRef.value.style.setProperty('--px', `${currentPx.toFixed(2)}px`)
      containerRef.value.style.setProperty('--py', `${currentPy.toFixed(2)}px`)
    }

    const timeSec = now * 0.001
    if (backCtx) {
      drawBackAtmosphere(backCtx, timeSec, dt)
    }
    if (frontCtx) {
      drawFrontAtmosphere(frontCtx, timeSec, dt)
    }
  }

  animationFrameId = requestAnimationFrame(loop)
})

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = 0
  }
  resizeObserver?.disconnect()
  resizeObserver = null
  window.removeEventListener('mousemove', handleWindowMouseMove)
  window.removeEventListener('resize', syncCanvasSizes)

  if (backCanvas.value) {
    backCanvas.value.width = 0
    backCanvas.value.height = 0
  }
  if (frontCanvas.value) {
    frontCanvas.value.width = 0
    frontCanvas.value.height = 0
  }
  backCtx = null
  frontCtx = null
  clouds = []
  godRays = []
  smokePuffs = []
  sandRibbons = []
  dustMotes = []
  embers = []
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
  background: #120b0b;

  &.embedded {
    position: absolute;
    z-index: 0;
  }
}

.sky-dome {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse 46% 32% at 18% 16%, rgba(77, 182, 172, 0.05) 0%, transparent 72%),
    radial-gradient(ellipse 56% 40% at 60% 58%, rgba(212, 102, 42, 0.34) 0%, rgba(140, 52, 24, 0.16) 46%, transparent 78%),
    radial-gradient(ellipse 95% 32% at 55% 62%, rgba(168, 78, 36, 0.24) 0%, rgba(89, 40, 26, 0.12) 55%, transparent 86%),
    linear-gradient(
      180deg,
      #0c0a0e 0%,
      #171115 24%,
      #2d1715 44%,
      #59281a 56%,
      #341814 66%,
      #140b0a 84%,
      #0a0505 100%
    );
}

.atmosphere-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.back-canvas {
  z-index: 1;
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
    transform: translate3d(calc(var(--px) * 0.3), calc(var(--py) * 0.3), 0);
  }

  &.layer-mid {
    z-index: 3;
    transform: translate3d(calc(var(--px) * 0.65), calc(var(--py) * 0.65), 0);
  }

  &.layer-near {
    z-index: 4;
    transform: translate3d(calc(var(--px) * 1.15), calc(var(--py) * 1.15), 0);
  }
}

.front-canvas {
  z-index: 5;
}

.turbine-rotor {
  transform-box: view-box;
  transform-origin: 1570px 495px;
  animation: turbineSpin 34s linear infinite;
}

.hanging-cable {
  transform-box: view-box;
}

.hanging-cable-crane {
  transform-origin: 446px 416px;
  animation: cableSway 6.8s ease-in-out infinite;
}

.hanging-cable-pylon {
  transform-origin: 1694px 522px;
  animation: cableSwayAlt 7.6s ease-in-out infinite;
}

.obstruction-beacon {
  animation: beaconPulse 4.6s ease-in-out infinite;

  &.beacon-right {
    animation-delay: -2.3s;
  }
}

.film-grain {
  position: absolute;
  inset: 0;
  z-index: 6;
  opacity: 0.045;
  mix-blend-mode: overlay;
  background-repeat: repeat;
  background-size: 128px 128px;
  pointer-events: none;
}

.cinema-vignette {
  position: absolute;
  inset: 0;
  z-index: 7;
  pointer-events: none;
  background:
    radial-gradient(
      ellipse 84% 72% at 50% 48%,
      transparent 44%,
      rgba(12, 7, 7, 0.32) 74%,
      rgba(6, 3, 3, 0.72) 100%
    ),
    linear-gradient(
      180deg,
      rgba(8, 5, 5, 0.28) 0%,
      transparent 16%,
      transparent 82%,
      rgba(6, 3, 3, 0.42) 100%
    );
}

@keyframes turbineSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes cableSway {
  0%,
  100% {
    transform: rotate(-1.4deg);
  }
  50% {
    transform: rotate(2.6deg);
  }
}

@keyframes cableSwayAlt {
  0%,
  100% {
    transform: rotate(-1deg);
  }
  50% {
    transform: rotate(2.2deg);
  }
}

@keyframes beaconPulse {
  0%,
  12%,
  100% {
    opacity: 0.22;
  }
  18% {
    opacity: 1;
  }
  24% {
    opacity: 0.28;
  }
  30% {
    opacity: 0.92;
  }
  42% {
    opacity: 0.22;
  }
}
</style>
