"""Keep only the apple rows of a NASS Quick Stats census file, read from stdin.

curl -s https://www.nass.usda.gov/sites/default/files/datasets/qs.census2022.txt.gz \
  | gzip -dc | python -P map.filter.py apples.tsv
"""
import sys

out_path = sys.argv[1]
src = sys.stdin.buffer
header = src.readline()
col = header.rstrip(b"\r\n").split(b"\t").index(b"COMMODITY_DESC")
kept = total = 0
with open(out_path, "wb") as out:
    out.write(header)
    for line in src:
        total += 1
        if b"APPLES" in line and line.split(b"\t", col + 1)[col] == b"APPLES":
            out.write(line)
            kept += 1
print(f"read {total} rows, kept {kept}")
