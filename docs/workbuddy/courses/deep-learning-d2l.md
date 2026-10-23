# Course task: deep-learning-d2l

- Upstream: Dive into Deep Learning (d2l.ai) (https://github.com/d2l-ai/d2l-en), licence CC-BY-SA-4.0.
- Expect **15 chapters and 81 lessons** (`npx tsx scripts/academy/make-syllabus.mts deep-learning-d2l --dry` shows the plan): the core path of the book (introduction, preliminaries, linear models, MLPs, builders guide, CNNs, RNNs, attention and transformers, computer vision, NLP, GANs). Appendices, installation, optimization, performance, Gaussian processes, recommender systems and reinforcement learning are left out on purpose.
- Platform placement: ai track; hard edges like the deep-rl entries in `graph.ts` (python-c2 and ml-foundations-c3, from chapter 2).
- Notes: theory, math and PyTorch code. A lesson is written from about 25k characters of passages: cover all of them, but explain, do not paste. Keep the PyTorch code exactly and explain what each block computes and why; give formulas in words and in the original notation.
- Steps: follow `docs/workbuddy/README.md` with `<c>` = `deep-learning-d2l`.
- Commit message: `content(academy): deep-learning-d2l course mirrored from upstream (15 chapters, 81 lessons), checked`
