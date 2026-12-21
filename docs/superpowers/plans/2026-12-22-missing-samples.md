# Missing samples, screenshots and repos

Artifact panels render text only when `artifact` is omitted. Nothing below was invented.

## Artifact samples not found

| Project | Missing item | What was checked |
|---|---|---|
| `ball-possession` | PossessionNet + Viterbi per-frame labels for the same frame window as a raw tracking run | The repo commits only `evaluation/results/baseline_raw.csv` (nearest-player baseline) and the public ground truth. The final submission CSV is gitignored and the tracking data is not in the repo, so the second row cannot be built from real output. |
| `complaint-classifier` | Per-comment pillar scores for one disguised comment | `EDA/EDA_ACTION2026.md` section 5.1 has real raw to normalised pairs (for example `Klu dmjq dapat jabatan dmjq lupa dgn qnfne nya` to `kalau sudah dapat jabatan sudah lupa dengan dasar nya`) and `Result/Submission11-FINAL/cv_summary.json` has the per-pillar thresholds. No per-comment probabilities are committed (submissions are binary, the dataset is not in the repo). |

Found and used: `javanese-asr` (`results/evaluation/*/utterances.csv`, utterance `K3_S01_T03_S01_T03_001_Q01_000000_001630`), `chess-rag` (`eval/hasil_evaluasi.json`, Q02, plus `data/chunks.jsonl`).

## Screenshots missing (no cover or gallery)

- `nimons360`: repo not reachable, no screenshots.
- `javanese-asr`, `ball-possession`, `complaint-classifier`, `chess-rag`, `image-captioning`, `sea-mammals-cnn`: no suitable English-language figure. The complaint report figures and the ball possession report figure are labelled in Indonesian or only exist inside the PDF, so none were copied.
- `svm-dtl-logreg`: `loss_per_epoch.gif` (35 MB) was left out of the gallery because of its size. It is still in `images/Tubes2-AI/`.

## Repos not reachable (HTTP 404 and `git ls-remote` asks for credentials; likely private)

- `nimons360` (https://github.com/hnfadtya/Nimons360)
- `owca-logistics` (https://github.com/hnfadtya/O.W.C.A-Logistics-Courier-Management-App)
- `nimonspedia` (Labpro-22 milestone repo and hnfadtya/Nimonspedia)
- `anmategra` (legacy data had only `#`)
- `purry-leveling` (hnfadtya/Tubes1-OOP-KKP)
- `trast`: no repo known; only the demo link is used.
