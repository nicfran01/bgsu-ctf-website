# BGSU CTF Club Website

The club's site for challenge write-ups, challenge files, tool guides, practice platforms, meeting handouts and slides, and club links. Every page comes from files in the `content/` folder. A write-up or tool guide is a folder with a markdown file. A platform or link is an entry in a JSON file, and a handout or slide deck is a file uploaded to a folder. Each change goes through a pull request, and you never need to touch the code in `src/`.

## Quick start

You need [Node.js](https://nodejs.org/) 22.12 or newer (the repo's `.nvmrc` pins 24) and git.

```bash
git clone https://github.com/OWNER/REPO.git
cd REPO
npm install
npm run dev
```

Open the address `npm run dev` prints (usually http://localhost:5173). The page reloads when you save a file.

## Add a challenge write-up

### 1. Create the folder

Pick a short folder name made of lowercase letters, numbers, and hyphens. The folder name becomes the page address, so `cookie-monster` ends up at `/#/challenges/cookie-monster`.

```bash
npm run new:challenge -- cookie-monster
```

That creates:

```text
content/challenges/cookie-monster/
  writeup.md      the write-up, with frontmatter and every required heading
  images/         screenshots and diagrams used in the write-up
  files/          challenge files, source, Dockerfiles, solve scripts
```

### 2. Fill in the frontmatter

The block between the two `---` lines at the top of `writeup.md` describes the challenge.

| Field | Required | What to put |
| --- | --- | --- |
| `title` | yes | Challenge name as the event listed it |
| `category` | yes | One of `web`, `crypto`, `forensics`, `network`, `pwn`, `reverse`, `osint`, `misc` |
| `difficulty` | yes | `easy`, `medium`, or `hard` |
| `date` | yes | `YYYY-MM-DD`. The home page shows the newest write-ups first |
| `author` | yes | Your name, as you want it shown |
| `summary` | yes | 1 or 2 sentences for the challenge card |
| `ctf` | no | Event or source name |
| `points` | no | A number, such as `100` |
| `tags` | no | A list, such as `[sqli, cookies]` |
| `challengeUrl` | no | Full link to a live challenge or the original CTF page |

If a field is missing or has a value the site does not allow, the build stops and names the file and the field.

### 3. Write the sections

Every write-up has these `##` headings, in this order. The template already contains them.

1. **Overview**: what the challenge is and what it teaches, 2 to 4 sentences
2. **Challenge Description**: the original prompt as a quote (start lines with `>`), plus provided files or URLs
3. **Recon**: what you looked at first and what you found
4. **Walkthrough**: numbered steps, each with a `###` heading, the command you ran, its output, and a screenshot when it helps
5. **Solution**: the final exploit or solve script in a code block
6. **Flag**
7. **Takeaways**: what to remember, and how the bug would be fixed in real code
8. **References** (optional): links you used

Do not add a `#` title at the top. The page title comes from the frontmatter. Use `###` for anything under a section.

Put commands and their output in fenced code blocks with a language, such as `bash`, `console`, `python`, or `text`. The site adds syntax colors and a copy button.

### 4. Add images and files

- Put images in `images/` and link them with a relative path and a description of what the image shows: `![Burp request with the session cookie selected](./images/burp-cookie.png)`. A missing image or empty description stops the build.
- Put anything a reader should download in `files/`. Once that folder has a file in it, the challenge page shows a **Download files** button that opens the folder on GitHub. Files are never copied into the website itself.
- To link one file from the text, use a relative link: `[solve.py](./files/solve.py)`.

### 5. Check it and open a pull request

```bash
npm run lint:content
npm run dev
```

Fix every error the linter prints, look at the page in your browser, then commit and open a pull request. The same check runs on the pull request, and an officer merges it once the check passes.

## Add a tool guide

```bash
npm run new:tool -- nmap
```

This creates `content/tools/nmap/index.md` and an `images/` folder. Frontmatter fields:

| Field | Required | What to put |
| --- | --- | --- |
| `name` | yes | Tool name |
| `category` | yes | One of `recon`, `web`, `crypto`, `forensics`, `network`, `reverse`, `pwn`, `password`, `wireless`, `active-directory`, `general` |
| `summary` | yes | One sentence for the tool card |
| `platforms` | yes | Any of `linux`, `macos`, `windows`, `web`, as a list |
| `officialUrl` | no | The tool's home page |
| `caution` | no | 1 or 2 plain sentences shown in a box above the guide |
| `tags` | no | A list of words |

Sections, in order: **What It Is**, **When To Use It**, **Installation** (with `###` subsections for Linux, macOS, and Windows as they apply), **Basic Usage** (real commands with their output), **Common Pitfalls**, **References**. The linter warns when one is missing. `content/tools/curl/index.md` is a complete example.

### Add a caution note

Some tools can break the law or university policy when they are pointed at the wrong target: network scanners, password crackers, wireless tools, and Active Directory tools. For those, add a `caution` line to the frontmatter:

```yaml
caution: "Only run this against networks you own or have written permission to test."
```

The tool page shows it in a box above the guide, and the tool card on the Tools page gets a **Caution** marker. Keep it to one or two plain sentences that say what is allowed. The linter checks it like the rest of the frontmatter.

## Add a platform

Practice sites and courses live in `content/platforms.json`. Each entry becomes a card on the Platforms page. To add one, copy an entry, paste it at the end of the list, and change the values:

```json
  {
    "name": "Example CTF",
    "url": "https://example.com/",
    "summary": "One sentence that says what members can practice there.",
    "category": "practice",
    "focus": ["web", "crypto"],
    "cost": "free",
    "tags": ["beginner"]
  }
```

| Field | Required | What to put |
| --- | --- | --- |
| `name` | yes | The platform's name as it writes it |
| `url` | yes | The official site, starting with `https://` |
| `summary` | yes | One sentence for the card |
| `category` | yes | One of `learning`, `practice`, `events` |
| `focus` | yes | A list from `web`, `crypto`, `pwn`, `reverse`, `forensics`, `osint`, `network`, `active-directory`, `general` |
| `cost` | no | `free`, `freemium` (free with a paid tier), or `paid`. Leave it out unless the platform's site says so |
| `tags` | no | A list of words that help search |

JSON is strict about punctuation. Put a comma between entries but not after the last one, and wrap every text value in double quotes. If you get it wrong, the build names the line, for example:

```text
content/platforms.json
  41:1     error    content/json
           -> the file is not valid JSON at line 41, column 4: there is a comma after the last item
```

Cards appear in the order of the file, so put the most useful platforms first.

## Add a link

Club links live in `content/links.json`. Each entry shows in the row of links in the footer, in file order. The description is the hover text, and an Instagram URL gets an Instagram icon.

```json
  {
    "name": "Instagram",
    "url": "https://www.instagram.com/bgsu_ctf/",
    "description": "The club's Instagram account, @bgsu_ctf."
  }
```

All three fields are required, and `url` must start with `https://` or `http://`. The same comma rules apply as in `platforms.json`.

## Add handouts and slides

The Resources page has two buttons that open these folders on GitHub:

- `content/resources/handouts/` for handouts such as cheat sheets and worksheets
- `content/resources/slides/` for slide decks

Upload the file to the right folder (on GitHub: **Add file > Upload files**) and open a pull request. Start the file name with the meeting date, such as `2026-11-05-intro-to-steganography.pdf`, and prefer PDF so it opens in the browser. The site never copies these files, so nothing else needs to change. The `README.md` in each folder has the details.

## Home page quiz

The **Not sure where to start?** section on the Home page asks six questions and suggests the three challenge categories that fit best, with starter write-ups, tool guides, and practice sites for each. Answers stay in the visitor's browser and are never sent anywhere.

The questions, the points each answer gives, and the text for each category are in `QUIZ_QUESTIONS` and `QUIZ_RESULTS` in `src/content.config.ts`. After changing them, run `npm test`: it fails if an answer points at a category that does not exist, or if a category can no longer come out on top.

## Instagram events

The **Events** row on the Home page shows the club's newest Instagram posts. Nobody has to add them by hand. [Behold](https://behold.so), a free service, reads the club account and publishes the recent posts as a JSON feed. The **Sync Instagram events** workflow checks that feed every 6 hours, and for each new post it:

1. downloads the full, uncropped image into `content/events/images/`,
2. reads the text in the image with [RapidOCR](https://github.com/RapidAI/RapidOCR) (free, open source OCR that runs inside the workflow, no AI service or key),
3. picks out the parts of the club's post layout: the big line is the title, the date bar at the bottom becomes the **when** line (for example `Wednesday, 10-14-26 · 6:00PM, Hayes Hall 118`), and the rest becomes the details,
4. adds an entry to `content/events.json`, commits it, and redeploys the site.

Up to 30 posts are kept (`eventCount` in `src/site.config.ts`), about a school year of weekly posts, and older images are deleted. Behold's free plan only sends the newest 6 posts, and older ones cannot be paged back to, but posts already added stay on the site after they leave the feed, so the row keeps growing. Posts from before the sync started can be added from their image files (see [Add older posts](#add-older-posts)). Behold's free plan updates the feed once a day, so a new post can take up to a day to show on the site. To take a post off the site, hide it in Behold; the next sync removes it.

### Posts that read well

The reader is tuned to the club's usual layout: the BGSU CTF Club header, a big title, a description, and the date bar at the bottom. The title is the first line from the top with clearly bigger letters than the rest, so big logo text inside a picture lower down does not replace it. If no title is found, the caption's first line is used (if it has at least two words), then the first short sentence of the text.

The OCR reader runs in Python. To use the commands below on your own computer, install it once (Python 3.11 or newer):

```bash
pip install -r scripts/ocr/requirements.txt
```

If that Python is not `python3` (for example a virtual environment), set `OCR_PYTHON=/path/to/python`.

To see how a design reads before you post it, run OCR on the image file:

```bash
npm run sync:events -- --read path/to/post.png
```

### Add older posts

For a post that is no longer in the feed, save its flyer image and run:

```bash
npm run sync:events -- --add path/to/flyer.jpg 2026-10-14 https://www.instagram.com/p/DeaGRblTTb_/
```

The date is the day it was posted (the event date works too; it only sets the order). The post link is optional: without it, the flyer still shows, and its popup has no Instagram button. This reads the image the same way, adds the entry, and copies the image into `content/events/images/`. Check the title and when line in `content/events.json`, then commit both. If the same post later shows up in the feed, it is not added twice. Convert large PNG files to JPEG first (about 350 KB instead of 1 MB), for example with `sips -s format jpeg flyer.png --out flyer.jpg` on a Mac.

### Event popup

Clicking a card opens a popup with the full flyer and the challenges and tool guides on this site that fit the meeting. The suggestions come from words on the flyer: `EVENT_TOPICS` in `src/content.config.ts` lists the words for each topic (for example "osint", "open source intelligence") and the categories and tags they match. A tool named on the flyer, such as Wireshark, is listed first. To get suggestions for a new kind of meeting, add a row there.

### Fix an event

If something comes out wrong, edit `content/events.json`:

```json
  {
    "id": "17907927198561043",
    "title": "Reverse Engineering",
    "date": "2026-10-14",
    "url": "https://www.instagram.com/p/DeaGRblTTb_/",
    "image": "content/events/images/17907927198561043.jpg",
    "when": "Wednesday, 10-14-26 · 6:00PM, Hayes Hall 118",
    "details": "How to read a program with no source code!\nLearn how programs get taken apart, then crack three challenges with Binary Ninja.",
    "caption": "Ever wonder how software gets cracked or old games get rebuilt? Come learn reverse engineering with us tonight!!"
  }
```

`id`, `title`, `date` (the day it was posted), and `image` are required; `url` (the post), `when`, `details` (one paragraph per line, also used as the flyer's description for screen readers), and `caption` are optional. The card shows `when` under the title as a date, time, and place, each with an icon and always in the same format (for example "Wed, Oct 14, 2026", "6:00 PM", "Hayes Hall 118"), however the flyer wrote it. Its weekday is worked out from the date. Without a `when`, the card shows the post date. Your edits stay because the sync never changes an entry that is already in the file. Since its text is copied from the posts, this file is skipped by the writing linter, though the build still checks every field and that the image exists.

### Instagram setup (one time)

The club account must be a professional (Business or Creator) Instagram account.

1. Sign up at [behold.so](https://behold.so) (the free plan is enough).
2. Go to **Sources**, click **+ Add source**, choose a basic Instagram source, click **Connect**, and log in to Instagram as the club account. If someone else has the Instagram login, Behold can give you a link to send them instead.
3. Create a **JSON feed** from that source and copy its URL. It looks like `https://feeds.behold.so/AbC123`.
4. In this repository, go to **Settings > Secrets and variables > Actions** and add a secret named `BEHOLD_FEED_URL` with that URL. Keeping it secret stops other sites from using up the plan's 1,200 monthly feed reads (the workflow uses about 124).
5. Go to **Actions > Sync Instagram events** and click **Run workflow** to pull the current posts.

The workflow commits straight to `main`. If `main` has a rule that requires pull requests, add **GitHub Actions** to the rule's bypass list, or the push fails.

If the club changes its Instagram password, reconnect the source in Behold.

To run the sync on your own computer, set the feed URL in your shell first: `BEHOLD_FEED_URL=... npm run sync:events`.

## Writing rules

Write the way you would explain the solve to a teammate: plainly, with the actual commands and output. The linter enforces the rules, and `CLAUDE.md` lists all of them. In short:

- No em dashes or en dashes. Use a period, comma, colon, or parentheses. Use a hyphen in compound words and "to" for ranges.
- A list of banned words and phrases fails the build. The full list, with a suggested replacement for each, is in `scripts/writing-rules.ts`.
- Say what happened ("the server returns a 500"), and show the command instead of describing it.
- Use the same name for the same thing throughout. If it is "the binary" in Recon, it is "the binary" in Takeaways.

The linter skips code blocks, inline code, link addresses, and the quoted prompt under **Challenge Description**, since those are copied text.

A few words have a literal meaning the linter cannot tell apart from the banned use (currently `navigate` and `landscape`). If the literal meaning is what you want, keep the word and add a comment on the same line or the line above:

```markdown
<!-- writing-allow: navigate -->
Navigate the file tree in Ghidra's left panel until you reach `main`.
```

Reviewers see the comment in the pull request. Dashes cannot be allowed this way.

## Run the linter

```bash
npm run lint:content
```

Each problem prints with its file, line, and column, the text it matched, and a suggested fix:

```text
content/challenges/cookie-monster/writeup.md
  42:17    error    banned-word "leverage"
           -> "use"
```

- **Errors** fail the command, the build, and the pull request check. They cover dashes, banned words, frontmatter, the JSON files, required headings, and images.
- **Warnings** print but do not fail. They point at patterns that read as filler, such as three sentences in a row starting with the same word, or a leftover `TODO`.

`npm test` runs the tests for the content checks and the linter.

## Preview

| Command | What it does |
| --- | --- |
| `npm run dev` | Local site with live reload |
| `npm run build` | Linter, type check, then a production build in `dist/` |
| `npm run preview` | Serves the `dist/` build |

To check a build the way GitHub Pages serves it (under `/<repo>/`):

```bash
VITE_BASE=/REPO/ npm run build
VITE_BASE=/REPO/ npm run preview
```

## Deploy

The same code deploys to GitHub Pages and to Vercel. Pages are addressed with `#/` (for example `/#/challenges/cookie-monster`), so neither host needs redirect rules.

### First, point the site at this repository

Edit `src/site.config.ts` and replace `OWNER` and `REPO` with the GitHub account and repository name. Set `branch` if your default branch is not `main`. The Download buttons and file links use these values.

### GitHub Pages (one-time setup)

1. Push the repository to GitHub.
2. Go to **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Push to `main`. The **Deploy to GitHub Pages** workflow builds the site and publishes it to `https://<owner>.github.io/<repo>/`.

The workflow builds with the base path `/<repo>/`. If the site uses a custom domain, or the repository is named `<owner>.github.io`, go to **Settings > Secrets and variables > Actions > Variables** and add a variable named `VITE_BASE` with the value `/`.

### Vercel (one-time setup)

1. In Vercel, choose **Add New > Project** and import the GitHub repository.
2. Vercel detects Vite. Keep the build command `npm run build` and the output directory `dist`. Do not set `VITE_BASE`; the default `/` is correct.
3. Deploy. Every push to `main` deploys again, and pull requests get preview links.

### Discord invite (Join page)

The Join page (`/#/join`) gives out the Discord invite only after the visitor passes an [ALTCHA](https://altcha.org) check. ALTCHA is a free, MIT-licensed captcha that runs on our own server: the browser solves a proof-of-work puzzle (a few seconds of hashing), and the Vercel function in `api/discord-invite.ts` checks the answer before it returns the link. The invite code is never in the repository or the site's JavaScript, so scrapers that read the page source find nothing.

Setup on Vercel, under **Settings > Environment Variables**:

| Variable | Value |
| --- | --- |
| `DISCORD_INVITE_CODE` | The part after `https://discord.gg/` in the invite link |
| `ALTCHA_HMAC_SECRET` | A random string of 32 or more characters, such as the output of `openssl rand -hex 32` |

Redeploy after adding them. To change the invite, edit `DISCORD_INVITE_CODE` and redeploy; no code changes.

GitHub Pages cannot run the function. To make the Join page work on the Pages copy too, add a repository variable named `VITE_INVITE_API_URL` (**Settings > Secrets and variables > Actions > Variables**) set to `https://<your-vercel-domain>/api/discord-invite`.

For `npm run dev`, copy `.env.example` to `.env.local` and fill in both values. The dev server answers `/api/discord-invite` itself.

### Block merges until the check passes

The **Check content** workflow runs on every pull request, but GitHub only blocks a merge if you tell it to:

1. Go to **Settings > Branches** (or **Rules > Rulesets**) and add a rule for `main`.
2. Turn on **Require a pull request before merging** and **Require status checks to pass**.
3. Add **Writing and content check** as a required check. It appears in the list after the workflow has run once.

## Change allowed values

Categories, difficulties, tool categories, operating systems, platform categories, platform focus values, platform costs, and the required headings are in `src/content.config.ts`. To add a category, add it to the list there. The site, the build checks, the linter, and the templates all read from that file.

## Project layout

```text
content/             all site content
  challenges/        one folder per write-up
  tools/             one folder per tool guide
  platforms.json     practice platforms
  links.json         club links
  events.json        Instagram posts shown on the Home page (written by the sync)
  events/images/     images for those posts
  resources/         handouts/ and slides/ folders linked from the Resources page
  about.md           About page
scripts/             linter, scaffold scripts, Instagram sync, Vite content plugin, tests
  writing-rules.ts   banned words and warning patterns (edit this to change the rules)
src/
  site.config.ts     club name, tagline, GitHub owner, repo, and branch
  content.config.ts  allowed categories and required headings
  components/        page building blocks
  pages/             one file per page
  lib/               content loading, search, and helpers
  styles/            colors, fonts, and base styles
public/              logo and icons, copied as-is
.github/workflows/   deploy and pull request checks
```
