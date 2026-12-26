"""Split the article tops (research/25-arc/*.json) into check units for an independent second reading.

Usage: python -P scripts/sources/make-arc-units.py <outdir> [per_unit=15]
Each unit lists, per article: the top's statements (proof / why / women) with the sources they cite (title, url),
the 'who' record (n, women, men) we claim for each source, and what the read-method ledger
(research/sources-read.json) knows about where an open copy is. Read-only on the repo.
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out = sys.argv[1]
per = int(sys.argv[2]) if len(sys.argv) > 2 else 15
os.makedirs(out, exist_ok=True)


def norm(u):
    return re.sub(r'^https?://(www\.)?', '', (u or '').lower()).rstrip('/')


ledger = json.load(open(os.path.join(ROOT, 'research', 'sources-read.json'), encoding='utf-8'))
if isinstance(ledger, dict) and 'sources' in ledger:
    ledger = ledger['sources']
by_url = ledger if isinstance(ledger, dict) else {norm(x.get('url')): x for x in ledger}

items = []
for f in sorted(glob.glob(os.path.join(ROOT, 'research', '25-arc', '*.json'))):
    top = json.load(open(f, encoding='utf-8'))
    slug = top['slug']
    art = json.load(open(os.path.join(ROOT, 'src', 'articles', 'content', slug + '.json'), encoding='utf-8'))
    refs = dict(art.get('refs', {}))
    refs.update(top.get('refs') or {})
    stmts = []
    for part in ('proof', 'why', 'women'):
        p = top.get(part)
        if isinstance(p, dict) and p.get('text'):
            srcs = []
            for k in p.get('src') or []:
                r = refs.get(k, {})
                led = by_url.get(norm(r.get('url')), {})
                srcs.append({'key': k, 'title': r.get('title'), 'url': r.get('url'),
                             'who_claimed': (top.get('who') or {}).get(k),
                             'ledger_read': led.get('read'), 'open_copy': led.get('open_copy')})
            stmts.append({'part': part, 'status': p.get('status'), 'text': p['text'], 'sources': srcs})
    items.append({'slug': slug, 'point': top.get('point'), 'plan': top.get('plan'), 'statements': stmts})

n = 0
for i in range(0, len(items), per):
    n += 1
    json.dump(items[i:i + per], open(os.path.join(out, 'unit-%02d.json' % n), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
print(len(items), 'tops ->', n, 'units of', per)
