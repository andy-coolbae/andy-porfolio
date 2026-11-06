# Andy Nguyen: Portfolio

My graphic design portfolio. It's plain HTML, CSS and a little JavaScript, with no build step, hosted on Netlify.

## Folder map

```
/
├── index.html                  Home
├── work/
│   ├── index.html              All projects
│   ├── gridly-website/         Case study pages, one folder each
│   ├── digital-identity/
│   ├── events/                 Brand Merch & Event
│   ├── n9-product-launch/
│   ├── freelance-landing/
│   └── vibe-coding-gridly/     AI Vibe Coding
├── about/index.html            About, certificates & courses, experience
├── 404.html
├── css/styles.css              All styles. Colors and fonts are at the top.
├── js/main.js                  Dark mode, fade-ups, video play/pause, certificate pop-up
├── images/
│   ├── <project>/              One folder per project. 00-cover.jpg is the card image.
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

Each page is one `index.html` file. Find the sentence and edit it. The header and footer are repeated in every page, so a change there goes in every file.

## About page icons

- Tool logos live in `images/shared/icons/` as 160×160 squares, so they all show at the same size. The tools row is a running carousel with two copies of the list in `about/index.html`. Add a new tool to both.
- Hobby icons are simple outline SVGs written into `about/index.html`. They follow light and dark mode on their own.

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
| `--color-bg` | #FFFFFF | Page background |
| `--color-feature-bg` | #141414 | Bold blocks (touchpoints, How I work). Stays dark in dark mode. |

Headings use Poppins (`--font-heading`) and body text uses Inter (`--font-sans`), both loaded from Google Fonts. Bold text uses weight 600, the heaviest weight loaded, so add a weight to the Google Fonts link before using a new one. Dark mode values sit right below the light ones.

## Preview on your computer

From this folder, run `python3 -m http.server 8000` and open http://localhost:8000.

## Deploy on Netlify

1. In Netlify, choose **Add new site → Import an existing project → GitHub** and pick this repo.
2. Leave the build command empty. Set the publish directory to `.` (it's already in `netlify.toml`).
3. Every commit to `main` then goes live automatically.
