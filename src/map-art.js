// Original schematic artwork, drawn in a 1000 × 440 design space.
const island = 'M-100,-80 L1050,-80 L1065,77 Q1019,95 984,133 Q966,151 974,174 Q968,194 940,219 Q915,242 892,242 L845,255 Q812,261 795,283 Q772,310 744,309 Q727,309 704,328 Q677,348 644,342 Q623,338 608,355 Q592,369 566,365 Q552,358 537,378 Q517,389 499,378 Q474,372 452,390 Q421,405 392,391 Q370,375 354,385 L315,412 Q283,428 259,421 Q235,409 216,417 L168,451 L-100,502 Z'
const parks = [
  'M-25,31 Q28,16 67,42 T144,56 Q166,78 150,109 Q127,137 99,125 Q64,108 37,134 Q2,140 -24,111 Z',
  'M105,154 Q123,124 155,144 Q192,165 186,198 Q159,221 128,208 Q97,197 105,154 Z',
  'M230,59 Q277,16 330,38 Q372,47 402,68 Q435,85 419,124 Q408,146 373,147 T337,179 Q307,202 274,175 Q253,152 237,140 Q212,107 230,59 Z',
  'M418,-12 Q492,3 504,22 Q530,60 496,84 Q472,100 449,83 Q434,70 412,64 Q387,42 418,-12 Z',
  'M527,124 Q538,104 568,105 Q593,112 596,133 Q592,153 573,161 Q542,169 527,151 Z',
  'M686,30 Q737,11 771,34 Q798,62 777,95 Q750,115 724,98 Q694,97 683,74 Q665,54 686,30 Z',
  'M818,181 Q839,146 876,153 Q906,160 911,186 Q916,209 885,229 Q851,247 823,228 Q798,214 818,181 Z',
  'M-16,302 Q56,273 103,306 Q112,331 92,359 Q62,391 -16,360 Z',
  'M224,297 Q250,268 274,280 Q292,293 282,320 Q268,346 230,333 Q212,326 224,297 Z',
  'M395,175 Q414,161 435,181 Q452,197 446,219 Q428,240 405,226 Q385,208 395,175 Z',
  'M628,261 Q645,239 674,242 Q706,251 690,276 Q671,295 646,284 Z',
  'M29,455 Q97,414 128,420 Q160,423 171,441 L123,490 L20,488 Z',
]
const reservoirs = [
  'M287,90 Q270,89 270,102 Q279,112 277,125 Q281,137 300,132 Q316,131 319,144 Q322,152 335,145 Q337,137 322,129 Q311,119 312,109 Q310,97 302,100 Q291,105 287,90 Z',
  'M344,146 Q356,123 383,125 Q396,132 376,143 Q371,160 361,164 Q349,166 344,146 Z',
  'M565,129 Q583,123 587,136 Q584,148 577,149 Q566,142 565,129 Z',
]
const roads = [
  'M-28,228 Q44,245 105,224 T225,218 Q294,232 328,221 T460,227 Q521,241 566,213 Q608,188 667,197 T797,185 Q899,146 1011,156',
  'M-10,169 Q64,172 116,152 T216,118 Q267,101 328,102 Q393,91 454,105 T580,86 Q663,58 738,86 Q799,112 858,104 T1000,95',
  'M-10,313 Q70,286 151,284 T282,267 Q324,257 385,268 Q451,285 526,253 T672,231 Q734,227 761,217 T929,204',
  'M48,-21 Q46,50 71,91 Q104,145 97,201 T131,301 Q148,342 136,398',
  'M176,-22 Q145,44 177,95 Q204,129 197,174 T183,249 Q187,291 172,328 T169,434',
  'M229,-17 Q201,48 220,91 T230,179 Q218,219 256,247 Q277,265 297,300 T313,429',
  'M453,-14 Q464,47 436,92 Q414,138 455,173 T497,240 Q515,276 496,309 T490,374',
  'M563,-16 Q541,34 553,65 T550,142 Q533,187 566,218 Q587,241 578,275 T617,356',
  'M639,-17 Q614,29 626,74 Q648,115 625,151 Q611,183 623,210 T626,275 Q626,312 663,343',
  'M816,-13 Q800,30 815,61 Q831,95 801,128 T770,213 Q752,260 773,300',
  'M904,-12 Q870,34 883,75 T869,168 Q859,211 884,246',
  'M8,387 Q76,365 111,374 Q176,360 210,351 Q252,338 290,349 Q329,353 363,331 Q403,311 445,322 Q481,329 536,296 Q568,279 604,292 T692,292 Q734,273 749,247 T876,215',
  'M-18,54 Q62,40 114,65 T201,67 Q233,51 271,63 Q335,83 366,58 Q427,31 490,62 T594,40 Q630,22 685,44 Q739,63 812,45 T967,48',
  'M390,-13 Q380,39 393,63 Q414,114 382,144 Q364,175 385,220 Q400,253 374,276 Q341,313 369,395',
  'M713,-13 Q673,45 705,106 Q731,153 701,206 T716,263 Q745,288 735,324',
]
const mainRoads = [
  'M-20,239 Q56,237 117,219 Q173,200 222,211 Q270,223 310,215 Q357,194 397,201 Q442,207 482,219 Q521,225 556,202 Q611,171 681,176 Q757,180 813,153 T1000,122',
  'M-16,290 Q69,261 109,279 Q158,297 206,275 Q264,255 306,273 Q359,303 396,290 Q461,257 500,266 T611,259 Q648,241 704,252 Q752,259 786,242 T929,220',
  'M253,-13 Q229,39 245,79 Q258,114 242,147 Q226,183 248,213 Q272,245 300,254 Q336,268 347,300 Q350,338 394,363 L424,394',
  'M513,-17 Q487,62 510,99 Q533,136 504,170 Q479,205 508,242 Q531,276 533,311 T561,367',
  'M743,-12 Q763,39 740,76 Q718,118 737,156 T749,216 Q741,251 704,281 Q675,299 671,342',
  'M8,367 Q102,344 156,343 Q219,346 268,318 Q310,296 376,311 Q417,319 456,301 Q497,282 535,283 Q575,293 603,319 Q636,346 666,332 T750,299',
]
const neighborhoods = [
  [41, 193, 'Bukit Batok'], [220, 245, 'Clementi'], [331, 156, 'Central Catchment'],
  [454, 270, 'River Valley'], [334, 329, 'Queenstown'], [514, 340, 'Tiong Bahru'],
  [554, 190, 'Novena'], [672, 134, 'Serangoon'], [670, 230, 'Kallang'],
  [823, 110, 'Bedok'], [789, 230, 'Joo Chiat'], [616, 401, 'Keppel Harbour'],
  [827, 342, 'Singapore Strait'], [473, 112, 'Thomson'], [589, 52, 'Bishan'],
  [151, 103, 'Bukit Timah'], [189, 375, 'West Coast'], [920, 89, 'Tampines'],
]

function drawPaths(ctx, paths, { fill, stroke, width } = {}) {
  for (const path of paths) {
    const shape = new Path2D(path)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill(shape)
    }
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = width
      ctx.stroke(shape)
    }
  }
}

function drawDistricts(ctx) {
  const districts = [
    [30, 70, 172, 248, -0.24], [202, 198, 164, 190, 0.28],
    [420, 90, 183, 303, -0.19], [555, 42, 174, 306, 0.23],
    [690, 64, 198, 245, -0.32], [825, 35, 184, 208, 0.3],
    [57, 279, 215, 151, -0.11], [307, 253, 169, 142, 0.27],
  ]
  ctx.strokeStyle = '#f9f6ec'
  ctx.lineWidth = 1.6

  districts.forEach(([x, y, width, height, rotation], district) => {
    ctx.save()
    ctx.translate(x + width / 2, y + height / 2)
    ctx.rotate(rotation)
    ctx.translate(-width / 2, -height / 2)
    ctx.beginPath()
    for (let offset = 0; offset < width; offset += 16) {
      ctx.moveTo(offset, (district * 11 + offset * 3) % 41)
      ctx.lineTo(offset + 6, height - offset % 31)
    }
    for (let offset = 0; offset < height; offset += 14) {
      ctx.moveTo((district * 9 + offset * 3) % 38, offset)
      ctx.lineTo(width - offset % 28, offset + 5)
    }
    ctx.stroke()
    ctx.restore()
  })
}

export function drawSingapore(ctx, compact, labelAspect) {
  ctx.fillStyle = '#dde9e7'
  ctx.fillRect(-1500, -1000, 4000, 3000)
  drawPaths(ctx, ['M459,430 Q486,400 515,411 Q539,418 553,435 L545,467 L465,481 Z', 'M347,453 Q364,418 397,425 Q422,431 429,449 Q414,468 388,467 Z', 'M675,447 Q707,412 747,423 Q773,436 771,454 Z'], { fill: '#e9e8d8', stroke: '#d0ded7', width: 2 })
  drawPaths(ctx, [island], { fill: '#eae7d8', stroke: '#cbdad1', width: 2 })
  ctx.save()
  ctx.clip(new Path2D(island))
  drawDistricts(ctx)
  drawPaths(ctx, parks, { fill: '#dce4cd', stroke: '#e4e9d8', width: 2 })
  drawPaths(ctx, roads, { stroke: '#fcfaf1', width: 3.6 })
  drawPaths(ctx, mainRoads, { stroke: '#ddd4b9', width: 6 })
  drawPaths(ctx, mainRoads, { stroke: '#fff7df', width: 4.4 })
  drawPaths(ctx, reservoirs, { fill: '#c9dedc' })
  drawPaths(ctx, ['M415,276 Q431,272 445,285 T478,291 Q494,283 507,302 Q518,318 540,312 Q557,307 567,319 T607,354'], { stroke: '#d0e2e1', width: 6 })
  ctx.restore()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [index, [x, y, label]] of neighborhoods.entries()) {
    if (compact && index % 2) continue
    const water = label === 'Singapore Strait' || label === 'Keppel Harbour'
    const size = compact || water ? 14 : 12
    ctx.font = water ? 'italic 14px Georgia' : '500 ' + size + 'px Jost Variable, sans-serif'
    ctx.fillStyle = water ? '#58797a' : '#5d6558'
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(labelAspect, 1)
    ctx.fillText(label, 0, 0)
    ctx.restore()
  }
}

export function drawGrid(ctx) {
  ctx.fillStyle = '#eae8dd'
  ctx.fillRect(-1500, -1000, 4000, 3000)
  ctx.strokeStyle = '#d9d7cb'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let offset = -1500; offset < 2500; offset += 75) {
    ctx.moveTo(offset, -1000)
    ctx.lineTo(offset, 2000)
    ctx.moveTo(-1500, offset)
    ctx.lineTo(2500, offset)
  }
  ctx.stroke()
}
