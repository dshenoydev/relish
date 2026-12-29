"""usage: python -P calcium_grep.py <file.txt> <regex> [width] [max] - print passages around matches"""
import re, sys
sys.stdout.reconfigure(encoding="utf-8")
t = re.sub(r"\s+", " ", open(sys.argv[1], encoding="utf-8").read())
w = int(sys.argv[3]) if len(sys.argv) > 3 else 250
last = -10**9
n = 0
for m in re.finditer(sys.argv[2], t, re.I):
    if m.start() - last < w:
        continue
    last = m.start()
    print("-", t[max(0, m.start() - w):m.end() + w])
    n += 1
    if n >= (int(sys.argv[4]) if len(sys.argv) > 4 else 8):
        break
