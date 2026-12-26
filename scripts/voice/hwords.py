import re, sys, json
sys.path.insert(0, 'D:/scratch/relish-voice/eng')
from lex_table import LEX
BY = {}
for e in LEX: BY.setdefault(e['word'], e)
BY_ALL = dict(BY)
import os
_F='D:/scratch/relish-voice/wt/scripts/voice/lexicon-hi-words.json'
if os.path.exists(_F):
    _off={w['word'] for w in json.load(open(_F,encoding='utf8'))['words'] if not w['use']}
    BY = {k:v for k,v in BY.items() if k not in _off}
def _suffix(ipa):  # English plural / possessive after the Hindi word
    return 's' if ipa[-1] in 'ptkf' else 'z'
words = sorted(BY, key=len, reverse=True)
RX = re.compile(r"(?<![A-Za-z])(" + "|".join(map(re.escape, words)) + r")(?:('s|s'?)|(?![A-Za-z]))(?![A-Za-z])", re.I)
def markup(text):
    """Page text -> Kokoro text with [word](/ipa/) for every lexicon word. Page text itself is never changed."""
    def f(m):
        e = BY[m.group(1).lower()]; ipa = e['ipa']
        if m.group(2): ipa += _suffix(ipa)
        return f"[{m.group(0)}](/{ipa}/)"
    return RX.sub(f, text)
if __name__ == '__main__':
    for t in ["Cook dal-chawal with Anad's chana and two rotis, then katori of sabzis.", "Roti is fine."]: print(markup(t))
