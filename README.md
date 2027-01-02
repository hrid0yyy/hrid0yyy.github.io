# hrid0yyy.github.io

My portfolio, built with [al-folio](https://github.com/alshedivat/al-folio) v1 (MIT licence, see `LICENSE`).
Every push to `main` rebuilds the site and publishes it to the `gh-pages` branch.

## Changing the content

| To change | Edit |
| --- | --- |
| Bio, research interests, recent publications | `_pages/about.md` |
| Papers and datasets | `_bibliography/papers.bib`, thumbnails in `assets/img/publication_preview/` |
| Announcements | add a file to `_news/`, copying an existing one |
| Project cards | add a file to `_projects/`, copying an existing one |
| Open source contributions | `_data/contributions.yml`; the front page shows the five with the most stars |
| Journey | `_data/journey.yml` |
| Tech stack | `_data/tech_stack.yml` |
| Social links | `_data/socials.yml` |
| Photo, CV | replace `assets/img/prof_pic.jpg`, `S-M-Mahbub-Uddin-Ahmed-CV.pdf` |
| Name, site description, al-folio features | `_config.yml` |

## Running it locally

Needs Ruby 3.3 and ImageMagick.

```bash
bundle install
bundle exec jekyll serve
```

## What differs from stock al-folio

The theme itself comes from the `al_folio_core` gem. These files are local versions of, or additions to, the theme's files:

- `_includes/header.liquid`: social icons on every page, tabs on a second row, no burger menu
- `_includes/news.liquid`: links straight to the paper or page; supports `date_label`
- `_includes/scripts.liquid`: loads `assets/js/site.js`
- `_layouts/about.liquid`: Open source contributions, Journey, Tech stack and Contact sections
- `_layouts/bib.liquid`: a Data button and proper image descriptions
- `assets/js/bibsearch.js`: fixes a timer call that logged a browser error on every keystroke
- `assets/css/main.scss`: loads `_sass/_site.scss`
- `_includes/{announcements,contact_form,contributions,entry_links,journey,project_cards,selected_contributions,star_count}.liquid`, `_sass/_site.scss`, `assets/js/site.js`: this site's own

After updating the gems, `bundle exec al-folio upgrade overrides audit` lists local versions that have fallen behind the theme.
