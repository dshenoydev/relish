**The priority, in Amit's words (2026-12-13): "The most important thing is getting clients to sign up."** This
section is the sign-up funnel (the path a visitor takes from arriving to booking) as it stands. Each blocker is listed
with its owner and the smallest step that clears it.

### The funnel today
| Step | Where | State |
|---|---|---|
| 1. Arrive | the home page; a first-visit flow (`/start`) for new visitors; 302 articles | Built (og preview). The production domain relish.org.uk does not resolve. |
| 2. Get one useful thing | the aha excerpt at the end of the first-visit flow | Built. |
| 3. Meet Diya | `/diya`; the end block of every article; "Or talk it through with Diya" at the end of the flow | Built. |
| 4. **Book a free consultation** | the button on `/diya`, driven by `diya.cta.href` in `src/content/community.json` | **Missing.** The page says "booking opens soon", because no booking link exists. |
| 5. Intake before the call | `tools/consult/intake-schema.json` (on a fake client only) | Designed. There is no live form: where real client data lives is Amit's decision (Q2 on thread 1a26edeb463f1bb9). |

### The one change that opens sign-ups
**Diya makes a free booking page in her own account**, for example on Cal.com or Calendly: a 20-minute free
consultation that asks only for her name, email and a time. She pastes the link in one place:
`src/content/community.json` → `diya.cta.href`. The button then goes live on `/diya`, at the end of every article,
and at the end of the first-visit flow.
- **Why this route:** the booking tool holds the client's name and email, not us. Relish stores no client data, so
  the "where does client data live" decision is not on the path to the first sign-ups.
- **Owner:** Diya, about 10 minutes. Creating an account is hers to do; we never do it for her.
- **After it, still needed:**
  1. relish.org.uk must resolve (Diya's domain settings).
  2. The og site must go to production, which needs Amit's push yes once the repo is private.
  3. The privacy page's draft needs one paragraph saying the booking tool holds name and email.

### Diya's recipes and posts on Relish (secondary)
This ranks below sign-ups, which are the priority. The routes, easiest first:
1. **Pasted links, shown through official embeds (default).**
   - Diya pastes the address of an Instagram, YouTube or TikTok post into one list.
   - A `/kitchen` page ("From Diya's kitchen") shows each post through the platform's own embed code (the snippet the
     platform provides for showing a post on another site). Nothing is copied.
   - It needs no new account, and nothing changes on her side.
2. **A Notion "Recipes" table.**
   - She adds a row (title, photo, ingredients, steps), and the next build turns it into a recipe page.
   - It needs the Notion connection that is already planned for the newsletter. That connection must be moved to her
     workspace first (HANDOFF §4).
3. **An automatic feed of her account.**
   - Instagram's own API (its interface for other programs) needs a business account and an app review.
   - Third-party feed widgets add tracking and a cost.
   - Not now.

Status: route 1 is designed, not built. Building it is a small piece of work, done after the sign-up items.

### "Relish pays for itself" and pricing
The relish-food-worlds swarm is writing a sourced study into `inbox/food-worlds/`. It estimates the average saving
by age group (food waste, takeout versus cooking, groceries, diet-related health costs) and what dietitians and
coaches charge. This section will show it once it arrives and has been checked.

It will not be used in marketing until the numbers hold: a savings claim is an advertising claim.
