import { defineCourse, mc, sa } from '../authoring.js';

/** Technical English: reading and writing clearly in a professional technical setting. */
export const technicalEnglishCourse = defineCourse({
  domain: 'technical-english',
  title: 'Technical English: clear reading and writing',
  units: [
    {
      slug: 'reading-documentation',
      title: 'Reading technical documentation',
      objective: 'Find and understand information in manuals and docs quickly.',
      exit: 'Skims structure, spots key terms and extracts requirements from documentation.',
      minutes: 25,
      label: 'Reading documentation',
      explanation:
        'Technical text is meant to be used, not read from start to end. First look at the structure: titles, headings, code samples and tables show what is where. Decide what you need: a concept, a procedure or a reference. Concepts explain why, procedures give numbered steps, and references list exact options. Read key words closely: must means required, should means recommended, may means optional, and must not means forbidden. Notice conditions such as if, unless and only when. Unknown words are often defined where first used, or in a glossary. Run the examples and change them to test your understanding. When the docs and the behaviour disagree, check the version, because documentation for another release can mislead.',
      example:
        'The doc says the token must be sent in the header and should expire within an hour. You treat the first as a requirement and the second as strong advice, and you check you are reading the right version.',
      hint: 'Must is required, should is advice, may is optional.',
      points: ['scan headings, code and tables', 'concept, procedure, reference', 'must, should, may', 'check the version'],
      questions: [
        sa('In technical writing, which word means a requirement that is not optional? (one word)', 'must', 'must'),
        sa('Which word means the action is only a recommendation? (one word)', 'should', 'should'),
        mc('What does may usually indicate in a specification?', 'the action is optional', ['it is forbidden', 'it is required', 'it is an error'], 'permission, not obligation', 'understanding'),
        mc('What kind of documentation gives numbered steps?', 'a procedure', ['a glossary', 'a license', 'a table of fees'], 'steps to do a task', 'understanding'),
        mc('The docs and the program disagree. What should you check first?', 'the version of the documentation', ['the colour of the page', 'the author name', 'the font'], 'docs for another release mislead', 'application'),
      ],
    },
    {
      slug: 'clear-sentences',
      title: 'Writing clear technical sentences',
      objective: 'Write short, precise and unambiguous sentences.',
      exit: 'Rewrites a vague sentence using active voice, concrete verbs and one idea.',
      minutes: 30,
      label: 'Clear sentences',
      explanation:
        'Technical readers want to act, so write sentences that are easy to understand on one reading. Put one idea in each sentence and keep sentences short. Prefer the active voice, which names who does what: the server sends the response is clearer than the response is sent. Use concrete verbs such as reject, retry or delete instead of vague ones such as handle or process. Put the subject and the verb early and avoid long chains of nouns. Use the same term for the same thing throughout; switching between user, customer and client suggests three different things. Avoid ambiguous words like it or this when the reference is unclear. Cut filler such as in order to, it should be noted that and basically. Replace unclear amounts with numbers and units.',
      example:
        'Unclear: It should be noted that requests may be handled in some cases. Clear: The server rejects requests larger than 10 MB and returns status 413.',
      hint: 'One idea, active voice, concrete verb, exact number.',
      points: ['one idea per sentence', 'active voice names the actor', 'concrete verbs and exact numbers', 'one term for one thing'],
      questions: [
        sa('Which voice names who does the action, as in the server sends the response? (one word)', 'active', 'active voice'),
        sa('What should you replace unclear amounts such as several with? (two words)', 'exact numbers', 'exact numbers with units'),
        mc('Which sentence is clearer?', 'The server rejects files larger than 10 MB.', ['Files may be handled in some cases.', 'It should be noted that things happen.', 'Processing occurs sometimes.'], 'concrete and exact', 'application'),
        mc('Why use the same term for the same thing?', 'different words suggest different things', ['it makes text longer', 'it avoids all verbs', 'readers dislike variety'], 'consistency prevents confusion', 'understanding'),
        mc('Which should you cut?', 'filler such as it should be noted that', ['the verb', 'the subject', 'the numbers'], 'filler hides the point', 'application'),
      ],
    },
    {
      slug: 'emails-messages',
      title: 'Professional emails and messages',
      objective: 'Write messages that get a clear response.',
      exit: 'Writes an email with a precise subject, the request first and a clear next step.',
      minutes: 25,
      label: 'Emails and messages',
      explanation:
        'A professional message respects the reader time. Write a specific subject line that says the topic and the action, such as Approval needed by Friday: new server budget. Open with a short greeting and then the main point or request in the first lines, because many readers read only the start. Give the background briefly, with the facts needed to decide, and use a short list for several items. State clearly what you want, who should do it and by when. Keep a polite, neutral tone and avoid sarcasm, which does not translate well in writing. Before sending, check names, attachments and the recipients, and read it once as the receiver. Close with a thanks and your name. In chat, keep one topic per message and put the question in it.',
      example:
        'Subject: Decision needed by Friday: choose a database. Hi Sara, could you confirm by Friday which of the two options we use? A short comparison is below. Thanks, Ali.',
      hint: 'Request first, details after, deadline stated.',
      points: ['specific subject line', 'main point in the first lines', 'state the action, owner and deadline', 'check before sending'],
      questions: [
        sa('Which line of an email should state the topic and the action needed? (two words)', 'subject line', 'the subject line'),
        sa('Where should the main request appear in the message: at the start or at the end? (one word)', 'start', 'at the start'),
        mc('Which subject line is best?', 'Decision needed by Friday: choose a database', ['Hi', 'Question', 'Urgent!!!'], 'it names the topic and the deadline', 'application'),
        mc('Why avoid sarcasm in written messages?', 'tone is easily misread without voice', ['it is illegal', 'it is too long', 'readers love it'], 'neutral polite tone', 'understanding'),
        mc('What should you check before sending?', 'recipients, names and attachments', ['the weather', 'your lunch', 'the font brand'], 'avoid avoidable errors', 'application'),
      ],
    },
    {
      slug: 'technical-vocabulary',
      title: 'Technical vocabulary and word building',
      objective: 'Learn and use common technical terms accurately.',
      exit: 'Uses prefixes, suffixes and collocations to understand and produce technical terms.',
      minutes: 30,
      label: 'Technical vocabulary',
      explanation:
        'Technical English reuses ordinary words with special meanings and builds new words from parts. Learn common prefixes and suffixes: un- and de- reverse an action, as in unlock or decode; re- means again, as in retry; pre- means before, as in precompute; -able means can be, as in scalable; -ize and -ify make verbs, as in optimize and modify. Learn collocations, words that naturally go together: you run a test, deploy an application, handle an error, send a request and raise an exception. Some words differ from everyday use: a bug is a defect, a thread is a flow of execution and a patch is a fix. Beware of false friends that look like words in your own language but mean something different, and keep a personal glossary with example sentences.',
      example:
        'You meet the word idempotent. Breaking it down and reading the definition, you learn that repeating the operation gives the same result. You add it to your glossary with the sentence: DELETE is idempotent.',
      hint: 'Learn words in chunks, with an example sentence.',
      points: ['prefixes and suffixes build words', 'collocations such as run a test', 'everyday words with technical meanings', 'keep a glossary with examples'],
      questions: [
        sa('What do you call words that naturally go together, such as deploy an application? (one word)', 'collocations', 'collocations'),
        sa('Which prefix means again, as in retry? (one word)', 're', 're-'),
        mc('What does the suffix able usually mean, as in scalable?', 'can be done', ['must not be done', 'never done', 'done twice'], 'capable of', 'understanding'),
        mc('Which phrase is a natural collocation?', 'raise an exception', ['lift a table of errors', 'throw a blue request', 'bake a server'], 'common technical pairing', 'application'),
        mc('Why keep a personal glossary with example sentences?', 'words are learned best in context', ['to avoid reading', 'to fill a notebook', 'to impress others'], 'context aids memory', 'application'),
      ],
    },
    {
      slug: 'documents-reports',
      title: 'Writing documents and reports',
      objective: 'Structure longer technical documents for their readers.',
      exit: 'Plans a document with an audience, a summary first and a logical structure.',
      minutes: 30,
      label: 'Documents and reports',
      explanation:
        'Before writing a longer document, decide who will read it, what they already know and what they must do afterwards. Put the summary or recommendation first, so a busy reader gets the point immediately, and then give the support. Use a clear structure with headings that tell the content, short paragraphs that each develop one point and lists for parallel items. Explain terms the audience may not know. Support claims with evidence such as data, examples or references, and label figures and tables with captions that state the message. Use consistent formatting and tense. Write a draft, then revise: check structure first, then clarity, and last grammar and spelling. Ask someone from the target audience to read it and tell you what they understood and what they would do.',
      example:
        'A short report to managers opens with: We recommend upgrading the server this month. The reasons, costs and risks follow under three headings, and a table compares two options.',
      hint: 'Audience, summary first, structure, then revise.',
      points: ['know the audience and purpose', 'summary or recommendation first', 'headings, short paragraphs, lists', 'revise structure, clarity, then grammar'],
      questions: [
        sa('What should a busy reader find first in a report: the summary or the details? (one word)', 'summary', 'the summary'),
        sa('Who should you think about before writing a document? (one word)', 'audience', 'the audience'),
        mc('In which order should you revise?', 'structure, then clarity, then grammar', ['grammar only', 'spelling only', 'never revise'], 'big things first', 'application'),
        mc('Why use headings that tell the content?', 'readers can navigate and skim', ['they replace paragraphs', 'they are decorative', 'they hide the text'], 'navigation', 'understanding'),
        mc('How can you test that a document works?', 'ask a member of the audience what they understood', ['read it aloud to a wall', 'count the pages', 'change the font'], 'real feedback', 'application'),
      ],
    },
    {
      slug: 'speaking-meetings',
      title: 'Speaking in technical meetings',
      objective: 'Explain ideas and take part in discussions clearly.',
      exit: 'Structures a short explanation and uses phrases for clarifying, agreeing and disagreeing.',
      minutes: 25,
      label: 'Speaking in meetings',
      explanation:
        'Speaking clearly is a skill you can practise. Structure what you say: give the main point first, then two or three supporting points, then a conclusion or request. Speak a little slower than feels natural, use short sentences and pause between ideas. Check understanding with phrases like does that make sense or what questions do you have. Use clarifying phrases when you do not follow: could you say that again, what do you mean by, could you give an example. To disagree politely, acknowledge the point first, for example I see your point, and then add a different view: I wonder whether we should also consider cost. Summarise decisions and next steps at the end: so we agreed that Ali will update the document by Monday. Prepare key terms in advance and rehearse the first sentence.',
      example:
        'In a design review you say: In short, I propose we use a queue. There are two reasons. First, it absorbs spikes. Second, it isolates failures. Does anyone see a problem with that?',
      hint: 'Main point, two reasons, check understanding, confirm next steps.',
      points: ['point first, then support', 'slow, short sentences, pauses', 'clarify and check understanding', 'disagree politely, summarise actions'],
      questions: [
        sa('In a short explanation what should you give first, the main point or the background? (two words)', 'main point', 'the main point'),
        sa('What should you summarise at the end of a meeting along with decisions? (two words)', 'next steps', 'next steps and owners'),
        mc('Which phrase politely asks for repetition?', 'Could you say that again, please?', ['That makes no sense.', 'You are wrong.', 'Stop talking.'], 'polite clarifying', 'application'),
        mc('Which is a polite way to disagree?', 'I see your point, and I wonder whether we should also consider cost', ['That is nonsense', 'No', 'Everyone knows you are wrong'], 'acknowledge then add', 'application'),
        mc('Why speak a little more slowly than feels natural?', 'listeners need time to follow technical ideas', ['to waste time', 'to sound unsure', 'to hide mistakes'], 'clarity over speed', 'understanding'),
      ],
    },
  ],
});
