# The Saltbox Inn — design notes for the rebuild

Written before any code, per the design research in
`~/workspace/research_notes/design-mastery-20261201/` (report §2 method,
direction-saltbox.md). This file is the brief the build is checked against.

## Subject inventory — facts only this inn has

- A saltbox house: two storeys in front, one in back, a long roof sloping
  down the rear — asymmetric by architecture. Built 1790 by Captain Elias
  Ward with coasting-trade money; the Ward family stayed until 1962.
- 12 Bay View Street, Camden, Maine. The harbor is ten minutes' walk
  downhill; Mt. Battie is the view on all the postcards.
- Six rooms, each different "because the house made them that way":
  Harbor $185/$215 · Widow's Walk $175/$205 · Captain's $165/$195 ·
  Kitchen Garden $150/$180 · Porch $140/$165 · Twins' $130/$155.
  Maine lodging tax 9%, itemised and shown before anyone commits.
- Martha & Tom Ellery since 2004. Martha was the breakfast cook here
  before she was the owner; Tom crews on the *Mercantile* two days a
  week; the roof has been fixed twice; the floor slopes; there is a dent
  in the Widow's Walk beam we no longer paint over.
- Coffee out at 6:30. Breakfast at 8, at the big table, eggs from a farm
  two roads over. Early leavers get a packed breakfast if they ask.
- One dog, in the Kitchen Garden Room only, $25 a stay. Cats are a no —
  Martha is allergic, which settles most questions in this house.
- Check-in 3 PM until about 9; later arrivals get the porch light and a
  key in the red box by the red front door. Check-out 11, noon if the
  room is free. Cancellation free to 7 days out, then the first night
  unless the room rebooks.
- The guest book has been running since 1998: 22 years hosting,
  5,000+ guests, 1 in 3 stays is somebody coming back.
- The Wi-Fi does not reach the Widow's Walk some days. It says so on
  the site, in print, on purpose.

## The one job

Get a visitor who is comparing Camden inns to **check their dates
against the real book — and book direct, knowing the whole price,
tax included, before they commit.** Everything else is the walk to
that diary.

## Idea sentence

**On this page, the house itself becomes the layout — its sloping,
asymmetric shape sets the grid, and the page reads like walking
through it: the street, the porch, the breakfast room, up the stairs
to the rooms.**

Competitor-swap test: Camden has other inns; none of them is a 1790
saltbox, and none can draw its floor plan as a page. The silhouette is
this building's alone. It passes outright.

## Direction decisions

**Structural DNA:** *the house, walked through.* Chapters are named for
the house, not for marketing. The saltbox's long rear pitch — a shallow
diagonal — is the recurring geometry: the hero photograph is cropped on
the slope, chapter transitions sit on it, the diary is ruled like a
book. No two of our five sites share a skeleton; this one is a walk.

**Page rhythm (home), no two neighbours alike:**
the Street (full-bleed photograph, CAMDEN over it, nothing else) →
the Porch (one quiet text chapter, good-to-know notes in the margin) →
the Diary (the next fortnight from the real book, and the date form) →
the Breakfast Room (full account, one photograph) → the Bay (one
photograph, drifting slowly, nothing else) → up the Stairs: the Rooms
(an index you read — name at full size, one true line, the rate) →
the House's Story (1790 → 1998 → 2004 → this morning) → Good to Know
(the two honest lists, the questions people ask) → the Guest Book.

**Typography:** Bitter stays — it is the voice of a house with a guest
book — but committed at last. CAMDEN at `clamp(3.4rem, 10vw, 9rem)`
over the hero photograph. Chapter heads `clamp(2.4rem, 5.5vw, 4.2rem)`.
Room names in the index 2.4–3rem. Story chapters open with a drop cap.
Body Public Sans 16.5px, measure ≤66ch. Display tracking −0.02em.
Five sizes per page, far apart. The old 2.35rem headline ceiling — the
most "brochure" thing on the site — is gone.

**Colour (open question 1 — default taken: yes, leave the cream):**
- Ground: harbour white `#F2F3F1` — cooler, greyer, Camden light. The
  old cream `#F4F2EC` is retired; cream + serif + terracotta is a
  flagged cluster now, and this palette comes from the place instead.
- Ink: harbour navy deepened to near-black-blue `#16283A`.
- Soft ink `#5A6B78`; hairline `#D8DDD9`; quiet band `#E9ECE8`.
- Door red `#B3402E` survives only as *the door*: the Book button, the
  wordmark's full stop, the chat button — and inside the diary, where
  red is the pencil that crosses out taken nights. It encodes
  information there; it is not decoration. ≤3 decorative appearances
  per page.
- No gradients anywhere.

**Imagery (open question 3 — default taken: graded specifics, local):**
fewer, larger photographs, all local files, all through **one baked
grade** — overcast coastal light: desaturated, blue-grey shadows, soft
contrast, no golden-hour glow — applied with `redesign/grade.py`, so
the set reads as one place in one weather. Subjects are the specifics
the copy names: the house from the street, the parlor, the breakfast
table, the garden door, the bay. Captions — already written in the
house's voice — are promoted into the design, set with the photograph.
Rule for the future: no photo enters the site without the grade.

**Signature element (one, engineered hard): the House Diary.**
Availability drawn as the inn's own diary, on the booking page:
- A two-month grid, hand-set. Past days fade. Free nights sit plain.
- Pick a room and its taken nights are **crossed through in pencil
  red** — an actual stroke, not a background colour.
- Clicking two nights (or typing the dates — the plain form stays,
  per open question 2's default) **rules a line** between them, and
  the bill is written in the margin: each night and its rate, the
  subtotal, the 9% tax, the total underlined the way a bookkeeper
  underlines a total.
- The home page carries the diary's fortnight: fourteen ruled days
  showing how much of the house is in, straight from the real book,
  beside the date form.
It is the existing engine — same `INN` API, same availability maths,
same itemised quote — wearing the house's own artefact. The no-JS
path is the plain form exactly as before.

**Motion choreography:** the slowest of the five sites, on purpose —
motion speed is a price signal. No Lenis, no GSAP, no fade-up
sections. What moves: chapter photographs cross-fade once, slowly
(700–900ms), as they arrive; the bay photograph drifts at low
amplitude — the one parallax; the diary's line draws as dates are
picked. Everything else is still. Reduced motion: none of it, content
simply present. JS off: everything readable, the diary falls back to
the plain form.

**Open question 2 — default taken: diary primary, plain form kept.**
The date inputs remain on the booking page and drive everything; the
diary is drawn around them.

## Refusals

No cream ground. No card grids for the rooms (an index instead). No
eyebrow labels, no `01/02/03` decoration, no middle-dot meta strings.
No marquee. No invented numbers — every figure on the page is the
inn's own: its rates, its tax, its 22 years, its guest book. Copy is
not rewritten into marketing voice; the writing is the best thing
this site has, and the design's job is to deserve it.

## Protected, untouched in behaviour

The availability engine (`js/inn.js`) and the data (`js/data.js`)
do not change: checkout-day logic, itemised pricing, the 9% tax —
the Captain's Room, Thursday to Sunday, is $165 + $195 + $195 =
$555, tax $49.95, total **$604.95**, before and after this rebuild.
The concierge chat (typed-date parsing, honest answers), the booking
round-trip (book → taken → double refused → cancel → free), the
innkeeper view, and every established fact and policy: Martha & Tom
Ellery, 12 Bay View Street, check-in 3 PM–about 9, one dog in the
Garden Room at $25 a stay, cancellation free to 7 days.
