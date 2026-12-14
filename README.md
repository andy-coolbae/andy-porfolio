# Andy Nguyen: Portfolio

My graphic design portfolio. It's plain HTML, CSS and a little JavaScript, with no build step, hosted on Netlify.

## Folder map

```
/
├── index.html                  Home (scroll scenes)
├── work/
│   ├── index.html              All work: project cards, then Side projects
│   ├── gridly-website/         Case study pages, one folder each
│   ├── digital-identity/
│   ├── events/                 Brand Merch & Event
│   ├── n9-product-launch/
│   ├── freelance-landing/
│   └── vibe-coding-gridly/     Motion with Claude
├── about/index.html            About: tools, how I work, background, experience, courses
├── 404.html
├── css/styles.css              All styles. Colors, fonts and shared tokens are at the top.
├── css/motion.css              Scroll scenes, card tilt and header colour (Home and About)
├── js/main.js                  Dark mode, fade-ups, sorting, video play/pause, certificate pop-up
├── js/motion.js                Scroll scenes, dark header over black areas, card tilt
├── js/band-bg.js               Moving dots behind the black sections
├── images/
│   ├── <project>/              One folder per project. 00-cover-480/1200.webp are the card images.
│   ├── side-projects/          Covers for the Side projects cards (800px WebP)
│   ├── about/certificates/
│   └── shared/                 Icons, logos, testimonial photos, favicon
└── netlify.toml                Netlify settings
```

## Change an image

1. Open the project's folder in `images/`, for example `images/gridly-website/`.
2. Replace the file and **keep the same file name**, for example `02-design-system-colors.jpg`.
3. Commit. Netlify publishes the change in about a minute.

Tips:
- Keep images about 2400px wide and under 500 KB. TinyPNG or Squoosh work well.
- If the new image has a different shape (height vs width), also update the `width` and `height` numbers on its `<img>` tag. The page then reserves the right space before the image loads.
- Change the alt text (`alt="..."`) on the same `<img>` tag if the image shows something new.

## Change text

Each case study page starts the same way, so keep this order when you add a project:

1. `case-header`: category line, title, a one-sentence summary, then five facts (Client, My role, Timeline, Tools, Collaboration).
2. The cover image.
3. `case-brief`: one card with The challenge, The goal and What I delivered.
4. The story sections (`case-section`), each with an `h2`, and `h3` for smaller titles inside.

Search engines read the `<title>`, `<meta name="description">` and the `application/ld+json` block at the top of each page. Update them when a project's focus changes, and add new pages to `sitemap.xml`.

Each page is one `index.html` file. Find the sentence and edit it. The header and footer are repeated in every page, so a change there goes in every file.

## About page icons

- Tool logos live in `images/shared/icons/` as 160×160 WebP squares, so they all show at the same size. The tools row is one still row in `about/index.html`: copy an `<li class="tool-tile">` to add a tool.
- Hobby icons are simple outline SVGs written into `about/index.html`. They follow light and dark mode on their own.

## Add a side project

In `work/index.html`, copy one `<li>` in the Side projects list. Put an 800px-wide WebP cover in `images/side-projects/` and set the link to the Behance page.

## Add a certificate or course

In `about/index.html`, copy one `<li class="course">` block and edit it. To give it a "View certificate" button, put the image in `images/about/certificates/` and point `data-cert` to it.

## Colors and fonts

At the top of `css/styles.css`:

| Token | Light | Use |
| --- | --- | --- |
| `--color-ink` | #141414 | Headings, primary buttons |
| `--color-body` | #3C3C3C | Body text |
| `--color-muted` | #7A7A7A | Captions, labels |
| `--color-border` | #BDBDBD | Strong borders |
| `--color-line` | #DCDCDC | Dividers, card borders |
| `--color-surface` | #F2F2F2 | Cards and soft sections |
| `--color-bg` | #F5F5F5 | Page background (light grey, so white cards stand out) |
| `--color-card` | #FFFFFF | Cards |
| `--color-band` | #141414 | Black sections (Home "What I design", quotes, About top). Stays dark in dark mode. |

Every page uses the light-grey version (`class="theme-b"` on `<body>`, section 10 of styles.css), which sets the page, card and band colours above.

Shared tokens: `--shadow-hover` is the card hover shadow and `--ease-out` the easing curve for every movement, so all cards and transitions feel the same.

Headings use Poppins (`--font-heading`) and body text uses Inter (`--font-sans`), both loaded from Google Fonts. Bold text uses weight 600, the heaviest weight loaded, so add a weight to the Google Fonts link before using a new one. Dark mode values sit right below the light ones.

## Preview on your computer

From this folder, run `python3 -m http.server 8000` and open http://localhost:8000.

## Deploy on Netlify

1. In Netlify, choose **Add new site → Import an existing project → GitHub** and pick this repo.
2. Leave the build command empty. Set the publish directory to `.` (it's already in `netlify.toml`).
3. Every commit to `main` then goes live automatically.
