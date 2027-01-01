# Round-6 check: sources-cache/wiki-*.txt after the rewrite (2026-12-29)

Question: did the round-6 writer's rewrite of the wiki text files change any text?

Method: for every `sources-cache/wiki-*.txt` that has a JSON copy beside it, strip the one header line
("Wikipedia plain-text extract: ..."), collapse all whitespace, and compare the body with the JSON copy's
`query.pages.*.extract` (the text the API returned). Whitespace-only differences are ignored; any word difference counts.

Result:
- 73 text files have a JSON copy. All 73 match their JSON extract exactly (after whitespace normalisation). 0 differ.
- 34 text files have NO JSON copy (for example wiki-Alkane.txt, wiki-Boltzmann_constant.txt). They were written between 22:40 on 25 Dec and 01:47 on 26 Dec. They cannot be verified against a JSON copy by this method, so they are UNVERIFIED by this check.
- Independent check that still holds: `tools/resolve.py` reports 0 errors, which includes every card quote being found in its saved source file. So every quote that cards use still appears in the cache text.

Not shown: that the 34 no-JSON files match the live Wikipedia page. That would need a re-fetch, which we did not do.
