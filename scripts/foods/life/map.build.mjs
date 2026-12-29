// Build src/foods/life/apple/map.json.
//
//   node scripts/foods/life/map.build.mjs <inputs dir> [farm page text dir]
//
// <inputs dir> holds (none of these is kept in the repository):
//   apples.tsv              apple rows of qs.census2022.txt.gz (see map.filter.py)
//   counties-albers-10m.json  https://cdn.jsdelivr.net/npm/us-atlas@3/counties-albers-10m.json
//   gaz/2024_Gaz_place_national.txt and gaz/2024_Gaz_cousubs_national.txt
//     (unzipped from https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/)
// With a farm page text dir (<key>.txt per farm), every farm quote is checked against its page.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { geoAlbersUsa } from 'd3-geo'
import { feature } from 'topojson-client'

const [dir, pages] = process.argv.slice(2)
const here = path.dirname(fileURLToPath(import.meta.url))
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8')

// ---- census rows ----
const tsv = read('apples.tsv').split('\n').filter(Boolean)
const head = tsv[0].trim().split('\t')
const rows = tsv.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v.trim()])))
const num = (v) => (/^[\d,]+$/.test(v) ? Number(v.replace(/,/g, '')) : null)
const pick = (short, level) => rows.filter((r) => r.SHORT_DESC === short && r.DOMAIN_DESC === 'TOTAL' && r.AGG_LEVEL_DESC === level)
const BOTH = 'APPLES - ACRES BEARING & NON-BEARING'
const nat = (s) => num(pick(s, 'NATIONAL')[0].VALUE)
const national = {
  acres: nat(BOTH), bearing: nat('APPLES - ACRES BEARING'), nonbearing: nat('APPLES - ACRES NON-BEARING'),
  operations: nat('APPLES - OPERATIONS WITH AREA BEARING & NON-BEARING'), acres2017: 381718,
}

// ---- geometry: simplify the shared arcs once, so borders still meet ----
const topo = JSON.parse(read('counties-albers-10m.json'))
const { scale: [sx, sy], translate: [tx, ty] } = topo.transform
function simplify(pts, tol) {
  if (pts.length < 3) return pts
  const keep = new Uint8Array(pts.length)
  keep[0] = keep[pts.length - 1] = 1
  const stack = [[0, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()
    const [ax, ay] = pts[a], dx = pts[b][0] - ax, dy = pts[b][1] - ay, len = Math.hypot(dx, dy)
    let best = tol, at = -1
    for (let i = a + 1; i < b; i++) {
      const px = pts[i][0] - ax, py = pts[i][1] - ay
      const d = len ? Math.abs(px * dy - py * dx) / len : Math.hypot(px, py)
      if (d > best) { best = d; at = i }
    }
    if (at > 0) { keep[at] = 1; stack.push([a, at], [at, b]) }
  }
  return pts.filter((_, i) => keep[i])
}
const decoded = topo.arcs.map((arc) => {
  let x = 0, y = 0
  return arc.map(([dx, dy]) => { x += dx; y += dy; return [x * sx + tx, y * sy + ty] })
})
function shapes(object, tol) {
  const arcs = decoded.map((a) => simplify(a, tol))
  return feature({ type: 'Topology', arcs, objects: { o: object } }, object).features
}
// Compact path: whole tenths, relative line commands.
function d(geometry) {
  const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  const fmt = (n) => String(n / 10).replace(/^(-?)0\./, '$1.')
  let out = ''
  for (const poly of polys) for (const ring of poly) {
    const pts = ring.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)])
    let [px, py] = pts[0]
    const steps = []
    for (const [x, y] of pts.slice(1, -1)) {
      if (x === px && y === py) continue
      steps.push(fmt(x - px), fmt(y - py)); px = x; py = y
    }
    if (steps.length < 4) continue
    out += `M${fmt(pts[0][0])} ${fmt(pts[0][1])}l${steps.join(' ').replace(/ -/g, '-')}z`
  }
  return out
}

// ---- states ----
const stateRows = new Map(pick(BOTH, 'STATE').map((r) => [r.STATE_FIPS_CODE, r]))
const states = shapes(topo.objects.states, 0.6).map((f) => {
  const r = stateRows.get(f.id)
  const acres = r ? num(r.VALUE) : null
  return { fips: f.id, name: f.properties.name, acres, ...(r && acres === null ? { withheld: true } : {}), d: d(f.geometry) }
}).sort((a, b) => (b.acres ?? -1) - (a.acres ?? -1))

// ---- counties with any apple row ----
const countyRows = new Map(pick(BOTH, 'COUNTY').map((r) => [r.STATE_FIPS_CODE + r.COUNTY_CODE, r]))
const counties = shapes(topo.objects.counties, 0.7).filter((f) => countyRows.has(f.id)).map((f) => {
  const r = countyRows.get(f.id)
  const path = d(f.geometry) || d(shapes(topo.objects.counties, 0).find((g) => g.id === f.id).geometry)
  return { fips: f.id, name: f.properties.name, state: r.STATE_FIPS_CODE, acres: num(r.VALUE), d: path }
}).sort((a, b) => (b.acres ?? -1) - (a.acres ?? -1))
const unmatched = [...countyRows.keys()].filter((k) => !counties.some((c) => c.fips === k))

// ---- farms: town coordinates from the Census Gazetteer ----
function gazetteer(file) {
  const lines = read(file).split('\n')
  const h = lines[0].split('\t').map((s) => s.trim())
  return lines.slice(1).filter(Boolean).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [h[i], v.trim()])))
}
const places = gazetteer('gaz/2024_Gaz_place_national.txt')
const subs = gazetteer('gaz/2024_Gaz_cousubs_national.txt')
function locate(town, st) {
  const re = new RegExp(`^${town}( (city|town|village|borough|CDP|municipality)( \\(balance\\))?)?$`)
  const hit = places.find((p) => p.USPS === st && re.test(p.NAME)) || subs.find((p) => p.USPS === st && re.test(p.NAME))
  if (!hit) throw new Error(`no gazetteer entry for ${town}, ${st}`)
  return [Number(hit.INTPTLAT), Number(hit.INTPTLONG)]
}
const project = geoAlbersUsa().scale(1300).translate([487.5, 305]) // the projection of the atlas file
const farmList = JSON.parse(fs.readFileSync(path.join(here, 'map.farms.json'), 'utf8'))
const squash = (s) => s.replace(/\s+/g, ' ')
const sources = {}
const farms = farmList.map((f) => {
  if (pages) {
    const text = fs.readFileSync(path.join(pages, `${f.key}.txt`), 'utf8')
    if (!squash(text).includes(squash(f.quote))) throw new Error(`quote not on page: ${f.key}`)
  }
  const [lat, lon] = locate(f.town, f.state)
  const [x, y] = project([lon, lat]).map((v) => Math.round(v * 10) / 10)
  const id = `m-farm-${f.key}`
  sources[id] = { label: `${f.name}, own website`, href: f.href, type: 'company', year: 2026, read: 'PART', quote: f.quote }
  return { name: f.name, town: f.town, state: f.state, lat, lon, x, y, note: f.note, src: [id] }
})

// ---- words ----
const AG = 'https://www.nass.usda.gov/sites/default/files/publications/agcensus/2022/Full_Report/Volume_1,_Chapter_1_US'
Object.assign(sources, {
  'm-census': { label: 'USDA National Agricultural Statistics Service 2024, 2022 Census of Agriculture, Quick Stats bulk file qs.census2022', href: 'https://www.nass.usda.gov/datasets', type: 'dataset', year: 2024, read: 'PART', quote: 'APPLES - ACRES BEARING & NON-BEARING' },
  'm-report': { label: 'USDA National Agricultural Statistics Service 2024, 2022 Census of Agriculture, United States summary (introduction and Table 37)', href: `${AG}/usv1.txt`, type: 'agency', year: 2024, read: 'PART', quote: 'Withheld to avoid disclosing data for individual farms.' },
  'm-appx': { label: 'USDA National Agricultural Statistics Service 2024, 2022 Census of Agriculture, Appendix B, definitions', href: `${AG}/usappxb.pdf`, type: 'agency', year: 2024, read: 'PART', quote: 'Respondents also reported bearing age acres and nonbearing age acres by individual fruit' },
  'm-atlas': { label: 'M. Bostock, us-atlas 3 (ISC licence), from US Census Bureau 2017 cartographic boundaries', href: 'https://github.com/topojson/us-atlas', type: 'dataset', year: 2019, read: 'PART', quote: 'This repository provides a convenient redistribution of the' },
  'm-gaz': { label: 'US Census Bureau 2024, Gazetteer files: places and county subdivisions', href: 'https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html', type: 'dataset', year: 2024, read: 'PART', quote: 'INTPTLAT' },
})

const n = (v) => v.toLocaleString('en-US')
const top = states.filter((s) => s.acres).slice(0, 5)
const topShare = Math.round((100 * top.reduce((a, s) => a + s.acres, 0)) / national.acres)
const withheldC = counties.filter((c) => c.acres === null).length
const withheldS = states.filter((s) => s.withheld).map((s) => s.name)
const topC = counties.filter((c) => c.acres).slice(0, 5)
const stateName = Object.fromEntries(states.map((s) => [s.fips, s.name]))
const card = (id, title, line, more, facts, src, links) => ({ id, title, line, more, facts, src, links })
const fact = (k, v, ...src) => ({ k, v, src })

const out = {
  id: 'map',
  title: 'Where apples grow',
  line: `${top[0].name} has more apple acres than any other state, by a wide margin.`,
  year: 2022,
  viewBox: '0 0 975 610',
  credit: 'Outlines: us-atlas (ISC, Internet Systems Consortium, open licence), from US Census Bureau boundaries. Acres: USDA Census of Agriculture 2022.',
  national,
  cards: [
    card('m-states', 'The big apple states',
      `Five states hold about ${topShare}% of United States apple acres.`,
      [
        `${top[0].name} leads with ${n(top[0].acres)} acres. Next come ${top.slice(1).map((s) => s.name).join(', ')}.`,
        `The whole country had ${n(national.acres)} acres of apple trees in 2022, up from ${n(national.acres2017)} in 2017.`,
      ],
      [
        ...top.map((s) => fact(`${s.name}, 2022`, `${n(s.acres)} acres`, 'm-census')),
        fact('United States, 2022', `${n(national.acres)} acres on ${n(national.operations)} farms`, 'm-census', 'm-report'),
        fact('United States, 2017', `${n(national.acres2017)} acres`, 'm-report'),
      ],
      ['m-census', 'm-report'], ['m-acres', 'm-counties']),
    card('m-counties', 'County by county',
      `${topC[0].name} County, ${stateName[topC[0].state]}, has the most apple acres of any county with a published figure.`,
      [
        'Apple growing is patchy. Many counties have a few acres, and a handful have thousands.',
        `${n(withheldC)} of ${n(counties.length)} counties with apples have their acres withheld. They are marked as unknown, not as zero.`,
      ],
      topC.map((c) => fact(`${c.name} County, ${stateName[c.state]}`, `${n(c.acres)} acres`, 'm-census')),
      ['m-census'], ['m-acres', 'm-states']),
    card('m-acres', 'What the acres count',
      'The map counts land under apple trees, both old enough to fruit and still growing up.',
      [
        'Bearing acres hold trees old enough to fruit. The rest, called nonbearing, hold young trees that are not there yet. The map adds the two.',
        'The Census of Agriculture is the count the United States Department of Agriculture (USDA) takes of farms every five years.',
        'When a figure could reveal one farm\'s business, it is withheld and printed as (D).',
      ],
      [
        fact('Bearing, 2022', `${n(national.bearing)} acres`, 'm-census', 'm-report'),
        fact('Nonbearing, 2022', `${n(national.nonbearing)} acres`, 'm-census', 'm-report'),
      ],
      ['m-report', 'm-appx'], []),
    card('m-dots', 'The orchard dots',
      `${farms.length} orchards that name themselves as apple growers. They are examples, not a ranking.`,
      [
        'Each dot comes from the orchard\'s own website. It sits at the middle of the town the site gives, not on the farm gate.',
        'The Census does not name farms, so these dots cannot show the biggest ones. Many thousands of orchards are not shown.',
      ],
      [fact('Orchards shown', `${farms.length} of ${n(national.operations)} apple farms counted`, 'm-census')],
      ['m-census', 'm-gaz'], ['m-counties']),
  ],
  terms: {
    'Census of Agriculture': 'A count of United States farms and what they grow, taken by the Department of Agriculture every five years.',
    'bearing': 'Old enough to give fruit.',
    'nonbearing': 'Planted, but still too young to give a crop.',
    'withheld': 'Collected but not published, so that no single farm can be worked out from the number.',
  },
  states,
  counties,
  farms,
  sources,
  unknown: [
    `Apple acres for ${n(withheldC)} counties are withheld by the Census${withheldS.length ? `, as are the totals for ${withheldS.join(', ')}` : ''}.`,
    'No public source we used lists every orchard or ranks them by size. The dots are a small set of self-named examples.',
    `Published county figures add to ${n(counties.reduce((a, c) => a + (c.acres || 0), 0))} of the ${n(national.acres)} national acres; the rest sits in withheld counties or places the outlines do not show.`,
    'Acres are not the same as apples picked: yield per acre differs by place and by how close the trees are planted.',
    'The 2022 count is the newest Census used here; orchards planted or pulled out since then are not shown.',
  ],
  ledger: [
    { kind: 'datasets', status: 'read', note: 'https://www.nass.usda.gov/datasets (qs.census2022, apple rows); https://github.com/topojson/us-atlas; Census Gazetteer 2024' },
    { kind: 'regulator', status: 'read', note: `${AG}/usv1.txt and usappxb.pdf (parts: symbols, Table 37, definitions)` },
    { kind: 'company pages', status: 'read', note: 'Home or orchard pages of the 20 orchards shown' },
    { kind: 'company pages', status: 'found, not opened', note: 'Some orchard sites refuse AI readers in robots.txt or refuse automated requests; they were left out' },
    { kind: 'papers', status: 'not searched', note: 'Why apple growing clusters where it does (climate, winter chill)' },
    { kind: 'extension', status: 'not searched', note: 'State orchard surveys and grower directories' },
    { kind: 'trade press', status: 'not searched', note: 'Largest-grower lists' },
  ],
}

const file = path.join(here, '../../../src/foods/life/apple/map.json')
const json = JSON.stringify(out)
fs.writeFileSync(file, json + '\n')
console.log({
  bytes: json.length, states: states.length, counties: counties.length, withheldCounties: withheldC, withheldStates: withheldS,
  farms: farms.length, unmatched, emptyPaths: counties.filter((c) => !c.d).length, national,
  top: top.map((s) => [s.name, s.acres]), topCounties: topC.map((c) => [c.name, stateName[c.state], c.acres]),
  countySum: counties.reduce((a, c) => a + (c.acres || 0), 0),
})
