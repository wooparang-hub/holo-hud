// A holographic heads-up display: moving instrument panels down both sides,
// the middle left dark for the conversation.

const C = '#3fd8ff' // cyan
const A = '#ffb347' // amber, used sparingly

// Concentric rings with ticks, for the left panel.
function ticks(cx: number, cy: number, r: number, n: number, len: number): string {
  let d = ''
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const x1 = cx + Math.cos(a) * r
    const y1 = cy + Math.sin(a) * r
    const l = i % 5 === 0 ? len * 2 : len
    const x2 = cx + Math.cos(a) * (r - l)
    const y2 = cy + Math.sin(a) * (r - l)
    d += `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`
  }
  return d
}

// Rows of short bars that read as streaming data.
function dataRows(x: number, y: number, rows: number, seed: number): string {
  let out = ''
  let s = seed
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  for (let r = 0; r < rows; r++) {
    let cx = x
    const parts = 2 + Math.floor(rnd() * 4)
    for (let p = 0; p < parts; p++) {
      const w = 12 + Math.floor(rnd() * 46)
      const hot = rnd() < 0.08
      out += `<rect x="${cx}" y="${y + r * 14}" width="${w}" height="4" rx="1" fill="${hot ? A : C}" opacity="${hot ? 0.8 : (0.25 + rnd() * 0.4).toFixed(2)}"/>`
      cx += w + 6
    }
  }
  // The same rows again just below, so the scroll loops without a jump.
  return `${out}<g transform="translate(0 ${rows * 14})">${out}</g>`
}

// Equalizer bars.
function bars(x: number, y: number, n: number): string {
  let out = ''
  for (let i = 0; i < n; i++) {
    const h = 30 + ((i * 37) % 70)
    out += `<rect class="bar b${i % 6}" x="${x + i * 22}" y="${y - h}" width="14" height="${h}" fill="${C}" opacity="0.55"/>`
  }
  return out
}

// One wave period, drawn twice so it can slide forever.
function wave(x: number, y: number, w: number): string {
  let d = `M${x} ${y}`
  for (let i = 0; i <= 120; i++) {
    const t = i / 120
    const v =
      Math.sin(t * Math.PI * 4) * 16 + Math.sin(t * Math.PI * 10) * 6 + Math.sin(t * Math.PI * 22) * 3
    d += `L${(x + t * w).toFixed(1)} ${(y + v).toFixed(1)}`
  }
  return d
}

function hexes(x0: number, y0: number, cols: number, rows: number, r: number): string {
  let d = ''
  const w = r * Math.sqrt(3)
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const cx = x0 + i * w + (j % 2 ? w / 2 : 0)
      const cy = y0 + j * r * 1.5
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI / 3) * k + Math.PI / 6
        d += `${k === 0 ? 'M' : 'L'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`
      }
      d += 'Z'
    }
  }
  return d
}

const LEFT = `<svg x="0" y="0" width="28%" height="100%" viewBox="0 0 400 1000" preserveAspectRatio="xMinYMid meet">
<path d="${hexes(20, 40, 9, 6, 22)}" fill="none" stroke="${C}" stroke-opacity="0.07"/>
<!-- frame -->
<path d="M24 60 L24 24 L120 24 M24 940 L24 976 L120 976 M376 24 L300 24" fill="none" stroke="${C}" stroke-opacity="0.5" stroke-width="2"/>
<rect x="40" y="40" width="70" height="6" fill="${A}" opacity="0.8"/>
<!-- ring cluster -->
<g>
<circle cx="200" cy="290" r="150" fill="url(#core)" opacity="0.5"/>
<circle class="spin s60" cx="200" cy="290" r="148" fill="none" stroke="${C}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="4 10"/>
<path class="spin s90r" d="${ticks(200, 290, 132, 60, 7)}" stroke="${C}" stroke-opacity="0.6" stroke-width="1.5"/>
<circle class="spin s25" cx="200" cy="290" r="110" fill="none" stroke="${C}" stroke-opacity="0.8" stroke-width="5" stroke-dasharray="120 40 30 40 200 60"/>
<circle class="spin s40r" cx="200" cy="290" r="90" fill="none" stroke="${A}" stroke-opacity="0.7" stroke-width="3" stroke-dasharray="60 160"/>
<circle class="spin s18" cx="200" cy="290" r="72" fill="none" stroke="${C}" stroke-opacity="0.5" stroke-width="10" stroke-dasharray="2 6"/>
<circle cx="200" cy="290" r="54" fill="none" stroke="${C}" stroke-opacity="0.9" stroke-width="2"/>
<circle class="pulse" cx="200" cy="290" r="38" fill="${C}" opacity="0.35"/>
<circle cx="200" cy="290" r="16" fill="#e8fbff" opacity="0.85"/>
</g>
<!-- equalizer -->
<path d="M40 640 L360 640" stroke="${C}" stroke-opacity="0.4"/>
<g>${bars(46, 636, 14)}</g>
<rect x="40" y="652" width="120" height="4" fill="${C}" opacity="0.5"/>
<rect x="170" y="652" width="40" height="4" fill="${A}" opacity="0.7"/>
<!-- streaming data -->
<g clip-path="url(#clipL)">
<g class="scroll">${dataRows(40, 700, 17, 7)}</g>
</g>
<path d="M40 692 L360 692 M40 930 L360 930" stroke="${C}" stroke-opacity="0.3"/>
</svg>`

const RIGHT = `<svg x="72%" y="0" width="28%" height="100%" viewBox="0 0 400 1000" preserveAspectRatio="xMaxYMid meet">
<path d="${hexes(30, 640, 9, 5, 22)}" fill="none" stroke="${C}" stroke-opacity="0.06"/>
<path d="M376 60 L376 24 L280 24 M376 940 L376 976 L280 976 M24 976 L100 976" fill="none" stroke="${C}" stroke-opacity="0.5" stroke-width="2"/>
<rect x="290" y="40" width="70" height="6" fill="${C}" opacity="0.7"/>
<!-- radar -->
<g>
<circle cx="200" cy="270" r="140" fill="url(#core)" opacity="0.35"/>
<circle cx="200" cy="270" r="140" fill="none" stroke="${C}" stroke-opacity="0.6" stroke-width="2"/>
<circle cx="200" cy="270" r="100" fill="none" stroke="${C}" stroke-opacity="0.3"/>
<circle cx="200" cy="270" r="60" fill="none" stroke="${C}" stroke-opacity="0.3"/>
<path d="M60 270 L340 270 M200 130 L200 410" stroke="${C}" stroke-opacity="0.25"/>
<path class="spin s60r" d="${ticks(200, 270, 152, 72, 6)}" stroke="${C}" stroke-opacity="0.45"/>
<g class="sweep">
<path d="M200 270 L340 270 A140 140 0 0 0 299 171 Z" fill="url(#sweep)"/>
<path d="M200 270 L340 270" stroke="#e8fbff" stroke-opacity="0.9" stroke-width="2"/>
</g>
<circle class="blip k0" cx="262" cy="214" r="5" fill="${A}"/>
<circle class="blip k1" cx="150" cy="330" r="4" fill="${C}"/>
<circle class="blip k2" cx="236" cy="352" r="4" fill="${C}"/>
<circle class="blip k3" cx="128" cy="210" r="3" fill="${C}"/>
</g>
<!-- waveform -->
<rect x="30" y="480" width="340" height="90" fill="none" stroke="${C}" stroke-opacity="0.3"/>
<g clip-path="url(#clipW)">
<g class="slide">
<path d="${wave(30, 525, 340)}${wave(370, 525, 340).replace('M', 'L')}" fill="none" stroke="${C}" stroke-width="2" stroke-opacity="0.85"/>
</g>
</g>
<!-- gauges -->
<g fill="none" stroke-width="6">
<circle cx="90" cy="660" r="40" stroke="${C}" stroke-opacity="0.15"/>
<circle class="g g0" cx="90" cy="660" r="40" stroke="${C}" stroke-dasharray="251" stroke-dashoffset="80"/>
<circle cx="200" cy="660" r="40" stroke="${C}" stroke-opacity="0.15"/>
<circle class="g g1" cx="200" cy="660" r="40" stroke="${A}" stroke-dasharray="251" stroke-dashoffset="140"/>
<circle cx="310" cy="660" r="40" stroke="${C}" stroke-opacity="0.15"/>
<circle class="g g2" cx="310" cy="660" r="40" stroke="${C}" stroke-dasharray="251" stroke-dashoffset="50"/>
</g>
<!-- readouts -->
<g clip-path="url(#clipR)">
<g class="scroll2">${dataRows(30, 740, 16, 31)}</g>
</g>
<path d="M30 730 L370 730 M30 930 L370 930" stroke="${C}" stroke-opacity="0.3"/>
</svg>`

export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
<defs>
<radialGradient id="bg" cx="0.5" cy="0.5" r="0.75">
<stop offset="0" stop-color="#06121f"/>
<stop offset="1" stop-color="#010409"/>
</radialGradient>
<radialGradient id="core" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="${C}" stop-opacity="0.35"/>
<stop offset="1" stop-color="${C}" stop-opacity="0"/>
</radialGradient>
<linearGradient id="sweep" x1="1" y1="1" x2="0.6" y2="0">
<stop offset="0" stop-color="${C}" stop-opacity="0.45"/>
<stop offset="1" stop-color="${C}" stop-opacity="0"/>
</linearGradient>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
<path d="M40 0 L0 0 L0 40" fill="none" stroke="${C}" stroke-opacity="0.05"/>
</pattern>
<clipPath id="clipL"><rect x="40" y="694" width="320" height="234"/></clipPath>
<clipPath id="clipR"><rect x="30" y="732" width="340" height="196"/></clipPath>
<clipPath id="clipW"><rect x="30" y="480" width="340" height="90"/></clipPath>
</defs>
<style>
.spin{transform-box:fill-box;transform-origin:center}
.s18{animation:cw 18s linear infinite}
.s25{animation:cw 25s linear infinite}
.s60{animation:cw 60s linear infinite}
.s40r{animation:ccw 40s linear infinite}
.s60r{animation:ccw 60s linear infinite}
.s90r{animation:ccw 90s linear infinite}
@keyframes cw{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes ccw{from{transform:rotate(0deg)}to{transform:rotate(-360deg)}}
.sweep{transform-box:view-box;transform-origin:200px 270px;animation:cw 6s linear infinite}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 4s ease-in-out infinite alternate}
@keyframes pulse{from{transform:scale(0.85);opacity:0.25}to{transform:scale(1.1);opacity:0.45}}
.bar{transform-box:fill-box;transform-origin:50% 100%;animation:eq 2.6s ease-in-out infinite alternate}
.b1{animation-delay:-0.4s}.b2{animation-delay:-0.9s}.b3{animation-delay:-1.3s}.b4{animation-delay:-1.8s}.b5{animation-delay:-2.2s}
@keyframes eq{from{transform:scaleY(0.35)}to{transform:scaleY(1)}}
.scroll{animation:up 24s linear infinite}
.scroll2{animation:up2 20s linear infinite}
@keyframes up{from{transform:translateY(0)}to{transform:translateY(-238px)}}
@keyframes up2{from{transform:translateY(0)}to{transform:translateY(-224px)}}
.slide{animation:slide 8s linear infinite}
@keyframes slide{from{transform:translateX(0)}to{transform:translateX(-340px)}}
.blip{opacity:0.5;animation:blip 6s ease-in-out infinite}
.k1{animation-delay:-1.5s}.k2{animation-delay:-3s}.k3{animation-delay:-4.5s}
@keyframes blip{0%{opacity:0.2}20%{opacity:0.95}100%{opacity:0.2}}
.g{transform-box:fill-box;transform-origin:center;transform:rotate(-90deg);animation:gauge 9s ease-in-out infinite alternate}
.g1{animation-duration:13s}.g2{animation-duration:7s}
@keyframes gauge{from{stroke-dashoffset:200}to{stroke-dashoffset:40}}
</style>
<rect width="100%" height="100%" fill="url(#bg)"/>
<rect width="100%" height="100%" fill="url(#grid)"/>
${LEFT}
${RIGHT}
</svg>`
