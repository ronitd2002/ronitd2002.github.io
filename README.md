# ronitd2002.github.io
Plain Jekyll, no theme or extra plugins, so GitHub Pages builds it directly.

- Bio and interface text, English and Bangla: `_data/ui.yml`
- Page bodies, shared by both languages: `_includes/`. Bangla pages live in `bn/`; papers stay in English.
- Research interests: `_data/interests.yml`
- News: `_data/news.yml`
- Projects: `_data/projects.yml` (add `x`/`y`, from 0 to 1, to put one on the lattice)
- Colors and type: `assets/style.css`
- Lattice and figures: `assets/kagome.js`
- Publications: `_data/publications.yml`
- Contact links: `_data/contact.yml`
- Menu order: `_data/nav.yml`
- Blog: add `_posts/YYYY-MM-DD-title.md` starting with a `title:` front matter block. Math goes between `$$` signs.
