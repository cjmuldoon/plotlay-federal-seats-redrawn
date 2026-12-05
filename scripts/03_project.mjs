// The example project (templates/federal-seats-redrawn): the federal electorates for every election since 2010 on the
// time slider (Use boundaries, every_election), the 2021 seats compared with the 2024 ones by Plotlay's connector
// (compare_boundaries: the overlap pieces, population-weighted from the precomputed pair, 2021 Census people by SA1),
// and the charts of how many people were drawn into a different seat at each redistribution, by state, and where the
// people of North Sydney and Higgins went and Bullwinkel's came from (scripts/02_numbers.py, from overlaps made with the
// same engine, electorates-common/overlaps.mjs).
//   node scripts/03_project.mjs <plotlay repo> <build dir>
import fs from 'node:fs';
import path from 'node:path';
import { setup } from '../common/lib.mjs';
const [PL, B] = process.argv.slice(2);
const L = await setup(PL);
const A = await L.core('agent.js');
const p = A.newProject({ name: 'Federal seats redrawn, 2011 to 2024', lat: -33.8, lng: 151.1, basemap: 'quiet' });
p.id = 'p_federal_seats_redrawn';
const pid = L.add(p);
const N = JSON.parse(fs.readFileSync(path.join(B, 'numbers.json'), 'utf8'));
const AUS = [112, -44, 154, -10];
const ev = await L.call(pid, 'use_boundaries', { level: 'ced', country: 'AU', every_election: true, extent: { view: AUS }, name: 'Federal electorates, every election' });
console.log('every election', JSON.stringify(ev).slice(0, 500));
await L.call(pid, 'use_boundaries', { set: 'au-ced-2024', extent: { view: AUS }, name: 'Federal electorates, 2024 boundaries' });
const c = await L.call(pid, 'compare_boundaries', { layer: 'Federal electorates, 2024 boundaries', with_set: 'au-ced-2021', shade: 'to', name: '2021 seats in the 2024 seats' });
console.log('compare', JSON.stringify(c).slice(0, 500));
fs.writeFileSync(path.join(B, 'data/compare_answer.json'), JSON.stringify({ method: c.method, pairs: c.pairs, pieces: c.pieces, weighted: c.weighted, weights: c.weights }, null, 1));
const chart = async (a) => { await L.call(pid, 'make_chart', a); return L.get(pid).charts.at(-1); };
const CR = 'Overlaps: Plotlay from ABS ASGS Commonwealth Electoral Divisions 2011 to 2024 and 2021 Census people by SA1, CC BY 4.0';
const T = N.transitions;
const lbl = { 2016: '2016 (for the 2016 election)', 2018: '2018 (2019)', 2021: '2021 (2022)', 2024: '2024 (2025)' };
await L.call(pid, 'add_table', { name: 'People drawn into a different seat', csv: ['boundaries,people,share', ...T.map((t) => `${t.to},${t.moved},${t.moved_pct}`)].join('\n'), source: CR });
const mv = { source: 'People drawn into a different seat', type: 'column', x: 'boundaries', y: ['share'], title: `${(T.at(-1).moved / 1e6).toFixed(1)} million people were drawn into a different seat in 2024`, subtitle: 'Share of people in a part of a seat that went to a seat other than its main successor, at each new set of federal boundaries', format: { decimals: 1, suffix: '%' }, yLabel: 'People drawn into a different seat', highlight: ['2024'], colour: { by: 'single' }, credit: CR, sort: 'none' };
await chart({ ...mv, size: '16:9' });
await chart({ ...mv, size: '1:1', title: `${(T.at(-1).moved / 1e6).toFixed(1)} million people moved seat in 2024` });
const ST = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'];
await L.call(pid, 'add_table', { name: 'Drawn into a different seat, by state', csv: ['state,boundaries,share', ...ST.flatMap((s) => T.map((t) => `${s},${t.to},${t.moved_by_state[s] ?? 0}`))].join('\n'), source: CR });
const hm = { source: 'Drawn into a different seat, by state', type: 'heatmap', x: 'boundaries', series: 'state', y: ['share'], heat: { breaks: [1, 5, 10, 20, 35], palette: 'ink', values: true }, title: 'Each redistribution falls on a few states', subtitle: 'Share of each state’s people drawn into a different federal seat, at each new set of boundaries', credit: CR, format: { decimals: 1, suffix: '%' } };
await chart({ ...hm, size: '16:9' });
await chart({ ...hm, size: '1:1' });
// where the abolished seats' people went, and where the new seat's came from
const ab = T.at(-1).abolished_where, cr = T.at(-1).created_from[0];
await L.call(pid, 'add_table', { name: 'North Sydney, Higgins and Bullwinkel', csv: ['seat,part,people,share', ...ab.flatMap((a) => a.parts.map((x) => `${a.seat} (abolished),${x.seat},${x.persons},${x.pct}`)), ...cr.parts.map((x) => `Bullwinkel (new),${x.seat},${x.persons},${x.pct}`)].join('\n'), source: CR });
const ns = ab.find((a) => a.seat === 'North Sydney');
const nb = { source: 'North Sydney, Higgins and Bullwinkel', type: 'bar', x: 'part', y: ['share'], filter: 'seat = "North Sydney (abolished)"', title: `North Sydney’s ${Math.round(ns.persons / 1000)},000 people went to three seats`, subtitle: 'Where the people of North Sydney (2021 boundaries) are on the 2024 boundaries', format: { decimals: 1, suffix: '%' }, sort: 'desc', colour: { by: 'single' }, credit: CR, xLabel: 'Share of North Sydney’s people' };
await chart({ ...nb, size: '16:9' });
await chart({ ...nb, size: '1:1' });
const bw = { ...nb, filter: 'seat = "Bullwinkel (new)"', title: `Bullwinkel took ${cr.parts[0].pct}% of its people from Hasluck`, subtitle: 'Where the people of the new seat of Bullwinkel (2024) were on the 2021 boundaries', xLabel: 'Share of Bullwinkel’s people' };
await chart({ ...bw, size: '16:9' });
await chart({ ...bw, size: '1:1', title: `Bullwinkel: ${cr.parts[0].pct}% from Hasluck` });
// the overlap map: Sydney's North Shore, North Sydney cut three ways
const om = { source: '2021 seats in the 2024 seats', type: 'map', title: 'North Sydney, shared out in 2024', subtitle: 'The 2024 seats cut by the 2021 seats, each piece shaded by its share of the 2021 seat’s people; 2021 seats outlined', credit: CR, legendTitle: 'Share of the 2021 seat' };
await chart({ ...om, size: '16:9', map: { view: { center: [-33.79, 151.12], zoom: 11.7 } } });
await chart({ ...om, size: '1:1', title: 'North Sydney, shared out', subtitle: 'Pieces shaded by share of the 2021 seat’s people', map: { view: { center: [-33.83, 151.17], zoom: 11.5 } } });
const q = L.get(pid); q.view = { center: [-33.85, 151.05], zoom: 10 };
// the time slider's layer alone at first; the 2024 comparison a click away in the Map key
for (const dl of q.dataLayers) { const l = q.layers.find((x) => x.id === dl.layerId); if (l) l.visible = dl.name === 'Federal electorates, every election'; }
console.log(q.charts.length, 'charts');
console.log(L.saveTemplate(pid, 'federal-seats-redrawn'));
