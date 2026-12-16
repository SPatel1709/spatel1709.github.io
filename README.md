# Shrey Patel — personal website

A dependency-free, data-driven portfolio. It uses native HTML, CSS, and JavaScript modules and does not need a build step, npm, or a web framework.

## Structure

    index.html
    css/style.css
    data/profile.js
    data/projects.js
    data/experience.js
    js/main.js
    js/github.js
    js/motion.js
    js/render.js
    js/terminal.js
    js/theme.js
    assets/favicon.png

## Editing

- **New project:** Add an object to the `projects` array in `data/projects.js`. The array order controls the list order (keep QODE last if desired).
- **New internship/job:** Add an object to `data/experience.js`. Use `current: true` when appropriate, and make older entries no longer current. The optional `detail` field can be omitted for concise entries.
- **Profile / status / skills:** Edit `data/profile.js`. Update the HTML title and description in `index.html` if the identity or overall professional focus changes.
- **Theme:** Change the color variables at the top of `css/style.css` for dark and light mode.
- **Terminal:** The terminal opens with `whoami`. The `stack` command jumps to Languages & Tools, populated from `data/profile.js`. Use `help` for clickable commands, Tab for completion and the up and down arrows for history. Edit commands in `js/terminal.js`.

## Preview locally

From the directory containing `index.html`:

    python3 -m http.server 8000

Open http://localhost:8000. Native ES modules should be served over HTTP, rather than opening index.html with a file:// URL.

## GitHub Pages

Create a GitHub repository named `spatel1709.github.io`. Commit the files from this directory at its root, including the css, js, data, and assets subdirectories. In repository Settings → Pages, select the main branch and root folder as the publishing source.

No build command or package installation is required.
Projects appear in array order, four at a time as visitors scroll. Put your strongest projects first. Add an optional `stack` array to list more than one technology below the name. The preview uses the category, description and repository URL from the same entry.

## Repository descriptions

The portfolio reads each visible project's About description from the public GitHub API without a token. Use a public repository URL and keep a local description in data/projects.js for offline use, rate limits and empty About fields. Each visitor's browser caches successful lookups for six hours. Clear site storage and reload to refresh sooner. Non-GitHub links use the local text.
