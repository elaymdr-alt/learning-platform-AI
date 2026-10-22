# Learning science behind the assessor

This note records what the memory system in `packages/content/src/academy/memory.ts` is based on,
and what it deliberately does not do. It exists so the parameters can be argued with instead of
being taken on faith.

## What the evidence says

- **Spacing beats massing, and the best gap scales with how long you need to remember.**
  Cepeda et al. (2006) pooled 254 studies and found the optimum gap at roughly **10–20% of the
  retention interval**; Cepeda et al. (2008) showed the optimum moves outward as the interval
  grows. A gap that is right for a Friday quiz is wrong for something you need in six months.
- **Retrieval, not rereading.** Roediger & Karpicke (2006) had learners either restudy a passage or
  take a recall test; a week later the testers remembered significantly more, even though the
  restudiers were more confident at the time. Karpicke & Blunt (2011) found retrieval beat concept
  mapping on transfer. Dunlosky et al. (2013) rate practice testing and distributed practice as the
  only two techniques with "high utility" across ages and materials.
- **Interleaving helps later performance.** Rohrer & Taylor (2007) found mixed mathematics problem
  sets produced better test results than blocked sets, despite feeling harder while practising.
- **Forgetting is roughly exponential, and stability differs per item.** FSRS models retention as a
  decay with a per-item stability and schedules to a target retention (0.9 by default). We use the
  same shape, simplified to one stability number so it can share the BKT state the rest of the
  system already writes.

## What this system does

| Decision | Reason |
|---|---|
| Interval = `stability · log2(1 / 0.85)` | Derived from the target retention, not from a fixed timetable. |
| Gaps grow after every success (×1.8 confident, ×1.35 unsure) | The spacing effect: a memory that survived a longer gap is stronger, so the next gap can be longer. |
| A miss halves stability and returns the card to 1 day | A lapse is evidence the previous estimate was too generous. |
| Reviews are four-option questions, rotated | Retrieval practice; rotating the wording stops the learner memorising the question. |
| The due queue alternates between courses | Interleaving, applied after the due filter so a backlog in one course cannot crowd out the rest. |
| Target retention 0.85, not 0.90 | At 0.90 the daily queue grows faster than a learner with a day job can clear, for a small gain in retention. |
| "I don't know" is its own evidence kind (`[0.02, 0.95]`), not a wrong answer | A wrong answer can be a near-miss inside a subject the learner can locate; "I cannot even tell which topic this is" says the subject is absent. The likelihood is set so one such answer drops `p_known` below the 25% a blind four-option guess would earn — guessing at least puts you in the right subject. |
| A course answered entirely with "I don't know" scores negative | If declaring ignorance only earned zero, it would be indistinguishable from "not tested yet". The penalty (−0.2 × share of blank answers) makes it worse than guessing, which is what the learner asked for and what the model already believes. |

## What it deliberately does not do

- **No fixed "72 hours, then 7 days" rule.** The claim that a 72-hour review followed by a 7-day
  review is optimal is not what the literature says. The optimal gap depends on the retention
  horizon and on the strength of the memory: a fixed schedule either reviews too early (wasting
  time) or too late (after forgetting). The 72h/7d pair happens to be reasonable for roughly a
  one-month horizon, which is why it circulates — not because it is a general law.
- **No claim that a study habit *causes* a score.** The periodic report states what was measured
  (active days, quizzes, review backlog) and what the research says about that pattern. It never
  says "you would have scored higher if…", because the data here is observational.
- **No model in the loop.** Every number is deterministic; the same history always produces the same
  schedule and the same advice.

## Sources

- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in
  verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin*, 132(3),
  354–380.
- Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., & Pashler, H. (2008). Spacing effects in
  learning: A temporal ridgeline of optimal retention. *Psychological Science*, 19(11), 1095–1102.
- Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves
  long-term retention. *Psychological Science*, 17(3), 249–255.
- Karpicke, J. D., & Blunt, J. R. (2011). Retrieval practice produces more learning than elaborative
  studying with concept mapping. *Science*, 331(6018), 772–775.
- Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving
  students' learning with effective learning techniques. *Psychological Science in the Public
  Interest*, 14(1), 4–58.
- Rohrer, D., & Taylor, K. (2007). The shuffling of mathematics problems improves learning.
  *Instructional Science*, 35, 481–498.
- FSRS (Free Spaced Repetition Scheduler), open-spaced-repetition: per-item stability, difficulty,
  retrievability and a target retention.
