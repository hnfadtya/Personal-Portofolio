---
title: "Javanese speech recognition with little data"
summary: "Fine-tuned a wav2vec 2.0 model and added a small n-gram language model, cutting test word error rate from 54.6% to 32.6% with about 3.5 hours of recorded Javanese."
track: ai
featured: true
order: 1
year: 2026
context: "Course project, IF4071 Speech Processing"
facts:
  - value: "54.6% → 32.6%"
    label: "test WER"
  - value: "12.8%"
    label: "test CER"
stack: [Python, PyTorch, Transformers, wav2vec 2.0, CTC, n-gram LM]
links:
  repo: https://github.com/hnfadtya/Javanese-Automatic-Speech-Recognition
artifact:
  kind: asr-decoding
  reference: "saiki lek ngomongi surabaya ya"
  stages:
    - label: "Zero-shot, greedy"
      hypothesis: "saiki lak ngomong i srabaya"
      wer: "54.6%"
      note: "Test-set WER. On this utterance the model splits and misspells most words (80% WER)."
    - label: "Fine-tuned, greedy"
      hypothesis: "saiki lak ngomoki surabaya ya"
      wer: "38.5%"
      note: "Test-set WER. On this utterance two of five words are still wrong (40% WER)."
    - label: "Fine-tuned + trigram LM"
      hypothesis: "saiki lak ngomongi surabaya ya"
      wer: "32.6%"
      note: "Test-set WER. On this utterance one word is still wrong (20% WER)."
caseStudy: true
---

## Problem

How far can roughly two hours of transcribed speech take a pretrained model, and how much more does a language model add at decoding time? The corpus came from 20 speakers recorded by two student groups, and the task was to turn Javanese speech into text.

## Approach

We fine-tuned a model that was already trained on related languages (Indonesian, Javanese and Sundanese wav2vec 2.0) and added a small n-gram language model at decoding time.

The data was split so that no speaker appears in more than one of the training, validation and test sets, and one dialect in the test set never appears in training. Every choice was made on the validation set. We used the test set once, after the model and decoder were fixed.

## My role

I was one of five team members. I was responsible for fine-tuning and the experiments: the learning-rate search, regularisation and training length, and the comparison between starting checkpoints. I also fixed annotation errors that showed up during training.

## Results

| Model | Decoding | Test WER | Test CER |
|---|---|---|---|
| Zero-shot (Indonesian/Javanese/Sundanese wav2vec 2.0) | Greedy | 54.6% | 19.3% |
| Zero-shot | Beam + trigram LM | 44.7% | 17.4% |
| Fine-tuned (final) | Greedy | 38.5% | 13.2% |
| Fine-tuned (final) | Beam + trigram LM | 32.6% | 12.8% |

The starting checkpoint mattered more than any tuning. A model already trained on Indonesian, Javanese and Sundanese beat XLS-R-300m of the same size by about 7 WER points.

Most of the remaining errors came from rare words. Words unseen in training reached about 65% token error, against about 31% for words the model had seen. The language model helped with familiar words (from 30.7% to 22.5% error) but made unseen words worse (from 65.0% to 71.0%).

## What I learned

Choose checkpoints by WER, not by validation loss. The loss bottomed out around epoch 10 while WER kept improving. And a language model is not a free gain: it pulls the output toward words it has seen, so rare words can get worse.
