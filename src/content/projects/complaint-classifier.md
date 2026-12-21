---
title: "Public complaint classifier"
summary: "A multi-label classifier that sorts social-media complaints into nine public-service pillars, reaching a mean column-wise macro-F1 of 0.932 on the public leaderboard."
track: ai
featured: true
order: 3
year: 2026
context: "Action Data Mining 2026, Universitas Negeri Surabaya, October 2026"
facts:
  - value: "Top 10"
    label: "final ranking"
    emphasis: true
  - value: "0.932"
    label: "macro-F1, leaderboard"
stack: [Python, PyTorch, Transformers, scikit-learn]
links:
  repo: https://github.com/hnfadtya/Public-Opinion-Classifier-in-Social-Media
artifact:
  kind: complaint-normalizer
  raw: "Klu dmjq dapat jabatan dmjq lupa dgn qnfne nya 🤦‍♂️"
  normalized: "kalau sudah dapat jabatan sudah lupa dengan dasar nya"
caseStudy: true
---

## Problem

The task was to sort social-media complaints into nine public-service pillars. The training data had 23,297 comments from 105 posts, and the test set had 34,687 comments from 161 posts the model had never seen.

Many keywords were deliberately disguised with look-alike characters, invisible characters, leetspeak and even a Caesar cipher. This affected 46.6% of comments.

## Approach

We built this in a team of three and wrote our acceptance rules down before looking at results.

- **Two-stage text normalisation** undid most of the disguises.
- **Sentence pairs.** Many comments only made sense next to their post, so we fed each comment to the model together with the post caption.
- **Ensemble.** The final system combined IndoBERT-large and XLM-RoBERTa-large (three seeds each) with a TF-IDF model, using fixed ensemble weights and a separate threshold for each pillar.

## Results

- The first normalisation stage alone raised the TF-IDF baseline from 0.771 to 0.844.
- The final system reached a mean column-wise macro-F1 of 0.932 on the public leaderboard, a top-10 finish.
- The validation folds were split by post. Our cross-validation score (0.934, or 0.926 nested) stayed within 0.0043 of the leaderboard on every submission.
- We also documented the ideas that did not help, such as asymmetric loss and stacking.

## What I learned

Split validation the way the real test is split. Splitting by post kept our local score honest, so the leaderboard never surprised us. Keeping a record of the ideas that failed saved us from trying them twice.
