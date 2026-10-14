import { defineCourse, mc, sa } from '../authoring.js';

/** Learning how to learn: evidence-based study methods and self-directed research. */
export const researchAndLearningSkillsCourse = defineCourse({
  domain: 'research-and-learning-skills',
  title: 'Learning how to learn: study and research skills',
  units: [
    {
      slug: 'how-learning-works',
      title: 'How learning works',
      objective: 'Explain what research says makes learning last.',
      exit: 'Separates effective from ineffective study habits using memory research.',
      minutes: 25,
      label: 'How learning works',
      explanation:
        'Learning is a change in long term memory, and memory is built by effortful retrieval and use, not by passive exposure. Rereading and highlighting feel productive because material looks familiar, but familiarity is not knowledge. Strong techniques share a feature called desirable difficulty: they feel harder but lead to better retention. These include retrieval practice, spacing out study over time, mixing related topics, and explaining ideas in your own words. Working memory is small, so break complex material into chunks and link new ideas to what you already know. Sleep consolidates memory, so regular sleep helps more than a late night of cramming. Beliefs about ability matter: skill grows with deliberate practice and feedback.',
      example:
        'Two students study the same chapter. One rereads it three times. The other reads once, then closes the book and writes down everything she remembers. A week later the second student remembers far more.',
      hint: 'If it feels easy, it may not be sticking.',
      points: ['learning is durable change in long term memory', 'rereading creates only familiarity', 'desirable difficulties improve retention', 'sleep consolidates memory'],
      questions: [
        sa('Which study technique means recalling information without looking at it? (two words)', 'retrieval practice', 'retrieval practice'),
        sa('What do we call study methods that feel harder but improve long term retention? (two words)', 'desirable difficulties', 'desirable difficulties'),
        mc('Why is rereading a weak strategy?', 'it creates familiarity that feels like knowing', ['it is illegal', 'it uses too much paper', 'it improves recall most'], 'illusion of knowing', 'understanding'),
        mc('Why chunk complex material?', 'working memory can hold only a little at once', ['chunks are shorter to print', 'it avoids thinking', 'it removes practice'], 'limited capacity', 'understanding'),
        mc('What helps memory most the night before an exam?', 'normal sleep', ['an all night session', 'skipping meals', 'no review'], 'sleep consolidates memory', 'application'),
      ],
    },
    {
      slug: 'retrieval-spacing',
      title: 'Retrieval practice and spaced repetition',
      objective: 'Build a study schedule from testing yourself at growing intervals.',
      exit: 'Creates flashcard style prompts and a spacing schedule.',
      minutes: 30,
      label: 'Retrieval and spacing',
      explanation:
        'Testing yourself is not only a way to measure learning; it is one of the strongest ways to create it. After reading, close the material and try to recall the key ideas, then check and fix the gaps. Spacing means returning to material after growing intervals, such as one day, three days, a week and a month, just as you are about to forget; each successful recall strengthens the memory and lengthens the time it lasts. Spaced repetition software schedules this for you. Good prompts ask one clear question with one clear answer and test understanding, not only wording: ask why and how, not only what. Interleaving mixes different problem types in one session, which feels harder but improves the ability to choose the right method.',
      example:
        'You write the prompt: why does a hash table lookup take constant time on average? You review it tomorrow, in three days and in a week. When you answer correctly the gap grows, and when you fail it shrinks.',
      hint: 'Recall just as you are about to forget.',
      points: ['testing yourself builds memory', 'expanding review intervals', 'one clear question per prompt', 'interleave different problem types'],
      questions: [
        sa('What do you call reviewing material at growing time intervals? (two words)', 'spaced repetition', 'spaced repetition'),
        sa('What do you call mixing different problem types within one study session? (one word)', 'interleaving', 'interleaving'),
        mc('When is the best moment to review something?', 'just as you are about to forget it', ['right after reading it', 'never', 'years later only'], 'effortful recall strengthens memory', 'understanding'),
        mc('What makes a good flashcard prompt?', 'one clear question with one clear answer that tests understanding', ['a whole page of text', 'a vague topic word', 'a yes or no guess'], 'precise and meaningful', 'application'),
        mc('A recall attempt fails. What should happen to the review interval?', 'it should become shorter', ['it should double', 'it should stay random', 'the card should be deleted'], 'fix the gap soon', 'application'),
      ],
    },
    {
      slug: 'notes-understanding',
      title: 'Taking notes and building understanding',
      objective: 'Turn reading and lectures into knowledge you can use.',
      exit: 'Uses active note formats, the Feynman technique and concept maps.',
      minutes: 30,
      label: 'Notes and understanding',
      explanation:
        'Good notes are a tool for thinking, not a copy of what you heard. Write in your own words, capture the main ideas and the questions they raise, and add examples. Methods such as Cornell notes keep a column for cues and a summary so notes double as study prompts. A concept map draws ideas as nodes with labelled links, showing how they relate. The Feynman technique tests real understanding: explain the idea simply, as if to a beginner, and notice where your explanation breaks down; those gaps show what to study again. Connect new ideas to what you know and look for the structure behind facts. Review and revise notes soon after, because the first review is where much of the learning happens.',
      example:
        'You try to explain recursion to an imaginary friend in plain words and get stuck on the stopping condition. You return to the material, fix that gap and explain again smoothly.',
      hint: 'If you cannot explain it simply, you do not yet understand it.',
      points: ['notes in your own words', 'cue and summary formats', 'concept maps show relationships', 'explain simply to find gaps'],
      questions: [
        sa('Which technique tests understanding by explaining an idea simply to a beginner? (one word)', 'Feynman', 'the Feynman technique'),
        sa('What diagram shows ideas as nodes with labelled links between them? (two words)', 'concept map', 'a concept map'),
        mc('Why write notes in your own words?', 'it forces you to process the idea', ['it uses fewer pages', 'it avoids the topic', 'it is faster to lose'], 'active processing', 'understanding'),
        mc('What do the gaps in your simple explanation show?', 'what you still need to study', ['what you already know perfectly', 'nothing', 'that the topic is useless'], 'diagnose weaknesses', 'application'),
        mc('When should you first review notes?', 'soon after taking them', ['after a year', 'never', 'only before retirement'], 'early review consolidates', 'application'),
      ],
    },
    {
      slug: 'research-questions-search',
      title: 'Asking questions and searching well',
      objective: 'Turn curiosity into a researchable question and find good information.',
      exit: 'Writes a focused question and a search plan with effective queries.',
      minutes: 30,
      label: 'Questions and search',
      explanation:
        'Research starts with a question that is neither too broad nor too narrow, and that can be answered with evidence. Break a large topic into sub-questions. Decide what kind of source answers it: a textbook for foundations, review articles for the state of a field, primary studies for details, official data for numbers. Search with precise terms, synonyms and quotation marks for exact phrases, and use filters such as date or file type. Operators like minus remove unwanted words. Start with overviews to learn the vocabulary, then follow references in good sources, a technique called citation chasing. Keep a log of searches and sources as you go so that you can trace and cite them later, and note disagreements between sources instead of hiding them.',
      example:
        'How does sleep affect memory is too broad. A better question is: does sleep after learning improve recall of facts in adults compared with staying awake? You search a database for review articles first.',
      hint: 'Narrow the question, choose the source type, log what you find.',
      points: ['a focused, answerable question', 'choose the right kind of source', 'precise terms, synonyms and operators', 'citation chasing and a research log'],
      questions: [
        sa('What do you call following the references of a good source to find more? (two words)', 'citation chasing', 'citation chasing'),
        sa('What should you keep as you search so you can trace and cite sources later? (two words)', 'research log', 'a research log'),
        mc('Which research question is better?', 'does sleep after learning improve recall in adults', ['tell me about sleep', 'sleep', 'everything about the brain'], 'focused and answerable', 'application'),
        mc('Why begin with an overview source?', 'to learn the vocabulary of the field', ['to avoid reading', 'to skip evidence', 'to shorten the list'], 'then search precisely', 'understanding'),
        mc('What do quotation marks do in most search engines?', 'search for the exact phrase', ['hide results', 'translate text', 'sort by date'], 'precision', 'application'),
      ],
    },
    {
      slug: 'focus-motivation',
      title: 'Focus, motivation and deliberate practice',
      objective: 'Create conditions in which sustained learning happens.',
      exit: 'Designs a focused study session and a deliberate practice plan.',
      minutes: 25,
      label: 'Focus and practice',
      explanation:
        'Deep learning needs focused attention, which is easily broken. Remove distractions before you start: silence notifications and keep your phone out of reach. Work in focused blocks of about twenty-five to fifty minutes with short breaks. Set a clear goal for each session, such as solving five problems, rather than study for two hours. Deliberate practice means working just beyond your current ability, on specific weaknesses, with quick feedback and reflection; repeating what you already do well builds comfort, not skill. Motivation follows progress, so make progress visible with a log and small milestones. Build routines, because habits at a fixed time and place need less willpower. Treat mistakes as information, and rest, since learning continues during breaks.',
      example:
        'A student plans a fifty minute block to solve five graph problems, phone in another room. She checks each answer straight away, notes the type she misses most and schedules more of that type.',
      hint: 'Clear goal, no distractions, work at the edge, get feedback.',
      points: ['remove distractions first', 'focused blocks with breaks', 'deliberate practice targets weaknesses', 'visible progress and routines'],
      questions: [
        sa('What kind of practice works just beyond your ability on weaknesses with quick feedback? (one word)', 'deliberate', 'deliberate practice'),
        sa('What should you silence before a focused study session? (one word)', 'notifications', 'notifications'),
        mc('Which study goal is better?', 'solve five problems and check them', ['study for a while', 'feel productive', 'sit near books'], 'clear and measurable', 'application'),
        mc('Why make progress visible?', 'motivation follows seeing progress', ['it replaces studying', 'it hides mistakes', 'it adds pressure only'], 'a log and milestones', 'understanding'),
        mc('How should mistakes be treated?', 'as information about what to practise', ['as proof of failure', 'as secrets', 'as a reason to quit'], 'feedback drives growth', 'understanding'),
      ],
    },
  ],
});
