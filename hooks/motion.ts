// Moves the still picture on the graphics card
import { clamp, cos, exp, floor, fract, abs, max, min, picture, scene, shader, sin, size, smoothstep, sqrt, time, vec2, vec4 } from 'claude-code/shader'

// Picture coordinates as in the SVG: two halves of 1000 x 900 units each, y points down.
const zufall = (a: number, b: number, c: number) => fract(sin(a * 12.9898 + b * 78.233 + c * 37.719) * 4375.5453)
const auf = (k: number, von: number, bis: number) => smoothstep(0, von, k) * (1 - smoothstep(bis, 1, k))
// Clear glass between the curtains and the bars
const glas = (x: number, y: number) => {
  const m = abs(x - 750)
  const k = clamp((y - 215) / 127, 0, 1)
  const oben = y > 168 && y < 342 && m > 11 && m < 86 + 48 * k * sqrt(k)
  const unten = y > 362 && y < 540 && m > 11 && m < 152 - (y - 362) * 0.045
  return oben || unten
}
const RASTER = true
const FLOCKE = [1.1, 1.5, 3.2]
const feuer = (x: number, y: number) => {
  // Shift whole characters so they stay legible
  const sp = floor(x / 6.25)
  const h = clamp((671 - (floor(y / 11) + 0.5) * 11) / 220, 0, 1)
  const rand = clamp(min(sp - 22, 59 - sp) / 4, 0, 1)
  const hoch = floor(h * 20 * (0.13 * sin(time * 1.7 + sp * 0.35) + 0.1 * sin(time * 2.6 - sp * 0.21 + 1)) + 0.5)
  const quer = floor(rand * h * (2 * sin(h * 5 + time * 1.9) + 1.1 * sin(h * 11 + time * 2.7 + 1)) + 0.5)
  const yy = y + hoch * 11
  return vec2(x + quer * 6.25, yy > 451 && yy < 671 ? yy : y)
}
const imFeuer = (x: number, y: number) => x > 143.75 && x < 368.75 && y > 451 && y < 671
const himmel = (x: number, y: number) => vec2(x, y)
const imHimmel = (x: number, y: number) => false
const bild = picture(p => {
  const s = max(size.x / 2000, size.y / 900)
  const y = 900 - p.point.y / s
  let r = 0
  let g = 0
  let b = 0
  let a = 0
  const lege = (cr: number, cg: number, cb: number, ca: number) => {
    r = cr * ca + r * (1 - ca)
    g = cg * ca + g * (1 - ca)
    b = cb * ca + b * (1 - ca)
    a = ca + a * (1 - ca)
  }
  if (p.point.x < size.x / 2) {
    const x = p.point.x / s
    let qx = x
    let qy = y
    let warp = 0
    const e = ((x - 371) / 128) * ((x - 371) / 128) + ((y - 746) / 74) * ((y - 746) / 74)
    if (imFeuer(x, y)) {
      const q = feuer(x, y)
      qx = q.x
      qy = q.y
      warp = 1
    } else if (e < 1 && y < 806) {
      // The cat breathes
      const atem = 0.5 - 0.5 * cos(time * 1.3)
      qy = 806 - (806 - y) / (1 + 0.05 * atem * (1 - smoothstep(0.7, 1, e)))
      warp = 1
    }
    if (warp > 0) {
      const c = scene.sample(vec2((qx * s) / size.x, ((900 - qy) * s) / size.y))
      r = c.r
      g = c.g
      b = c.b
      a = 1
    }
    for (let i = 0; i < 9; i++) {
      // Sparks
      const k = fract(time / (3.6 + 0.3 * i) + zufall(i, 1, 1))
      const fx = 195 + 120 * zufall(i, 2, 1) + 26 * k * sin(k * 6 + i)
      const fy = 632 - 185 * k
      const d = max(abs(x - fx), abs(y - fy) * 0.8)
      lege(1, 0.76, 0.3, (1 - smoothstep(1.2, 2.6, d)) * auf(k, 0.12, 0.6))
    }
    if (RASTER) {
      for (let i = 0; i < 3; i++) {
        // z z z
        const k = fract(time / 6 + i / 3)
        const w = 3.2 + i * 0.7
        const dx = x - (392 + 5 * i + 34 * k)
        const dy = y - (672 - 4 * i - 60 * k)
        const strich = abs(abs(dy) - w) < 0.9 || abs(dx + dy) < 1.3
        if (strich && abs(dx) < w && abs(dy) < w + 0.9) lege(0.68, 0.76, 1, 0.8 * auf(k, 0.25, 0.4))
      }
    }
    // Firelight on wall and floor, candles
    const puls = 0.5 + 0.3 * sin(time * 2.1) + 0.2 * sin(time * 3.3 + 1)
    const fern = ((x - 255) / 300) * ((x - 255) / 300) + ((y - 610) / 230) * ((y - 610) / 230)
    lege(1, 0.58, 0.2, 0.08 * puls * exp(-fern))
    const kerze = min((x - 62) * (x - 62) + (y - 226) * (y - 226), (x - 98) * (x - 98) + (y - 246) * (y - 246))
    lege(1, 0.72, 0.32, 0.2 * (0.5 + 0.5 * sin(time * 2.7 + floor(x / 80) * 2)) * exp(-kerze / 420))
  } else {
    const x = 1000 - (size.x - p.point.x) / s
    if (imHimmel(x, y)) {
      const q = himmel(x, y)
      const c = scene.sample(vec2((size.x - (1000 - q.x) * s) / size.x, ((900 - q.y) * s) / size.y))
      r = c.r
      g = c.g
      b = c.b
      a = 1
    }
    const anTasse = x > 648 && x < 726 && y > 493
    if (glas(x, y) && !anTasse) {
      for (const [i, weite, tempo, wind] of [[0, 40, 15, 2], [1, 54, 24, -3], [2, 80, 37, 4]] as const) {
        const u = (x + time * wind + 5 * sin(time * 0.5 + y * 0.02)) / weite
        const v = (y - time * tempo) / weite
        const cu = floor(u)
        const cv = floor(v)
        const dx = (u - cu - 0.2 - 0.6 * zufall(cu, cv, i)) * weite
        const dy = (v - cv - 0.2 - 0.6 * zufall(cu, cv, i + 5)) * weite
        const w = FLOCKE[i]!
        const stern = min(abs(dy), min(abs(0.87 * dx + 0.5 * dy), abs(0.87 * dx - 0.5 * dy)))
        const d = sqrt(dx * dx + dy * dy)
        const deck = RASTER && i > 1 ? (1 - smoothstep(0.5, 1.1, stern)) * (1 - smoothstep(w, w + 0.8, d)) : 1 - smoothstep(w - 0.5, w + 0.6, d)
        lege(0.93, 0.96, 1, deck * (0.62 + 0.16 * i))
      }
    }
    // Steam above the mug
    const k = (490 - y) / 95
    if (k > 0 && k < 1) {
      const d = (x - 684 - 8 * sin(y * 0.07 + time * 0.9) * k - 3 * sin(y * 0.13 + time * 1.4)) / (4 + 8 * k)
      lege(0.94, 0.96, 1, 0.3 * exp(-d * d) * auf(k, 0.15, 0.25))
    }
  }
  return vec4(r, g, b, a)
})

export default shader({ fps: 30, passes: [bild] })
