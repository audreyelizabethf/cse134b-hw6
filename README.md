# CSE 134B HW6: Audrey's Studio

A portfolio for my handmade crochet and ceramics, built with the Eleventy static site generator.

| | |
|---|---|
| Repository | https://github.com/audreyelizabethf/cse134b-hw6 |
| Deployed site | https://audreys-studio-hw6.netlify.app/ |
| Collection index (Part 2) | https://audreys-studio-hw6.netlify.app/works/ |
| Web Component page (Part 3) | https://audreys-studio-hw6.netlify.app/commissions/ |

---

## Build and preview

- **Node version tested:** v26.13.1 (pinned for Netlify in `.nvmrc`)
- **Install dependencies:** `npm install` (or `npm ci` to install exactly what's in `package-lock.json`)
- **Build:** `npm run build` (runs `eleventy`)
- **Preview locally:** `npm start` (runs `eleventy --serve`), then open http://localhost:8080/
- **Output folder:** `_site/` (generated, not committed; listed in `.gitignore`)

**Project layout**

| Path | What it is |
|---|---|
| `eleventy.config.cjs` | Generator config: input `src`, output `_site`, passthrough copy for `css`, `js`, `fonts`, `images`, `media` |
| `src/_includes/base.njk` | Shared layout: `<head>`, header with logo and nav, `<main>`, footer include |
| `src/_includes/footer.njk` | Shared footer include |
| `src/_includes/work.njk` | Detail template for every collection entry (chains to `base.njk`) |
| `src/works/*.md` | Collection source: one Markdown file per piece |
| `src/works/works.json` | Directory data file: gives every entry `layout: work.njk`, `tags: works`, and the URL `/works/<file-name>/` |
| `src/works.njk` | Generated collection index |
| `src/index.njk`, `about.njk`, `commissions.njk`, `contact.njk`, `experiments.njk` | Page content |
| `src/js/palette-helper.js` | The `<palette-helper>` Web Component (ES module) |
| `src/js/commissions.js` | Connects the page's Palette style control to the component (ES module) |

Netlify settings: build command `npm run build`, publish directory `_site`.

---

## Rebuild checks

### Part 1: shared layout edit
- **Shared layout:** `src/_includes/base.njk` (header, logo, nav) and `src/_includes/footer.njk` (footer). Every page uses `layout: base.njk`.
- **Check:** change the footer text in `footer.njk` (or the logo in `base.njk`), run `npm run build`, and the change appears on every page:
  - https://audreys-studio-hw6.netlify.app/
  - https://audreys-studio-hw6.netlify.app/works/
  - https://audreys-studio-hw6.netlify.app/works/grad-bunny/
  - https://audreys-studio-hw6.netlify.app/commissions/
  - https://audreys-studio-hw6.netlify.app/about/
  - https://audreys-studio-hw6.netlify.app/contact/
  - https://audreys-studio-hw6.netlify.app/experiments/

  I did this when I replaced the old circle logo with my ceramic heart logo: one edit in `base.njk` changed the header on all 14 pages.

### Part 2: adding a collection entry
- **Collection source:** `src/works/*.md`. Each entry's front matter has `title`, `summary`, `medium`, `materials`, `size`, `image`, `imageAlt`, and `date`. `works.json` adds the layout, tag, and permalink, so a new entry needs **no template changes**.
- **Check:** add a new `.md` file to `src/works/` (and its photo to `src/images/works/`), then rebuild. The index lists it (newest first, by `date`), a detail page is generated at `/works/<file-name>/`, and the homepage's New Pieces marquee picks it up if it's one of the newest 5.
  - Index: https://audreys-studio-hw6.netlify.app/works/
  - A detail page added this way: https://audreys-studio-hw6.netlify.app/works/caterpillar-scarf/

  I started with 4 crochet entries and added 4 more this way (`berry-dish.md`, `bunny-dish.md`, `chawan.md`, `caterpillar-scarf.md`) without touching `works.njk`, `work.njk`, or `index.njk`.

---

## Portfolio Walkthrough

### 1. Visitor task and design decisions

**Who it's for and the task.** The site is for people who want a handmade crochet piece, often someone who found me through my Instagram (@audrey.crochets) or at a craft market. The main task is **planning and requesting a custom crochet commission**: choosing colors that go together, then sending me the idea.

**Path from the homepage** (https://audreys-studio-hw6.netlify.app/):
1. The visitor can browse **New Pieces** (each card links to its detail page) or go straight to **"Looking for something custom?" → Start a commission**. The **Commissions** link in the nav goes to the same page.
2. On `/commissions/`, **How it works** lists the 3 steps, the turnaround, and the terms (in a `<details>` dropdown).
3. In **Plan your colors**, they pick a **Base color** inside the component and choose a **Palette style** (Analogic, Monochrome, Complement, Triad) from the select above it. Five named swatches with hex codes appear.
4. **Request a piece → Send me your idea** goes to `/contact/`, where they describe the piece and mention the colors they liked.

**Why the component is there.** Color is usually the first question I ask a client, and many people know one color they love but not what goes with it. Putting `<palette-helper>` on the Commissions page, between "How it works" (whose step 1 is "Plan your colors") and "Request a piece," means visitors plan colors at exactly the moment they need them, then carry named colors and hex codes straight into their request. That saves us a round of back-and-forth messages. It's on Commissions rather than the homepage because it only helps someone who is planning a piece.

**Files**
- Shared layout: `src/_includes/base.njk` + `src/_includes/footer.njk`
- Page content: `src/commissions.njk` (the section, the Palette style `<select>`, and `<palette-helper>` with its fallback text); the other pages in `src/*.njk`; the collection in `src/works/*.md` with `src/_includes/work.njk` and `src/works.njk`
- Component: `src/js/palette-helper.js` (the element), `src/js/commissions.js` (the page control), and the `--palette-*` theme values in `src/css/style.css`

**At build time,** Eleventy reads `src/`, wraps each page in `base.njk`, builds `collections.works` from the Markdown files (tagged by `works.json`), and writes 14 static HTML pages to `_site/`: the homepage, About, Commissions, Contact, Experiments, the Works index, and 8 detail pages. It also copies the CSS, JS, fonts, and images unchanged. The built `/commissions/index.html` contains `<palette-helper base="#dea3be" mode="analogic">` with a plain fallback paragraph inside it and the Palette style select marked `hidden`, plus `<script type="module">` tags for the two JS files. **No API request happens at build time.**

**In the browser:**
1. The module scripts run after the HTML is parsed. `customElements.define("palette-helper", …)` upgrades the element. The constructor attaches a **shadow DOM** from a `<template>`, which replaces the fallback paragraph on screen.
2. `connectedCallback` adds the event listeners, restores the saved `{ base, mode }` from `localStorage` (in a try/catch), fires a `palette-change` custom event, and calls `loadPalette()`.
3. `loadPalette()` shows "Loading … colors for #…" in a `role="status"` line, sets `aria-busy`, and requests `https://www.thecolorapi.com/scheme?hex=…&mode=…&count=5`. It checks `response.ok`, validates the JSON in `checkColors()`, and builds the swatches with `createElement` + `textContent`.
4. `commissions.js` unhides the Palette style select. Changing it calls `helper.setAttribute("mode", …)`. Because `mode` is in `observedAttributes`, `attributeChangedCallback` saves the preference and fetches a new palette. Picking a base color does the same through the `base` attribute. The `palette-change` event keeps the select in sync with the component.

### 2. Testing and failure recovery

I tested on the deployed page, https://audreys-studio-hw6.netlify.app/commissions/, in Chrome DevTools.

| Test | What the visitor saw |
|---|---|
| **Request succeeded** | The status briefly said "Loading analogic colors for #dea3be…", then "Showing 5 analogic colors based on #dea3be." Five swatches appeared, each with its name and hex code, using the text color the API recommends. Changing the Palette style to Monochrome, and picking a new base color, each loaded a new set and updated the status. |
| **Request blocked** (Network → Block request domain `www.thecolorapi.com`, then changed the style) | The status changed to a red error, "Couldn't load colors. Failed to fetch.", the old swatches were cleared so stale colors weren't shown as current, and a **Try again** button appeared. The rest of the page (steps, terms, Request a piece link) still worked. |
| **Unblocked and retried** (removed the blocking rule, clicked Try again) | The status showed "Loading…" and then "Showing 5 … colors based on …", the swatches came back, the Try again button hid itself, and focus moved back to the Base color input. No page reload was needed. |
| **JavaScript disabled** (DevTools → Disable JavaScript, reload) | **Commissions:** all the text, steps, terms, and links still showed. Where the helper was, the fallback read "The palette helper needs JavaScript to load colors. You can still describe your colors in your request, or browse past works for ideas.", with working links to `/contact/` and `/works/`. The Palette style select stayed hidden, so there was no control that wouldn't work. **Works index and detail pages:** fully readable, and every card linked to its page. **Homepage:** New Pieces was a normal row you scroll by hand, with no Pause button. **Header:** the theme toggle stayed hidden. |

**Code and markup that handle these cases** (`src/js/palette-helper.js` unless noted)
- **Success:** `loadPalette()` → `checkColors()` → `renderSwatches()`, then `showStatus(…, "done")`.
- **HTTP errors:** `if (!response.ok) throw new Error(\`The color service answered with status ${response.status}.\`)`.
- **Network failure or blocking:** `fetch()` rejects, the `catch` block runs `this.list.replaceChildren()` (clears the swatches) and `showStatus(\`Couldn't load colors. ${reason}\`, "error")`, and `showStatus()` sets `this.retryButton.hidden = state !== "error"`.
- **Slow responses:** an `AbortController` with an 8-second `setTimeout` gives "The color service took too long to answer." Starting a new request aborts the old one, so an old response can't overwrite a newer one.
- **Retry:** `handleRetry()` calls `loadPalette()` again and moves focus to the Base color input.
- **Bad data:** `checkColors()` throws if `colors` isn't an array, and it only keeps hex values matching `/^#[0-9a-f]{6}$/i` before using them in a style.
- **No JavaScript:** the fallback `<p>` inside `<palette-helper>` in `src/commissions.njk` (light DOM content that shows until the shadow DOM replaces it); `<p class="palette-controls" hidden>` around the select; and `hidden` on `#marquee-toggle` and `#theme-toggle` in `index.njk` and `base.njk`.

### 3. Technical explanation (Option C: Progressive enhancement)

**The difference.** *Progressive enhancement* starts with a baseline that works for everyone (semantic HTML that reads and navigates without CSS or JavaScript), then adds CSS and JavaScript as layers for browsers that support them. *Graceful degradation* starts from the full experience and adds fallbacks so it fails in a way that's still usable when a feature isn't available. Progressive enhancement builds up from the floor; graceful degradation plans how to fall back down from the ceiling.

**Where my site uses progressive enhancement:**
- **Static content first.** Eleventy outputs real HTML for every page, so the Works index and all 8 detail pages (for example https://audreys-studio-hw6.netlify.app/works/bunny-dish/) are fully readable and linked before any JavaScript runs. With JS disabled, I could still browse the whole collection.
- **The New Pieces marquee** (`src/index.njk`, `src/js/marquee.js`). The baseline is a plain scrollable list of links. `marquee.js` sets `data-state="playing"` on `<pieces-marquee>` and unhides the Pause button *only* if JavaScript runs and the visitor hasn't asked for reduced motion. The animation CSS only applies to `pieces-marquee[data-state]` inside `@media (prefers-reduced-motion: no-preference)`. Without JS, there's no motion and no Pause button that wouldn't work.
- **Controls that only appear when they'll work.** The Palette style select (`<p class="palette-controls" hidden>`), the marquee's Pause button, and the theme toggle all start `hidden` in the HTML, and JavaScript reveals them.

**Where it uses graceful degradation:**
- **`<palette-helper>`** (`src/commissions.njk`). Its fallback paragraph sits inside the element and shows on its own if JS never runs. If JS runs but the **API fails**, the component falls back to an error message with a **Try again** button, instead of a blank box or stale colors. I saw this when I blocked `www.thecolorapi.com` in DevTools (Question 2).
- **Media on the Experiments page.** The `<video>` and `<audio>` elements contain "download it instead" links for browsers that can't play them.

### 4. Changed requirement (Scenario B: a teammate who knows Markdown adds entries)

**The decision.** Adding a piece already only takes a Markdown file and a photo. But a teammate doesn't know which front matter fields the templates expect, and right now a missing field fails silently. For example, a missing `imageAlt` builds a detail page with an empty `alt`, and a misspelled `date` puts the piece in the wrong place on the index. I'd make the expected fields explicit and have the build **refuse to publish an entry that's missing required information**, with an error message that names the file and the field.

**The technical approach**
1. **A starter file:** `src/works/_template.md.txt` (the `.txt` keeps Eleventy from building it), with every field and a comment explaining it. The teammate copies it, renames it, and fills it in.
   ```yaml
   title:      # Name shown on the card and detail page
   summary:    # One sentence for the Works card and the meta description
   medium:     # Crochet or Ceramics
   materials:  # e.g. Acrylic yarn, safety eyes
   size:       # e.g. About 8 inches tall
   image:      # /images/works/<file>.jpg (square photos look best)
   imageAlt:   # Describe the piece for people who can't see the photo
   date:       # YYYY-MM-DD, sets the order (newest first)
   ```
2. **Define the required fields in one place.** Replace `src/works/works.json` with `src/works/works.11tydata.js`, which keeps the same `layout`, `tags`, and `permalink` and adds Eleventy 3's built-in **`eleventyDataSchema`** check. It runs for every file in the folder:
   ```js
   const fs = require("node:fs");
   const REQUIRED = ["title", "summary", "medium", "materials", "size", "image", "imageAlt", "date"];
   const MEDIUMS = ["Crochet", "Ceramics"];

   module.exports = {
     layout: "work.njk",
     tags: "works",
     permalink: "/works/{{ page.fileSlug }}/",
     eleventyDataSchema(data) {
       const file = data.page.inputPath;
       const missing = REQUIRED.filter((field) => !data[field]);
       if (missing.length) throw new Error(`${file} is missing: ${missing.join(", ")}`);
       if (!MEDIUMS.includes(data.medium)) throw new Error(`${file}: medium must be Crochet or Ceramics`);
       if (!fs.existsSync(`src${data.image}`)) throw new Error(`${file}: image not found at src${data.image}`);
     },
   };
   ```
3. **Document it:** an "Adding a piece" section in this README (copy the template, add the photo, run `npm start`, and read any error).

**What changes**
- **For the maintainer or teammate:** a typo shows up as an exact message (for example, `./src/works/new-mug.md is missing: imageAlt`) in their terminal and in the Netlify deploy log. They don't have to discover a broken page later.
- **For visitors:** every piece reliably has alt text, a photo, a medium, and a correct position in the list.
- **Templates (`work.njk`, `works.njk`, `index.njk`):** no changes, because they can now rely on the fields existing.

**Tradeoff.** The check makes the build strict: one incomplete entry stops the **whole** deploy, including unrelated fixes, until it's corrected. A softer option is to log a warning and skip the bad entry, but then a piece can quietly go missing from the site. For a small portfolio I'd keep the strict version, because Netlify keeps serving the last good deploy when a build fails, so visitors never see a broken page.

**How I'd test it** (I tried steps 1 and 2 in a scratch copy of the project: the 8 real entries built normally, and a copy of `grad-bunny.md` without `imageAlt` stopped the build with `./src/works/zz-test.md is missing: imageAlt`.)
1. Run `npm run build` on the current 8 entries and confirm it still writes 14 pages (no false alarms).
2. Copy an entry and delete `imageAlt`, and the build should fail with that file name and field. Then misspell `medium` as `crochet`, and point `image` at a file that doesn't exist. Each should fail with its own message.
3. Fill in the template correctly, and the new piece should appear first on `/works/` (if its date is the newest), get its own `/works/<file-name>/` page, and show up in the homepage marquee.
4. Push a deliberately broken entry on a branch and confirm the Netlify deploy fails while the live site stays up.

### 5. AI code review evaluation

**Excerpt reviewed:** the whole shared layout, `src/_includes/base.njk` (51 lines), sent with the assignment's prompt in a new chat.

![AI code review response, part 1](src/images/readme/ai-review-1.png)
![AI code review response, part 2](src/images/readme/ai-review-2.png)

**What the AI recommended**
- **Strength:** the nav is built from data. `navItems` is defined once and rendered in a loop, and the same `page.url == item.url` check adds `aria-current="page"` to every link. It also praised the per-page `scripts`/`modules` loops.
- **Improvement:** move `navItems` out of the template into global data (`_data/navigation.js`, written with `export default [...]`), loop over `navigation` instead, and leave a comment in the layout pointing to the file.
- **Benefit / tradeoff:** the menu gets an obvious home that other templates could reuse, and editing a label no longer means touching HTML. The cost is one more layer of indirection (you need to know Eleventy's `_data` convention).
- **Verification:** build before and after, run `diff -r`, and expect byte-for-byte identical output, then spot-check `aria-current`.
- **Side note:** because the check is an exact match, the Works link isn't marked on detail pages like `/works/grad-bunny/`.

**Checking it against my code**
- **Supports the strength:** `base.njk` lines 27–38 really do define the five links once (`{%- set navItems = [...] %}`) and loop over them, with the `aria-current` check inside the loop. Adding a page is one line.
- **Weakens the reuse benefit:** it guessed `footer.njk` might repeat the nav links. It doesn't: `footer.njk` only has the copyright and an Experiments link. So today the list has only one user, and the main gain is findability, not removing duplication.
- **Contradicts its code sample:** my `package.json` has `"type": "commonjs"`, so a `.js` data file is loaded as CommonJS. I tested its `export default` version in a scratch copy of the project, and the build failed: `There was a problem importing 'src/_data/navigation.js' … Unexpected token 'export'`. (It did say this depended on my Eleventy setup, which it couldn't see.)
- **Partly contradicts its verification step:** when I tried the change with `src/_data/navigation.json`, the pages built and the markup and `aria-current` values were the same, but `diff -r` still reported differences on all 14 pages. They were only **blank lines** where the old `{%- set … %}` block used to be. So the output isn't byte-for-byte identical, and the check needs `diff -r -w -B` (ignore whitespace and blank lines) to show it's the same.
- **The side note is accurate** (I'd also noticed that `/works/grad-bunny/` shows no current nav item), but its fix would mark the Works link `aria-current="page"` on a page that isn't `/works/`, which tells screen reader users the wrong thing.

**Decision: revise.**
- I'd **adopt the idea** of moving the list to `src/_data/navigation.json`. JSON fits the data (just URLs and labels), avoids the CommonJS/ESM problem completely, and gives a teammate an obvious file to edit. I'd keep a comment in `base.njk` (`{# nav items: src/_data/navigation.json #}`) to cover the tradeoff it named.
- For the side note, I'd use a **separate value for section pages**: `aria-current="page"` only on an exact match, and `aria-current="true"` when the URL starts with the item's URL (skipping `/`, which every URL starts with), with matching CSS (`a[aria-current]`).
- With five links and no second user of the list, it's a small gain. I'd make the change, but keep it this small rather than adding a `.js` data file.

**What I'd test before making the change**
1. Build the current site to one folder and the changed site to another, and run `diff -r -w -B _site_before _site_after`. It should print nothing.
2. Visit all 7 top-level pages and check that exactly one nav link has `aria-current="page"`, and that it matches the page (DevTools → Elements, or the bold highlighted link).
3. For the section change: `/works/grad-bunny/` should show Works with `aria-current="true"` (highlighted), while `/works/` itself still uses `"page"`, and Home is never marked on other pages.
4. Change one label in `navigation.json` (e.g. "Works" → "Gallery"), rebuild, and confirm it updates on every page. That's the Part 1 shared-layout check again.
