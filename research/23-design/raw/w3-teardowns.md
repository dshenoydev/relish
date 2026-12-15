# W3. Annotated teardowns: built to impress, or built not to overwhelm

Research unit W3 for Relish. Evidence gathered and written 15 December 2026. Companion data: `w3-sites.json` (same 16 sites, same wording).

**The point in three lines.**
- Impressing and calming are separate jobs. Impressing is mostly motion, imagery and a feed that seems to know you. Calming is mostly subtraction: one next step, one thing per page, and a real end.
- The best evidence here is about defaults. Switching off one default (autoplay) cut Netflix viewing by 21 minutes a day in a small experiment. A limit that teenagers had to act on cut TikTok use by about 1.5 minutes.
- Learning tools have the same gap between "works" and "gets used". Khan Academy works modestly for those who practise; most do not practise enough. Its AI tutor has added no visible extra so far, mainly because students rarely ask it real questions.

## How to read the tags

Every statement carries one of four tags:
- **PUBLISHED-BY-COMPANY**: the organisation said it about itself. True of what they say; not independent proof.
- **PEER-REVIEWED**: checked by other scholars before publication.
- **INDEPENDENT TEARDOWN**: journalism, courts and regulators, consultants, named critics, and research papers not yet peer reviewed (marked as such). "Independent" is loose for agencies that did the work being praised; those are flagged.
- **INFERRED**: our own reasoning. Every "borrow" and "never" is one of these unless marked.

Every source carries how it was read:
- **FULL**: the open full text was opened and the passages used were read there. For long papers this does not mean every page; those read in part are listed under "Walls and limits".
- **ABSTRACT**: only the paper's own summary was read.
- **SUMMARY**: only a search tool's digest was seen. Treat as a lead, not a fact.
- **NOT READ**: known to exist, not opened.

Two terms used throughout. **AI** is artificial intelligence. **SD** is standard deviation, a yardstick for how spread out test scores are: 0.10 SD moves a middling pupil from the 50th to about the 54th place out of 100, and 0.30 SD to about the 62nd (our arithmetic, assuming a bell curve).

## Step 1. Permission

One `robots.txt` request per site (the file where a site tells automated visitors what they may fetch), under the generic name "research-reader/1.0". Where the robots file was silent we also looked at the terms of use. "Allowed" means we found nothing barring an automated or AI visitor from the public home page.

| Site | Rule found | Allowed | Screenshot OK |
|---|---|---|---|
| Facebook (Meta) | "Collection of data on Facebook through automated means is prohibited"; ClaudeBot, Claude-User and * all Disallow: / | no | no |
| Instagram | "Collection of data on Instagram through automated means is prohibited"; ClaudeBot and * Disallow: / | no | no |
| TikTok | robots.txt names "anthropic-ai", "ClaudeBot" and others, then "Disallow: /" | no | no |
| YouTube | robots.txt permits the home page, but the terms bar access by "automated means (such as robots, botnets or scrapers)" | no | no |
| Netflix | "User-agent: *" then "Disallow: /"; ClaudeBot and Claude-User also named | no | no |
| Spotify | www.spotify.com has no AI rule but redirects to open.spotify.com, whose file names "ClaudeBot" and "anthropic-ai": "Disallow: /" | no | no |
| Duolingo | robots.txt permits the home page; the terms, as quoted by a third-party monitor, bar "data mining, robots, scraping". Its own terms page did not render for us | no | no |
| Khan Academy | No rule could be read: the robots.txt request returned a bot check page titled "Client Challenge" | no | no |
| Headspace | robots.txt permits the home page, but the terms bar automated tools "including training machine learning models or large language models" | no | no |
| Notion | "User-Agent: *" "Allow: /" with no AI crawler of ours named. The terms page did not render, so the terms are unread | yes | yes |
| Apple (apple.com) | robots.txt permits the home page, but the terms bar any "robot", "spider" or "other automatic device" | no | no |
| Wikipedia | "There are a lot of pages on this site": asks robots to go slowly. No rule against our agents found | yes | yes |
| NYT Cooking | ClaudeBot, Claude-User and anthropic-ai Disallow: /; using automated means to "data mine or scrape the content" is prohibited | no | no |
| Brilliant | robots.txt permits the home page, but the terms bar "data mining", "robot", "spider" or any automatic device | no | no |
| Low-tech Magazine, solar edition (our pick: a site that stops) | "User-agent: *" "Allow: *" | yes | yes |
| GOV.UK (our pick: a site that ends well) | Only search and print pages are disallowed for all: "Disallow: /search/all*" | yes | yes |

**Four are safe to screenshot:** https://www.notion.com/ , https://www.wikipedia.org/ , https://solar.lowtechmagazine.com/ and https://www.gov.uk/ . Notion is the weakest of the four, because its terms page did not render for us. Read it by eye before publishing a picture. Permission to fetch is also not permission to republish: logos and photographs keep their own rights.

**A pattern worth knowing (INFERRED).** A silent robots file was not enough: YouTube, Apple, Headspace and Brilliant all permit the home page there and then bar automated access in their terms.

## The whole field on one page

| | Built to impress | Built not to overwhelm |
|---|---|---|
| Typical move | Motion, big pictures, a feed made for you | One next step, one thing per page, a stated end |
| Who does it best here | Apple, Spotify Wrapped, TikTok | GOV.UK, Wikipedia, Duolingo's single path, NYT Cooking's recipe order |
| What it costs the reader | Attention, sometimes control of the scroll | Some choice, and some surprise |
| How it goes wrong | Decoration covers content; no end | Blank page; hidden features; one-at-a-time that drags on |
| Relish's use | One moment per page, carrying information | The default everywhere else |

(INFERRED: our sorting of the evidence below.)

## Step 2. The teardowns

### 1. Facebook (Meta)

- **To impress.** (PUBLISHED-BY-COMPANY) A feed ranked for each person, which since 2018 predicts which posts will start conversations and lifts them.
- **To avoid overwhelming.** (PUBLISHED-BY-COMPANY) The 2018 change showed less public content and demoted "engagement-bait". (INFERRED) Asking "who is this from?" before "will they click?" is a calmer ranking question, but the feed still has no end, so this is weak calm.
- **What brings people back.** (PUBLISHED-BY-COMPANY) Posts by friends, and the replies to them, are put first. (INFERRED) The pull is other people: someone may have answered you.
- **Criticised or predatory.** (INDEPENDENT TEARDOWN) The three economists who ran a 2020 experiment with about 2,000 US adults estimate self-control problems cause 31 percent of use across the social apps studied, Facebook among them: 48 minutes a day. Given an optional limit-setting tool, 89 percent used it.
- **Relish could borrow.** (INFERRED) Offer a limit the reader sets for themselves. Rank by usefulness to the person, never by predicted reaction.
- **Relish must not.** (INFERRED) An endless ranked feed, or notifications that exist only to bring someone back.

Sources:
- News Feed FYI: Bringing People Closer Together (2018). https://about.fb.com/news/2018/01/news-feed-fyi-bringing-people-closer-together/ (PUBLISHED-BY-COMPANY; FULL)
- Allcott, Gentzkow, Song. Digital addiction: Evidence and policy implications (Brookings policy brief by the authors of the American Economic Review paper). https://www.brookings.edu/articles/digital-addiction-evidence-and-policy-implications/ (INDEPENDENT TEARDOWN; FULL)
- Allcott, Gentzkow, Song. Digital Addiction, American Economic Review. https://www.aeaweb.org/doi/10.1257/aer.20210867 (PEER-REVIEWED; NOT READ)

### 2. Instagram

- **To impress.** (INFERRED) Picture first, words second: the content is the decoration, so the interface can stay thin. Not verified on the live site, which we may not open.
- **To avoid overwhelming.** (INDEPENDENT TEARDOWN) In July 2018 it launched "You're All Caught Up", a message shown once you have seen every post from the last two days. It is a stated finish line in a feed that had none.
- **What brings people back.** (INDEPENDENT TEARDOWN) The feed continues below the finish line with older and already-seen posts, so the stop is only a suggestion.
- **Criticised or predatory.** (INDEPENDENT TEARDOWN) A Los Angeles jury found Meta and Google negligent on 25 March 2026 over defective design and awarded 6 million dollars; both said they would appeal. In a separate trial an internal document showed only 1.8 percent of teens used "Take a Break" at one point, while a company post said more than 90 percent of those who turned it on kept it on.
- **Relish could borrow.** (INFERRED) The finish line itself: "That is everything new this week." Then actually end the page there.
- **Relish must not.** (INFERRED) A wellbeing feature hidden in settings and then advertised. If a limit matters, make it the default, and report how many people use it, not only how many keep it.

Sources:
- MacRumors: Instagram Launches 'You're All Caught Up' (2 July 2018), quoting the company's announcement. https://www.macrumors.com/2018/07/02/instagram-all-caught-up-launches/ (INDEPENDENT TEARDOWN; FULL)
- NPR: Jury finds Meta and Google negligent in social media harms trial (25 March 2026). https://www.npr.org/2026/03/25/nx-s1-5746125/meta-youtube-social-media-trial-verdict (INDEPENDENT TEARDOWN; FULL)
- NPR: Instagram head Adam Mosseri testifies (25 August 2026). https://www.npr.org/2026/08/25/nx-s1-5944266/adam-mosseri-instagram-meta-child-safety-trial (INDEPENDENT TEARDOWN; FULL)

### 3. TikTok

- **To impress.** (PUBLISHED-BY-COMPANY) It starts personalising from a handful of taps, and whether you finish a longer video counts as a strong signal. (INFERRED) The wow is that it seems to know you without asking much.
- **To avoid overwhelming.** (PUBLISHED-BY-COMPANY) Accounts under 18 get a default 60-minute daily limit, and push notifications stop at 9 pm for ages 13 to 15 and 10 pm for 16 to 17. (INFERRED) The quiet hours are the more honest of the two, because the app gives something up without asking the teen to act.
- **What brings people back.** (PUBLISHED-BY-COMPANY) "Every new interaction helps the system learn", so each visit sharpens the next one.
- **Criticised or predatory.** (INDEPENDENT TEARDOWN) On 6 February 2026 the European Commission preliminarily found its infinite scroll, autoplay, push notifications and recommender in breach of the Digital Services Act (not a final decision; TikTok rejects it). Documents in a Kentucky lawsuit, reported by NPR, say the teen limit moved use only from about 108.5 to 107 minutes a day and was judged by "media coverage". TikTok says the documents were quoted out of context.
- **Relish could borrow.** (INFERRED) Quiet hours by default. Asking a newcomer for two or three interests instead of a long form.
- **Relish must not.** (INFERRED) Infinite scroll, autoplay, or a time limit that one tap dismisses.

Sources:
- TikTok Newsroom: How TikTok recommends videos #ForYou. https://newsroom.tiktok.com/how-tiktok-recommends-videos-for-you?lang=en (PUBLISHED-BY-COMPANY; FULL)
- TikTok Newsroom: New features for teens and families. https://newsroom.tiktok.com/new-features-for-teens-and-families-on-tiktok-us?lang=en (PUBLISHED-BY-COMPANY; FULL)
- European Commission: preliminary finding on TikTok's addictive design. https://digital-strategy.ec.europa.eu/en/news/commission-preliminarily-finds-tiktoks-addictive-design-breach-digital-services-act (INDEPENDENT TEARDOWN; FULL)
- NPR: TikTok executives know about app's effect on teens, lawsuit documents allege (11 October 2024). https://www.npr.org/2024/10/11/g-s1-27676/tiktok-redacted-documents-in-teen-safety-lawsuit-revealed (INDEPENDENT TEARDOWN; FULL)

### 4. YouTube

- **To impress.** (PUBLISHED-BY-COMPANY) A home page built for each viewer out of billions of videos, learning from over 80 billion signals.
- **To avoid overwhelming.** (PUBLISHED-BY-COMPANY) For ages 13 to 17 it turned autoplay off and break and bedtime reminders on by default. It also asks viewers to rate videos from one to five stars, to measure time they call valuable and not only time spent.
- **What brings people back.** (PUBLISHED-BY-COMPANY) Recommendations drive more viewing than subscriptions or search.
- **Criticised or predatory.** (INDEPENDENT TEARDOWN) Google was found negligent alongside Meta in the March 2026 Los Angeles verdict (appeal announced). Mozilla's audit reported that YouTube's "not interested" style controls stop less than half of unwanted recommendations (we saw only a search summary; Mozilla's site names our crawler, so we did not open it).
- **Relish could borrow.** (INFERRED) Ask "was this worth your time?" at the end of an article, and use that answer, not minutes on page, as our success number.
- **Relish must not.** (INFERRED) An "up next" that starts by itself, or a "not interested" button that does not work.

Sources:
- YouTube Blog: On YouTube's recommendation system. https://blog.youtube/inside-youtube/on-youtubes-recommendation-system/ (PUBLISHED-BY-COMPANY; FULL)
- YouTube Blog: New safety and digital wellbeing options for younger people. https://blog.youtube/news-and-events/new-safety-and-digital-wellbeing-options-younger-people-youtube-and-youtube-kids/ (PUBLISHED-BY-COMPANY; FULL)
- NPR: Jury finds Meta and Google negligent (25 March 2026). https://www.npr.org/2026/03/25/nx-s1-5746125/meta-youtube-social-media-trial-verdict (INDEPENDENT TEARDOWN; FULL)
- Mozilla: Does This Button Work?. https://www.mozillafoundation.org/en/youtube/user-controls/ (INDEPENDENT TEARDOWN; SUMMARY)

### 5. Netflix

- **To impress.** (PUBLISHED-BY-COMPANY) A home page that answers your mood in real time, announced in its redesign as "more responsive to your moods".
- **To avoid overwhelming.** (PUBLISHED-BY-COMPANY) The same redesign puts the facts needed to choose (such as an award or a chart rank) in front of you and moves Search and My List to the top, where they are easier to find. (INFERRED) It removes hunting, not choices.
- **What brings people back.** (PEER-REVIEWED) Autoplay: if you do nothing, the next episode starts after about 5 seconds.
- **Criticised or predatory.** (PEER-REVIEWED) In an experiment with 76 participants, switching autoplay off cut viewing by 21 minutes a day and sessions by 17 minutes on average. About a third planned to leave it off. (INDEPENDENT TEARDOWN) Texas sued Netflix in May 2026, calling autoplay a "dark pattern"; Netflix says the suit lacks merit (reply seen only in a search summary).
- **Relish could borrow.** (INFERRED) Put the two or three facts that decide a choice on the card itself (time, effort, what you need), so nobody opens ten pages to pick one.
- **Relish must not.** (INFERRED) Any default where doing nothing means more. On Relish, doing nothing must mean stopping.

Sources:
- About Netflix: Unveiling Our Innovative New TV Experience. https://about.netflix.com/en/news/unveiling-our-innovative-new-tv-experience (PUBLISHED-BY-COMPANY; FULL)
- An Experimental Study of Netflix Use and the Effects of Autoplay on Watching Behaviors (Proc. ACM Human-Computer Interaction, CSCW; arXiv copy read). https://arxiv.org/pdf/2412.16040 (PEER-REVIEWED; FULL)
- Irish Times: Texas accuses Netflix of spying on children (12 May 2026). https://www.irishtimes.com/media/2026/05/12/texas-accuses-netflix-of-spying-on-children-in-new-lawsuit/ (INDEPENDENT TEARDOWN; FULL)

### 6. Spotify

- **To impress.** (PUBLISHED-BY-COMPANY) Wrapped: once a year your own listening is handed back to you as a story about you.
- **To avoid overwhelming.** (PUBLISHED-BY-COMPANY) Human editors choose and explain playlists alongside the algorithm, and the company says it tries to balance the familiar with the new. (INFERRED) A playlist is a finite, named container with someone's judgement behind it.
- **What brings people back.** (INFERRED) Finite personal sets that refresh, plus a yearly ritual. The return is to something made for you, not to a counter you might lose.
- **Criticised or predatory.** (PEER-REVIEWED) Spotify's own researchers found recommended listening goes with less varied listening, and that people who become more varied do it by moving away from the algorithm. Listeners with varied taste were up to 25 percentage points less likely to leave. These are associations, not proof of cause.
- **Relish could borrow.** (INFERRED) A once-a-season "your plate, looking back" that shows variety of foods tried, made from data the reader chose to keep on their own device. Small sets chosen by a named person.
- **Relish must not.** (INFERRED) A recommender that only narrows. Never turn the look-back into a score, a ranking, weight or calories.

Sources:
- Spotify Newsroom: The Art and Science Behind Spotify Wrapped (2024). https://newsroom.spotify.com/2024-12-04/the-art-and-science-behind-spotify-wrapped/ (PUBLISHED-BY-COMPANY; FULL)
- Anderson and others. Algorithmic Effects on the Diversity of Consumption on Spotify (The Web Conference 2020; authors include Spotify staff). https://www.cs.utoronto.ca/~ashton/pubs/alg-effects-spotify-www2020.pdf (PEER-REVIEWED; FULL)

### 7. Duolingo

- **To impress.** (PUBLISHED-BY-COMPANY) Characters and milestone animations. New learners shown the new streak animation were 1.7 percent (relative) more likely to still be there after 7 days.
- **To avoid overwhelming.** (PUBLISHED-BY-COMPANY) In November 2022 it replaced a tree of choices with one path, because learners kept asking whether they were using it the "correct" way. Later it cut its type styles to a small set and used white space in place of boxes.
- **What brings people back.** (PUBLISHED-BY-COMPANY) The streak. Letting one lesson, instead of the full daily goal, keep it alive raised day-14 retention by 3.3 percent and daily active learners by 1 percent (both relative). Fewer learners then met their daily goal.
- **Criticised or predatory.** (PUBLISHED-BY-COMPANY) Its own blog says the long streak works through "loss aversion", our dislike of losing things. (PEER-REVIEWED) A study of nine years of forum posts plus 15 interviews documents people fixating on points, cheating for rank, stress over leagues, and quitting after a lost streak. It describes harms; it does not measure how common they are.
- **Relish could borrow.** (INFERRED) One obvious next step, with everything else still reachable. Lowering the first step until it is almost too small. Letting a missed day cost nothing.
- **Relish must not.** (INFERRED) Streaks, leagues or a sad mascot. Relish's own rules already ban streaks, and with food a broken streak can feel like a failed body.

Sources:
- Duolingo Blog: Improving the streak. https://blog.duolingo.com/improving-the-streak/ (PUBLISHED-BY-COMPANY; FULL)
- Duolingo Blog: The habit-building research behind your Duolingo streak. https://blog.duolingo.com/how-duolingo-streak-builds-habit/ (PUBLISHED-BY-COMPANY; FULL)
- Duolingo Blog: Introducing the new Duolingo learning path. https://blog.duolingo.com/new-duolingo-home-screen-design/ (PUBLISHED-BY-COMPANY; FULL)
- Duolingo Blog: Elevating craft, how we refreshed our core tabs. https://blog.duolingo.com/core-tabs-redesign/ (PUBLISHED-BY-COMPANY; FULL)
- Hadi Mogavi and others. When Gamification Spoils Your Learning (Learning at Scale 2022; arXiv copy, findings sections read). https://arxiv.org/pdf/2203.16175 (PEER-REVIEWED; FULL)
- ConductAtlas record of Duolingo's scraping clause. https://conductatlas.com/platform/duolingo/duolingo-terms-of-service/data-mining-and-scraping-tools-prohibited/ (INDEPENDENT TEARDOWN; SUMMARY)

### 8. Khan Academy

- **To impress.** (PUBLISHED-BY-COMPANY) Breadth, free, in one place. In 2026 it added gems, weekly streaks and an AI tutor built into each exercise.
- **To avoid overwhelming.** (PUBLISHED-BY-COMPANY) The 2026 "Learner Queue" replaces a list of assignments with a short path of daily or weekly missions, meant to remove the "What am I supposed to do now?" feeling.
- **What brings people back.** (INFERRED) Mostly a teacher assigning it. (PUBLISHED-BY-COMPANY) Left to choose, only around 15 percent of students with access to its AI tutor engage with it.
- **Criticised or predatory.** (INDEPENDENT TEARDOWN) The "5 percent problem": the headline gains came from the 4.7 percent who used it as recommended. (PUBLISHED-BY-COMPANY) Students called it "sometimes a bore" and "overwhelming".
- **Relish could borrow.** (INFERRED) One queue instead of a library wall. Show what is learned, not time spent. Help that appears after a mistake. Publishing how many people reach the dose.
- **Relish must not.** (INFERRED) Quoting results for the few who used it fully as if they were the result for everyone.
- Full account in step 3 below.

Sources:
- Holt. The 5 Percent Problem (Education Next, 2024). https://www.educationnext.org/5-percent-problem-online-mathematics-programs-may-benefit-most-kids-who-need-it-least/ (INDEPENDENT TEARDOWN; FULL)
- Khan Academy Blog: Meet the new Khan Academy classroom experience (2026). https://blog.khanacademy.org/meet-the-new-khan-academy-classroom-experience/ (PUBLISHED-BY-COMPANY; FULL)
- Khan Academy Blog: Khan Academy reimagined for districts (2025). https://blog.khanacademy.org/khan-academy-reimagined-for-districts-2026/ (PUBLISHED-BY-COMPANY; FULL)
- Khan Academy Blog: Learning in the open, what AI is and isn't changing (2026). https://blog.khanacademy.org/learning-in-the-open-what-ai-is-and-isnt-changing/ (PUBLISHED-BY-COMPANY; FULL)

### 9. Headspace

- **To impress.** (INFERRED) Friendly animated faces for an abstract subject. From general knowledge, not checked on the site, which we may not read.
- **To avoid overwhelming.** (INDEPENDENT TEARDOWN) With a consultancy it tested a short quiz that ends in one recommended course. Course starts rose from about 31 to about 63 percent.
- **What brings people back.** (INDEPENDENT TEARDOWN) Asking people to plan when they would meditate raised app opens by 7.5 percent. Active meditation days did not rise significantly: people came back, but did not meditate more.
- **Criticised or predatory.** (PEER-REVIEWED) A 2022 review covering 14 randomised trials of Headspace found that half of the Headspace trials (7 of 14) reported a conflict of interest involving the company or its rival Calm, and that 29 percent of the trials reported no data on whether people kept using it. Across 93 mental-health apps, a median of 3.3 percent of users opened the app on day 30; for meditation apps it was 4.7 percent (Headspace not reported separately).
- **Relish could borrow.** (INFERRED) Two or three questions, then one suggestion and the reason for it. Ask "when will you cook this?" And count the cooking, not the visit.
- **Relish must not.** (INFERRED) A free trial that silently becomes a charge (its terms say trials convert automatically). Reporting opens as if they were benefit.

Sources:
- Irrational Labs: How We Doubled Headspace Course Starts (written by the consultancy that ran the work). https://irrationallabs.com/case-studies/headspace-doubled-course-starts/ (INDEPENDENT TEARDOWN; FULL)
- Systematic review of Headspace and Calm trials (JMIR Mental Health 2022), through PubMed Central's programme interface. https://pmc.ncbi.nlm.nih.gov/articles/PMC9533203 (PEER-REVIEWED; FULL)
- Baumel and others. Objective User Engagement With Mental Health Apps (JMIR 2019). https://pmc.ncbi.nlm.nih.gov/articles/PMC6785720 (PEER-REVIEWED; FULL)
- Headspace terms and conditions (searched for the automated-access and trial clauses). https://www.headspace.com/terms-and-conditions (PUBLISHED-BY-COMPANY; FULL)

### 10. Notion

- **To impress.** (INDEPENDENT TEARDOWN) A large template library that shows at once how many things it can become.
- **To avoid overwhelming.** (INDEPENDENT TEARDOWN) A spare page plus a first-run checklist you complete inside the real tool, in place of a tour. Its founder is reported as pushing the team to strip down to the "golden path" most people take.
- **What brings people back.** (INFERRED) Your own work lives there. The pull is ownership, not a prompt.
- **Criticised or predatory.** (INDEPENDENT TEARDOWN) Too much white space can unnerve newcomers who cannot see where the features are, and commentators report a steep learning curve (the second point seen only in a search summary).
- **Relish could borrow.** (INFERRED) Teach inside the real thing: a first plate already half-filled, with three small things to try. Design the common path first.
- **Relish must not.** (INFERRED) A blank page as the first screen, or a wall of templates as the cure for it.

Sources:
- Appcues GoodUX: Notion's clever onboarding and inspirational templates. https://goodux.appcues.com/blog/notions-lightweight-onboarding (INDEPENDENT TEARDOWN; FULL)
- Designer Founders: The Ivanisms that power Notion (write-up of a talk by its founder). https://designerfounders.substack.com/p/ivan-zhao-notion (INDEPENDENT TEARDOWN; FULL)

### 11. Apple (apple.com)

- **To impress.** (INDEPENDENT TEARDOWN) Product pages where scrolling drives an animation and the page stops moving while it plays (called scrolljacking: the page takes over your scroll).
- **To avoid overwhelming.** (INDEPENDENT TEARDOWN) The same device, used well, shows one feature of a watch at a time so the detail never arrives all at once.
- **What brings people back.** (INFERRED) Nothing on the page itself. It is built for one visit and a decision, which is refreshingly finite.
- **Criticised or predatory.** (INDEPENDENT TEARDOWN) In Nielsen Norman Group's usability tests of scrolljacking sites, most participants were at least mildly disoriented, and goal-driven people had the least patience. The group also says Apple's 2025 Liquid Glass look "obscures content" by laying text over busy backgrounds.
- **Relish could borrow.** (INFERRED) One idea per screen, revealed in order. Relish already does this in its scroll stories; keep the reader's normal scroll speed and keep the top bar visible.
- **Relish must not.** (INFERRED) Taking over the scroll, text over a busy photo, or controls that move when nobody touched them.

Sources:
- Nielsen Norman Group: Scrolljacking 101. https://www.nngroup.com/articles/scrolljacking-101/ (INDEPENDENT TEARDOWN; FULL)
- Nielsen Norman Group: Liquid Glass Is Cracked, and Usability Suffers in iOS 26. https://www.nngroup.com/articles/liquid-glass/ (INDEPENDENT TEARDOWN; FULL)

### 12. Wikipedia

- **To impress.** (INFERRED) Almost nothing on purpose. The impression is scale and a footnote on every claim.
- **To avoid overwhelming.** (PUBLISHED-BY-COMPANY) The 2023 redesign capped the width of the text (960 pixels for the content area), because long lines are harder to read; studies it cites recommend 40 to 75 characters a line. A header that stays in view cut scrolls per session by 15 percent for logged-in users.
- **What brings people back.** (INFERRED) A question. (PEER-REVIEWED) 78 percent of reading sessions are a single page, so people get an answer and leave, and the site does not fight it.
- **Criticised or predatory.** (PUBLISHED-BY-COMPANY) Its own tests were not all wins, and it published the failures: a shaded layout test did not improve readability and edits fell 3.4 percent, so it was dropped. One menu move cut clicks on language links by 44.57 percent and had to be reworked. A search for criticism of its fundraising banners returned nothing usable.
- **Relish could borrow.** (INFERRED) A narrow column; a contents list that stays in view (its model predicts 53 percent more clicks from logged-in users); hover to preview a term; and being glad when one page was enough.
- **Relish must not.** (INFERRED) Letting sources become decoration. A footnote only earns trust if it opens and supports the sentence.

Sources:
- MediaWiki: Desktop Improvements, Features (test results). https://www.mediawiki.org/wiki/Reading/Web/Desktop_Improvements/Features (PUBLISHED-BY-COMPANY; FULL)
- MediaWiki: Limiting content width. https://www.mediawiki.org/wiki/Reading/Web/Desktop_Improvements/Features/Limiting_content_width (PUBLISHED-BY-COMPANY; FULL)
- MediaWiki: Desktop Improvements, Updates (Zebra test). https://www.mediawiki.org/wiki/Reading/Web/Desktop_Improvements/Updates/en (PUBLISHED-BY-COMPANY; FULL)
- Going Down the Rabbit Hole: Characterizing the Long Tail of Wikipedia Reading Sessions (arXiv copy; the 78 percent passage read). https://arxiv.org/pdf/2203.06932 (PEER-REVIEWED; FULL)

### 13. NYT Cooking

- **To impress.** (INDEPENDENT TEARDOWN) A large photograph opens every recipe. Its former product lead says re-shooting an old recipe made people think it was new.
- **To avoid overwhelming.** (INDEPENDENT TEARDOWN) The page follows the order of cooking: picture, ingredients, steps. Comments are called Notes, and in 2019 a person approved or rejected every one, turning away notes from people who had not made the dish.
- **What brings people back.** (INDEPENDENT TEARDOWN) The Recipe Box: you come back to what you saved, named after a thing people keep in a kitchen.
- **Criticised or predatory.** (INDEPENDENT TEARDOWN) The New York Times settled a suit by the New York Attorney General that alleged cancelling was made hard, with 14 dollars per eligible subscriber. This was about Times subscriptions in general, not Cooking in particular. A student critique notes there was no way to change the serving size (2025).
- **Relish could borrow.** (INFERRED) Notes from people who cooked it, with the prompt "What did you change?" and a person reading each. A keepable recipe box. Steps in the order hands need them.
- **Relish must not.** (INFERRED) Easy to join, hard to leave. Unsubscribing from Relish stays one click.

Sources:
- Upstatement: Launch lessons with Amanda Rottier (former NYT Cooking product lead). https://upstatement.com/blog/launch-lessons-with-amanda-rottier-faith-in-the-nyt-cooking-community (INDEPENDENT TEARDOWN; FULL)
- The Ringer: How NYT Cooking Became the Best Comment Section on the Internet (2019). https://www.theringer.com/2019/02/07/food/nytcooking-comment-section (INDEPENDENT TEARDOWN; FULL)
- Pratt Institute: Design Critique, NYT Cooking mobile app (student work, 2025). https://ixd.prattsi.org/2025/02/design-critique-nyt-cooking-mobile-app/ (INDEPENDENT TEARDOWN; FULL)
- ClassAction.org: New York Times Subscription AG Settlement (2026). https://www.classaction.org/news/new-york-times-subscription-ag-settlement-ends-lawsuit-over-cancellation-processes (INDEPENDENT TEARDOWN; FULL)

### 14. Brilliant

- **To impress.** (INDEPENDENT TEARDOWN) Live animation in the lesson: the streak animation moves in step with the rising number, and characters react to your answers.
- **To avoid overwhelming.** (INDEPENDENT TEARDOWN) The studio that redesigned it says the game elements had to not be "too distracting", and built a path that shows direction while leaving the learner free to choose.
- **What brings people back.** (INDEPENDENT TEARDOWN) Streaks, leaderboards and small celebrations. The stated measure of success was keeping people after week one.
- **Criticised or predatory.** (INFERRED) The sources we could read measure retention and quote happy reviews. Our one search found no independent study of whether people learn more. That is "not found by one search", not proof there is none.
- **Relish could borrow.** (INFERRED) Do first, then explain: let the reader move something and see the food change before the paragraph arrives. Answer a wrong guess with what it shows, not a red cross.
- **Relish must not.** (INFERRED) Leaderboards for food. Claiming it teaches because people enjoy it.

Sources:
- ustwo: Brilliant case study (the studio that did the work). https://ustwo.com/work/brilliant/ (INDEPENDENT TEARDOWN; FULL)
- Rive: How Brilliant.org motivates learners with animations (written by the tool's vendor). https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations (INDEPENDENT TEARDOWN; FULL)

### 15. Low-tech Magazine, solar edition (our pick: a site that stops)

- **To impress.** (PUBLISHED-BY-COMPANY) The page background is a battery gauge: its height shows the charge left in the solar battery running the server.
- **To avoid overwhelming.** (PUBLISHED-BY-COMPANY) Pages average under 0.5 megabytes, about a fifth of the old design, with pictures reduced to a few greys.
- **What brings people back.** (PUBLISHED-BY-COMPANY) A battery meter and a weather forecast help visitors plan when to read. (INFERRED) It respects that you have somewhere else to be.
- **Criticised or predatory.** (PUBLISHED-BY-COMPANY) Its own audit: online 95.26 percent of a 351-day period, so dark for 399 hours, and a software upgrade once knocked it offline nightly. (INFERRED) Fine for essays, not for anything someone needs at the moment they need it.
- **Relish could borrow.** (INFERRED) A visible, honest limit that has a real reason. Light pages that open on a weak phone signal. Saying when the page is done.
- **Relish must not.** (INFERRED) Going dark on help and safety pages, or faking a limit we do not have.

Sources:
- Low-tech Magazine: About the solar powered website. https://solar.lowtechmagazine.com/about/the-solar-website/ (PUBLISHED-BY-COMPANY; FULL)
- Low-tech Magazine: How Sustainable is a Solar Powered Website? (2020). https://solar.lowtechmagazine.com/2020/01/how-sustainable-is-a-solar-powered-website/ (PUBLISHED-BY-COMPANY; FULL)

### 16. GOV.UK (our pick: a site that ends well)

- **To impress.** (INFERRED) It does not try to. The impression is that it works.
- **To avoid overwhelming.** (PUBLISHED-BY-COMPANY) "Do less" and "Do the hard work to make it simple" are written principles. Its guidance since 2015 is to start with one question per page, which handles errors, branches and saving better.
- **What brings people back.** (INFERRED) Need. Success is not having to come back.
- **Criticised or predatory.** (PUBLISHED-BY-COMPANY) A commenter on its own post reports that one question at a time overwhelmed people in very long forms, so they grouped related questions. Its design system also says research is still needed on confirming one part of a bigger task.
- **Relish could borrow.** (PUBLISHED-BY-COMPANY) The ending: a confirmation page says it is done, then "What happens next". (INFERRED) Every Relish article and plan should close that way: you are done, here is the one thing to do in your kitchen, close the tab.
- **Relish must not.** (INFERRED) Copying the plainness without the research behind it. Plain is the result of cutting, not the method.

Sources:
- Government Design Principles. https://www.gov.uk/guidance/government-design-principles (PUBLISHED-BY-COMPANY; FULL)
- Design notes blog: One thing per page (2015), with comments. https://designnotes.blog.gov.uk/2015/07/03/one-thing-per-page/ (PUBLISHED-BY-COMPANY; FULL)
- GOV.UK Design System: Confirmation pages. https://design-system.service.gov.uk/patterns/confirmation-pages/ (PUBLISHED-BY-COMPANY; FULL)

## Step 3. Khan Academy in depth

### What mastery learning is

Mastery learning means you show you can do one thing before moving to the next, and you may retry until you can. A normal class moves on by date, so a gap in fractions is still there when algebra arrives. On Khan Academy a skill moves through "attempted", "familiar", "proficient" and "mastered" as you answer correctly [K1]. The important design choice is what gets counted: the skill, not the time or the streak.

### Does it work, and who paid?

| Study | Design | Result | Who ran or funded it | Read |
|---|---|---|---|---|
| Khan Academy 2022, 99 districts, as reported by Holt [K2] | Compares pupils by how much they used it | 0.26 SD for those using it as recommended, 30 minutes a week or more. That was **4.7 percent** of pupils | Khan Academy's own researchers | Original NOT READ; Holt FULL |
| Khan Academy, school year 2022-23, about 350,000 pupils in grades 3 to 8 [K1] | Same kind: an association, not a trial | About 20 percent more growth than expected, effect size 0.36, for those at 30 minutes a week or 18 hours a year. About **9 percent** (33,000) got there | Khan Academy | FULL |
| Eames and others, PNAS (Proceedings of the National Academy of Sciences) 2026, over 200,000 pupils, three years [K3] | Compares the same teacher's classes as their use changes. Stronger than the two above, but not randomised | Typical class practised about **11 minutes a week**, gaining **0.031 SD**. Projected **0.085 SD** at 30 minutes a week. Higher-achieving pupils gained most | Grants: Canada's Social Sciences and Humanities Research Council; Smith Richardson Foundation. Two authors work at Khan Academy. A published correction adds that two others sat, unpaid, on its research advisory committee from 2021 to 2024 [K4] | FULL |
| Oreopoulos and others 2024, weekly coaching for teachers [K5] | Two randomised field experiments. Working paper, not peer reviewed | 0.12 to 0.22 SD. But in the year-long experiment there was **no significant effect across all of grades 3 to 8**; the gain was in grades 3 to 6, where pupils practised about five times more than older ones | Social Sciences and Humanities Research Council, America Achieves, J-PAL (the Abdul Latif Jameel Poverty Action Lab), Overdeck Family Foundation, Notre Dame's LEO lab | FULL, in part |
| SRI Education, 2011 to 2013, 20 schools [K6] | A study of how teachers used it, not whether it raised scores | No effect claim should rest on it | The Gates Foundation, which also backed the pilot being studied | Project page FULL; report NOT READ |

**What this adds up to (INFERRED).** There is a real, small, positive effect that grows with practice. The headline numbers (0.26, 0.36) come from pupils who chose, or were steered, to practise a lot, and such pupils may differ in other ways. When researchers compared the same teacher's classes instead, the projected effect at the same dose was 0.085: roughly a third or less of the headline.

### The 5 percent problem

Laurence Holt gave it the name in Education Next in 2024 [K2]. Most maths programmes publish results for pupils who "used the program as recommended", and the share who did is "usually buried in a footnote". For Khan Academy it was 4.7 percent.

How many reach the dose, by source:
- **4.7 percent** in the 2022 study (INDEPENDENT TEARDOWN, FULL) [K2].
- **About 9 percent** in 2022-23 (PUBLISHED-BY-COMPANY, FULL) [K1].
- **About 11 minutes a week on average**, against a target of 30 (PEER-REVIEWED, FULL) [K3].

These use different samples and years, so 4.7 to 9 is not a trend line. All three say the same thing: the recommended dose is not what normally happens.

Holt also watched pupils use such programmes. Khan Academy counted watching the help video as a hint that lost points, so few watched, and one pupil was stuck on a question because of the word "isolate", which the page gave no way to look up [K2]. **For Relish (INFERRED):** never charge for help, and make every hard word tappable. The glossary already does the second.

### What is dated about the design

- (PUBLISHED-BY-COMPANY, FULL) Khan Academy's own account of its redesign quotes pupils calling the old product "sometimes a bore" and overwhelming, unsure what to work on next, and an engineer saying it was not fully accessible [K7].
- (PUBLISHED-BY-COMPANY, FULL) The 2026 fix is a Learner Queue: assignments arranged as a short path with one clear next step, and missions in small steps [K8].
- (PUBLISHED-BY-COMPANY, FULL) The same release adds gems, weekly streaks and accessories for the tutor character [K8].
- (INFERRED) So two eras sit together. The dated part is the library wall: a giant tree of courses that assumes you know where you are. The queue repairs that. The gems import the mechanic other sites here are criticised for. We could not open the live site to check any of it; the bot check stopped us.

### Khanmigo, the AI tutor: what has been published

| Evidence | Finding | Tag and read |
|---|---|---|
| Independent randomised trial, two years, 18 Tennessee middle schools, August 2026 [K9] | Being assigned Khan Academy with Khanmigo: **0.06 to 0.08 SD** a year; 0.14 SD implied for a full year of active use. These gains "resemble those from Khan Academy practice without AI". 96 percent tried it. The middle pupil messaged it on a third of practice days, and in **17 percent** of sessions containing a mistake. Only 14.5 percent of messages held a maths question or a step of reasoning | INDEPENDENT TEARDOWN (working paper, not peer reviewed), FULL in part. Funded by Smith Richardson Foundation, two Canadian research councils and J-PAL |
| Khan Academy's reply [K10] | Puts the weight on the 0.14 figure | PUBLISHED-BY-COMPANY, FULL |
| Company experiments, May 2026 [K11] | Giving the tutor the pupil's recent history and missing earlier skills raised getting the next question right by 3.4 and 2.7 percent | PUBLISHED-BY-COMPANY, FULL. Next question only, not lasting learning |
| Company update, 2026 [K12] | "Only around 15%" of pupils with access engage with it | PUBLISHED-BY-COMPANY, FULL |
| Chalkbeat interview, April 2026 [K13] | Founder Sal Khan: "For a lot of students, it was a non-event" | INDEPENDENT TEARDOWN, FULL |
| Hechinger Report, September 2026 [K14] | Help now appears after a mistake instead of waiting to be asked | INDEPENDENT TEARDOWN, FULL |

**Read the trial carefully (INFERRED from [K9]).** It does not show the AI did nothing. It tested the bundle against ordinary remedial maths, so the AI's own share was not measured directly; the comparison with "Khan without AI" leans on other studies. Opening the tutor automatically from January 2026 gave no detectable change either [K9], so a more visible button is not the whole answer.

## AI-era learning design

The question that sorts these studies is simple: **was learning measured with the AI switched off?** Practice scores with AI on mostly show what the AI can do.

| Study | Who and how | With AI on | With AI off | Tag and read |
|---|---|---|---|---|
| Bastani and others, PNAS 2025 [A1] | Nearly 1,000 high-school pupils in Turkey; plain chatbot, guarded tutor giving hints, or no AI | Practice up 48 percent (plain), 127 percent (guarded) | Exam **17 percent worse** for the plain chatbot; guarded tutor about the same as no AI. Pupils were too optimistic about what they had learned | PEER-REVIEWED paper NOT READ (journal site is a wall). Numbers read FULL in the authors' own university's article |
| Kestin and others, Scientific Reports 2025 [A2] | 194 Harvard physics students; each had one lesson by AI tutor at home and one active class | Not the outcome | Test straight after was better with AI: effect 0.63 SD by one method, 0.73 to 1.3 by another, in a middle time of 49 minutes against 60 | PEER-REVIEWED, FULL. Two lessons, one course, tested the same day. The tutor was carefully scripted |
| LearnLM and Eedi, October 2026 [A3] | 1,179 pupils, 10 UK state schools, 10 weeks; human tutors checked the AI's messages and passed 94.7 percent unchanged | Fixing a mistake: about 57 percent with AI, 58 percent with a human, 43 percent with standard help | Standardised maths test: **no overall advantage** for AI (-0.01 and +0.02 SD) or for the human tutor (-0.09, range includes zero) | PUBLISHED-BY-COMPANY (Google ran it), FULL in part |
| Oreopoulos and others, August 2026 [A4] | Over 6,000 US middle-school pupils; AI or not, crossed with must-master-it or not | More right answers on the next try after a mistake | A week later, mastery alone did not help; AI inside mastery gave gains only "marginally significant" | INDEPENDENT TEARDOWN (working paper), ABSTRACT |
| Contractor and Reyes, 2026 [A5] | 211 undergraduates; AI allowed or not while studying | Essays 0.34 SD better | Knowledge test 0.28 SD better at once; 0.21 SD a week later, but that could be chance (p = 0.068, meaning a gap that size would turn up about 7 times in 100 by luck alone) | INDEPENDENT TEARDOWN (preprint), FULL in part |
| Dang and Do, October 2026 [A6] | Essay reviewing trials in poorer countries | | Programmes in Ghana, Nigeria and Sierra Leone raised learning measured without AI. A large rural China trial found no gain from AI personalising over plain practice | INDEPENDENT TEARDOWN (discussion paper), ABSTRACT |

**Pooled results.** A meta-analysis combines many studies into one average.
- Older, rule-based tutoring software in US schools: **0.271 SD** across 18 studies (INDEPENDENT TEARDOWN, preprint, ABSTRACT) [A7].
- AI and learning broadly, 67 meta-analyses pooled: 0.629 SD as published, **0.196 SD** once corrected for the habit of publishing only good news, with a range from 0.000 to 0.323. For generative AI in science and maths: 0.839 falls to 0.076. The review reporting these calls both corrected figures uncertain. (SUMMARY: we read another paper's account [A8], not the originals.)
- **A widely cited meta-analysis claiming 0.867 was retracted on 22 April 2026** [A8]. If anyone offers "ChatGPT improves learning by 0.87", that is the one. Do not cite it.

**What the pattern suggests for design (INFERRED).** The mechanism that fits all of this: learning happens when you pull an answer out of your own head and find out whether it was right. A chatbot that hands over the answer removes the pull, so practice looks wonderful and the exam does not. Hints keep the pull. The same thing happens with satellite navigation: you arrive every time and never learn the town. So:
1. Let the reader try first; help second.
2. Offer help at the mistake; do not wait to be asked. People are poor at asking.
3. Give a hint before an answer.
4. End with one go unaided.
5. Judge it by what people can do a week later with the tool closed, never by messages sent.

### Personalisation, and the learning-styles caution

"Learning styles" is the idea that a visual learner should be taught with pictures and a listener with sound. For it to be true, pictures must help the first and sound must help the second: the results have to cross over.
- (PEER-REVIEWED, FULL) A 2024 meta-analysis (21 studies, 1,712 people) found a small average benefit from matching, 0.31 SD, but only **26 percent** of the outcomes showed the cross-over. The authors call the benefit "too small and too infrequent" to adopt widely, and the studies low in quality [A9].
- (INFERRED) Personalising by what someone already knows is a different idea with better footing. Khan Academy's own experiment improved when the tutor knew which earlier skills were missing [K11]. Even so, the China result above is a warning that "personalised" is not a benefit in itself.

**For Relish (INFERRED).** The five voices (Didi, Quick, Easy read, Playful, Deep dive) are a matter of taste and reading ease. Say that. Never say a voice "matches how you learn". Personalise on facts that change the advice: what is in the kitchen, how much time there is, what someone has already read.

## What to borrow, what never to copy

**Six to borrow** (INFERRED, each resting on the source named)
1. **One obvious next step**, with the rest still reachable. Duolingo's path, Khan's queue, Headspace's quiz (course starts about 31 to 63 percent).
2. **A real ending.** GOV.UK's "What happens next", Instagram's finish line without the feed that follows it. Close each article with one thing to do in the kitchen.
3. **Doing nothing means stopping.** No autoplay, no endless list, quiet by default.
4. **Help at the mistake, hint first, then a go unaided.** For the games, the plate builder and the chat.
5. **Notes from people who cooked it**, read by a person, prompted with "What did you change?" NYT Cooking.
6. **Reading comfort as the luxury**: narrow column, contents list that stays in view, small pages, and an honest limit shown plainly. Wikipedia and Low-tech Magazine.

**Three nevers** (INFERRED)
1. **Loss as the hook**: streaks, leagues, sad mascots. It works, by Duolingo's own numbers, and that is the problem. Note the bind: Duolingo's evidence is that streaks raise retention. Relish gives up that gain on purpose, because a missed day around food can turn into shame.
2. **Endless feeds and autoplay, with a wellbeing button as cover.** 1.5 minutes at TikTok; 1.8 percent of teens at Instagram.
3. **Claims without the denominator.** "Works if used as recommended" without saying how many did; "opens rose" as if it were benefit; "matched to your learning style". And its cousin, easy to join and hard to leave.

**Where the easy guess fails.** Three results here cut against intuition:
- More visits did not mean more benefit. Headspace's planning prompt raised opens 7.5 percent, and active meditation days did not rise significantly.
- Making the goal easier kept people longer but had them do less: Duolingo's easier streak raised retention, and fewer people met their daily goal.
- The better-looking layout lost. Wikipedia's shaded design did not improve readability, and it was dropped.

## Sources for step 3 and the AI section

- [K1] Khan Academy efficacy results, November 2024. https://blog.khanacademy.org/khan-academy-efficacy-results-november-2024/ FULL
- [K2] Holt, The 5 Percent Problem, Education Next 2024. https://www.educationnext.org/5-percent-problem-online-mathematics-programs-may-benefit-most-kids-who-need-it-least/ FULL
- [K3] Eames, Brunskill, Yamkovenko, Weatherholtz, Oreopoulos, PNAS 2026, doi 10.1073/pnas.2507708123 (PubMed Central PMC12773755). FULL, key sections
- [K4] Correction to K3, doi 10.1073/pnas.2604984123 (PMC12974481). FULL
- [K5] Oreopoulos, Gibbs, Jensen, Price, EdWorkingPaper 24-1036. https://edworkingpapers.com/sites/default/files/ai24-1036.pdf FULL, in part
- [K6] SRI project page. https://www.sri.com/education-learning/project/research-on-the-use-of-khan-academy-in-schools/ FULL (page only)
- [K7] Khan Academy reimagined for districts. https://blog.khanacademy.org/khan-academy-reimagined-for-districts-2026/ FULL
- [K8] Meet the new Khan Academy classroom experience. https://blog.khanacademy.org/meet-the-new-khan-academy-classroom-experience/ FULL
- [K9] Oreopoulos and Low, One Click Away, EdWorkingPaper 26-1551. https://edworkingpapers.com/sites/default/files/ai26-1551.pdf FULL, in part
- [K10] Khan Academy's reply. https://blog.khanacademy.org/what-i-found-compelling-in-a-new-randomized-trial-of-khan-academy-in-math-intervention/ FULL
- [K11] How Khan Academy is building a better AI tutor. https://blog.khanacademy.org/how-khan-academy-is-building-a-better-ai-tutor-our-most-recent-learnings/ FULL
- [K12] Learning in the open. https://blog.khanacademy.org/learning-in-the-open-what-ai-is-and-isnt-changing/ FULL
- [K13] Chalkbeat, 9 April 2026. https://www.chalkbeat.org/2026/04/09/sal-khan-reflects-on-ai-in-schools-and-khanmigo/ FULL
- [K14] Hechinger Report, September 2026. https://hechingerreport.org/proof-points-khanmigo-math-ai-tutor/ FULL
- [A1] Bastani and others, PNAS 2025, 122(26), e2422633122: NOT READ. Numbers from Knowledge at Wharton, https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education/ FULL
- [A2] Kestin and others, Scientific Reports 2025 (PMC12179260). FULL
- [A3] LearnLM and Eedi trial report. https://services.google.com/fh/files/misc/learnlm_oct26.pdf FULL, in part
- [A4] Oreopoulos, Liut, Sungu, Low, EdWorkingPaper 26-1552. https://edworkingpapers.com/sites/default/files/ai26-1552.pdf ABSTRACT
- [A5] Contractor and Reyes, arXiv 2607.08849. https://arxiv.org/pdf/2607.08849 FULL, in part
- [A6] Dang and Do, IZA Discussion Paper 19025. https://docs.iza.org/dp19025.pdf ABSTRACT
- [A7] Leite and others, arXiv 2511.04997. https://arxiv.org/pdf/2511.04997 ABSTRACT
- [A8] arXiv 2612.13798, Appendix L. https://arxiv.org/pdf/2612.13798 That appendix read; the studies it reports NOT READ, so SUMMARY for their numbers
- [A9] Clinton-Lisell and Litzinger, Frontiers in Psychology 2024, doi 10.3389/fpsyg.2024.1428732. FULL

## Searches run, including empty ones

"Empty" means not found by that search. It does not mean it does not exist.

**Khan Academy and AI tutoring**: the 5 percent problem; Khanmigo randomised trial; Khan Academy with Stanford in PNAS; weekly coaching trial; MAP Accelerator with SRI and Gates (SRI missing in the first search, found in a second); SRI 2014; Khan redesign and "non-event"; Bastani; Kestin; AI tutoring meta-analyses; 2026 AI tutor trials; learning styles.

**Sites that gave usable results**: Duolingo streak experiments; Duolingo redesign; Netflix autoplay; Netflix Texas lawsuit; Headspace trials and onboarding; mental-health app retention; Wikipedia 2023 redesign; Wikipedia reader behaviour; Low-tech Magazine; digital addiction experiment; Instagram "all caught up" (twice); European Commission on TikTok; TikTok 60-minute limit; YouTube break reminders and Mozilla audit; Spotify listening diversity; Brilliant with Rive and ustwo (second attempt); NYT Cooking notes; NYT cancellation settlement (second attempt); Notion design and onboarding (twice); Apple Liquid Glass; scrolljacking; Facebook 2018 ranking change; how TikTok recommends; gamification misuse; automated-access terms for Duolingo, Notion and Wikimedia.

**Empty for**:
- studies of streak anxiety in Duolingo users, and gamification misuse studies from 2024-25 (a 2022 one was found)
- the widely repeated Facebook "50 million hours a day" figure, so it is not used
- Instagram's own "all caught up" post (press quoting it was used)
- an official Netflix page on "Are you still watching?"
- Spotify home redesign, dark patterns, and the 30-track Discover Weekly claim
- an independent study of whether Brilliant teaches
- legal action against Headspace over renewals
- Notion design posts by the company, and a "sugar-coated broccoli" quotation attributed to it
- New York Times annual-report figures on Cooking
- research on users' sense of control on TikTok
- criticism of Wikipedia's fundraising banners
- GOV.UK confirmation pages (fetched directly instead)

## Walls and limits

**Site home pages not used, and why**
- Robots file bars us: Facebook, Instagram, TikTok, Netflix, NYT Cooking, and Spotify (through the address it redirects to).
- Terms bar automated access: YouTube, Apple, Headspace, Brilliant. Duolingo too, going by a third-party monitor's quotation (SUMMARY).
- Bot check: Khan Academy. Its blog, on a separate address, was open and was read.

**Our own slips, for the record.** The order should have been terms first, page second. Home pages of YouTube, Headspace, Apple, Brilliant and Spotify's redirect address were fetched by script before their bars were known, and Duolingo's before its terms clause was found. All were deleted and nothing from them is used here. One Brilliant help page and one Apple developer page were also fetched after the bar was known; both were deleted. The first lines of the Apple page may have been displayed. Neither is used.

**Source hosts skipped because they name our crawler or refuse it**: mozillafoundation.org, niemanlab.org, the74million.org, growth.design, theverge.com, techcrunch.com, danmeyer.substack.com, netflixtechblog.com, open.nytimes.com.

**Refused or blocked (one try each)**: pnas.org, news.stanford.edu, sec.gov, investors.duolingo.com, mental.jmir.org (an empty reply). Already known as walls and not tried: nature.com, link.springer.com, dl.acm.org. Where a paper was deposited openly in PubMed Central, we read it through that library's public programme interface.

**Read in part, though tagged FULL**: K3, K5, K9, A3, A5, the Netflix autoplay paper, the Duolingo gamification paper, the Wikipedia reading-sessions paper, the Headspace review, the app-retention paper, and the Spotify diversity paper. The abstract, the results used and the funding or conflict statements where shown were read; the rest was not.

**Not checked**: no live product was opened, so nothing here describes a screen we saw. Company experiment numbers (Duolingo, YouTube, Khan Academy, Headspace) are as they reported them; we saw no underlying data.
