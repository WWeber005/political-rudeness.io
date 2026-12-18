# Project website

Static site built with [Jekyll](https://jekyllrb.com/), without any theme. All the site content lives in this `website/` folder.
To access the website, click on the following link: https://wweber005.github.io/political-rudeness.io/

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

Then open **http://127.0.0.1:4000/political-rudeness/**. Changes are picked up automatically. Only `_config.yml` requires stopping the server (Ctrl + C) and restarting it.

## Structure

```
website/
├── Gemfile                  # Ruby/Jekyll dependencies
├── Gemfile.lock             # pinned dependency versions
├── _config.yml              # site title, description, URL and baseurl
├── _layouts/
│   └── default.html         # page skeleton (head, header, content and footer)
├── _includes/
│   ├── header.html          # navigation and the Resources/About menus
│   ├── github-icon.svg
│   ├── plot_with_dropdowns.html
│   └── reveal_plot.html
├── assets/
│   ├── css/style.css        # site-wide styling
│   ├── data/
│   │   └── investigation_data.json
│   ├── images/
│   │   ├── hero.jpg
│   │   └── timeline_us_election.png
│   ├── js/
│   │   ├── plot_selector.js
│   │   └── story.js
│   └── plots/               # PNG charts and interactive Plotly HTML figures
├── index.md                 # investigation home page
├── project.md               # project and methodology page
└── team.md                  # team page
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

The deployed datastory is hosted in a separate repository:

**https://wweber005.github.io/political-rudeness.io/**

For the local preview in this repository, use:

**http://127.0.0.1:4000/political-rudeness/**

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
