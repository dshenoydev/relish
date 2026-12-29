"""Make the site's read-aloud audio. English: Kokoro af_heart. One clip per spoken sentence, cached by sentence id
(see AUDIO-IDS.md: sha1 of normalised text, 12 hex). A changed sentence gets a new id, so only it is re-made.
Per page, the clips are joined into one mp3 + a json index {id: [startByte, endByte]}, written to OUT/<lang>/<page-key>.*
Usage: python make-audio.py [--pages articles/first-time-cook ...] [--limit N] [--lang en]
Env: VOICE_WORK (default D:/scratch/relish-voice) holds clips/ (cache) and out/ ; SRC = the repo's src/guide.
Run with the venv python; guard first."""
import sys, os, re, json, glob, hashlib, unicodedata, time, argparse
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.environ.get('SRC', os.path.join(HERE, '..', '..', 'src', 'guide'))
WORK = os.environ.get('VOICE_WORK', 'D:/scratch/relish-voice'); CLIPS = WORK + '/clips'; OUT = WORK + '/out'
sys.path.insert(0, HERE)
norm = lambda t: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', t)).strip()
sid = lambda t: hashlib.sha1(norm(t).encode('utf8')).hexdigest()[:12]
def pick(s):  # the default reading voice, as the guide shows it
    return (s.get('sister') or s.get('real') or next(iter(s.values()))) if isinstance(s, dict) else s
def page_sentences(kind, name):
    out = []
    j = json.load(open(f'{SRC}/steps/{kind}/{name}.json', encoding='utf8'))
    for st in j['stops']:
        s = pick(st.get('say'))
        if isinstance(s, str) and s.strip(): out.append(norm(s))
    if kind == 'articles':
        lf = f'{SRC}/lines/{name}.json'
        if os.path.exists(lf):
            for v in json.load(open(lf, encoding='utf8')).values():
                v = pick(v)
                if isinstance(v, str) and v.strip(): out.append(norm(v))
    return list(dict.fromkeys(out))
def all_pages():
    return [f'{k}/{os.path.basename(f)[:-5]}' for k in ('articles', 'nutrients', 'pages') for f in sorted(glob.glob(f'{SRC}/steps/{k}/*.json'))]
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--pages', nargs='*'); ap.add_argument('--limit', type=int); ap.add_argument('--lang', default='en'); ap.add_argument('--dry', action='store_true')
    a = ap.parse_args(); pages = a.pages or all_pages()
    if a.limit: pages = pages[:a.limit]
    todo = {}
    for p in pages:
        k, n = p.split('/', 1)
        for t in page_sentences(k, n): todo.setdefault(sid(t), t)
    need = [(i, t) for i, t in todo.items() if not os.path.exists(f'{CLIPS}/{a.lang}/{i}.mp3')]
    print(f'{len(pages)} pages, {len(todo)} sentences, {len(need)} to make', flush=True)
    if a.dry: return
    os.makedirs(f'{CLIPS}/{a.lang}', exist_ok=True)
    from hwords import markup
    from kokoro import KPipeline
    pipe = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M'); t0 = time.time()
    for n, (i, t) in enumerate(need, 1):
        wav = np.concatenate([np.asarray(x[2]) for x in pipe(markup(t), voice='af_heart')])
        sf.write(f'{CLIPS}/{a.lang}/{i}.mp3', wav, 24000, format='MP3', subtype='MPEG_LAYER_III', compression_level=0.8)
        if n % 50 == 0: print(f'  {n}/{len(need)} {round(time.time()-t0)}s', flush=True)
    HOLD = set(open(HERE + '/holdback-ids.txt').read().split()) if os.path.exists(HERE + '/holdback-ids.txt') else set()  # readback said a word comes out as a different word in a health-critical sentence: device voice speaks it instead
    sizes = []
    for p in pages:
        k, n = p.split('/', 1); idx = {}; buf = bytearray()
        for t in page_sentences(k, n):
            i = sid(t)
            if i in idx or i in HOLD: continue
            b = open(f'{CLIPS}/{a.lang}/{i}.mp3', 'rb').read(); idx[i] = [len(buf), len(buf) + len(b)]; buf += b
        d = f'{OUT}/{a.lang}/{os.path.dirname(p)}'; os.makedirs(d, exist_ok=True)
        open(f'{OUT}/{a.lang}/{p}.mp3', 'wb').write(buf); json.dump(idx, open(f'{OUT}/{a.lang}/{p}.json', 'w'), separators=(',', ':')); sizes.append(len(buf))
    print(f'bundles: {len(sizes)} pages, total {sum(sizes)/1e6:.1f} MB, mean {sum(sizes)/len(sizes)/1e3:.0f} KB, max {max(sizes)/1e3:.0f} KB')
main()
