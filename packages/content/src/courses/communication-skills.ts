import { defineCourse, mc, sa } from '../authoring.js';

/** Communication skills: listening, explaining, writing and working with people. */
export const communicationSkillsCourse = defineCourse({
  domain: 'communication-skills',
  title: 'Communication skills: listening, explaining and collaborating',
  units: [
    {
      slug: 'communication-model',
      title: 'How communication works',
      objective: 'Explain why messages fail and how to check they landed.',
      exit: 'Describes sender, message, channel, receiver and feedback, and chooses a channel.',
      minutes: 20,
      label: 'How communication works',
      explanation:
        'Communication is not what you say but what the other person understands. A message goes from a sender through a channel to a receiver, who interprets it using their own knowledge and feelings; noise anywhere on the way distorts it. Feedback closes the loop by showing how the message was understood. Because meaning is made by the receiver, you are responsible for checking, by asking for a summary or watching reactions. Choose the channel to fit the message: complex or sensitive topics suit a call or a meeting, while quick facts and records suit writing. Adapt your language to the audience and avoid jargon they do not share. Be clear about the purpose: to inform, to ask, to decide or to persuade. Tone, timing and context shape how words are heard.',
      example:
        'A manager emails a long list of changes. The team misreads the priority. In the next round she gives the single most important change first and asks one member to say it back in their own words.',
      hint: 'The message that counts is the one received.',
      points: ['sender, message, channel, receiver, feedback', 'noise distorts messages', 'check understanding', 'fit the channel to the message'],
      questions: [
        sa('What closes the communication loop by showing how a message was understood? (one word)', 'feedback', 'feedback'),
        sa('What word describes anything that distorts a message on its way? (one word)', 'noise', 'noise'),
        mc('Whose understanding determines whether communication succeeded?', 'the receiver', ['the sender only', 'nobody', 'the channel'], 'meaning is made by the receiver', 'understanding'),
        mc('Which topic suits a conversation rather than an email?', 'a sensitive or complex disagreement', ['a meeting time', 'a file name', 'a link'], 'richer channels for hard topics', 'application'),
        mc('How can you check a message landed?', 'ask the receiver to say it back in their own words', ['repeat it louder', 'send it again unchanged', 'assume it did'], 'verify understanding', 'application'),
      ],
    },
    {
      slug: 'active-listening',
      title: 'Active listening',
      objective: 'Listen to understand, not only to reply.',
      exit: 'Uses paraphrasing, open questions and attention to show and check understanding.',
      minutes: 25,
      label: 'Active listening',
      explanation:
        'Most people listen while preparing their answer. Active listening means giving full attention to understand the speaker. Put away distractions, face the person and let them finish. Use short signals like nodding to show you follow. Paraphrase what you heard, for example so you are saying that the deadline is the main problem, and let them correct you. Ask open questions, which begin with what, how or why, to invite more detail, and closed questions, which have yes or no answers, to confirm facts. Listen for feelings and needs as well as facts. Do not interrupt, give advice too early or switch to your own story. Silence can give people room to think. Summarise at the end and agree what happens next.',
      example:
        'A teammate says the project feels impossible. Instead of offering solutions, you reply: it sounds like the timeline worries you most. Is that right? She says yes, and then explains the real blocker.',
      hint: 'Paraphrase, ask open questions, resist fixing too soon.',
      points: ['full attention, no interrupting', 'paraphrase and confirm', 'open versus closed questions', 'listen for feelings and needs'],
      questions: [
        sa('What do you call restating what you heard in your own words? (one word)', 'paraphrasing', 'paraphrasing'),
        sa('Which kind of question begins with what, how or why and invites detail? (one word)', 'open', 'an open question'),
        mc('What should you avoid while someone is speaking?', 'interrupting and rushing to give advice', ['nodding', 'paying attention', 'paraphrasing later'], 'let them finish', 'application'),
        mc('Why paraphrase?', 'it shows you listened and lets them correct you', ['it saves time by repeating everything', 'it ends the talk', 'it hides your opinion'], 'check understanding', 'understanding'),
        mc('Which is a closed question?', 'Did the deployment finish yesterday?', ['How did you feel about it?', 'What happened next?', 'Why do you think so?'], 'answerable by yes or no', 'application'),
      ],
    },
    {
      slug: 'clear-explaining',
      title: 'Explaining clearly',
      objective: 'Make complex ideas understandable to any audience.',
      exit: 'Structures an explanation with the point first, an analogy and an example.',
      minutes: 30,
      label: 'Explaining clearly',
      explanation:
        'A good explanation starts from the listener, not from the expert. Find out what they already know and what they need to do with the idea. Lead with the main point in one sentence, then add detail in a logical order, building from the familiar to the new. Use plain words, define unavoidable terms, and prefer concrete examples to abstractions. An analogy links a new idea to something known, such as comparing a cache to keeping frequently used tools on your desk, but state where it stops working. Use the rule of three, a small number of points that are easy to remember. Pause and check understanding, and use a diagram when words struggle. Avoid the curse of knowledge, forgetting what it was like not to know.',
      example:
        'To explain DNS to a friend: it is the phone book of the internet. You look up a name and get a number. Then you add the example of typing a website address and the browser asking the phone book for the number.',
      hint: 'Point first, then analogy, then example, then check.',
      points: ['start from the listener', 'main point first', 'analogies and concrete examples', 'beware the curse of knowledge'],
      questions: [
        sa('What is the bias of forgetting what it is like not to know something called? (three words)', 'curse of knowledge', 'the curse of knowledge'),
        sa('What links a new idea to something the listener already knows? (one word)', 'analogy', 'an analogy'),
        mc('What should an explanation begin with?', 'the main point in one sentence', ['every detail', 'a long history', 'a joke only'], 'orient the listener first', 'application'),
        mc('Why state where an analogy stops working?', 'it prevents wrong conclusions from the comparison', ['analogies are illegal', 'it makes it longer', 'it hides the point'], 'all analogies have limits', 'understanding'),
        mc('How can you tell whether your explanation worked?', 'ask the listener to explain it back', ['assume so', 'speak faster', 'avoid questions'], 'check understanding', 'application'),
      ],
    },
    {
      slug: 'feedback-conflict',
      title: 'Feedback and difficult conversations',
      objective: 'Give and receive feedback and handle disagreement constructively.',
      exit: 'Delivers specific feedback, receives it openly and resolves a conflict.',
      minutes: 30,
      label: 'Feedback and conflict',
      explanation:
        'Useful feedback is specific, about behaviour and its effect, timely and offered to help. A simple structure is situation, behaviour and impact: in yesterday meeting, you interrupted twice, and I lost my point. Avoid judging character and avoid always and never. Balance is helpful, but do not hide the main message. When receiving feedback, listen fully, thank the person, ask for examples and take time before reacting; you can choose what to act on afterwards. In conflict, separate the person from the problem, state your interests and not only your positions, and look for options that serve both sides. Stay calm, use I statements such as I feel worried about the deadline, and agree on a next step. Many conflicts shrink when each side feels heard.',
      example:
        'Instead of you never listen, say: in the meeting, when I was speaking you started another topic, and I felt unheard. Could we let each person finish before replying?',
      hint: 'Situation, behaviour, impact; then a request.',
      points: ['specific, behaviour-focused, timely', 'situation, behaviour, impact', 'receive openly, decide later', 'interests over positions, I statements'],
      questions: [
        sa('Which phrase type, such as I feel worried about the deadline, avoids blaming the other person? (two words)', 'I statements', 'I statements'),
        sa('What should feedback describe: the behaviour or the personality? (one word)', 'behaviour', 'behaviour'),
        mc('Which feedback is best?', 'In the meeting you interrupted twice and I lost my point', ['You are rude', 'You never listen', 'Everyone hates it'], 'specific and about behaviour', 'application'),
        mc('How should you first respond to feedback you receive?', 'listen fully and thank the person', ['argue at once', 'ignore it', 'attack back'], 'take it in before judging', 'application'),
        mc('What does looking at interests instead of positions allow?', 'solutions that serve both sides', ['a quicker argument', 'a louder voice', 'a winner and a loser'], 'underlying needs', 'understanding'),
      ],
    },
    {
      slug: 'writing-presenting',
      title: 'Writing and presenting',
      objective: 'Inform and persuade an audience in writing and in person.',
      exit: 'Plans a short presentation with a clear structure, visuals and delivery.',
      minutes: 30,
      label: 'Writing and presenting',
      explanation:
        'Good writing and good talks share a structure: say what you will say, say it, and say what you said. Start from the audience and the one message you want them to remember. Open with a reason to care, such as a problem or a question. Give two or three main points with evidence and examples, and end with a clear call to action. Keep slides simple with one idea each, little text and meaningful visuals; slides support you and are not your script. Practise aloud and time yourself. Look at the audience, speak slowly, vary your voice and use pauses. Prepare for questions, and if you do not know an answer, say so and offer to follow up. In writing, use short paragraphs and headings so readers can skim.',
      example:
        'A five minute talk opens with a customer complaint, makes three points with one chart each, and ends with: I ask for approval to run a pilot next month.',
      hint: 'One message, three points, clear ask, practise aloud.',
      points: ['one core message for the audience', 'opening, main points, call to action', 'simple slides, one idea each', 'practise aloud; handle questions honestly'],
      questions: [
        sa('What should a presentation end with so the audience knows what to do? (three words)', 'call to action', 'a call to action'),
        sa('How many main points are easy for an audience to remember? (number)', '3', 'three'),
        mc('What is the role of slides?', 'to support the speaker, not to be the script', ['to replace the talk', 'to hold every word', 'to fill the room'], 'simple visuals', 'understanding'),
        mc('What should you do when you do not know the answer to a question?', 'say so and offer to follow up', ['invent an answer', 'change the subject', 'leave the room'], 'honesty builds trust', 'application'),
        mc('Why practise a talk aloud?', 'you find problems and the real timing', ['to memorise typos', 'to avoid slides', 'to speak faster'], 'rehearsal reveals issues', 'application'),
      ],
    },
    {
      slug: 'collaboration-remote',
      title: 'Collaborating and working remotely',
      objective: 'Work well with others across roles, time zones and tools.',
      exit: 'Sets team agreements, writes useful status updates and runs a useful meeting.',
      minutes: 25,
      label: 'Collaboration',
      explanation:
        'Teams succeed when expectations are clear. Agree on goals, roles, how decisions are made and how you communicate. Write down decisions and the reasons behind them so that people who missed the discussion can follow. In remote and asynchronous work, write messages that stand alone with context, the question and a deadline, so the reader can act without a call. Choose the tool for the job: chat for quick questions, documents for decisions and meetings for discussion that needs voices. Status updates should state what is done, what is next and what is blocked and needs help. Run meetings with a purpose, an agenda, the right people, a time limit and recorded actions with owners. Assume good intent, be reliable, and say early when you are stuck or late.',
      example:
        'A teammate in another time zone reads: Decision needed by Thursday: use library A or B? Context and my recommendation are in the linked doc. She replies overnight and work continues without a meeting.',
      hint: 'Write so a reader in another time zone can act.',
      points: ['agree goals, roles and decisions', 'self-contained messages with a deadline', 'right tool for the job', 'purposeful meetings with owners for actions'],
      questions: [
        sa('What kind of message gives context, a question and a deadline so the reader can act without a call? (two words)', 'self-contained', 'a self-contained message'),
        sa('In a status update what should you say about work that is stuck? (one word)', 'blocked', 'what is blocked and why'),
        mc('What should every meeting have?', 'a purpose and recorded actions with owners', ['no agenda', 'unlimited time', 'only one speaker'], 'effective use of time', 'application'),
        mc('Why write down decisions and their reasons?', 'people who missed the discussion can follow', ['to fill folders', 'to avoid decisions', 'to blame others'], 'shared understanding', 'understanding'),
        mc('When should you tell the team you are stuck or late?', 'as early as possible', ['after the deadline', 'never', 'only at the end'], 'early warning allows help', 'application'),
      ],
    },
  ],
});
