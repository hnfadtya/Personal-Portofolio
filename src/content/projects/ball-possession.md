---
title: "Ball possession from noisy tracking"
summary: "Labelled every frame of a full LaLiga match as home possession, away possession or dead ball, without human labels on that match."
track: ai
featured: true
order: 2
year: 2026
context: "More Than a Hack, Metrica Sports × FC Barcelona, November 2026"
facts:
  - value: "42nd of 700"
    label: "final ranking"
    emphasis: true
  - value: "0.758"
    label: "spellF1, validation"
  - value: "81.4%"
    label: "ball coverage"
stack: [Python, PyTorch, YOLO11, NumPy, scikit-learn]
links:
  repo: https://github.com/hnfadtya/Automatic-Ball-Possesion-Tracking-in-Football
caseStudy: true
---

## Problem

The system labels every one of the 199,319 frames in a full LaLiga match as home possession, away possession or dead ball. The automatic tracking data lost the ball on 41% of the graded frames, and we had no human labels for the target match.

## Approach

We built this in a team of three. We wrote our acceptance rules down before looking at results, so that model and decoding choices were not driven by lucky runs.

- **Training data.** We trained our model, PossessionNet (a set transformer followed by dilated temporal convolutions and a BiGRU), on seven open Bundesliga matches. We deliberately corrupted them to look like the target tracking.
- **Decoding.** An explicit-duration Viterbi decoder turned the per-frame predictions into whole possession spells.
- **Missing ball positions.** We fine-tuned a YOLO11s detector on labels generated automatically from the tracking data and the camera homography.

## Results

- Training on corrupted matches raised the average spellF1 across our robustness scenarios from 0.629 to 0.725, and on the harshest scenario from 0.420 to 0.677.
- The detector's top-1 precision rose from 35% to 74.4%, and ball coverage went from 59.3% to 81.4% of frames.
- On validation, the final system reached a spellF1 of 0.758 under realistic noise. On the public five-minute check it scored 0.710 spellF1 and 0.730 macro-F1.
- We ranked 42nd of 700. The submission can be regenerated bit for bit from the repository.

## What I learned

When you cannot label the target data, make your training data look like it and test across several noise scenarios rather than one clean set. Writing the acceptance rules down first kept us from chasing lucky runs.
