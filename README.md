# Project website

Static site built with [Jekyll](https://jekyllrb.com/), without any theme. All the site content lives in this `website/` folder.

## Prerequisites

- [conda](https://docs.conda.io) (Miniforge, Miniconda or Anaconda), only for macOS/Linux

## Setup (one time only)

- For macOS/Linux:

```bash
# 1. Create the environment
conda create -n ada-site -c conda-forge "ruby=3.3" yaml compilers make
conda activate ada-site

# 2. Install Bundler
gem install bundler

# 3. Install the site dependencies
cd website
bundle install
```

- For Windows:

Go to [rubyinstaller](https://rubyinstaller.org/downloads/) and download `Ruby+Devkit 3.3.14-1 (x-64)`. Complete the installation by launching the `.exe` program. When prompted, simply press the key `ENTER`.

In PowerShell, run

```bash
# 1. Check that Ruby works
ruby --version
gem --version

# 2. Install Bundler
gem install bundler

# 3. Install the site dependencies
cd website
bundle install
```

## Run the site locally

```bash
conda activate ada-site # only for macOS/Linux
cd website
bundle exec jekyll serve --livereload --open-url
```

Then open http://localhost:4000. Changes are picked up automatically. Only `_config.yml` requires stopping the server (Ctrl + C) and restarting it.

## Structure

```
website/
├── Gemfile                  # Ruby dependencies
├── _config.yml              # site title, description, url, baseurl
├── _layouts/default.html    # page skeleton (head, header, hero, footer)
├── _includes/header.html    # top bar with the Resources and About menus
├── assets/css/style.css     # all the styling
├── assets/images/hero.jpg   # hero banner image of the home page
├── index.md                 # home page
├── team.md                  # Team page
└── project.md               # Project page
```

## How to edit

- **Text**: edit `index.md`, `team.md` and `project.md` (Markdown).
- **Menu links** (dataset, GitHub repo): edit `_includes/header.html`.
- **New page**: create a `.md` file with this header, then link it in `header.html`:

  ```
  ---
  layout: default
  title: My page
  permalink: /my-page/
  ---
  ```

- **Hero banner**: add `hero_image`, `title` and `subtitle` to a page's front matter.
- **Style**: edit `assets/css/style.css`.

## Deployment (GitHub Pages)

Before publishing, set these in `_config.yml`:

```yaml
url: "https://ORGANISATION.github.io"
baseurl: "/ada2026-ada-2026-project-group-36"
```

Locally, keep `baseurl: ""`.

## Troubleshooting

**`Library not loaded: libyaml-0.2.dylib` (macOS)**

```bash
ls "$CONDA_PREFIX/lib" | grep -i yaml
```

If `libyaml-0.2.dylib` is missing but `libyaml-0.1.dylib` is present:

```bash
ln -s libyaml-0.1.dylib "$CONDA_PREFIX/lib/libyaml-0.2.dylib"
```

**`cannot load such file -- webrick`**: run `bundle install` (webrick is in the `Gemfile`).

**Windows**: use [RubyInstaller](https://rubyinstaller.org) or WSL, as conda handles native gem compilation poorly there.

## Team rules

- Do not commit `_site/`, `.jekyll-cache/` or `.sass-cache/` (listed in the root `.gitignore`).
- Do commit `Gemfile` and `Gemfile.lock` so everyone uses the same gem versions.
