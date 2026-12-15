Built 2026-12-15 on the og preview (og commit b8fc6c0). Try it fresh: https://og.relish-nutrient-atlas.pages.dev/?tour=1

### Watch it
VIDEOS

### What moves, and what each part is for
Seven moving parts, and what each does for people who prefer no motion.

| Part | What it does | When it stays still |
|---|---|---|
| Loading mark | The Relish ring draws itself while the page's code loads, then opens onto the page. No added wait | Readers without JavaScript never see it |
| First-visit tour | Food modelled in Blender (a 3D program) flies in, you pick the look, then five small cards point at real parts of the page | Skip or Esc at any step; once per device |
| Search box | Types a real question, waits, deletes it, types the next. 18 questions, each tested to find a match | Stops when you tap the box |
| Look switch | The new look opens as a circle from your finger, with food thrown out along its edge, in about 0.8 seconds | A quick fade |
| Four home cards | The plate fills, nutrient bars rise and fall as foods come and go, a book turns, a knot loosens into a bowl | Only while on screen |
| Tab intros | 13 tabs, 4 nutrient sub-tabs and 24 nutrient pages. Plays on the first visit, then folds to "Replay the intro" | A still last frame |
| Sample chat | `/demo/chat`: a made-up client, worked-out savings, nutrients before and after, and what studies say about feeling different | Shows the whole chat at once |

### How the numbers are kept honest
- **Vitamins to scale:** each ball's volume follows the daily requirement in milligrams. Vitamin C is about 31,000 times vitamin B12, so a flat chart would hide B12. Volume keeps both visible: B12's ball is about 3% as wide as C's.
- **Who runs short:** vitamins D 95%, E 84%, C 46%, A 45% of US adults below the average requirement from food alone (Reider 2020, 26,282 adults, full paper read). Skin also makes vitamin D in sunlight, and the panel says so.
- **Nothing typed by hand:** two scripts build the data from our nutrient articles and the US Department of Agriculture food table, and stop if a requirement disagrees with its article.
- **Single-nutrient intros use normal portions,** not 100 g. The first version said curry leaves cover 109% of a day's iron; nobody eats 100 g of curry leaves.

### The render check
39 addresses, two widths (390 and 1280 pixels), both looks: 156 full-page screenshots. No sideways overflow and no page that failed to render. Three things were fixed on the way: crowded phone thumbnails, percentage tags over a caption, and an old pop-up that covered the new intro.

### What was not built, and why
- **No Google Flow video.** Drawn motion is lighter on a phone (1.3 MB for all the 3D) and can show exact figures; generated video cannot.
- **No store price book.** The file holds only a header row, so the chat uses dated US average prices and one Boston menu.
- **Nutrients with no set requirement** have no intro of their own.
