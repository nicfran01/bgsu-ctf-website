# CLAUDE.md

Rules for working in this repository. Read this before changing anything.

## What this is

A static site for the BGSU CTF club: challenge write-ups, challenge files, tool guides, a list of practice platforms, meeting handouts and slides, club links, and recent Instagram posts as events. React 19 + Vite + strict TypeScript, plain CSS (tokens in `src/styles/tokens.css`, CSS modules per component), HashRouter, deployed to GitHub Pages and Vercel from the same code.

## The most important rule

**Content changes never require code changes.** Adding a challenge, write-up, or tool means adding a folder with a markdown file under `content/`. Adding a platform or link means adding an entry to `content/platforms.json` or `content/links.json`. Adding a handout or slide deck means adding a file to `content/resources/handouts/` or `content/resources/slides/`. If a request seems to need a code change to show new content, the content model is wrong; fix the model in one place, never special-case one challenge in code.

Do not invent club facts, dates, names, meeting places, or links. Use a clearly marked `TODO:` placeholder instead.

## Content model

```text
content/
  challenges/<slug>/
    writeup.md      frontmatter + write-up body
    images/         images referenced from the write-up as ./images/<name>
    files/          downloadable files (never bundled; linked on GitHub)
  tools/<slug>/
    index.md        frontmatter + guide body
    images/
  about.md          About page body (frontmatter optional)
  platforms.json    practice and learning sites (Platforms page)
  links.json        club links (footer link row)
  events.json       club Instagram posts (Home page Events row), written by scripts/sync-instagram.ts
  events/images/    images for events.json
  resources/
    handouts/       meeting handouts, linked from the Resources page (never bundled)
    slides/         meeting slide decks, linked from the Resources page (never bundled)
```

- The folder name is the slug and the URL. It must match `^[a-z0-9]+(-[a-z0-9]+)*$`. There is no slug field.
- Allowed values (categories, difficulties, tool categories, operating systems in `PLATFORMS`, and the platform list's `PLATFORM_CATEGORIES`, `PLATFORM_FOCUS`, and `PLATFORM_COSTS`) and the required headings live only in `src/content.config.ts`.
- Challenge frontmatter: `title`, `category`, `difficulty`, `date` (YYYY-MM-DD), `author`, `summary` are required; `ctf`, `points` (number), `tags` (list), `challengeUrl` (http/https) are optional. Unknown fields are errors.
- Tool frontmatter: `name`, `category`, `summary`, `platforms` (list) are required; `officialUrl`, `caution`, `tags` are optional.
- `caution` is 1 or 2 plain sentences for tools that can break the law or university policy when misused (scanners, password crackers, wireless and Active Directory tools). The tool page shows it in a callout above the guide, and the tool card shows a Caution marker. The nmap caution must keep saying not to scan any BGSU network, host, or address, including campus Wi-Fi and residence hall networks.
- `platforms.json` is a list of objects. `name`, `url` (http/https), `summary` (1 sentence), `category`, and `focus` (list) are required; `cost` and `tags` (list) are optional. Fill in `cost` only when the platform's own site confirms it. Entries show in file order.
- `links.json` is a list of objects with `name`, `url` (http/https), and `description`, all required. Entries show in file order in the footer; there is no Links page. `description` shows as the link's hover text. An Instagram URL gets an Instagram icon (`ICONS_BY_HOST` in `src/components/Footer.tsx`). Do not add a Discord link: the Discord invite is only handed out by the Join page (see below).
- `events.json` is a list of objects with `id` (the Instagram media id, the post's short code, or `flyer-<date>`), `title`, `date` (YYYY-MM-DD, the day posted), and `image` (a repo path under `content/events/images/` that must exist), all required; `url` (the post; missing for flyers added without a link), `when` (date, time, and place read from the image), `details` (one paragraph per line), and `caption` are optional. Duplicate ids are errors. Entries show newest first, up to `siteConfig.eventCount`.
- In the JSON files, unknown fields, duplicate names, and syntax errors fail the build with the entry name and field (for example `[Hack The Box > url]`).
- The Resources page buttons link to `https://github.com/<owner>/<repo>/tree/<branch>/content/resources/handouts` and `.../slides`, built by `resourceFolderUrl` in `src/lib/github.ts`. The site never reads the files in those folders.
- Bodies have no `#` heading. The page title comes from frontmatter.
- Images use relative paths into the same folder's `images/` and need alt text. Relative links such as `./files/solve.py` open the file on GitHub.
- The Download button appears only when `files/` has a file other than `.gitkeep`. It links to `https://github.com/<owner>/<repo>/tree/<branch>/content/challenges/<slug>/files`, with owner, repo, and branch from `src/site.config.ts`.

## How content is loaded

- `src/lib/content/load.ts` discovers files with `import.meta.glob(..., { query: '?content' })`. Those modules carry frontmatter only (`ChallengeSummary`, `ToolSummary`), never the markdown body. `platforms.json` and `links.json` load through the same query, so the browser gets validated `PlatformEntry[]` and `LinkEntry[]`.
- Markdown bodies load on demand through `useMarkdownBody`, which imports each file with the `?body` query. Each write-up becomes its own small chunk, so the main bundle does not grow with the amount of content. Never import bodies eagerly.
- `scripts/vite-content-plugin.ts` answers those imports: it parses frontmatter with `yaml` (and the JSON lists with `JSON.parse`) at build time and validates with `src/lib/content/validate.ts`, so the YAML parser never ships to the browser. It also validates the whole `content/` tree in `buildStart` and fails the build with file and field names.
- `src/lib/content/{types,frontmatter,validate,headings,paths}.ts` are shared by the browser, the Vite plugin, the linter, and the scaffold scripts. Keep them free of DOM, Node, and `import.meta` APIs.
- Pages that render markdown (`ChallengeDetailPage`, `ToolDetailPage`, `AboutPage`) are lazy-loaded so list pages stay small.
- The Tag filter on the Challenges page is a dropdown (`TagDropdown`) so a long tag list stays out of the way. Category and difficulty stay as buttons.
- Routing is HashRouter. In-page section links are `#/<route>#<heading-id>`; `useHashScroll` handles them.

## Discord invite (Join page)

- `src/pages/JoinPage.tsx` (lazy-loaded) shows an ALTCHA widget (`altcha` package). After the browser solves the proof-of-work challenge, the page POSTs the payload to `api/discord-invite.ts` and shows the invite link the server returns.
- `api/discord-invite.ts` is the only server code in the repo. It is a Vercel function: `GET` issues a signed challenge, `POST` verifies it with `altcha-lib` and returns `https://discord.gg/<DISCORD_INVITE_CODE>`. `ALTCHA_HMAC_SECRET` signs challenges.
- Never put the invite code or URL in the repository, `content/`, or anything under `src/`. It lives only in the `DISCORD_INVITE_CODE` environment variable (Vercel settings, or `.env.local` for dev, which git ignores).
- `scripts/vite-api-plugin.ts` serves the function during `npm run dev`. GitHub Pages builds call the Vercel copy through `VITE_INVITE_API_URL`.

## Home page quiz

- "Not sure where to start?" (`InterestQuiz`) asks the questions in `QUIZ_QUESTIONS` (`src/content.config.ts`). Each answer adds points to challenge categories; `quizPicks` in `src/lib/quiz.ts` shows the top 3 with their `QUIZ_RESULTS` blurb, up to 3 challenges of that category (easiest first), tool guides matched by `toolCategories` and `toolTags`, and up to 2 platforms whose `focus` includes the category (free first).
- It runs only in the browser. Answers are saved in `localStorage` (`bgsu-ctf-quiz`) so a returning visitor sees their results; nothing is sent anywhere. Do not add tracking or a server call without asking the maintainer.
- Edit questions and answers in `content.config.ts`. `scripts/test/quiz.test.ts` checks that every point goes to a real category and that every category can still come out on top, so a new question cannot quietly make one category unreachable.

## Instagram events

- `scripts/sync-instagram.ts` (`npm run sync:events`) reads the club account's newest posts from a [Behold](https://behold.so) JSON feed (`BEHOLD_FEED_URL`, a repository secret), downloads each new image (the post's uncropped `mediaUrl`: Behold's `sizes` are square crops that cut off the date bar), reads its text with RapidOCR (`scripts/ocr/read_image.py`, a Python script that gets the image bytes on stdin and prints text boxes as JSON; pinned in `scripts/ocr/requirements.txt`; `OCR_PYTHON` picks the Python), and appends an entry to `content/events.json`. The rules for title, `when`, and details are in `scripts/lib/instagram-post.ts`, tuned to the club's post layout and tested against real RapidOCR output for six club posts (`scripts/test/fixtures/ocr/`). `linesFromBoxes` joins boxes on the same row into lines and groups lines into paragraphs; the title is the first line from the top that is 1.4 times the median line height (first, not tallest, because logo art lower down can be bigger). RapidOCR replaced tesseract.js, which could not read titles in light or pixel fonts and missed the date bar. It never edits an existing entry, so hand fixes stay. A post hidden in Behold (`visibility` other than `visible`) is removed. It keeps `siteConfig.eventCount` entries and deletes images no entry uses.
- `.github/workflows/sync-instagram.yml` runs it every 6 hours, commits the result, and starts the Pages deploy.
- Images are always downloaded and committed, never hotlinked, so the site keeps working if Behold or Instagram links change. The feed URL never goes in the repository or `src/`.
- Behold is used because Meta's own API needs a developer app, a business portfolio, and ownership of the Instagram account in that portfolio, which the club could not set up (the account belongs to a portfolio nobody can reach). Behold's free plan: 6 posts, daily updates, 1,200 feed reads a month. The feed only limits what each run can add: entries stay in `events.json` after their post leaves the feed, so `eventCount` (30) can be larger than 6 and the list fills up over the weeks. `--add <image> <date> [post link]` adds an older post by hand, with the link's short code (or `flyer-<date>` without a link) as its id; the sync matches entries on id or short code so a hand-added post is never added twice.
- Cards and the popup show `when` through `EventWhen`: `parseEventWhen` in `src/lib/event-when.ts` splits it into date, time, and place and writes them one way ("Wed, Oct 14, 2026", "6:00 PM" or "8:30 to 10:00 PM", "Hayes Hall 118"), each with an icon. The weekday comes from the date, a missing year from the posting date. A line it cannot split shows as written. Keep `when` in `events.json` as the flyer's text; do not store the formatted parts.
- Clicking an event card opens `EventDialog` (native `<dialog>` with `showModal`): the flyer on the right (a link to the post with a corner button, when `url` is set) and challenges and tool guides on the left from `relatedToEvent` in `src/lib/related.ts`. Topic words live in `EVENT_TOPICS` in `src/content.config.ts`; a tool named on the flyer ranks first, and `general` tools are never matched by name. Never special-case one event in code; add topic words instead.
- The writing linter skips `content/events.json` (copied post text, like a verbatim challenge prompt). The validator still checks it.
- Do not add an AI service to the sync without asking the maintainer: the club chose free OCR with no API key. GitHub Models was retired on 2026-07-30.

## Standard write-up structure

Every challenge write-up has these level-2 headings in this order. The scaffold template creates them, and the validator fails the build if one is missing, renamed, duplicated, or out of order. Use `###` for subsections.

1. Overview (what the challenge is and what it teaches, 2 to 4 sentences)
2. Challenge Description (the original prompt as a blockquote, plus provided files or URLs)
3. Recon (what we looked at first and what we found)
4. Walkthrough (numbered `###` steps with commands, output, and screenshots)
5. Solution (final exploit or solve script in a code block)
6. Flag
7. Takeaways (what to remember, and how the bug would be fixed in real code)
8. References (optional)

Tool guides use: What It Is, When To Use It, Installation (`###` Linux, macOS, Windows as applicable), Basic Usage (real example commands), Common Pitfalls, References. Missing tool headings are warnings, not errors.

## Writing rules (strict)

These apply to every word in the UI, the About page, the README, templates, example content, code comments, and every write-up. Write plainly, like a competent student explaining what they did to a teammate.

Hard rules (errors, enforced by `npm run lint:content`):

- Never use em dashes or en dashes as punctuation. Use a period, comma, colon, or parentheses. Hyphens for compound words, "to" for ranges.
- Do not use: delve, tapestry, landscape (figurative), interplay, intricacies, nuance/nuanced, multifaceted, dynamics, paradigm, foster, garner, underscore, showcase, navigate (figurative), unpack, pivotal, crucial, vital, vibrant, intricate, profound, compelling, seamless, robust, leverage, "in the realm of", "it's worth noting", "dive in", "let's explore", "ultimately", "notably", "importantly", "fundamentally", "inherently", "arguably", "stands as a testament", "plays a vital role", "cannot be overstated", "nestled", "boasts", "stunning", "breathtaking", "bustling".
- "Highlight", "emphasize", "reflect", and "framework" are banned only as narrator editorializing or figurative language. Literal use is fine.

Construction rules:

- No "not X, but Y", "not only X but Y", or "it's not about X, it's about Y". State the point directly.
- No trailing participle phrases that editorialize (", highlighting how...", ", underscoring the importance of...").
- No three-item fragment lists for effect ("Fast. Simple. Powerful.").
- No echo sentences that restate the previous sentence in parallel form.
- No "from X to Y" unless X and Y sit on a real measurable scale.
- No motivational one-liners, aphorisms, or sentences that exist to sound profound.
- No filler transitions or announcements ("Now let's look at", "This is where it gets interesting").
- Do not open sentences with "And" or "But" for rhythm.
- No elegant variation. Use the same term for the same thing every time.
- No vague placeholders. Say what happened ("the server returns a 500").
- No promotional or marketing tone.

One stray instance is not the problem; density and repetition are. Vary sentence length and structure, prefer specific facts, and show the command, output, or reasoning instead of describing it.

## Writing linter

- `scripts/check-writing.ts` runs in `npm run build`, `npm run lint:content`, and the "Check content" pull request workflow.
- All word lists, fixes, and warning thresholds are in `scripts/writing-rules.ts`. Matching logic is in `scripts/lib/writing-lint.ts`.
- Scope: every `.md` under `content/` (frontmatter values included, so `caution` is checked), string values in every `.json` under `content/` except `events.json` (keys and link values are skipped), `README.md`, and strings, JSX text, and comments in `src/**/*.{ts,tsx}`. Dashes are checked on every line of `src`. This file (CLAUDE.md) and `writing-rules.ts` are not linted because they have to name the banned words.
- Skipped: fenced code, inline code, link and image URLs, HTML comments, and blockquote lines inside the Challenge Description section of a write-up (the verbatim prompt).
- JSON has no comments, so `writing-allow` does not work in `platforms.json` or `links.json`. Reword instead.
- Escape hatch: words marked `allowable` in `writing-rules.ts` (currently `navigate` and `landscape`) may be kept with `<!-- writing-allow: navigate -->` on the same line or the line above. Dashes can never be allowed. Do not add words to the allowable list without asking the maintainer.
- Warnings (printed, never failing): "not X, but Y" patterns, editorializing participles, three trailing-participle sentences in a row, three or more sentences starting with the same word, runs of short fragments, missing tool headings, leftover `TODO`.

## Commands

| Command | Use |
| --- | --- |
| `npm run dev` | Dev server with live reload and content error overlay |
| `npm run build` | Linter, `tsc -b`, `vite build` |
| `npm run lint:content` | Writing linter plus frontmatter, heading, and image checks |
| `npm test` | `node:test` suites in `scripts/test/` (validator and linter) |
| `npm run new:challenge -- <slug>` | Scaffold a challenge folder |
| `npm run new:tool -- <slug>` | Scaffold a tool folder |
| `npm run sync:events` | Add new Instagram posts to `content/events.json` (needs `BEHOLD_FEED_URL`) |
| `npm run sync:events -- --read <image>` | Print the title, when line, and details OCR reads from one image |
| `npm run sync:events -- --add <image> <YYYY-MM-DD> [post link]` | Add an older post that is no longer in the Behold feed |
| `VITE_BASE=/<repo>/ npm run build` | Build as GitHub Pages serves it |

Before finishing any change: run `npm test` and `npm run build`, and look at the affected page in a browser.

## Conventions

- TypeScript is strict with `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. TypeScript is pinned to 6.0 because the linter uses the classic compiler API (`ts.createSourceFile`), which TypeScript 7 does not provide.
- Colors come only from `src/styles/tokens.css`, sampled from `BGSU_CTF_Logo_1.png`. Keep orange for buttons, links, active states, and category badges. No background gradients, glassmorphism, particle effects, or terminal gimmicks. Text must meet WCAG AA (the token file lists ratios).
- Dark theme only: the logo has its navy background baked in.
- Syntax highlighting uses lowlight with the language list in `src/lib/highlight.ts`. Add a language there when a write-up needs one. Do not switch back to `rehype-highlight`; it bundles 37 extra grammars.
- Keep dependencies few and mainstream. Ask before adding one. The only Python dependencies are the OCR reader's, in `scripts/ocr/requirements.txt`; the site and its build need no Python.
- Favicons and resized logos in `public/` and `src/assets/` were generated from the original logo with ImageMagick and are committed.
