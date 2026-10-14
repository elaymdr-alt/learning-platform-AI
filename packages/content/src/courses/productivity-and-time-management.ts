import { defineCourse, mc, sa } from '../authoring.js';

/** Productivity and time management: spending limited time and attention well. */
export const productivityAndTimeManagementCourse = defineCourse({
  domain: 'productivity-and-time-management',
  title: 'Productivity and time management',
  units: [
    {
      slug: 'priorities',
      title: 'Choosing what matters',
      objective: 'Decide what to do and what to leave undone.',
      exit: 'Sorts tasks by importance and urgency and picks the few that count.',
      minutes: 25,
      label: 'Priorities',
      explanation:
        'Time is fixed, so productivity is mostly about choosing well. Not everything urgent is important. The Eisenhower matrix sorts tasks by two questions: is it important, and is it urgent? Important and urgent tasks need action now. Important but not urgent tasks, such as planning, learning and health, are where long term results come from and are easy to neglect, so schedule them. Urgent but unimportant tasks can often be delegated or shortened. Neither urgent nor important tasks can be dropped. Choose a small number of goals, because more than a few dilute effort. The 80/20 idea reminds you that a small share of activities produces most of the results. Saying no to a good request protects time for a better one.',
      example:
        'A student has an exam in a month, a friend request for help tonight and fifty new messages. The exam preparation is important but not urgent, so she schedules two hours daily and answers messages in one batch.',
      hint: 'Protect the important but not urgent.',
      points: ['important versus urgent', 'schedule important but not urgent work', 'delegate or drop the rest', 'few goals, and learn to say no'],
      questions: [
        sa('Which tool sorts tasks by importance and urgency? (two words)', 'Eisenhower matrix', 'the Eisenhower matrix'),
        sa('What should you do with tasks that are neither urgent nor important? (one word)', 'drop', 'drop them'),
        mc('Which tasks are easy to neglect but give long term results?', 'important but not urgent', ['urgent but unimportant', 'neither', 'urgent and trivial'], 'planning, learning, health', 'understanding'),
        mc('Why limit the number of goals?', 'too many goals dilute effort', ['goals are illegal', 'fewer goals means no results', 'it avoids planning'], 'focus', 'understanding'),
        mc('What does the 80/20 idea suggest?', 'a small share of activities gives most of the results', ['every task is equal', 'work twice as hard', 'results are random'], 'find the vital few', 'application'),
      ],
    },
    {
      slug: 'planning-scheduling',
      title: 'Planning and scheduling',
      objective: 'Turn priorities into a realistic plan.',
      exit: 'Builds a weekly plan with time blocks, estimates and buffers.',
      minutes: 30,
      label: 'Planning and scheduling',
      explanation:
        'A plan turns intentions into time on the calendar. Start from outcomes and break them into tasks small enough to finish in one sitting, each starting with a verb, such as write the introduction. Estimate honestly, and remember the planning fallacy: we usually underestimate how long tasks take, so add a buffer of around a quarter. Put tasks in time blocks on the calendar rather than only on a list, and place the most demanding work when your energy is highest. Keep a weekly review to look back at what happened and plan the next week. Plan fewer things than seems possible, because interruptions are certain. Leave space for rest and unplanned work, and protect fixed commitments first.',
      example:
        'On Sunday evening a learner lists three outcomes for the week, breaks each into tasks of under two hours, blocks them on mornings when she is sharpest, and leaves Friday afternoon empty for overflow.',
      hint: 'Small tasks, blocked on the calendar, with a buffer.',
      points: ['tasks start with a verb and fit one sitting', 'planning fallacy: add a buffer', 'time blocks on a calendar', 'weekly review'],
      questions: [
        sa('What is the tendency to underestimate how long tasks will take called? (two words)', 'planning fallacy', 'the planning fallacy'),
        sa('How often should you review what happened and plan ahead in the routine of this unit? (one word)', 'weekly', 'weekly'),
        mc('Where should demanding work be placed?', 'when your energy is highest', ['when you are most tired', 'at random', 'never'], 'match energy to task', 'application'),
        mc('Why leave empty time in a plan?', 'interruptions and overflow are certain', ['empty time is wasted by law', 'plans must be short', 'to avoid rest'], 'buffer for reality', 'understanding'),
        mc('Which task is well formed?', 'write the introduction of the report', ['report', 'work on stuff', 'be productive'], 'verb and a finishable scope', 'application'),
      ],
    },
    {
      slug: 'focus-deep-work',
      title: 'Focus and deep work',
      objective: 'Protect attention and do concentrated work.',
      exit: 'Designs a distraction-free work block and manages interruptions.',
      minutes: 30,
      label: 'Focus and deep work',
      explanation:
        'Attention is the scarce resource. Switching between tasks has a cost, because part of your mind stays on the last task, so multitasking usually lowers quality and speed. Deep work is concentrated effort on a demanding task without distraction, and it produces the most valuable output. Prepare a block by choosing one task, silencing notifications, closing unrelated tabs and putting the phone away. Work in intervals of about twenty-five to ninety minutes followed by a real break; the Pomodoro method uses twenty-five minutes. Batch shallow work such as email into set times instead of checking constantly. Tell others when you are unavailable. Track what interrupts you and remove the biggest source. Rest and sleep restore attention.',
      example:
        'A developer blocks 9 to 11 each morning for the hardest feature with notifications off, then answers messages together at noon and 4. Her output rises and her day feels calmer.',
      hint: 'One task, no notifications, then a real break.',
      points: ['task switching has a cost', 'deep work needs a protected block', 'intervals with breaks, such as Pomodoro', 'batch shallow work'],
      questions: [
        sa('Which time method uses 25 minute focused intervals? (one word)', 'Pomodoro', 'the Pomodoro method'),
        sa('What is concentrated work on a demanding task without distraction called? (two words)', 'deep work', 'deep work'),
        mc('Why does multitasking usually lower quality?', 'switching has a cost for attention', ['it is impossible to hold two things', 'it needs more paper', 'it makes tasks longer on purpose'], 'attention residue', 'understanding'),
        mc('How should you handle email?', 'batch it into set times', ['check it every minute', 'never answer', 'read it in meetings'], 'shallow work in batches', 'application'),
        mc('What should you do first to prepare a focus block?', 'choose one task and silence distractions', ['open more tabs', 'start several tasks', 'wait for inspiration'], 'preparation protects attention', 'application'),
      ],
    },
    {
      slug: 'habits-routines',
      title: 'Habits and routines',
      objective: 'Make good behaviour automatic.',
      exit: 'Designs a habit with a cue, a small action and a reward, and tracks it.',
      minutes: 25,
      label: 'Habits and routines',
      explanation:
        'Habits save effort because they run with little thought. A habit has a cue, a routine and a reward. To build one, attach it to an existing cue, such as after I pour my coffee I will study for ten minutes, a plan called an implementation intention. Start tiny, so small that it is almost impossible to skip, and grow slowly; consistency matters more than size. Make the good behaviour easy by preparing the environment, for example laying out your books, and make the bad behaviour harder by adding friction, such as logging out of social media. Track the streak and never miss twice in a row: one miss is an accident, two is the start of a new habit. Reward yourself and identify with the habit, saying I am someone who studies daily.',
      example:
        'A learner decides: after I brush my teeth at night I will review five flashcards. She puts the cards by the sink. After two months it feels automatic and she raises the number to fifteen.',
      hint: 'After X, I will do a tiny Y; never miss twice.',
      points: ['cue, routine, reward', 'implementation intention', 'start tiny, grow slowly', 'shape the environment; never miss twice'],
      questions: [
        sa('What are the three parts of a habit? (cue, routine and what) (one word)', 'reward', 'the reward'),
        sa('Which rule says you should never miss a habit twice in a row? (three words)', 'never miss twice', 'never miss twice'),
        mc('How should a new habit start?', 'so small that it is almost impossible to skip', ['as large as possible', 'with no cue', 'with a big reward only'], 'consistency over size', 'application'),
        mc('What is an implementation intention?', 'a plan in the form after X I will do Y', ['a wish', 'a secret', 'a punishment'], 'attach a habit to a cue', 'understanding'),
        mc('How can you make a bad habit harder?', 'add friction such as logging out', ['remove all rules', 'keep it in sight', 'reward it'], 'environment design', 'application'),
      ],
    },
    {
      slug: 'energy-wellbeing',
      title: 'Energy, rest and wellbeing',
      objective: 'Sustain performance by managing energy, not just time.',
      exit: 'Plans sleep, movement and breaks to support focus.',
      minutes: 25,
      label: 'Energy and wellbeing',
      explanation:
        'Productivity depends on energy as well as time. Sleep is the foundation: most adults need seven to nine hours, and a regular schedule improves memory, mood and attention. Movement raises energy and focus, and even a short walk helps. Food, water and daylight matter too. Take real breaks away from screens, because rest restores attention and many insights come when the mind wanders. Notice your daily rhythm and schedule demanding work at your peak. Avoid working when exhausted, because quality drops and errors rise. Manage stress with boundaries, a clear end to the workday, and time with other people. Burnout builds slowly from long overload without recovery, so treat early signs such as constant fatigue and cynicism as signals to change, not as weakness.',
      example:
        'A learner who studied until 2 a.m. finds she remembers little. She moves study to the morning, sleeps eight hours, walks at lunch and gets more done in fewer hours.',
      hint: 'Protect sleep first; rest is part of the work.',
      points: ['seven to nine hours of sleep', 'movement, food, water and daylight', 'real breaks restore attention', 'recognise early signs of burnout'],
      questions: [
        sa('Which habit is the foundation of energy and memory? (one word)', 'sleep', 'sleep'),
        sa('What name is given to long overload without recovery that leads to exhaustion? (one word)', 'burnout', 'burnout'),
        mc('How many hours of sleep do most adults need?', 'seven to nine', ['two to three', 'twelve to fourteen', 'none'], 'enough for recovery', 'understanding'),
        mc('Why take real breaks away from screens?', 'rest restores attention', ['to waste time', 'to delay work forever', 'breaks have no effect'], 'recovery', 'understanding'),
        mc('Constant fatigue and cynicism are signals to', 'change your workload and recover', ['work harder', 'ignore them', 'drop sleep'], 'early warning signs', 'application'),
      ],
    },
  ],
});
