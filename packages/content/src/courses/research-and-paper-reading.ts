import { defineCourse, mc, sa } from '../authoring.js';

/** Reading research papers efficiently and critically. */
export const researchAndPaperReadingCourse = defineCourse({
  domain: 'research-and-paper-reading',
  title: 'Reading research papers: from abstract to critique',
  units: [
    {
      slug: 'paper-anatomy',
      title: 'The anatomy of a paper',
      objective: 'Know what each section of a research paper is for.',
      exit: 'Maps the standard sections to the questions they answer.',
      minutes: 20,
      label: 'Anatomy of a paper',
      explanation:
        'Most research papers follow a standard structure, and knowing it lets you find what you need quickly. The abstract summarises the question, method, results and conclusion. The introduction explains the problem, why it matters, what is known and what gap the paper fills. Related work places the paper among earlier studies. The methods section says exactly what was done, with enough detail for someone to repeat it. Results report what was found, often in tables and figures. The discussion interprets the results, compares them with earlier work and states limitations. The conclusion summarises the contribution and future work. References list sources. Appendices hold extra detail. Each section answers one question, so you can read in the order that serves your goal.',
      example:
        'You want to know whether a result applies to your case. You go to the methods for the setup, then the limitations in the discussion, before trusting the headline in the abstract.',
      hint: 'Each section answers one question; read for your purpose.',
      points: ['abstract, introduction, methods, results, discussion', 'methods must allow repetition', 'discussion states limitations', 'read in the order that serves your goal'],
      questions: [
        sa('Which section tells exactly what was done so that others could repeat it? (one word)', 'methods', 'the methods section'),
        sa('Which short section at the start summarises question, method, results and conclusion? (one word)', 'abstract', 'the abstract'),
        mc('Where do authors usually state the limitations of their work?', 'in the discussion', ['in the title', 'in the references', 'in the page numbers'], 'honest limits appear there', 'understanding'),
        mc('Which section explains the gap the paper fills?', 'the introduction', ['the appendix', 'the reference list', 'the figure captions'], 'problem and motivation', 'understanding'),
        mc('You want to judge whether results apply to you. Which part helps most?', 'the methods and limitations', ['only the title', 'the page count', 'the acknowledgements'], 'check the setup', 'application'),
      ],
    },
    {
      slug: 'three-pass-reading',
      title: 'Reading efficiently: the three-pass method',
      objective: 'Read a paper in passes of increasing depth.',
      exit: 'Applies a quick survey, a careful read and a deep pass to decide how much to invest.',
      minutes: 30,
      label: 'Three-pass reading',
      explanation:
        'Reading a paper line by line from the start is slow. The three-pass approach spends time in proportion to value. In the first pass, taking five to ten minutes, read the title, abstract, introduction, headings and conclusion, glance at the figures and references, and decide whether the paper is relevant and worth more time. In the second pass, read the whole paper more carefully but skip proofs and fine detail, studying figures, tables and axes, and note unfamiliar references. In the third pass, which you need only for papers central to your work, reconstruct the argument in your own head, challenge each assumption and think how you would have done it. After each pass write a few lines of notes, including the main claim and your questions.',
      example:
        'You find twenty papers on a topic. A five minute first pass removes twelve. A second pass on the remaining eight tells you which three matter, and only those get a deep third pass.',
      hint: 'Survey first; invest depth only where it pays.',
      points: ['pass 1: survey in minutes', 'pass 2: understand without the fine detail', 'pass 3: reconstruct and challenge', 'write notes after each pass'],
      questions: [
        sa('How many passes does the reading method of this unit use? (number)', '3', 'three'),
        sa('In which pass do you decide whether a paper is worth more time? (one word)', 'first', 'the first pass'),
        mc('What do you read in the first pass?', 'title, abstract, introduction, headings and conclusion', ['every proof', 'only the references', 'the appendix first'], 'a quick survey', 'understanding'),
        mc('Why not read every paper in full?', 'depth should match the value of the paper', ['papers are too short', 'it is forbidden', 'only abstracts are true'], 'save time for the important ones', 'application'),
        mc('Which papers deserve a third pass?', 'those central to your own work', ['all of them', 'none ever', 'those with the longest titles'], 'invest where it pays', 'application'),
      ],
    },
    {
      slug: 'methods-evaluation',
      title: 'Judging methods and evidence',
      objective: 'Assess whether the study supports its claims.',
      exit: 'Checks design, sample, controls, measures and statistics in a paper.',
      minutes: 35,
      label: 'Judging methods',
      explanation:
        'A paper is only as strong as its method. Ask what the research question is and whether the design can answer it. A controlled experiment with random assignment supports causal claims better than an observational study, which shows association. Check the sample: how large, how chosen and whether it resembles the population you care about. Look for a control or baseline, because a result means little without a comparison. Check that the measures really capture the concept, and whether the evaluation uses data separate from training or tuning. Statistics should report effect sizes and uncertainty, not only a significance value. Consider confounders, which are other factors that could explain the result, and whether analysis choices were fixed in advance or found by trying many options.',
      example:
        'A paper claims a new method beats the old one by two percent, tested on a single dataset, with one run and no variance reported. The gain may be noise, so you treat the claim as weak until it is replicated.',
      hint: 'Ask: compared with what, how many, how measured, could chance explain it?',
      points: ['design determines what can be claimed', 'sample size and selection', 'baseline and control', 'effect size, uncertainty and confounders'],
      questions: [
        sa('What kind of study with random assignment best supports causal claims? (one word)', 'experiment', 'a controlled experiment'),
        sa('What do you call another factor that could explain a result besides the one studied? (one word)', 'confounder', 'a confounder'),
        mc('Why is a baseline important?', 'a result means little without a comparison', ['it is decoration', 'it lengthens the paper', 'it hides the method'], 'compared with what', 'understanding'),
        mc('A claimed two percent gain comes from one run with no variance. What should you conclude?', 'it may be noise until replicated', ['it is certain', 'it is impossible', 'it is proven forever'], 'uncertainty matters', 'application'),
        mc('What can an observational study show?', 'association but not necessarily cause', ['proof of cause always', 'nothing at all', 'only colours'], 'be careful with causal language', 'understanding'),
      ],
    },
    {
      slug: 'critical-reading',
      title: 'Reading critically and spotting weaknesses',
      objective: 'Identify limitations, biases and overclaims in published work.',
      exit: 'Lists strengths, weaknesses and unanswered questions for a paper.',
      minutes: 30,
      label: 'Critical reading',
      explanation:
        'Peer review improves papers but does not guarantee they are correct. Read critically: what exactly is claimed, and does the evidence reach that far? Watch for overclaiming, where conclusions go beyond the data, such as moving from correlation to cause or from one dataset to all situations. Look for selective reporting, where only favourable results appear, and for publication bias, since positive results are published more often than null ones. Check the funding and conflicts of interest. Read the limitations, and notice what is not mentioned. Check whether data and code are shared so that others can reproduce the work. Be fair: note real strengths and judge the work against what it set out to do. Finish with your own summary, strengths, weaknesses and the next question you would ask.',
      example:
        'A medical paper reports a drug works in a small trial at one hospital but its abstract says the drug is effective. You note the gap between the data and the claim and look for replications.',
      hint: 'Does the evidence reach as far as the claim?',
      points: ['overclaiming and selective reporting', 'publication bias', 'funding and conflicts of interest', 'data and code sharing; write your own summary'],
      questions: [
        sa('What is it called when conclusions go beyond what the data support? (one word)', 'overclaiming', 'overclaiming'),
        sa('Which bias makes positive results more likely to be published than null results? (two words)', 'publication bias', 'publication bias'),
        mc('Does peer review guarantee that a paper is correct?', 'no, it improves papers but is not a guarantee', ['yes always', 'only for long papers', 'only for old papers'], 'stay critical', 'understanding'),
        mc('Why does sharing data and code matter?', 'others can reproduce and check the work', ['it makes the paper shorter', 'it hides the method', 'it is only decoration'], 'reproducibility', 'understanding'),
        mc('How should you end your reading of a paper?', 'with your own summary of strengths, weaknesses and questions', ['by copying the abstract', 'by forgetting it', 'by trusting the title'], 'turn reading into knowledge', 'application'),
      ],
    },
    {
      slug: 'managing-literature',
      title: 'Managing and using the literature',
      objective: 'Organise what you read and connect papers into an understanding of a field.',
      exit: 'Uses a reference manager, a reading table and a synthesis to summarise a topic.',
      minutes: 25,
      label: 'Managing literature',
      explanation:
        'Reading many papers needs organisation. Use a reference manager such as Zotero to store papers, add tags and notes and create citations automatically. Keep a reading table with one row per paper and columns for the question, method, data, main result, limitations and your comments, so you can compare papers at a glance. Move from summarising each paper to synthesis: group papers by theme or method, describe where they agree and disagree, and explain why. Track the lineage of ideas through citations, finding the foundational papers and recent surveys. Set up alerts for new work in your area. When you write, cite accurately, quote sparingly, paraphrase in your own words and always give credit, since plagiarism is serious misconduct.',
      example:
        'After reading twelve papers on a method, your table shows that nine report gains but only on small datasets, while three larger studies find none. Your synthesis explains this split and proposes a test.',
      hint: 'Compare in a table, then synthesise by theme.',
      points: ['reference manager for storage and citations', 'a reading table to compare papers', 'synthesis groups by theme and explains disagreement', 'cite accurately and never plagiarise'],
      questions: [
        sa('What tool stores papers, notes and creates citations automatically? (two words)', 'reference manager', 'a reference manager'),
        sa('What is combining many papers into an overall understanding called? (one word)', 'synthesis', 'synthesis'),
        mc('What does a reading table help you do?', 'compare papers at a glance', ['avoid reading', 'delete papers', 'hide results'], 'one row per paper', 'application'),
        mc('How should you use someone else ideas in your writing?', 'paraphrase in your own words and cite them', ['copy without credit', 'remove the author name', 'change a few letters'], 'credit prevents plagiarism', 'application'),
        mc('What does synthesis go beyond?', 'summarising each paper separately', ['reading at all', 'taking notes', 'citing sources'], 'find patterns across papers', 'understanding'),
      ],
    },
  ],
});
