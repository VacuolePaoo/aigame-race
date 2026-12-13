// Shared paint ramps: sun edge, clear coat, base, shade, sill, bounce.
const PAINTS = [
  ['#ffcb76', '#ff6840', '#f52b20', '#b3101b', '#4a1020', '#ff3526', '朱砂红'],
  ['#fffdea', '#fff4ce', '#e4e8e8', '#94a1b8', '#333655', '#c6e5ff', '云母白'],
  ['#fff99b', '#ffd247', '#ffac09', '#d4560f', '#58211b', '#ffb42d', '琥珀黄'],
  ['#91fbff', '#28cfff', '#087be9', '#16429d', '#151542', '#159aff', '竞速蓝'],
  ['#a8fff0', '#25e0bd', '#00af99', '#00646a', '#082540', '#3cdcc3', '薄荷绿'],
  ['#deb8ff', '#ae73ff', '#7843d9', '#542090', '#1e1036', '#ac5aff', '电光紫'],
];

function heroWheel(x, y, rx, ry, skew) {
  const rings = [
    [100, '#0b0c19'],
    [98, 'url(#tire)'],
    [88, '#111422'],
    [84, '#040816'],
    [80, 'url(#lip)'],
    [76, '#151523'],
    [73, 'url(#lip)'],
    [71, '#060a13'],
    [59, '#151927'],
    [54, 'url(#rotor)'],
    [36, '#090d17'],
  ];
  return `<g transform="translate(${x} ${y}) skewX(${skew}) scale(${rx / 100} ${ry / 100})">
    ${rings.map(([r, c]) => `<circle r="${r}" fill="${c}"/>`).join('')}
    <circle r="92" stroke="#323349" fill="none" stroke-width="1" stroke-dasharray="1 3"/>
    <circle r="47" stroke="#0c1120" fill="none" stroke-width="4" stroke-dasharray="2 5"/>
    <path fill="#e23f26" d="M-40-45 Q-56-30-59-11 L-53 11-37 5-25-31Z"/>
    ${Array.from({ length: 10 }, (_, i) => `<g transform="rotate(${i * 36 + 7})"><path fill="#080913" stroke="#060714" stroke-width="3" d="M-11 0-12-22-4-68 5-72 8-64 3-15 7 0Z"/><path fill="url(#spoke)" d="M-7-6-4-27 1-69 10-69 5-50 3-16 6-6Z"/><path fill="#ad9589" d="M1-69 4-68-4-24Z"/></g>`).join('')}
    <circle r="19" fill="url(#lip)"/><circle r="17" fill="#171826"/><circle r="8" fill="#080e1a" stroke="#666070"/>
    ${Array.from({ length: 5 }, (_, i) => `<circle transform="rotate(${i * 72})" cy="-12" r="2.4" fill="#cec4ae"/>`).join('')}
    <path d="M-77 12A78 78 0 0 0 75 23" fill="none" stroke="#f6aa6d" stroke-width="1.7"/>
  </g>`;
}
function heroLamp(x, y, r, angle) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${r / 36} ${r / 36})">
    <circle r="39" fill="#050715" stroke="#4e2e3d" stroke-width="2"/>
    <circle r="35" fill="url(#tail)" stroke="#ff2f22" stroke-width="2"/>
    <circle r="28" fill="none" stroke="#ff3721" stroke-width="9"/><circle r="29" fill="none" stroke="#ffc07a" stroke-width="4"/>
    <circle r="23" fill="none" stroke="#f6160f" stroke-width="3"/>
    <circle r="19" fill="#720512"/><circle r="15" fill="#ce0816"/><circle r="11" fill="#650a17"/>
    <path d="M-29 0A29 29 0 0 1 28-7" fill="none" stroke="#fff4b9" stroke-width="3.5"/>
    <path d="M-32-9Q-13-44 20-24L-23-10Z" fill="#fff" opacity=".3"/>
    <circle r="69" fill="url(#shineRed)" style="mix-blend-mode:screen"/></g>`;
}
function heroArt(paint) {
  const [edge, hot, base, shade, sill, bounce] = PAINTS[paint];
  function grad(id, colors, xy = '0 0 0 1') {
    let [x1, y1, x2, y2] = xy.split(' ');
    return `<linearGradient id="${id}" x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}">${colors
      .split(' ')
      .map((s, i, a) => {
        let [c, v] = s.split(':');
        return `<stop offset="${v ?? i / (a.length - 1)}" stop-color="${c}"/>`;
      })
      .join('')}</linearGradient>`;
  }
  return `<svg viewBox="0 0 1060 480" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    ${grad('lacquer', `${edge} ${hot}:.13 ${base}:.33 ${base}:.53 ${shade}:.67 ${sill}:1`)}
    ${grad('trunk', `${shade} ${base}:.27 ${hot}:.64 ${edge}:1`, '0 1 1 0')}
    ${grad('shoulder', `${edge} ${hot}:.56 ${base}:.95 ${shade}`, '1 .3 .1 .6')}
    ${grad('back', `${sill} ${shade}:.11 ${base}:.3 ${shade}:.7 ${sill}`)}
    ${grad('bumper', `${hot} ${base}:.08 ${base}:.29 ${shade}:.5 ${sill}:.75 #1e1022:.93 ${shade}`)}
    ${grad('side', `${hot} ${base}:.07 ${shade}:.33 ${sill}:.7 ${shade}:.93 ${base}`, '0 .18 .12 1')}
    ${grad('skyGlass', '#ffe49a #ff9e58:.15 #a25b55:.29 #47354d:.46 #191e36:.71 #111529')}
    ${grad('glass', '#69506a #2c2d48:.13 #151a2b:.47 #070f20:.67 #32304a')}
    ${grad('window', '#ffde82 #875653:.15 #443145:.25 #0d1025:.56 #272437', '1 0 .25 .3')}
    ${grad('black', '#655060 #242437:.12 #090c17:.55 #111122:.91 #413543')}
    ${grad('lip', '#171524 #37374b:.22 #b29a81:.43 #363346:.59 #292e42:.7 #e6a366')}
    ${grad('tire', '#070916 #0a0912:.53 #191c2a:.87 #030510')}
    ${grad('spoke', '#c58c60 #5e5051:.1 #272435:.6 #46383a')}
    ${grad('rotor', '#44424a #141723 #65575a')}
    ${grad('tail', '#ff8247 #9f0013 #f30a13 #fa2710')}
    ${grad('steel', '#efb690 #534856 #171824 #978589 #fffac6')}
    <radialGradient id="shineRed"><stop stop-color="#ff1300" stop-opacity=".32"/><stop offset="1" stop-color="#ff1600" stop-opacity="0"/></radialGradient>
    <radialGradient id="shade"><stop stop-color="#020410"/><stop offset=".72" stop-color="#050716" stop-opacity=".96"/><stop offset="1" stop-color="#060a1d" stop-opacity="0"/></radialGradient>
    <pattern id="mesh" width="6" height="5" patternUnits="userSpaceOnUse"><path fill="#252439" d="M0 1h4l-2 2z"/></pattern>
    <pattern id="heater" width="10" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(2)"><rect width="10" height=".8" fill="#a8675c" opacity=".38"/></pattern>
  </defs>
  <g stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="487" cy="419" rx="566" ry="54" fill="url(#shade)" transform="rotate(-3 487 419)"/>
  <path fill="#050612" d="M4 425L198 397 701 355 993 376 987 397 633 447 178 453 35 439Z"/>
  <path fill="#060813" d="M74 298L476 187 931 204 981 327 919 390 635 426 480 423 200 399Q193 422 177 422L108 420Q87 412 74 298"/>
  <path fill="#10101b" d="M878 238Q860 327 891 384L939 393 991 349 997 262 968 199 918 210Z"/>
  ${heroWheel(946, 311, 46, 82, 1)}
  <path fill="url(#tire)" d="M619 226Q543 220 518 265Q477 353 535 429Q545 443 616 446L643 231Z"/>
  ${heroWheel(621, 336, 76, 110, 1)}
  <!-- sculpted body shell and greenhouse -->
  <path fill="url(#lacquer)" stroke="#110f20" stroke-width="4" d="M49 193Q60 172 107 166L223 148Q290 93 418 54Q471 33 568 34L664 39Q714 39 748 65L841 148 934 179Q985 190 995 222L1008 266 1002 277 1012 303 1009 346 1020 357 990 365Q998 263 974 232C937 178 888 252 891 356L894 381 705 414C707 358 711 254 656 222Q603 192 565 248Q530 300 535 411L519 426 349 424 65 379 38 306 45 282Z"/>
  <path fill="url(#shoulder)" d="M69 183L212 151 465 129 702 142 843 148 936 179Q972 187 989 211L914 190 612 190 498 207Z"/>
  <path fill="url(#trunk)" d="M53 186L107 167 290 140 606 155 495 202 412 203Z"/>
  <path fill="#161326" d="M214 151Q291 89 429 52Q504 33 648 43L681 47Q606 51 573 67L468 163Z"/>
  <path fill="url(#glass)" d="M238 145Q308 91 439 55Q482 48 586 53Q541 68 457 155Z"/>
  <path fill="#4a4157" d="M258 138L403 73 443 63 340 115 370 109 332 136Z" opacity=".65"/>
  <path fill="url(#heater)" d="M238 145Q308 91 439 55L579 55Q531 76 457 155Z"/>
  <path fill="#121526" d="M224 149L247 134 463 142 454 158Z"/>
  <path fill="${edge}" d="M212 151Q310 77 436 49Q514 26 670 38Q718 40 737 56L680 45 554 40Q454 38 354 79L280 115Z"/>
  <path fill="${hot}" d="M434 165Q510 91 564 62Q612 39 672 42Q615 51 594 72L521 156 463 178Z"/>
  <path fill="${base}" d="M594 59L537 122 596 71 570 130 525 162 446 181 491 156Z"/>
  <path fill="#ffefa8" d="M446 160Q540 72 578 60Q606 49 649 47L592 60 553 79Z"/>
  <path fill="#140f20" stroke="${sill}" stroke-width="3" d="M542 151L594 76Q608 55 641 53L690 54Q707 53 726 68L821 157 824 168 564 170 540 163Z"/>
  <path fill="url(#window)" d="M552 148L604 77Q612 64 626 63L647 62 615 159 563 161 552 157ZM674 62L689 62Q704 64 714 74L802 157 640 159Z"/>
  <path fill="url(#skyGlass)" d="M675 63L695 64 706 73 780 143 757 141 717 108 681 111 652 139Z"/>
  <path fill="#ffdc99" d="M679 64L695 65 757 124 708 87 664 109Z" opacity=".38"/>
  <path fill="#151224" d="M653 160L671 100Q678 91 693 93L700 98 695 124 719 139 724 158Z"/>
  <path fill="#060b14" d="M641 60L658 59 623 163 611 162ZM761 158L773 137 811 158Z"/>
  <path stroke="#fda76a" stroke-width="2" fill="none" d="M626 160L661 60M648 158H811"/>
  <path stroke="#ffecab" stroke-width="3" fill="none" d="M607 64Q645 45 702 56Q726 64 821 150L949 184"/>
  <path fill="${edge}" d="M473 174L602 167 830 166 926 185 767 175 625 173 517 192 440 184Z"/>
  <path fill="${hot}" d="M690 178L831 169 922 184 866 190 653 217 626 196Z"/>
  <path fill="url(#side)" d="M684 224Q715 276 706 384L894 353Q888 251 923 219L976 201 864 195Z"/>
  <path fill="${shade}" d="M673 217L883 199 941 202 807 228 713 242Z"/>
  <path fill="${sill}" d="M709 278L884 246 880 253 714 299Z"/>
  <path fill="${base}" d="M717 293L829 262 713 300Z"/>
  <path fill="${sill}" d="M721 351L875 315 890 275 886 341 728 369Z"/>
  <path fill="#110f21" d="M718 374L889 328 888 351 708 389Z"/>
  <path fill="${base}" d="M697 376L899 344 908 373 698 411Z"/>
  <path fill="${hot}" d="M698 376L897 344 866 354 697 383Z"/>
  <path fill="#0a0b18" d="M695 401L910 362 902 373 913 379 691 423Z"/>
  <path fill="#474053" d="M735 398L890 371 899 375Z"/>
  <path fill="none" stroke="${sill}" stroke-width="2" d="M630 164L640 180Q695 198 707 272L722 363 854 338Q868 282 866 209L844 175 822 164M863 206L927 189 959 192"/>
  <path fill="${base}" d="M517 338L527 266Q552 195 622 194Q705 199 712 313Q691 217 642 215L564 245Z"/>
  <path fill="${edge}" d="M486 213L582 189 719 182 646 190 681 200 610 197 552 209 518 231Z"/>
  <path stroke="${hot}" stroke-width="5" fill="none" d="M529 364Q529 229 601 216Q670 197 695 290M892 303Q895 240 930 219Q981 187 992 298"/>
  <path stroke="#fff3bd" stroke-width="2.5" fill="none" d="M527 280Q546 222 618 213M908 243Q924 212 958 210"/>
  <path fill="${shade}" d="M686 218L679 203 722 198 728 206 722 217Z"/>
  <path fill="#170f1a" d="M681 206L720 202 723 209 684 213Z"/>
  <path stroke="${edge}" fill="none" d="M684 205L718 201M725 245L872 211"/>
  <path fill="${shade}" stroke="${sill}" d="M548 193L581 186 584 201 549 210Z"/>
  <path fill="#160f1e" d="M797 163L824 164 858 154 879 152 879 157 829 175 809 173Z"/>
  <path fill="url(#lacquer)" stroke="#2b1120" stroke-width="2.5" d="M834 152L839 134Q857 125 884 137L887 152 875 163 841 161Z"/>
  <path fill="#121120" d="M836 150L865 154 888 148 884 158 874 163 839 160Z"/>
  <path fill="#fff09c" d="M844 133Q877 125 886 141L864 135Z"/>
  <path fill="${sill}" d="M991 235L1008 261 987 278 982 254Z"/>
  <path fill="#ffefaa" d="M987 230L1000 238 1004 258 995 264Z"/>
  <path fill="#0b0e1d" d="M996 311L1010 299 1012 344 1027 354 987 368Z"/>
  <path fill="${hot}" d="M996 281L1011 271 1004 299 996 303Z"/>
  <path fill="#fff1ae" d="M924 180Q987 187 996 225L976 202 934 190Z"/>
  <!-- rear light housings, trunk and bumper -->
  <path fill="url(#back)" stroke="${sill}" stroke-width="3" d="M42 189L500 204 519 232 510 304 466 321 127 296 44 281Z"/>
  <path fill="url(#black)" stroke="#2b0b19" stroke-width="3" d="M49 203Q51 198 74 198L486 215Q504 215 509 230L502 291 472 304 73 275 51 260Z"/>
  <path fill="#050918" d="M202 218L308 223 315 291 191 283Z"/>
  <path fill="#352536" d="M54 202L498 218 489 229 87 207 52 214Z"/>
  ${heroLamp(89, 235, 31, 4)}${heroLamp(163, 239, 31, 4)}${heroLamp(356, 253, 36, 4)}${heroLamp(447, 258, 37, 4)}
  <path fill="url(#steel)" d="M235 225L274 227 255 240Z"/><path fill="#ab0b1a" d="M245 228L265 229 255 235Z"/>
  <path fill="${hot}" d="M44 183Q73 176 194 181L476 194 540 185 513 217 487 207 46 192Z"/>
  <path fill="${edge}" d="M42 185L103 179 482 193 542 185 490 197Z"/>
  <path fill="${sill}" d="M36 190L47 185 490 198 514 206 502 214 42 194Z"/>
  <path fill="${base}" d="M48 197L487 209 514 216 508 227 492 214Z"/>
  <path fill="url(#bumper)" stroke="#2a0f1e" stroke-width="2" d="M42 271L99 281 452 305 509 291 541 268 531 320 529 375 538 411 478 426 342 417 57 382 35 316Z"/>
  <path fill="${hot}" d="M42 273L170 289 454 307 511 292 529 283 492 310 442 314 69 283Z"/>
  <path fill="${shade}" d="M39 289L68 308 454 339 517 321 526 313 513 363 476 393 361 388 97 349Z"/>
  <path fill="${sill}" d="M39 298L64 320 457 350 522 323 518 350 472 382 77 351Z"/>
  <path fill="#060915" d="M40 323L76 336 460 373 523 344 522 377 472 411 66 370Z"/>
  <path fill="url(#mesh)" d="M59 332L438 370 482 367 457 393 83 363Z"/>
  <path fill="${base}" d="M42 327L68 343 121 351 104 355 61 352ZM389 363L458 365 521 337 512 348 461 376Z"/>
  <path fill="#ff7644" d="M413 365L461 366 490 355 461 370Z"/>
  <path fill="#111022" d="M36 363L54 352 70 360 75 375 167 384 198 364 322 373 354 398 458 405 536 374 549 411 477 435 152 401 64 389Z"/>
  <path fill="#070813" d="M47 363L123 381 449 415 545 396 555 419 468 439 69 392Z"/>
  <path fill="${base}" d="M43 372L97 384 456 421 543 403 530 409 455 426 72 383Z"/>
  <path fill="#383040" d="M178 387L201 372 205 404ZM251 377L267 379 270 414ZM306 383L322 382 333 419Z"/>
  <g transform="matrix(1 .076 -.05 1 190 293)">
    <path fill="#200e1c" d="M-10-6L142-6 127 67 2 62Z"/>
    <rect width="127" height="58" rx="5" fill="#0b0d18" stroke="#6f5152" stroke-width="2"/>
    <rect width="109" height="49" x="9" y="4" rx="3" fill="#f0d4ab"/>
    <g text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" fill="#162034">
    <text x="63" y="18" font-size="11" letter-spacing="3">湾岸  530</text>
    <text x="64" y="47" font-size="32" letter-spacing="1">08-86</text></g>
    <circle cx="18" cy="11" r="3" fill="#635956"/><circle cx="108" cy="11" r="3" fill="#635956"/>
  </g>
  ${[106, 150, 375, 425].map((x, i) => `<g transform="translate(${x} ${350 + x * 0.11}) scale(${i < 2 ? 0.88 : 1} 1)"><ellipse rx="24" ry="22" fill="#040612"/><ellipse rx="22" ry="20" fill="url(#steel)"/><ellipse rx="18" ry="16" fill="#060812"/><path d="M-17-2Q-14-16 8-13L-8-6Z" fill="#372635"/></g>`).join('')}
  <!-- raised aerofoil -->
  <path fill="${sill}" d="M97 176L151 160 281 158 440 173 471 185Z"/>
  <path fill="url(#black)" stroke="#110c1b" stroke-width="2" d="M100 174L139 160 123 111 150 112 182 165 163 176ZM363 185L404 175 398 126 427 125 447 178 430 186Z"/>
  <path fill="${base}" d="M132 118L143 116 168 166 155 165ZM408 130L421 124 435 174 419 175Z"/>
  <path fill="#090b18" stroke="#0d0b14" stroke-width="3" d="M35 96L83 88 522 103 554 122 494 137 45 115Z"/>
  <path fill="${hot}" d="M34 95L73 86 499 98 533 106 486 115Z"/>
  <path fill="${edge}" d="M29 94L77 86 524 100 488 104Z"/>
  <path fill="${shade}" d="M36 95L491 110 488 123 42 106Z"/>
  <path fill="#ff6243" d="M169 109L337 115 332 119 169 113Z"/>
  <path fill="url(#black)" stroke="#1d1020" stroke-width="3" d="M26 88L80 83 92 109 43 125 30 119ZM471 103L533 93 558 133 499 151 477 139Z"/>
  <path fill="${hot}" d="M28 89L80 81 90 91 51 93 34 104ZM473 103L537 92 548 107 505 116 485 137Z"/>
  <path fill="${base}" d="M479 108L537 96 555 128 491 143Z"/>
  <path fill="${edge}" d="M477 105L534 92 546 106 534 97Z"/>
  <path fill="#ffeaca" d="M507 114L516 112 510 126 501 128ZM519 111L528 109 522 123 513 125ZM531 108L540 106 534 120 525 122Z"/>
  </g></svg>`;
}
