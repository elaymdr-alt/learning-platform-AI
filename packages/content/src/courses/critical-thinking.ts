import { defineCourse, mc, sa } from '../authoring.js';

/** Critical thinking: judging claims, arguments and evidence well. */
export const criticalThinkingCourse = defineCourse({
  domain: 'critical-thinking',
  title: 'Critical thinking: judging claims and evidence',
  units: [
    {
      slug: 'claims-arguments',
      title: 'Claims and arguments',
      objective: 'Identify the conclusion and the reasons in what you read or hear.',
      exit: 'Breaks a short passage into conclusion, premises and unstated assumptions.',
      minutes: 25,
      label: 'Claims and arguments',
      explanation:
        'Critical thinking begins by seeing what is actually being claimed. A claim is a statement that can be true or false. An argument is a conclusion supported by reasons, called premises. To analyse one, find the conclusion first, often signalled by words like therefore or so, then list the premises. Ask whether the premises, if true, would really support the conclusion; that is validity of the reasoning. Then ask whether the premises are actually true; that is soundness. Look for unstated assumptions that the argument needs but does not say. Separate facts, which can be checked, from opinions and values. An argument can have true premises and still fail, or a true conclusion supported by bad reasons.',
      example:
        'Everyone at the office uses this app, so it must be the best. The conclusion is that the app is best. The premise is popularity. The hidden assumption is that popular means best, which is doubtful.',
      hint: 'Find the conclusion, list the premises, test the link.',
      points: ['claim, premise, conclusion', 'validity of the reasoning versus truth of the premises', 'spot unstated assumptions', 'separate fact from opinion'],
      questions: [
        sa('What do you call the reasons offered in support of a conclusion? (one word)', 'premises', 'the premises'),
        sa('What is a statement that can be true or false called? (one word)', 'claim', 'a claim'),
        mc('What does it mean for an argument to be sound?', 'its reasoning is valid and its premises are true', ['it is long', 'it is popular', 'it is polite'], 'both parts must hold', 'understanding'),
        mc('What is an unstated assumption?', 'something the argument needs but does not say', ['a spelling mistake', 'the title', 'a heading'], 'hidden premise', 'understanding'),
        mc('Which word often signals a conclusion?', 'therefore', ['because of', 'for example', 'meanwhile'], 'therefore points to the conclusion', 'application'),
      ],
    },
    {
      slug: 'logical-fallacies',
      title: 'Logical fallacies',
      objective: 'Recognise common reasoning errors.',
      exit: 'Names and explains ad hominem, straw man, false dilemma, slippery slope and appeal to popularity.',
      minutes: 30,
      label: 'Fallacies',
      explanation:
        'A fallacy is a pattern of reasoning that looks persuasive but does not support its conclusion. An ad hominem attacks the person instead of the argument. A straw man misrepresents a position so it is easier to defeat. A false dilemma offers only two options when more exist. A slippery slope claims, without evidence, that one step will inevitably lead to extreme results. An appeal to popularity says something is true because many believe it. An appeal to authority is weak when the authority is not an expert on the topic. Post hoc reasoning assumes that because one thing followed another, it was caused by it. Naming a fallacy is only a tool; the aim is to see what is missing from the support.',
      example:
        'You cannot trust his budget plan because he failed his exams at school. This attacks the person, not the plan, so it is an ad hominem. The plan should be judged on its numbers.',
      hint: 'Ask what the reasoning leaves out.',
      points: ['ad hominem attacks the person', 'straw man distorts the position', 'false dilemma hides options', 'post hoc confuses sequence with cause'],
      questions: [
        sa('Which fallacy attacks the person instead of the argument? (two words)', 'ad hominem', 'ad hominem'),
        sa('Which fallacy misrepresents a position to make it easier to defeat? (two words)', 'straw man', 'a straw man'),
        mc('Which statement is a false dilemma?', 'either you support this plan or you hate progress', ['there are several possible plans', 'let us compare the costs', 'what does the data show'], 'it ignores other options', 'application'),
        mc('What is post hoc reasoning?', 'assuming that what came after was caused by what came before', ['checking all causes', 'using a control group', 'asking for evidence'], 'sequence is not cause', 'understanding'),
        mc('Why is knowing the names of fallacies not enough?', 'you must still see what support is missing', ['names have no meaning', 'fallacies never occur', 'arguments need no support'], 'name is a tool', 'understanding'),
      ],
    },
    {
      slug: 'evidence-sources',
      title: 'Evaluating evidence and sources',
      objective: 'Judge how much to trust a source and a piece of evidence.',
      exit: 'Applies checks of authority, evidence, bias and corroboration to a source.',
      minutes: 30,
      label: 'Evidence and sources',
      explanation:
        'Not all evidence is equal. Ask who produced a source, whether they have relevant expertise, what interest they may have and whether they show their evidence and methods. Primary sources, such as original data or studies, are closer to events than summaries. Check whether other independent sources confirm the claim; corroboration builds confidence. Check the date, since facts change. Beware of anecdotes, which are single stories, and of statistics given without context such as sample size, comparison or source. Lateral reading means leaving the page to see what others say about it, which is faster than judging a site by how it looks. Hold conclusions in proportion to the evidence, and be willing to say that it is not yet known.',
      example:
        'A blog claims a supplement cures colds. You check who wrote it, find that the writer sells the supplement, search for independent studies and find none that support the claim. You treat it as unproven.',
      hint: 'Who says it, how do they know, who else confirms it?',
      points: ['authority, evidence, bias, date', 'primary versus secondary sources', 'corroboration across independent sources', 'lateral reading'],
      questions: [
        sa('What do you call confirming a claim with other independent sources? (one word)', 'corroboration', 'corroboration'),
        sa('What is reading about a source on other sites before trusting it called? (two words)', 'lateral reading', 'lateral reading'),
        mc('A seller says their own product works. What is the main concern?', 'a conflict of interest', ['good grammar', 'a nice website', 'a long article'], 'check independent evidence', 'application'),
        mc('Why is a single anecdote weak evidence?', 'one story may not be typical', ['stories are illegal', 'anecdotes are always false', 'they are too long'], 'sample of one', 'understanding'),
        mc('How strongly should you hold a conclusion?', 'in proportion to the evidence', ['as strongly as possible always', 'never', 'only if it is popular'], 'calibrated confidence', 'understanding'),
      ],
    },
    {
      slug: 'cognitive-biases',
      title: 'Cognitive biases',
      objective: 'Notice the mental shortcuts that distort your own judgement.',
      exit: 'Identifies confirmation bias, anchoring, availability and overconfidence and counters them.',
      minutes: 30,
      label: 'Biases',
      explanation:
        'Our minds use shortcuts that usually help but sometimes mislead us in predictable ways. Confirmation bias is seeking and favouring information that agrees with what we already believe. Anchoring lets the first number we see pull later estimates toward it. The availability heuristic makes us judge things as likely when examples come easily to mind, such as dramatic news. Overconfidence makes us more sure of our judgements than our record justifies. Sunk cost thinking continues a failing effort because of what is already spent. Hindsight bias makes outcomes seem obvious afterwards. Knowing biases does not remove them, so build habits that counter them: seek disconfirming evidence, consider the opposite, use base rates, write predictions down and ask others to challenge you.',
      example:
        'A manager keeps funding a failing project because millions were already spent. That is sunk cost thinking. The better question is whether the next dollar, from now on, is worth spending.',
      hint: 'Actively look for evidence that you are wrong.',
      points: ['confirmation bias', 'anchoring and availability', 'overconfidence and sunk cost', 'counter with disconfirming evidence and written predictions'],
      questions: [
        sa('Which bias is favouring information that agrees with what you already believe? (one word)', 'confirmation', 'confirmation bias'),
        sa('Which effect lets the first number you see pull later estimates toward it? (one word)', 'anchoring', 'anchoring'),
        mc('What is sunk cost thinking?', 'continuing because of what is already spent', ['spending nothing', 'counting only future value', 'saving more money'], 'past cost should not decide', 'understanding'),
        mc('Which habit helps counter confirmation bias?', 'looking for evidence that you are wrong', ['asking only friends', 'reading one source', 'avoiding data'], 'seek disconfirming evidence', 'application'),
        mc('Why write predictions down?', 'it prevents hindsight from rewriting what you believed', ['it makes you correct', 'it is required by law', 'it hides mistakes'], 'a record keeps you honest', 'application'),
      ],
    },
    {
      slug: 'statistics-numbers',
      title: 'Thinking with numbers',
      objective: 'Read statistics and probabilities without being fooled.',
      exit: 'Interprets percentages, base rates, averages and correlation sensibly.',
      minutes: 30,
      label: 'Numbers and statistics',
      explanation:
        'Numbers persuade, so check what they mean. A percentage change depends on the starting point: a rise from 1 to 2 cases is 100 percent but tiny in absolute terms. Compare relative and absolute risk. Base rates matter: if a disease affects one person in a thousand, a positive result from a test that is 95 percent accurate is still more likely to be a false alarm than a true case. Averages hide spread, and the median can describe skewed data better than the mean. Ask about sample size and how the sample was chosen, since a biased sample misleads however large it is. Correlation does not prove causation. Look at the chart axes, and ask what comparison is missing.',
      example:
        'A headline says a food doubles your risk of a rare disease. If the risk goes from 1 in 10,000 to 2 in 10,000, the absolute increase is one in 10,000, which is much less alarming than doubling.',
      hint: 'Ask: compared with what, out of how many, chosen how?',
      points: ['relative versus absolute change', 'base rates', 'mean versus median', 'sample size and selection; correlation is not causation'],
      questions: [
        sa('What is the background frequency of something in a population called? (two words)', 'base rate', 'the base rate'),
        sa('Which average is less affected by extreme values? (one word)', 'median', 'the median'),
        mc('Risk rises from 1 in 10,000 to 2 in 10,000. How should it be described?', 'doubled in relative terms but small in absolute terms', ['the risk is huge', 'nothing changed', 'it fell'], 'give both views', 'application'),
        mc('Why can a large sample still mislead?', 'it may have been chosen in a biased way', ['large numbers are always right', 'samples never matter', 'it is too expensive'], 'selection matters', 'understanding'),
        mc('A rare disease test is 95 percent accurate and the disease is very rare. A positive result is', 'more likely a false alarm than a true case', ['certain', 'impossible', 'always correct'], 'base rate dominates', 'application'),
      ],
    },
    {
      slug: 'decisions-communication',
      title: 'Reasoning well in practice',
      objective: 'Combine critical habits into good decisions and clear arguments.',
      exit: 'Makes a reasoned decision, states uncertainty and responds fairly to disagreement.',
      minutes: 25,
      label: 'Reasoning in practice',
      explanation:
        'Critical thinking is a practice, not a list of tricks. For a decision, state the question, gather relevant evidence from different sources, consider alternatives and the costs of being wrong in each direction, and decide while stating your level of confidence. Be willing to change your mind when new evidence arrives; updating is a sign of rigour, not weakness. In discussion, use the principle of charity: restate the other view in its strongest form before replying, and respond to the best version of it. Separate people from ideas and disagree with the argument. Write clearly: state the claim, give reasons and evidence, address the best objection and acknowledge limits. Intellectual humility and curiosity make everything else work.',
      example:
        'Before rejecting a colleague proposal, you restate it so that they say yes, that is what I mean. Only then do you explain the specific evidence that makes you doubt it and what would change your mind.',
      hint: 'Steelman the other side, state your confidence, stay open to updating.',
      points: ['gather diverse evidence and alternatives', 'state confidence and cost of errors', 'principle of charity', 'update when evidence changes'],
      questions: [
        sa('What principle asks you to interpret an opponent in the strongest reasonable way? (one word)', 'charity', 'the principle of charity'),
        sa('What is the willingness to change your view when new evidence appears a sign of? (one word)', 'rigour', 'rigour'),
        mc('What should you do before criticising a view?', 'restate it fairly so its holder agrees', ['ignore it', 'exaggerate it', 'attack the person'], 'avoid straw men', 'application'),
        mc('Why state your level of confidence?', 'it shows how much the decision could change with new evidence', ['to sound uncertain always', 'to avoid deciding', 'it is decoration'], 'calibration', 'understanding'),
        mc('Which closes an argument well?', 'acknowledging its limits and the best objection', ['pretending it is perfect', 'insulting critics', 'hiding the data'], 'honest and complete', 'application'),
      ],
    },
  ],
});
