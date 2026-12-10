# Affiliate programs for shopping-list exports (research, 2026-11-10)

Scope: the grocery and retail programs Relish could use when someone sends a meal plan's shopping list to a store
(`src/shop/`, `src/content/retailers.json`, `functions/api/instacart.js`; decisions in `docs/active-mode-plan.md`).
Every fact below comes from a page fetched on **2026-11-10**, cited inline as `[Sn]` (the source list is at the end).
Anything not confirmed on a primary page is marked `UNRESOLVED`. Third-party directories (affi.io, Cuelinks, FlexOffers)
are labelled as such and are only evidence that a program may exist; they are not the retailer's own terms.

Search URLs were checked on 2026-11-10 by loading a sample query ("red lentils", or "toor dal") in a real browser
(Claude in Chrome, US location, Ashburn VA) and confirming that the page title or result count showed results. The
browser was in the US, so Amazon.co.uk, Amazon.in and BigBasket could not be checked (503 or an empty page from a US
location). Those stay `UNRESOLVED` until someone in the UK or India opens them.

## Summary table

| Program | Exists? | Network | Tagged search link | Required disclosure | Key restrictions | Sources |
|---|---|---|---|---|---|---|
| Amazon Associates US | Yes | Amazon (own) | `https://www.amazon.com/s?k={q}&tag={TAG}`: tag as a URL parameter on every link | "As an Amazon Associate I earn from qualifying purchases." | No offline/printed/ebook use; emails only if opted in; no client-side software; no cloaking; search pages need original content around them; not for child-directed sites; 3 sales in 180 days or the application lapses; grocery and Amazon Fresh pay 1% | S1-S6 |
| Amazon Fresh / Whole Foods (on amazon.com) | Same program | Amazon | `&i=amazonfresh` / `&i=wholefoods` open the department, but showed **no results** in our test | Same as Amazon US | Same; Fresh is 1%, Whole Foods is not named on the rate page | S4, check log |
| Amazon.co.uk Associates | Yes | Amazon (own) | Search URL `UNRESOLVED` (503 from US) | "As an Amazon Associate I earn from qualifying purchases." | Same offline, email, cloaking, child and AI rules as US; grocery and Amazon Fresh 1.0% | S7-S9 |
| Amazon.in Associates | Yes | Amazon (own) | Search URL `UNRESOLVED` (503 from US) | "As an Amazon Associate I earn from qualifying purchases." | Client-side software banned; app WebViews banned; Amazon Fresh and Grocery 2.50% (Oct-Nov 2026) | S10-S11 |
| Instacart (Developer Platform) | Yes, for IDP partners | Impact | Do **not** add parameters yourself: once the Impact account is linked, Instacart appends the `utm_*` tracking to `products_link_url` on every API call | None set by Instacart's public pages (`UNRESOLVED`; terms arrive by email) | IDP guidelines: app "not targeted to users under the age of 18"; never hard-code the parameters; 5% of cart within 7 days (developer tier); alcohol, restaurants, prescriptions, gift cards excluded | S12-S16 |
| Instacart (affiliate, plain links) | Yes | Impact | Impact tracking link with `u=` deep link (format below); our search URL `https://www.instacart.com/store/s?k={q}` works | `UNRESOLVED` (in the Impact contract) | "Family-friendly", US/Canada traffic | S13, S17 |
| Walmart | Yes | Impact ("Impact Radius") | Impact `u=` deep link to `https://www.walmart.com/search?q={q}` (search URL checked); the program's own link format is `UNRESOLVED` (needs login) | Disclosure that it is an ad, "placed next to the Qualifying Links"; endorsements labelled "#WalmartPartner" or "paid link" | Affiliate must be 18+; US-based sites with a US audience only; links in email/text need Walmart's written permission; no shortening or obscuring; prices only if Walmart supplies them; no price alerts | S18-S20 |
| Target | Yes (Target Partners) | Impact | Impact deep link to `https://www.target.com/s?searchTerm={q}` (search URL checked) | `UNRESOLVED` | Terms not readable (JS-only pages); one third-party report says the Creator program ended 2026-05-07, so status needs checking in Impact | S21 |
| Kroger | `UNRESOLVED` | Third-party sites name FlexOffers, CJ, Impact (they disagree) | `https://www.kroger.com/search?query={q}` checked (446 results) | `UNRESOLVED` | No official page found; directories describe it as Kroger SHIP (non-perishables) | check log |
| Stop & Shop / Peapod | **No** current program found | Peapod on FlexOffers and CJ: "Closed" (directory) | Search URL `UNRESOLVED` (page loaded with no results) | n/a | Peapod brand folded into Stop & Shop | S22 |
| Thrive Market | Yes | Own portal (affiliates.thrivemarket.com); network not named | Search URL `UNRESOLVED` (`?search=` redirects to the homepage) | Not stated | Applicants connect social accounts; must share the link at least twice a month; $45 annual / $9 monthly membership | S23-S24 |
| Weee! | Yes (own page) | Not named on Weee!'s page | `https://www.weee.com/en/search?keyword={q}` checked (76 results) | Not stated | Eligibility not shown; contact affiliate@sayweee.com | S25 |
| Patel Brothers | **None found** | n/a | Site search for "toor dal" showed "No matching results" | n/a | No affiliate mention on the homepage | check log |
| iShopIndian | **None found** | n/a | `https://www.ishopindian.com/?target=search&mode=search&substring={q}` checked | n/a | Plain link only | check log |
| Ocado (UK) | `UNRESOLVED` | Ocado's own page reportedly says CJ (page body was empty when fetched); directory lists Rakuten "Opened", Awin "Closed" | `https://www.ocado.com/search?q={q}` checked (`?entry=` does **not** work) | `UNRESOLVED` | n/a | S26-S27 |
| Tesco (UK) | `UNRESOLVED` | Awin's news says Awin runs Tesco.com (undated); directory lists Tesco Groceries on Awin "Closed" | `https://www.tesco.com/shop/en-GB/search?query={q}` checked (the old `/groceries/en-GB/search` redirects there) | `UNRESOLVED` | n/a | S28-S29 |
| Sainsbury's (UK) | Probably none (directory: "Closed") | Partnerize "Closed" (directory) | `https://www.sainsburys.co.uk/groceries/search?searchTerm={q}` checked | n/a | n/a | S30 |
| BigBasket (IN) | Only via sub-networks | Cuelinks campaign "paused by the advertiser" | Search URL `UNRESOLVED` (empty page from US) | n/a | Cuelinks lists email, social and cashback traffic as not allowed; India only | S31 |
| Blinkit (IN) | Only via sub-networks | Cuelinks campaign "paused" | not checked | n/a | Pays on app install and first purchase | S32 |
| Swiggy Instamart (IN) | Only via sub-networks | Cuelinks (app install, Android/iOS) | not checked | n/a | "promoted organically and not via any kind of social media ads" | S33 |

Bottom line for India: no first-party program from BigBasket, Blinkit or Instamart was found. The only offers run
through Indian sub-networks, are app-install based, and are paused or restricted. Amazon.in is the only usable Indian program.

## Per-program notes

### Amazon Associates (US) [S1-S6]
- **Join / approval:** "we require at least three [qualified sales] within the first 180 days", and "personal orders do
  not qualify" [S3]. Sites must contain original content and be publicly available [S2, Participation Req. §1].
- **Link format:** each link must include your Associates ID ("tag") "as a parameter in the URL of each link you place
  on your Site" [S2 §2(b)]. Amazon's own Creators API sample returns a tagged search URL of the form
  `https://www.amazon.com/s/?field-keywords=Harry+Potter&search-alias=aps&tag=…&linkCode=osi` [S5]. We use
  `https://www.amazon.com/s?k={q}`, which loaded 48 results for "red lentils" on 2026-11-10, with `&tag=` added.
- **Search results are allowed but count as "Product lists":** "Product lists include search results, events (e.g.
  Prime Day), or a department homepage (e.g. grocery)". "When linking to pages with Product lists you must have
  additional original content on your Site that is relevant to the Special Link" [S2 §2(b)]. A shopping list that
  comes from a meal plan Relish built is that kind of content. A bare list of tagged links on its own page would not be.
- **"All Special Links must be accessed directly from your Site."** Also, "you may not dynamically assign sub-tags to users as they arrive on your Site" [S2 §2(b)].
- **Disclosure (required wording):** "As an Amazon Associate I earn from qualifying purchases.", displayed "clearly and
  prominently" on your Site [S1 §5]. You are also responsible for "disclosing on your Site accurately and adequately and
  otherwise satisfying applicable legal requirements" [S2 §3].
- **Email:** "You may include Special Links in emails, SMS and direct messaging from your social media Sites", but only if
  the communications are "solicited (i.e., opted into by the receiving customer)", and you are the legal "Sender" [S2 §4].
  The Trademark Guidelines bar Amazon *Marks* (the name and logo) in "offline material or email (e.g., … attachment to email, or other document" [S2, Trademark Guidelines §3].
- **Offline / ebooks / print:** no Promotional Activities "in any offline manner", including "any printed material, ebook,
  mailing, or any oral solicitation" [S2 §4]. PDFs are not named. A downloadable PDF or printed list is the closest
  match to "printed material / ebook / document", so we treat it as **not allowed**.
- **Software:** no Special Links in "any client-side software application (e.g., a browser plug-in, helper object,
  toolbar, extension, component", except Approved Mobile Applications [S2 §5]. Mobile apps "must not host or render Amazon
  web pages in WebViews" [S2, Mobile Application Policy].
- **Cloaking / shorteners:** "You will not cloak, hide, spoof, or otherwise obscure the URL of your Site containing Special
  Links"; no link shortening service used in a way "that makes it unclear that you are linking to an Amazon Site" [S2 §6].
- **Prices:** your site "may only show prices and availability if: (a) we serve the link", with the disclaimer "Product
  prices and availability are accurate as of the date/time indicated and are subject to change." [S2, IP License §2(b), §2(i)].
- **AI / agents:** no use of Special Links or Program Content "to develop machine learning models" without written approval
  [S2 §5]. An "Agent" is "any software or service that takes autonomous or semi-autonomous action on behalf of" a person.
  Agents must identify themselves (user agent `Agent/[agent name]`) and "respond truthfully to any question or prompt
  seeking to determine if interactions are coming from a human or a computer" [S2, IP License §4]. These rules cover agents
  that *access Amazon Program Content*. Whether a tagged link inside our MCP tool output counts as "accessed directly from
  your Site" is not addressed: `UNRESOLVED`.
- **Children:** unsuitable sites include those that "are directed toward children or knowingly collect, use, or disclose
  personal information from children under 13" [S2 §1]. Relish is 13+, so it is not child-directed, but see the teen
  rules below.
- **rel attribute:** not addressed in the Agreement or Policies [S1, S2].
- **Grocery commission (US):** "Amazon Fresh, Physical Video Games & Video Game Consoles, Grocery, Health & Personal Care":
  1.00%. Subscribe & Save for Grocery: $0.25 bounty. Amazon Fresh first purchase: $1.00 bounty. Whole Foods is not named [S4].
- **Amazon Fresh / Whole Foods links:** `https://www.amazon.com/s?k=red+lentils&i=amazonfresh` and `&i=wholefoods` selected
  the "Amazon Fresh" / "Whole Foods Market" department but listed no products in our signed-out US test. Not usable as
  a template until checked signed in at a delivery address: `UNRESOLVED`.

### Amazon.co.uk [S7-S9]
- Disclosure: "As an Amazon Associate I earn from qualifying purchases." [S7 §5].
- Same rules as the US: no offline promotion ("any printed material, ebook, physical mailing"), emails only if solicited,
  no client-side software, no cloaking or shorteners (§6(v)-(w)), "When linking to pages with Product lists you must have
  additional original content", not for sites "directed toward children" ("children under 13 years of age" or the
  threshold in local law), and the same AI and Agent clauses [S8].
- Rate: "Amazon Fresh | Grocery | Pantry | Video Game Consoles | Video Games": 1.0%; Wine 0.0% [S9].
- Search URL: `UNRESOLVED` (503 from a US browser).
- UK ad-labelling rules (ASA/CAP, 22 March 2023): affiliate content should be identifiable "before they click through",
  for example "including an identifier, for example 'Ad', in the title". The word "affiliate" on its own "was not widely
  understood by consumers" (Asos ruling). Disclaimers saying the author "may" receive commission are "unlikely to be
  acceptable" [S34].

### Amazon.in [S10-S11]
- Disclosure: "As an Amazon Associate I earn from qualifying purchases.", stated "clearly and prominently" [S10 §10].
- No Special Links in client-side software without approval (§11). Apps "must not host or render Amazon web pages in
  WebViews" and must not have price tracking (§21) [S10]. The approval threshold is not stated in the agreement:
  `UNRESOLVED`.
- Rate: "Amazon Fresh | Grocery": 2.50% (Table 1, Oct-Nov 2026) [S11].
- Search URL: `UNRESOLVED` (503 from US).

### Instacart [S12-S17]
- **Developer Platform (what `functions/api/instacart.js` uses):** "Instacart Developer Platform partners can apply to
  join our affiliate program through Impact". "Sign-up links and program terms and conditions will be shared via email to
  active partners" [S12].
- **How tracking attaches to `products_link_url`:** "Parameters are appended automatically with each API call." "Don't
  hardcode parameters manually; the parameters will be duplicated and break order attribution." Allow "24–48 hours for the
  parameters to populate correctly." The example URL (path `/store/shopping_lists/…`) carries
  `utm_campaign=instacart-idp&utm_medium=affiliate&utm_source=instacart_idp` plus `utm_term` and `utm_content` values with
  a campaign id and partner id [S12]. **So: no code change is needed in `instacart.js`.** Once the Impact account is
  linked (with the same email and company name as the IDP account, or tell the Instacart rep [S12]), the URL the API
  returns is already tagged. Never add `utm_*` yourself.
- **Commission (developer tier):** 5% of total cart value from orders completed through your app or site within a 7-day
  window. Alcohol, restaurants, prescriptions and gift cards are excluded. Paid via Impact about 55 days after month end,
  $10 minimum [S13].
- **Plain affiliate (non-IDP):** "Any family-friendly blogger, publisher, or content creator with US and/or Canada-based
  traffic is eligible", subject to approval; "up to a $10 CPA" per new-customer order [S13].
- **Age:** IDP Developer Guidelines: "Your application is not targeted to users under the age of 18." [S14]. This matters
  because active mode has a high-school band.
- **Other IDP terms:** no "Application whose primary purpose is to migrate end users off of Instacart" (§3.5(n)). Do not
  "display priced items from multiple retailers on the same screen" (§3.5(k)(iv)). Terms show "Last Updated: July 3, 2024"
  and also "Last updated on Oct 14, 2026" [S15]. Links in email or LLM output, and affiliate disclosure: not addressed
  (`UNRESOLVED`).
- **Link lifetime:** `expires_in` (days, max 365). Unshopped or unsaved lists are deleted at expiry (changelog, per the
  docs search summary) [S16]. A tagged `products_link_url` cannot live permanently in a calendar feed.
- **Disclosure wording:** not on any public Instacart page (`UNRESOLVED`; check the Impact contract).
- **Search URL (plain):** `https://www.instacart.com/store/s?k={q}` showed "Red Lentils Delivery or Pickup Near Me |
  Instacart" with products. Tagging it would need an Impact deep link (below).

### Impact deep links (Instacart, Walmart, Target) [S17]
"https://{tracking domain}/c/{Account ID}/{AdID}/{Campaign ID}?u={Encoded Landing Page URL}". Only works "If a brand
allows deep linking for an ad", the deep-linked URL must be "for an allowed domain and path", and the landing URL must be
percent-encoded. The account, ad and campaign ids come from each brand's Impact dashboard, so env vars would hold the
whole tracking prefix, for example `VITE_WALMART_IMPACT_PREFIX`.

### Walmart [S18-S20]
- Network: "Walmart.com uses Impact Radius as our Affiliate Service Provider" [S19]. "Affiliates can earn up to 4% on each
  eligible sale" [S19]. No grocery-specific rate on public pages. Pharmacy, Travel, Financial Services, tires and Gift Cards
  are ineligible [S18].
- Eligibility: "be of majority age … at least 18 years or older in most states". Walmart excludes sites that "are non-US
  based or are websites that primarily serve a non-US based audience" [S18]. Relish's domain is .org.uk, but its audience
  is US-first: flag this to Walmart when applying.
- **Disclosure:** "a clear and conspicuous disclosure that it is an advertisement placed next to the Qualifying Links".
  Endorsements labelled "#WalmartPartner" or "paid link" [S18].
- Email/text: Qualifying Links in electronic communications need advance written permission; no spam [S18].
- No browser extension on Walmart.com without approval. Do not "shorten or obscure a Qualifying Link" or "link or redirect
  any Qualifying Link to any website other than our Site" [S18].
- Prices only if Walmart provides them, and "the price listed on the Site will govern". No price tracking or alerts [S18].
- Children: only "comply with … the Children's Online Privacy and Protection Act" [S18].
- Search URL `https://www.walmart.com/search?q={q}` loaded "red lentils - Walmart.com | 161 Results" in the browser
  (curl was bot-blocked).

### Target [S21]
partners.target.com and /faqs render with JavaScript only, and the fetch returned just the heading "Partners". The
program's existence on Impact rests on search snippets of the official FAQ ("specially tracked links provided via Impact
Radius"). Terms, disclosure and grocery rate: `UNRESOLVED`. Search URL `https://www.target.com/s?searchTerm={q}` returned
"203 results for "red lentils"".

### Kroger
No official Kroger affiliate page found. Third-party directories disagree on the network (FlexOffers, CJ, Impact) and
describe Kroger SHIP only. `UNRESOLVED`. Search URL `https://www.kroger.com/search?query={q}` showed "Search: red lentils …
446 results" (browser, 2026-11-10).

### Stop & Shop / Peapod (Ahold Delhaize USA) [S22]
No current program found. A directory lists Peapod on FlexOffers and CJ as "Closed". The search URL
`https://stopandshop.com/search?searchTerm={q}` loaded the site but no results, so it is `UNRESOLVED`.

### Thrive Market [S23-S24]
Own affiliate page. "You'll earn $45 for every new annual membership and $9 for every new monthly membership driven through
your link". Applicants "connect your social accounts". Affiliates must share at least twice a month. No disclosure terms
shown. It pays on memberships, not groceries, and needs social accounts, so it is a poor fit. Search URL `UNRESOLVED`.

### Weee! [S25]
Own page; affiliates "earn from qualified purchases and new referrals". Network, eligibility and disclosure not shown.
Search URL `https://www.weee.com/en/search?keyword={q}` checked (76 results, many South Asian dals). It is the
strongest South Asian grocery option in the US, but plain links only until terms are known.

### South Asian grocers
No affiliate program found for Patel Brothers or iShopIndian (homepage text has no "affiliate"; search results name
none). Patel Brothers' site search for "toor dal" returned "No matching results", so we don't use it. iShopIndian search
works (template in the JSON) as a plain, untagged link. Directories mention Quicklly and Distacart programs (FlexOffers,
Awin), but their status conflicts. `UNRESOLVED`, not researched further.

### UK supermarkets [S26-S30]
- Ocado: affiliate page body was empty when fetched. A search snippet says it runs through Commission Junction with "at
  least £6 commission" on new-customer orders (undated). A directory lists Rakuten "Opened" and Awin, FlexOffers "Closed".
  `UNRESOLVED`.
- Tesco: Awin's undated news page says Awin manages "the entire Tesco portfolio" including Tesco.com. A directory lists
  "Tesco Groceries" on Awin as "Closed". `UNRESOLVED`.
- Sainsbury's: directory lists the grocery program on Partnerize as "Closed". Treat as none.

### India [S31-S33]
BigBasket (Cuelinks CPS "paused by the advertiser"; email, social and cashback traffic not allowed), Blinkit (Cuelinks
"paused"; first purchase after app install), Swiggy Instamart (Cuelinks app-install campaign; organic only). These are
sub-network campaigns, not first-party programs, and none suits a web shopping-list link. Confirmed: **no usable
program** beyond Amazon.in.

## Legal and search-engine rules (primary sources)

### FTC (US)
- **16 CFR 255.5(a):** a connection "that might materially affect the weight or credibility of the endorsement" and "is
  not reasonably expected by the audience" "must be disclosed clearly and conspicuously." **Example 11** is an affiliate
  case: a blogger "includes affiliate links … Whenever a consumer clicks on such a link and buys the product, the blogger
  receives a portion of the sale", so "the reviews should clearly and conspicuously disclose the compensation." [S35]
- **16 CFR 255.0(f), "clearly and conspicuously":** "difficult to miss (i.e., easily noticeable) and easily understandable
  by ordinary consumers". On the internet "the disclosure should be unavoidable". It must not be "contradicted or mitigated
  by … anything else in the communication". "When an endorsement targets a specific audience, such as older adults",
  "ordinary consumers" includes members of that group. A disclosure that is clear on desktop but not on a smartphone is
  inadequate (Example 11(ii) as summarized) [S36].
- **16 CFR 255.6 "Endorsements directed to children":** "Endorsements in advertisements addressed to children may be of
  special concern because of the character of the audience." [S37]
- **FTC FAQ ("What People Are Asking"):** sample wording "I get commissions for purchases made through links in this post."
  "'Paid link' right next to an affiliate link should be an adequate disclosure." "Affiliate link" alone may not be
  understood. A "buy now" button "would not be adequate". "'Commissionable link' is probably not a clear disclosure." "The
  closer the disclosure is to your recommendation, the better." "A single disclosure on your home page won't be
  sufficient." A hyperlinked "DISCLOSURE" button "is easily avoidable". **Teens:** "children and teens can react
  differently from adults … A disclosure that works with adults might not work with younger individuals … advertisers and
  endorsers should be particularly careful in their use of endorsements directed to this audience." Email is not addressed
  in the part read (the last 8.5k characters were not read). [S38]
- **Disclosures 101:** "Place it so it's hard to miss"; disclosures "are likely to be missed if they appear only on an
  ABOUT ME or profile page"; "Use simple and clear language"; same language as the endorsement [S39].

### Google
- "Mark links that are advertisements or paid placements (commonly called *paid links*) with the `sponsored` value";
  nofollow "is still an acceptable way to flag them, though `sponsored` is preferred" [S40].
- Search Central blog, 26 July 2021: "We ask sites participating in affiliate programs to qualify these links with
  rel="sponsored"". Unqualified links may draw "manual actions" [S41].

## Proposed retailers.json

Only search templates that loaded results on 2026-11-10 have a `searchUrl`. `{q}` is the URL-encoded ingredient name.
`affiliate` is null where no program exists or the link format could not be verified. Amazon's tag is the only verified
parameter-style tag. Impact programs (Walmart, Target, Instacart plain links) need a per-account tracking prefix and
`u=` deep link, so they ship `null` until the account exists and `UNRESOLVED` items are cleared. The "neutral"
disclosures follow the FTC FAQ wording [S38].

```json
[
  {
    "id": "amazon-us",
    "name": "Amazon",
    "regions": ["US"],
    "searchUrl": "https://www.amazon.com/s?k={q}",
    "affiliate": { "param": "tag", "env": "VITE_AMAZON_TAG" },
    "disclosure": "As an Amazon Associate I earn from qualifying purchases.",
    "network": "Amazon Associates",
    "status": "verified",
    "notes": "Search pages count as 'Product lists': link only from a page with the plan (original content). Web pages and opted-in email only; never PDF, print, .ics or client-side software. No cloaking or shorteners. Grocery 1%. Needs 3 qualifying sales in 180 days."
  },
  {
    "id": "amazon-fresh",
    "name": "Amazon Fresh",
    "regions": ["US"],
    "searchUrl": null,
    "affiliate": { "param": "tag", "env": "VITE_AMAZON_TAG" },
    "disclosure": "As an Amazon Associate I earn from qualifying purchases.",
    "network": "Amazon Associates",
    "status": "UNRESOLVED",
    "notes": "https://www.amazon.com/s?k={q}&i=amazonfresh opens the Fresh department but listed no products signed out (US, 2026-11-10). Re-test signed in at a delivery address. Same for &i=wholefoods."
  },
  {
    "id": "amazon-uk",
    "name": "Amazon UK",
    "regions": ["UK"],
    "searchUrl": null,
    "affiliate": { "param": "tag", "env": "VITE_AMAZON_UK_TAG" },
    "disclosure": "As an Amazon Associate I earn from qualifying purchases.",
    "network": "Amazon.co.uk Associates",
    "status": "UNRESOLVED",
    "notes": "Program and disclosure verified; search URL not verified (503 from US). For UK readers also label 'Ad' before the links (ASA). Grocery 1.0%."
  },
  {
    "id": "amazon-in",
    "name": "Amazon India",
    "regions": ["IN"],
    "searchUrl": null,
    "affiliate": { "param": "tag", "env": "VITE_AMAZON_IN_TAG" },
    "disclosure": "As an Amazon Associate I earn from qualifying purchases.",
    "network": "Amazon.in Associates",
    "status": "UNRESOLVED",
    "notes": "Program and disclosure verified; search URL not verified (503 from US). Amazon Fresh and Grocery 2.50% (Oct-Nov 2026)."
  },
  {
    "id": "instacart",
    "name": "Instacart",
    "regions": ["US"],
    "searchUrl": "https://www.instacart.com/store/s?k={q}",
    "affiliate": null,
    "disclosure": "Paid link: Relish may earn a commission if you order through Instacart.",
    "network": "Impact (via Instacart Developer Platform)",
    "status": "verified",
    "notes": "Full list goes through /api/instacart (products_link). Affiliate tracking is appended by Instacart automatically once the IDP account is linked to Impact; never add utm_* yourself. Show the disclosure only when INSTACART_AFFILIATE=1 (set after Impact approval). IDP guidelines: app not targeted to under-18s, so hide the button for the high-school band."
  },
  {
    "id": "walmart",
    "name": "Walmart",
    "regions": ["US"],
    "searchUrl": "https://www.walmart.com/search?q={q}",
    "affiliate": null,
    "disclosure": "Paid link: Relish may earn a commission if you buy through these links.",
    "network": "Impact",
    "status": "verified",
    "notes": "Search URL verified; affiliate link format UNRESOLVED (Impact deep link https://{domain}/c/{acct}/{ad}/{campaign}?u={encoded url}, ids from the dashboard). When tagged, Walmart requires an ad disclosure placed next to the links ('paid link' accepted). No tagged links in email or texts without Walmart's written permission."
  },
  {
    "id": "target",
    "name": "Target",
    "regions": ["US"],
    "searchUrl": "https://www.target.com/s?searchTerm={q}",
    "affiliate": null,
    "disclosure": "Paid link: Relish may earn a commission if you buy through these links.",
    "network": "Impact (Target Partners)",
    "status": "verified",
    "notes": "Search URL verified; program terms UNRESOLVED (pages are JS-only); plain link until terms are read in Impact."
  },
  {
    "id": "kroger",
    "name": "Kroger",
    "regions": ["US"],
    "searchUrl": "https://www.kroger.com/search?query={q}",
    "affiliate": null,
    "disclosure": "",
    "network": null,
    "status": "verified",
    "notes": "Plain link. Affiliate program UNRESOLVED (no official page; third-party sites disagree on network)."
  },
  {
    "id": "weee",
    "name": "Weee!",
    "regions": ["US"],
    "searchUrl": "https://www.weee.com/en/search?keyword={q}",
    "affiliate": null,
    "disclosure": "",
    "network": null,
    "status": "verified",
    "notes": "Asian and South Asian grocery, good dal and spice coverage. Has its own affiliate page but no public terms; plain link until terms are known (affiliate@sayweee.com)."
  },
  {
    "id": "ishopindian",
    "name": "iShopIndian",
    "regions": ["US"],
    "searchUrl": "https://www.ishopindian.com/?target=search&mode=search&substring={q}",
    "affiliate": null,
    "disclosure": "",
    "network": null,
    "status": "verified",
    "notes": "No affiliate program found. Plain link."
  },
  {
    "id": "ocado",
    "name": "Ocado",
    "regions": ["UK"],
    "searchUrl": "https://www.ocado.com/search?q={q}",
    "affiliate": null,
    "disclosure": "",
    "network": null,
    "status": "verified",
    "notes": "Search URL verified (?entry= does NOT work). Affiliate program UNRESOLVED (CJ / Rakuten per snippets and directories)."
  },
  {
    "id": "tesco",
    "name": "Tesco",
    "regions": ["UK"],
    "searchUrl": "https://www.tesco.com/shop/en-GB/search?query={q}",
    "affiliate": null,
    "disclosure": "",
    "network": null,
    "status": "verified",
    "notes": "Search URL verified. Affiliate program UNRESOLVED (Awin historically; directory says Tesco Groceries on Awin is closed)."
  },
  {
    "id": "sainsburys",
    "name": "Sainsbury's",
    "regions": ["UK"],
    "searchUrl": "https://www.sainsburys.co.uk/groceries/search?searchTerm={q}",
    "affiliate": null,
    "disclosure": "",
    "network": null,
    "status": "verified",
    "notes": "Plain link. Grocery affiliate program listed as closed (Partnerize, directory)."
  },
  {
    "id": "bigbasket",
    "name": "BigBasket",
    "regions": ["IN"],
    "searchUrl": null,
    "affiliate": null,
    "disclosure": "",
    "network": null,
    "status": "UNRESOLVED",
    "notes": "https://www.bigbasket.com/ps/?q={q} returned an empty page from a US browser; re-test from India. No first-party affiliate program (Cuelinks campaign paused)."
  }
]
```

## Rules for Relish

Derived from the restrictions above. "Tagged" means a link that carries an affiliate tag or tracking.

1. **Disclose next to the links, every time.** Put the disclosure directly above the store buttons on the shopping-list
   panel, in normal text size and contrast. Not only in the footer, an About page, or behind a "Disclosure" link
   [S38, S39, S36]. With Amazon, use the exact sentence "As an Amazon Associate I earn from qualifying purchases." [S1].
   For other stores use "Paid link: Relish may earn a commission if you buy through these links." ("paid link" next to the
   link is the FTC's own example [S38], and Walmart accepts "paid link" [S18]). For UK readers, start with "Ad" [S34].
2. **No tag, no disclosure; tag, disclosure.** Show the disclosure only for retailers whose env tag is set and in use, so we
   never claim a commission we don't earn, and never show a tagged link without one.
3. **rel attribute:** every tagged link gets `rel="sponsored noopener"` (and `target="_blank"` if desired) [S40, S41].
   Plain links don't need `sponsored`.
4. **No cloaking, no shorteners, no redirect hops.** Link straight to the retailer URL (or the Impact tracking URL); no
   `/go/amazon` redirect through relish.org.uk, no bit.ly [S2 §6, S18].
5. **Calendar (.ics) feed: plain links only, no tags.** A calendar file is a downloaded document read in another app,
   away from our page and its disclosure. Amazon bars offline, printed and ebook use and requires links "accessed directly
   from your Site" [S2 §2(b), §4]. Instacart `products_link_url`s expire [S16]. In the .ics, link back to the plan page on
   relish.org.uk, where the tagged buttons and disclosure live.
6. **PDF / print / downloaded shopping list: no tags.** Amazon bars "any printed material, ebook" [S2 §4]. Use plain store
   links or none.
7. **Email: no tagged links for now.** Amazon allows them only in emails the reader opted into, with Relish as the legal
   sender [S2 §4]. Walmart needs written permission first [S18]. The newsletter pipeline has its own human-approval rule.
   If tagged links are ever added to the newsletter: Amazon only, the disclosure in the email next to the links, and
   never Walmart without written permission.
8. **MCP / agent API output: no tags.** Tool results go to someone else's agent, not to a page we control with a visible
   disclosure. Amazon requires links "accessed directly from your Site" and has strict Agent and ML clauses [S2]. Whether
   agent output counts is `UNRESOLVED`, so be conservative: return plain store search URLs, or the relish.org.uk plan URL.
9. **Instacart:** don't touch `products_link_url`. Never add `utm_*`: Instacart adds the affiliate parameters itself once
   Impact is linked [S12]. Don't show prices from several retailers on one screen [S15].
10. **Teens (13-17, the high-school band):** Instacart's IDP guidelines say the app must not be "targeted to users under the
    age of 18" [S14], and the FTC warns disclosures may not work for younger people [S38, S37]. So for the high-school
    band (and anyone signed out whose age we don't know, if we choose): hide the Instacart button and show **plain,
    untagged** store links. Never write teen-specific copy pushing purchases. Relish must never become "directed toward
    children" under 13 [S2 §1].
11. **No prices.** Don't show retailer prices next to links: Amazon allows it only when Amazon serves the link and the
    disclaimer, and Walmart only from its own data with no price alerts [S2, S18]. That also fits Relish's no-numbers food voice.
12. **Search links sit inside the plan.** Amazon search pages are "Product lists" and need relevant original content on
    the same page [S2 §2(b)]. Keep the store buttons on the meal-plan / shopping-list view, not on a standalone link page.
13. **One tag, no per-user sub-tags.** Amazon bars "dynamically assign[ing] sub-tags to users" [S2 §2(b)]. Use the single
    tag from `VITE_AMAZON_TAG` (one per marketplace).
14. **Plan for the Amazon 180-day clock.** Apply only when the export is live and has traffic: three qualifying sales
    within 180 days, or the application lapses [S3].
15. **Owner of accounts:** per CLAUDE.md, affiliate accounts are Diya's. Walmart requires the account holder to be 18+
    and the site to serve a US audience. Mention the .org.uk domain and the US-first audience in the application [S18].

## Sources (all read 2026-11-10)
- S1 Amazon Associates Operating Agreement (US) - https://affiliate-program.amazon.com/help/operating/agreement
- S2 Amazon Associates Program Policies (US: Participation Requirements, IP License incl. Agent Terms, Mobile App Policy, Trademark Guidelines) - https://affiliate-program.amazon.com/help/operating/policies
- S3 Amazon "Application Review Process" - https://affiliate-program.amazon.com/help/node/topic/G8TW5AE9XL2VX9VM
- S4 Amazon US Standard Commission Income rates - https://affiliate-program.amazon.com/welcome/compensation
- S5 Amazon Creators API SearchItems reference (sample searchURL) - https://affiliate-program.amazon.com/creatorsapi/docs/en-us/api-reference/operations/search-items
- S6 Amazon search check: https://www.amazon.com/s?k=red+lentils (browser, 48 results)
- S7 Amazon.co.uk Operating Agreement - https://affiliate-program.amazon.co.uk/help/operating/agreement
- S8 Amazon.co.uk Program Policies - https://affiliate-program.amazon.co.uk/help/operating/policies
- S9 Amazon.co.uk commission rates - https://affiliate-program.amazon.co.uk/welcome/compensation
- S10 Amazon.in Operating Agreement - https://affiliate-program.amazon.in/help/operating/agreement
- S11 Amazon.in advertising fee schedule - https://affiliate-program.amazon.in/welcome/compensation
- S12 Instacart IDP "Conversion tracking and affiliate payments" - https://docs.instacart.com/developer_platform_api/guide/concepts/launch_activities/conversions_and_payments
- S13 Instacart affiliate page - https://company.instacart.com/affiliate
- S14 Instacart developer guidelines - https://docs.instacart.com/developer_platform_api/guide/terms_and_policies/developer_guidelines
- S15 Instacart Developer Platform Terms - https://docs.instacart.com/developer_platform_api/guide/terms_and_policies/developer_terms
- S16 Instacart create shopping list page / changelog (search-result summary) - https://docs.instacart.com/developer_platform_api/api/products/create_shopping_list_page , https://docs.instacart.com/developer_platform_api/api/changelog/
- S17 impact.com "Create a Deep Link for an Ad" - https://help.impact.com/partner/what-would-you-like-to-learn-about/platform-features/tracking/tracking-links/create-and-manage-links/create-a-deep-link-for-an-ad
- S18 Walmart Operating Agreement for Affiliate Network - https://affiliates.walmart.com/terms
- S19 Walmart affiliate FAQs - https://affiliates.walmart.com/faqs
- S20 Walmart affiliate home - https://affiliates.walmart.com/
- S21 Target Partners - https://partners.target.com/ and /faqs (JS-only; existence from search snippet of the FAQ)
- S22 affi.io Peapod (third-party directory) - https://affi.io/m/peapod
- S23 Thrive Market affiliates - https://thrivemarket.com/affiliates
- S24 Thrive Market affiliate join page - https://affiliates.thrivemarket.com/join
- S25 Weee! affiliates - https://www.weee.com/company/affiliates-en
- S26 Ocado affiliate page (empty on fetch; snippet only) - https://www.ocado.com/content/ocado-affiliate-programme-39129
- S27 affi.io Ocado (third-party directory) - https://affi.io/m/ocado
- S28 Awin news "Tesco partner exclusively with Awin" (search snippet, undated) - https://www.awin.com/au/news-and-events/awin-news/tesco-partner-exclusively-with-awin
- S29 affi.io Tesco (third-party directory) - https://affi.io/m/tesco
- S30 affi.io Sainsbury's grocery (third-party directory) - https://affi.io/m/sainsburys-grocery-retired
- S31 Cuelinks BigBasket campaign - https://www.cuelinks.com/campaigns/bigbasket-affiliate-program
- S32 Cuelinks Blinkit campaign (search snippet) - https://www.cuelinks.com/campaigns/blinkit-affiliate-program
- S33 Cuelinks Swiggy Instamart campaign (search snippet) - https://www.cuelinks.com/campaigns/swiggy-instamart-affiliate-program
- S34 ASA/CAP "Affiliate marketing" advice (22 March 2023) - https://www.asa.org.uk/advice-online/affiliate-marketing.html
- S35 16 CFR 255.5 (via LII) - https://www.law.cornell.edu/cfr/text/16/255.5
- S36 16 CFR 255.0 (via LII; eCFR redirected to a bot check) - https://www.law.cornell.edu/cfr/text/16/255.0
- S37 16 CFR 255.6 (via LII) - https://www.law.cornell.edu/cfr/text/16/255.6
- S38 FTC "FTC's Endorsement Guides: What People Are Asking" - https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking
- S39 FTC "Disclosures 101 for Social Media Influencers" - https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers
- S40 Google "Qualify your outbound links" - https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links
- S41 Google Search Central blog, 2021-07-26 - https://developers.google.com/search/blog/2021/07/link-tagging-and-link-spam-update

Check log (browser, 2026-11-10, US): amazon.com /s?k= (48 results); &i=amazonfresh and &i=wholefoods (department
selected, 0 products); amazon.co.uk and amazon.in (503); instacart.com/store/s?k= (results); walmart.com/search?q=
(161 results); target.com/s?searchTerm= (203 results); kroger.com/search?query= (446 results); stopandshop.com/search?searchTerm=
(no results); thrivemarket.com/search?search= and ?q= (redirect to home); weee.com/en/search?keyword= (76 results);
ocado.com/search?q= (results; ?entry= redirects to /categories); tesco.com/shop/en-GB/search?query= (results);
sainsburys.co.uk/groceries/search?searchTerm= (results); bigbasket.com/ps/?q= (empty from US); patelbros.com/search?q=
("No matching results"); ishopindian.com/?target=search&mode=search&substring= (results).
