---
title: "Grounded RAG on a local model"
summary: "A retrieval-augmented generation system that runs Qwen locally through Ollama and answers questions about FIDE title regulations and house rules, citing the chunks it used."
track: ai
featured: true
order: 4
year: 2026
context: "Course project, IF4070 Knowledge Representation and Reasoning"
facts:
  - value: "Local"
    label: "no data leaves the machine"
  - value: "Cited"
    label: "every answer, by chunk"
stack: [Python, Qwen, Ollama, bge-m3, RAG]
links:
  repo: https://github.com/hnfadtya/RAG-Systems-and-Explanation-for-Chess-Player-Title
artifact:
  kind: rag-answer
  question: "Pemain F menjuarai sebuah turnamen yang memberikan gelar langsung GM, tetapi rating tertingginya baru mencapai 2250. Gelar apa yang diterima oleh Pemain F?"
  answer: "Pemain F mendapatkan gelar bersyarat GM karena belum mencapai rating minimal 2300 yang diperlukan untuk gelar langsung GM menurut aturan R8, meskipun meraih gelar langsung dalam turnamen."
  sources:
    - "S3_c08: R8: Gelar langsung diberikan secara final jika pemain pernah mencapai rating minimal 2300 untuk GM, 2200 untuk IM, 2100 untuk WGM, 2000 untuk WIM, 2100 untuk FM, 2000 untuk CM, 1900 untuk WFM, dan 1800 untuk WCM (sumber: S1)"
    - "S3_c07: R7: Pemain yang meraih gelar langsung (dari turnamen tertentu) tetapi belum mencapai rating minimum pada aturan R8 akan mendapatkan gelar bersyarat (sumber: S1)"
caseStudy: true
---

## Problem

Language models invent facts. For rules questions, such as when a chess player earns a title, an answer is only useful if anyone can check it against the source.

## Approach

Our team of three built a retrieval-augmented generation system that runs Qwen locally through Ollama. It answers questions about FIDE title regulations and the group's house rules.

Each answer lists the retrieved chunks it relied on, along with a short chain of reasoning that names the specific rules, so anyone can check the answer against the source. If the evidence is not in the corpus, the system declines to answer. Everything runs on the local machine, without sending data to a commercial API.

## Results

This is a real answer from the system, taken from the project's evaluation run. The question and the corpus are in Indonesian.

**Question.** Player F wins a tournament that awards the GM title directly, but the player's highest rating is only 2250. Which title does Player F receive?

**Answer.** Player F receives a conditional GM title. The rating is below the 2300 minimum that a final direct GM title needs under rule R8, even though the title was won directly in the tournament.

**Cited chunks.**

- `S3_c08`, rule R8: a direct title is final only if the player has reached the minimum rating, 2300 for GM.
- `S3_c07`, rule R7: a player who wins a direct title but has not reached the R8 minimum gets a conditional title.

The panel on this page shows the original Indonesian text of the question, answer and chunks.

## What I learned

Grounding is about checkability, not only accuracy. Forcing every answer to point back to specific chunks and rules turns a plausible-sounding sentence into something a reader can verify in seconds.
