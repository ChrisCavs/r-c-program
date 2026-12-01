# Wedding program

A small, mobile-friendly website for our wedding program. No build tools, packages, or external fonts are required.

## Preview locally

From this directory, run `python3 -m http.server 8000 --bind 127.0.0.1` and open the local server in your browser. Use a server rather than opening the HTML file directly so that the program content can load.

## Edit the program

Update `program.json`. The current content follows **Wedding Program Draft** in Google Docs as of November 27, 2026. The section menu and expand-all button help guests follow the ceremony.

- `couple`: names or page title.
- `occasion`: date and location; use `\n` for a new line.
- `welcome`: an array of opening paragraphs; `thanks`: closing note.
- `draftMessage`: notice while planning; set to `""` when ready.
- `contextHeading`: heading for background sections marked with `"context": true`.
- `events`: ordered objects with `title`, optional `time`, and `paragraphs`. Each content block can be a paragraph string, a `{ "heading": "…" }` subheading, or an `{ "items": […] }` list. Set `"ordered": true` for a numbered list. List entries can be strings or `{ "label": "…", "text": "…" }` objects.
- For inline formatting in welcome paragraphs, ceremony paragraphs, and list entries, use `{ "runs": [{ "text": "Ghee", "bold": true }, { "text": " represents clarity of intellect." }] }`. Use `"italic": true` for italics.
- `people`: objects with `role` and `name` for the wedding party and other participants.

For example, an event can look like `{ "title": "Processional", "paragraphs": ["Music and participants"] }`.

The website uses a reviewed copy of the program. It does not automatically sync changes from Google Docs. Only put information in this repository that you want publicly visible.

The section picker stays fixed at the top of the screen. Jumping to a section opens it and positions the heading below the navigation. Expand/collapse icons occupy a consistent right-hand column, including on narrow screens.

## Section images

Each section supports one optional `image` object. Include `src` pointing to a file under `assets/`, descriptive `alt`, `width`, and `height`. A `caption` can describe the illustration. For sourced art, supply `author`, `source`, `license`, and `licenseUrl` for linked credits. Optional `creditLabel` sets the type of credit and `title` supplies the original artwork title.

[IMAGE-CREDITS.md](IMAGE-CREDITS.md) records the artwork, sources, and reuse terms. All images are served locally and load lazily.

## Publish on GitHub Pages

1. Push these files to the `main` branch of `ChrisCavs/r-c-program`.
2. In the repository's **Settings → Pages**, choose **GitHub Actions** as the source.
3. The **Publish wedding program** workflow deploys every push to `main`; it can also be run manually from Actions.
4. After a successful deployment, the expected site address is `https://chriscavs.github.io/r-c-program/` (unless a custom domain is configured).

Before December 5, 2026 at 11:00 a.m. EST, the Pages workflow publishes the countdown page, its script, and the stylesheet. At the release time, GitHub Actions publishes the program and its assets. The countdown page checks for the program and opens it automatically once Pages finishes deploying. The release timestamp and scheduled runs are defined in `.github/workflows/pages.yml`.
