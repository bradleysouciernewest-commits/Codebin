# Codebin

A simple local code playground for writing HTML, CSS, and JavaScript in the browser. Codebin stores repositories and their files in `localStorage`, then combines HTML, CSS, and JavaScript files from the selected repository into a sandboxed preview iframe.

## Features

- Create local repositories in the browser.
- Add files to each repository.
- Edit file contents with automatic local saving.
- Preview combined `.html`, `.css`, and `.js` files for the selected repository.

## Run locally

Open `index.html` directly in a browser, or serve the folder with any static file server, for example:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.
