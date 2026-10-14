import { defineCourse, mc, sa } from '../authoring.js';

/** Problem solving: a repeatable method for hard and unfamiliar problems. */
export const problemSolvingCourse = defineCourse({
  domain: 'problem-solving',
  title: 'Problem solving: a method for hard problems',
  units: [
    {
      slug: 'understand-the-problem',
      title: 'Understand the problem first',
      objective: 'Define a problem precisely before trying to solve it.',
      exit: 'Restates a problem, lists knowns, unknowns and constraints, and checks assumptions.',
      minutes: 25,
      label: 'Understanding the problem',
      explanation:
        'Most failed solutions solve the wrong problem. Before acting, restate the problem in your own words. Write down what is known, what is unknown and what the constraints are, such as time, money or rules. Ask what a good solution would look like and how you would recognise it, because without a success test you cannot stop. Separate facts from assumptions and check the assumptions that matter most. Draw a picture or a table when you can. Try a concrete example with small numbers. If the problem is vague, ask clarifying questions or write down the interpretation you chose. Time spent here is usually the cheapest time in the whole process.',
      example:
        'A team is asked to make the website faster. Restating it, they find the real goal is checkout completing in under three seconds on mobile. That test tells them what to measure and when they are done.',
      hint: 'Restate, list knowns and unknowns, define success.',
      points: ['restate in your own words', 'knowns, unknowns, constraints', 'define how success is recognised', 'check key assumptions'],
      questions: [
        sa('What should you do first with a problem before solving it: restate it or start coding? (one word)', 'restate', 'restate it in your own words'),
        sa('What do you call a belief you have not verified that your solution depends on? (one word)', 'assumption', 'an assumption'),
        mc('Why define what success looks like?', 'without it you cannot know when to stop', ['to delay the work', 'to avoid thinking', 'it is only for managers'], 'a test for a good solution', 'understanding'),
        mc('Which list helps clarify a problem?', 'knowns, unknowns and constraints', ['favourite colours', 'old holiday photos', 'random guesses'], 'structure the situation', 'application'),
        mc('Why try a small concrete example?', 'it reveals what the problem really asks', ['it replaces the solution', 'it hides the unknowns', 'it ends the task'], 'concrete cases clarify', 'application'),
      ],
    },
    {
      slug: 'strategies-heuristics',
      title: 'Problem-solving strategies',
      objective: 'Use proven heuristics when the path is unclear.',
      exit: 'Applies decomposition, working backwards, analogy and simplification.',
      minutes: 30,
      label: 'Strategies',
      explanation:
        'When no method is obvious, use heuristics, rules of thumb that often help. Decompose the problem into smaller parts you can solve one by one. Work backwards from the goal to see what must be true just before it. Solve a simpler version first, for example with fewer items or a special case, then generalise. Look for an analogy, a similar problem you have solved before. Draw a diagram, make a table or list all the cases. Guess and check with a plan to refine. Look for patterns by trying several small examples. Heuristics do not guarantee success, so when one stalls, switch to another instead of repeating it harder.',
      example:
        'To plan a conference you decompose it into venue, speakers, tickets and schedule. To find the cause of a bug you work backwards from the wrong output to the line that produced it.',
      hint: 'If stuck, change strategy; do not push harder on the same one.',
      points: ['decompose', 'work backwards', 'solve a simpler version, then generalise', 'analogy, diagram, patterns'],
      questions: [
        sa('Which strategy splits a large problem into smaller parts? (one word)', 'decomposition', 'decomposition'),
        sa('Which strategy starts from the goal and asks what must be true just before it? (two words)', 'working backwards', 'working backwards'),
        mc('A problem feels too big. What is a good move?', 'solve a simpler version first', ['give up at once', 'ignore it', 'repeat the same attempt louder'], 'simplify then generalise', 'application'),
        mc('What is an analogy in problem solving?', 'a similar problem you already know how to solve', ['an error message', 'a type of diagram only', 'a deadline'], 'transfer a known method', 'understanding'),
        mc('A strategy stalls. What should you do?', 'try a different strategy', ['repeat it harder', 'stop thinking', 'blame the problem'], 'flexibility beats force', 'application'),
      ],
    },
    {
      slug: 'root-cause',
      title: 'Finding root causes',
      objective: 'Dig below symptoms to the cause that, once fixed, prevents recurrence.',
      exit: 'Uses five whys and evidence to separate cause from symptom.',
      minutes: 30,
      label: 'Root cause analysis',
      explanation:
        'A symptom is what you see; a cause is why it happens. Fixing symptoms makes problems return. The five whys technique asks why repeatedly, each answer becoming the next question, until you reach a cause you can act on. Back every step with evidence, because plausible stories are easy to invent. Distinguish correlation from causation: two things that happen together may both be caused by a third. Form a hypothesis, predict what you would see if it were true, and test it, ideally by changing one thing at a time. There may be several contributing causes rather than one. A good fix removes the cause or makes the failure impossible or harmless, and then you check that the problem is truly gone.',
      example:
        'A delivery was late. Why? The truck left late. Why? Loading started late. Why? The pick list was wrong. Why? A product code was outdated in the system. Fixing the code update process prevents the whole chain.',
      hint: 'Ask why until you can act, and prove each step with evidence.',
      points: ['symptom versus cause', 'five whys with evidence', 'correlation is not causation', 'hypothesis, test, change one thing'],
      questions: [
        sa('What technique asks the question why repeatedly to reach a cause? (two words)', 'five whys', 'the five whys'),
        sa('What do you call what you observe, as opposed to why it happens? (one word)', 'symptom', 'the symptom'),
        mc('Why back each why with evidence?', 'plausible stories are easy to invent', ['evidence is decoration', 'it makes the list longer', 'it removes causes'], 'avoid guessing', 'understanding'),
        mc('Why change only one thing at a time when testing?', 'you can tell which change had the effect', ['it is slower on purpose', 'it hides results', 'it avoids notes'], 'isolate variables', 'application'),
        mc('Which fix is best?', 'one that removes the cause or makes the failure impossible', ['one that hides the symptom', 'one that blames a person', 'one that waits'], 'prevent recurrence', 'application'),
      ],
    },
    {
      slug: 'creative-solutions',
      title: 'Generating and choosing solutions',
      objective: 'Produce many options and choose among them using criteria.',
      exit: 'Brainstorms options, defines criteria and uses a weighted comparison.',
      minutes: 30,
      label: 'Options and decisions',
      explanation:
        'Your first idea is rarely the best. Separate generating options from judging them: first produce many ideas without criticism, then evaluate. Techniques include brainstorming, combining and changing existing ideas, asking what the opposite would look like and removing a constraint to see what changes. Aim for at least three genuinely different options. To choose, define criteria such as cost, time, risk and benefit, weigh how much each matters, and score each option. A weighted decision table makes trade-offs visible and the choice defensible. Consider risks and how to reverse a choice that goes wrong. When uncertainty is high, prefer small experiments that cost little and teach a lot over a large commitment.',
      example:
        'To cut support costs the team lists five options: better docs, a chatbot, a community forum, training, and a paid tier. A table scores them on cost, time and effect. Better docs win and are tried first.',
      hint: 'Diverge first, then converge using criteria.',
      points: ['generate before judging', 'at least three different options', 'criteria and weights in a table', 'prefer small experiments under uncertainty'],
      questions: [
        sa('What do you call a table that scores options against weighted criteria? (three words)', 'weighted decision table', 'a weighted decision table'),
        sa('Should you generate options before or after judging them? (one word)', 'before', 'before'),
        mc('How many different options should you aim for at least?', 'three', ['one', 'zero', 'exactly two'], 'the first idea is rarely best', 'application'),
        mc('What is a good response to high uncertainty?', 'run a small cheap experiment', ['commit fully at once', 'wait forever', 'copy blindly'], 'learn cheaply', 'application'),
        mc('Why define criteria before choosing?', 'the choice becomes explicit and defensible', ['to avoid deciding', 'to confuse others', 'to add delay'], 'visible trade-offs', 'understanding'),
      ],
    },
    {
      slug: 'execute-verify',
      title: 'Executing, verifying and reflecting',
      objective: 'Carry out a plan, check the result and learn from it.',
      exit: 'Plans steps, checks results by an independent method and records lessons.',
      minutes: 25,
      label: 'Execute and verify',
      explanation:
        'A chosen solution still needs careful execution. Break it into small steps, start with the riskiest or the most informative one, and check progress against the success test you defined. Verify results by an independent method, such as estimating the answer roughly, testing a special case, or having someone else review, because it is easy to trust an error you made yourself. Keep notes of what you tried and why, so you do not repeat dead ends. If a step fails, return to understanding rather than forcing the plan. When finished, reflect: what worked, what did not, what would you do differently, and what general lesson can be reused? Reflection turns one solved problem into a stronger method for the next.',
      example:
        'After a calculation, the engineer estimates the answer roughly and sees it is ten times too large. She finds a unit mistake. Afterwards she adds a unit check to her checklist for next time.',
      hint: 'Check with a second method; record the lesson.',
      points: ['small steps, riskiest first', 'verify by an independent method', 'keep notes of attempts', 'reflect and reuse the lesson'],
      questions: [
        sa('What kind of check estimates the answer roughly to see if a result is plausible? (two words)', 'sanity check', 'a sanity check'),
        sa('What should you do after solving a problem to improve next time? (one word)', 'reflect', 'reflect on it'),
        mc('Why verify with an independent method?', 'it is easy to trust your own error', ['it doubles the work for fun', 'it hides results', 'it is required by law'], 'a second route catches mistakes', 'understanding'),
        mc('Which step should you often do first?', 'the riskiest or most informative one', ['the easiest and least useful', 'the last', 'none'], 'reduce risk early', 'application'),
        mc('Why keep notes of attempts?', 'to avoid repeating dead ends', ['to fill pages', 'to impress others', 'to delay'], 'learning record', 'application'),
      ],
    },
  ],
});
