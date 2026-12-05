"""Federal seats redrawn, 2011 to 2024: from the population-weighted overlaps between consecutive ABS electorate sets
(electorates-common/overlaps.mjs: Plotlay's correspond engine, 2021 Census persons by SA1 at each SA1's middle), how
many people found themselves in a seat of a different name at each new set, by state; the seats abolished and created
(by name within a state); where the people of the abolished seats went and where the new seats' people came from.
  python3 -I scripts/02_numbers.py <build dir> <electorates-common dir>"""
import csv, json, sys, os
B, C = sys.argv[1], sys.argv[2]
YEARS = [2011, 2016, 2018, 2021, 2024]
names = {}
for y in YEARS:
    names[y] = {r['code']: (r['name'], r['state']) for r in csv.DictReader(open(f'{C}/src/au/ced/names/{y}.csv')) if r['has_shape'] == '1'}
out = {'transitions': [], 'sets': {y: len(names[y]) for y in YEARS}}
for a, b in zip(YEARS, YEARS[1:]):
    rows = list(csv.DictReader(open(f'{C}/overlaps/au_ced{a}__ced{b}.csv')))
    # each old seat's successor: the new seat that took most of its people (so a seat renamed, Batman to Cooper, is followed)
    succ = {}
    for r in rows:
        p = float(r['persons'] or 0)
        if p > succ.get(r['from_code'], (None, -1))[1]: succ[r['from_code']] = (r['to_code'], p)
    moved_n = 0; mst = {}
    for r in rows:
        p = float(r['persons'] or 0); os_ = names[a][r['from_code']][1]
        m = mst.setdefault(os_, [0, 0]); m[0] += p
        if succ[r['from_code']][0] != r['to_code']: moved_n += p; m[1] += p
    tot = stay = 0; st = {}
    for r in rows:
        p = float(r['persons'] or 0); on, os_ = names[a][r['from_code']]; nn, ns = names[b][r['to_code']]
        tot += p; s = st.setdefault(os_, [0, 0]); s[0] += p
        if on.lower() == nn.lower() and os_ == ns: stay += p; s[1] += p
    low = lambda d: {(n.lower(), s): (n, s) for n, s in d.values()}; lo, ln = low(names[a]), low(names[b]); oldn = {lo[k] for k in lo if k not in ln}; newn = {ln[k] for k in ln if k not in lo}
    abol = sorted(oldn); crea = sorted(newn)
    def where(code_side, nm):
        key = 'from_code' if code_side == 'from' else 'to_code'
        sets = names[a] if code_side == 'from' else names[b]
        code = [c for c, v in sets.items() if v == nm][0]
        rs = [r for r in rows if r[key] == code]; t = sum(float(r['persons'] or 0) for r in rs)
        other = names[b] if code_side == 'from' else names[a]; okey = 'to_code' if code_side == 'from' else 'from_code'
        parts = sorted(((other[r[okey]][0], float(r['persons'] or 0)) for r in rs), key=lambda x: -x[1])
        return {'seat': nm[0], 'state': nm[1], 'persons': round(t), 'parts': [{'seat': n, 'persons': round(p), 'pct': round(p / t * 100, 1)} for n, p in parts if p / t >= 0.005]}
    moved = tot - stay
    out['transitions'].append({'from': a, 'to': b, 'persons': round(tot), 'changed_seat': round(moved), 'changed_pct': round(moved / tot * 100, 1), 'moved': round(moved_n), 'moved_pct': round(moved_n / tot * 100, 1), 'moved_by_state': {k: round(v[1] / v[0] * 100, 1) for k, v in sorted(mst.items())},
        'by_state': {s: {'persons': round(v[0]), 'changed_pct': round((v[0] - v[1]) / v[0] * 100, 1)} for s, v in sorted(st.items())},
        'abolished': [f'{n} ({s})' for n, s in abol], 'created': [f'{n} ({s})' for n, s in crea],
        'abolished_where': [where('from', x) for x in abol], 'created_from': [where('to', x) for x in crea]})
    t = out['transitions'][-1]
    print(a, b, 'name', t['changed_pct'], 'moved', t['moved_pct'], t['moved'], t['moved_by_state'], 'abolished', t['abolished'], 'created', t['created'])
    print('   ', {s: v['changed_pct'] for s, v in t['by_state'].items()})
json.dump(out, open(f'{B}/numbers.json', 'w'), indent=1)
