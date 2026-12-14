---
layout: default
title: Project & Methodology
kicker: CASE FILE 001 · TECHNICAL DOSSIER
subtitle: Datasets, statistical design, and analytical pipeline behind Operation Win Reddit.
permalink: /project/
---

<section class="subpage-card">
  <h2>Research Questions</h2>
  <ol>
    <li>How did the sentiment and vocabulary of political discussions on Reddit evolve between 2014 and 2017?</li>
    <li>How did political discourse change around the November 2016 US presidential election?
      <ul>
        <li>Do linguistic features of political discourse change significantly around the election?</li>
        <li>Does the tone become more polarized or more toxic as the election approaches, and does it return to its previous level afterwards?</li>
      </ul>
    </li>
    <li>Do these changes differ between communities (e.g., Pro Trump, Pro Clinton, Pro Sanders, Third Party, Left-Leaning Discussion, Anti-Establishment, and States)?</li>
  </ol>
</section>

<section class="subpage-card">
  <h2>Datasets</h2>
  <ul>
    <li><strong>SNAP Reddit Hyperlink Network</strong>: Cross-community hyperlinks from January 2014 to April 2017 with link sentiment (−1 negative vs. +1 positive/neutral) and 86 textual / LIWC (linguistics) / VADER (sentiment) properties. After removing multi-target posts and partial 2013 entries, the dataset comprises <strong>818,467 single-target hyperlinks</strong> across <strong>66,449 subreddits</strong>.</li>
    <li><strong>SNAP Subreddit Embeddings</strong>: 300-dimensional user-overlap vectors for 51,278 subreddits, covering 31,071 active network nodes (46.8% of unique communities) and <strong>89.7% of all hyperlink connections</strong>.</li>
    <li><strong>RedditWatch Banned Subreddits</strong>: Historical moderation records filtered to <em>Violence</em>, <em>Harassment</em>, and <em>Hate</em> categories.</li>
  </ul>
</section>

<section class="subpage-card">
  <h2>Methods Summary</h2>
  <ul>
    <li><strong>Unsupervised Mapping (UMAP + HDBSCAN + t-SNE):</strong> L2-normalized embeddings of the top 10% most active subreddits (6,688 communities, ≥ 24 appearances) reduced to 15D via cosine UMAP, clustered with HDBSCAN, and grouped into 13 semantic themes.</li>
    <li><strong>Political Subreddit Isolation &amp; Seed Stability:</strong> Mean cosine distance from 6 political reference seeds (<code>politics</code>, <code>republicans</code>, <code>democrats</code>, <code>libertarian</code>, <code>politicaldiscussion</code>, <code>politicalhumor</code>) with elbow detection isolating <strong>375 political subreddits</strong>. Verified across 12,375 seed-replacement configurations comparing cosine vs. Euclidean stability.</li>
    <li><strong>Political Camp Clustering:</strong> Gaussian Mixture Model (10 components, tied covariance) merged into <strong>7 political camps</strong>.</li>
    <li><strong>Rudeness Metric Development:</strong> Filtered to eligible posts (<code>NB_WORDS ≥ 10</code>, retaining 78.1% of posts). Logistic regression trained on banned-affiliated subreddits with Spearman de-correlation and permutation importance selection retaining 10 features (decision threshold = 0.45, AP = 0.780, F1 = 0.698, ROC AUC = 0.783).</li>
    <li><strong>Election Phase &amp; Simpson’s Paradox Controls:</strong> Five phases aligned to Election Day (Nov 8, 2016); Welch t-tests, two-proportion z-tests, and Brown-Forsythe tests with Holm-Bonferroni correction; Difference-in-Differences (Political vs. Non-Political) contrasted against within-subreddit shifts in the balanced set of <strong>56 established subreddits</strong> (12,019 posts, 54.2% of political traffic) plus a Feb–Apr seasonality check across 2014–2017.</li>
  </ul>

  <div class="final-links-row" style="margin-top:20px;">
    <a class="btn-archive" href="{{ '/' | relative_url }}">← Return to the Investigation</a>
    <a class="btn-outline-archive" href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-36" target="_blank" rel="noopener">View Source &amp; Notebook on GitHub</a>
  </div>
</section>
