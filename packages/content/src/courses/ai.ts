import { defineCourse, mc, sa } from '../authoring.js';

/** Artificial intelligence: what it is, how systems learn, how to judge and use them responsibly. */
export const aiCourse = defineCourse({
  domain: 'ai',
  title: 'Artificial intelligence: concepts, practice and responsibility',
  units: [
    {
      slug: 'what-is-ai',
      title: 'What AI is and is not',
      objective: 'Distinguish AI, machine learning and deep learning, and narrow from general AI.',
      exit: 'Places a described system correctly among AI, machine learning and deep learning.',
      minutes: 25,
      label: 'AI, ML and deep learning',
      explanation:
        'Artificial intelligence is the broad goal of making machines do tasks that normally need human intelligence. Machine learning is one way to get there: instead of writing rules by hand, you let a system find patterns in data. Deep learning is a kind of machine learning that uses many-layered neural networks. So each is a subset of the previous one. Every AI system in use today is narrow: it does one kind of task well, such as translating text or spotting tumours, and cannot transfer that skill freely. Artificial general intelligence, a system as flexible as a person, does not exist.',
      example:
        'A spam filter with hand-written rules ("contains WIN MONEY") is AI in the broad sense but not machine learning. A filter trained on millions of labelled emails is machine learning. A filter that reads the raw text with a many-layered neural network is deep learning. All three are narrow: none can also drive a car.',
      hint: 'Think of nested circles: deep learning sits inside machine learning, which sits inside AI.',
      points: [
        'AI is the goal; machine learning is a method; deep learning is a kind of machine learning',
        'machine learning finds patterns in data instead of following hand-written rules',
        'all current systems are narrow AI',
        'general AI does not exist yet',
      ],
      questions: [
        sa('Which field lets systems learn patterns from data instead of following hand-written rules?', 'machine learning', 'machine learning learns from data'),
        sa('What word describes AI that performs one specific task well, which is all AI today?', 'narrow', 'narrow AI is task-specific'),
        mc('Which is a subset of machine learning?', 'deep learning', ['symbolic logic', 'robotics', 'data entry'], 'deep learning uses multi-layer neural networks'),
        mc(
          'A system follows a fixed list of rules written by programmers. Which statement is true?',
          'it is not machine learning',
          ['it is deep learning', 'it learns from data', 'it is general intelligence'],
          'no learning from data is involved',
          'understanding',
        ),
        mc(
          'A single model that can do any intellectual task a person can is called what?',
          'general intelligence',
          ['narrow AI', 'a classifier', 'a spreadsheet'],
          'AGI is hypothetical',
          'memorization',
          0.35,
        ),
      ],
    },
    {
      slug: 'learning-from-data',
      title: 'How machines learn from data',
      objective: 'Explain training versus inference and the three main learning styles.',
      exit: 'Identifies supervised, unsupervised and reinforcement learning from a scenario.',
      minutes: 30,
      label: 'Learning paradigms',
      explanation:
        'A learning system has two phases. In training it adjusts its internal numbers, called parameters, so its outputs fit examples. In inference it uses the trained model on new input without changing it. There are three main styles. Supervised learning trains on examples that carry the right answer, such as emails labelled spam or not. Unsupervised learning has no answers and looks for structure, such as grouping customers by behaviour. Reinforcement learning learns by trial and error, receiving rewards for good actions, as when a program learns a game. The style is dictated by what feedback you have.',
      example:
        'Photos labelled "cat" or "dog" train a supervised classifier. Unlabelled shopping histories fed to a clustering algorithm are unsupervised. A robot that gets +1 each time it stays upright and tries thousands of movements is reinforcement learning.',
      hint: 'Ask what feedback exists: labelled answers (supervised), none (unsupervised), or rewards after actions (reinforcement).',
      points: [
        'training adjusts parameters; inference only uses them',
        'supervised learning needs labelled examples',
        'unsupervised learning finds structure without labels',
        'reinforcement learning learns from rewards',
      ],
      questions: [
        sa('What name is given to the phase in which a model adjusts its parameters from examples?', 'training', 'training fits the model to data'),
        sa('Which learning style uses labelled examples that carry the correct answer?', 'supervised', 'labels supervise the learning'),
        mc('Grouping customers by behaviour with no labels is which style?', 'unsupervised', ['supervised', 'reinforcement', 'transfer'], 'no answers are given', 'application'),
        mc('A program improves at a game by receiving points for good moves. Which style is this?', 'reinforcement', ['supervised', 'unsupervised', 'clustering'], 'rewards guide trial and error', 'application'),
        mc('What happens to the model during inference?', 'it is used without changing', ['its parameters are updated', 'it is deleted', 'it labels its own training data'], 'inference applies a trained model', 'understanding'),
      ],
    },
    {
      slug: 'data-and-bias',
      title: 'Data quality, bias and privacy',
      objective: 'Recognise how data problems become model problems.',
      exit: 'Names the data cause behind a described biased or unreliable model.',
      minutes: 30,
      label: 'Data quality and bias',
      explanation:
        'A model can only learn what its data shows, so data problems become model problems. Unrepresentative data, such as faces drawn mostly from one group, makes a model work worse for everyone else: this is sampling bias. Historical decisions encoded in data, such as past hiring, teach a model to repeat past unfairness. Wrong or inconsistent labels teach wrong patterns, and missing values need deliberate handling. Personal data also raises privacy duties: collect only what you need, protect it, and respect consent. "Garbage in, garbage out" is the rule: improving data usually helps more than changing the algorithm.',
      example:
        'A hiring model trained on ten years of past decisions rejects more women because earlier recruiters did. The fix starts with the data: audit outcomes by group, rebalance or relabel, and check again after retraining.',
      hint: 'When a model behaves unfairly, look first at who is missing or mis-labelled in the data.',
      points: [
        'models learn the patterns in their data, including unfair ones',
        'sampling bias comes from unrepresentative data',
        'labels must be accurate and consistent',
        'collect only the personal data you need',
      ],
      questions: [
        sa('What kind of bias arises when training data does not represent the people the model will serve?', 'sampling bias', 'unrepresentative data'),
        sa('Complete the rule: garbage in, ___ out.', 'garbage', 'poor data gives poor models'),
        mc('A model trained on past hiring decisions copies earlier unfairness. What is the cause?', 'biased historical data', ['too many parameters', 'a slow computer', 'a long training time'], 'models repeat patterns in their data', 'application'),
        mc('Which action best reduces privacy risk?', 'collect only needed data', ['store everything forever', 'share raw data widely', 'remove access controls'], 'data minimisation', 'understanding'),
        mc('Wrong labels in the training set most directly cause what?', 'the model learns wrong patterns', ['faster training', 'smaller models', 'better fairness'], 'labels are the answers the model copies', 'understanding'),
      ],
    },
    {
      slug: 'evaluating-models',
      title: 'Evaluating whether a model works',
      objective: 'Judge a model with held-out data and the right metric.',
      exit: 'Explains why accuracy can mislead and why evaluation uses unseen data.',
      minutes: 35,
      label: 'Model evaluation',
      explanation:
        'You cannot judge a model on the data it trained on, because it may simply have memorised it. Keep some data aside, the test set, and measure on that. Accuracy, the share of correct predictions, is easy but can mislead: if only one email in a hundred is fraud, a model that always says "not fraud" is ninety-nine percent accurate and useless. Precision asks how many flagged items were truly positive; recall asks how many true positives were found. Overfitting means doing well on training data but badly on new data. Always compare against a simple baseline.',
      example:
        '1,000 transactions, 10 fraudulent. A model that approves everything scores 99 percent accuracy but recall of zero. A model that catches 8 of the 10 with 4 false alarms has recall 0.8 and precision about 0.67, which is the useful one.',
      hint: 'When one class is rare, accuracy hides failure. Check precision and recall for the class that matters.',
      points: [
        'evaluate on data the model has never seen',
        'accuracy can mislead when classes are imbalanced',
        'precision: how many flagged were right; recall: how many real ones were found',
        'overfitting means good on training data, poor on new data',
      ],
      questions: [
        sa('What do you call data held back to measure how a model performs on unseen examples?', 'test set', 'held-out data'),
        sa('What is it called when a model does well on training data but poorly on new data?', 'overfitting', 'it memorised rather than generalised'),
        mc('Fraud is rare. A model that always says "not fraud" has high accuracy. What does this show?', 'accuracy can mislead', ['the model is excellent', 'recall is perfect', 'precision is zero by definition'], 'imbalanced classes', 'understanding'),
        mc('Which metric asks how many real positives the model found?', 'recall', ['precision', 'loss', 'latency'], 'recall measures coverage of true positives', 'memorization'),
        mc('Why compare a new model with a simple baseline?', 'to show it adds value', ['to make training faster', 'to hide errors', 'to remove the test set'], 'a model must beat the obvious alternative', 'understanding'),
      ],
    },
    {
      slug: 'generative-ai',
      title: 'Generative AI and foundation models',
      objective: 'Describe what generative models do and where they are unreliable.',
      exit: 'Explains foundation models, modalities and why generated output needs checking.',
      minutes: 30,
      label: 'Generative AI',
      explanation:
        'Generative AI produces new content, such as text, images, audio, code or video, rather than only classifying existing items. Many such systems are built on foundation models: very large models trained once on broad data and then adapted to many tasks by prompting or further training. They learn the statistical patterns of their training data, so their output is fluent and plausible, but plausible is not the same as true. They can state falsehoods confidently, called hallucination, reflect biases in the data, and cannot reliably tell you where a claim came from. Treat generated content as a draft to verify.',
      example:
        'Asked for the date of an obscure treaty, a language model may produce a confident, well-formed, wrong date. A person checking the answer against a trustworthy source catches it; a pipeline that trusts it blindly publishes the error.',
      hint: 'Fluent is not the same as correct. Verify claims that matter against a trusted source.',
      points: [
        'generative AI creates new text, images, audio or code',
        'foundation models are trained broadly and adapted to many tasks',
        'output is plausible, not guaranteed true',
        'hallucination means a confident false statement',
      ],
      questions: [
        sa('What term describes a model confidently stating something false?', 'hallucination', 'plausible but untrue output'),
        sa('What name is given to a large model trained once on broad data and adapted to many tasks?', 'foundation model', 'broad pretraining, many uses'),
        mc('Which is generative AI rather than a pure classifier?', 'writing a new paragraph', ['labelling spam', 'sorting a list', 'adding two numbers'], 'it creates new content', 'understanding'),
        mc('Why must generated answers be verified?', 'they can be fluent but wrong', ['they are always copied', 'they are too short', 'they are encrypted'], 'plausible is not true', 'understanding'),
        mc('Text, images and audio are examples of what for generative models?', 'modalities', ['parameters', 'baselines', 'labels'], 'a modality is a type of data', 'memorization', 0.35),
      ],
    },
    {
      slug: 'ai-in-products',
      title: 'Putting AI into products',
      objective: 'Decide where AI helps, and design for its failures.',
      exit: 'Chooses a level of automation and a safeguard for a described AI feature.',
      minutes: 35,
      label: 'AI in products',
      explanation:
        'Use AI where the task is fuzzy, the data is plentiful and an occasional error is tolerable; use ordinary code where the rule is exact. Design for failure from the start: decide what happens when the model is wrong. A human in the loop reviews or approves outputs when mistakes are costly. Show confidence or sources so users can judge. Provide a fallback, such as a plain rule or a handoff to a person, when the model is unsure or unavailable. Measure real outcomes, not just model scores, and monitor after launch, because data and behaviour drift over time.',
      example:
        'A support tool drafts replies with a model, but an agent approves each one before sending: human in the loop. For refunds above a limit the tool never acts alone. If the model service is down, the agent simply writes the reply, the fallback.',
      hint: 'The higher the cost of a mistake, the more human review and the fewer automatic actions you want.',
      points: [
        'use AI for fuzzy tasks and code for exact rules',
        'plan for the model being wrong',
        'human in the loop for costly mistakes',
        'monitor after launch because behaviour drifts',
      ],
      questions: [
        sa('What term describes a person reviewing or approving model output before it takes effect?', 'human in the loop', 'a person checks outputs'),
        sa('What should a product provide for when the model is unsure or unavailable?', 'fallback', 'a rule or a person takes over'),
        mc('Which task suits ordinary code rather than AI?', 'adding up an invoice total', ['summarising a long email', 'recognising a face', 'translating speech'], 'the rule is exact', 'application'),
        mc('A mistake would be very costly. What design choice fits?', 'require human approval', ['automate fully', 'hide the confidence', 'skip testing'], 'high cost needs review', 'application'),
        mc('Why keep monitoring an AI feature after launch?', 'data and behaviour drift', ['models never change', 'monitoring replaces testing', 'users stop using it'], 'real-world data changes', 'understanding'),
      ],
    },
    {
      slug: 'responsible-ai',
      title: 'Responsible and safe AI',
      objective: 'Apply fairness, transparency, accountability and safety practices.',
      exit: 'Identifies the responsible-AI principle that a described practice supports.',
      minutes: 30,
      label: 'Responsible AI',
      explanation:
        'Responsible AI turns values into practice. Fairness means checking outcomes across groups and acting on gaps. Transparency means being clear that AI is involved and how a decision was reached, so people can question it. Accountability means a named person or team owns the system and its harms; "the algorithm decided" is never an answer. Safety means testing for misuse and failure before and after release. Privacy and security protect the data. Because laws and risks vary by use, high-impact uses such as hiring, credit or health need extra care, documentation and a way for people to appeal.',
      example:
        'A bank using a credit model records its purpose, data and limits in documentation, tests approval rates by group, tells applicants an automated system was involved, names the team accountable and offers a human appeal route.',
      hint: 'Ask four questions: is it fair, can people understand it, who is accountable, and what if it fails?',
      points: [
        'fairness: measure outcomes across groups',
        'transparency: disclose AI use and explain decisions',
        'accountability: a named owner for harms',
        'high-impact uses need extra care and a way to appeal',
      ],
      questions: [
        sa('Which principle means people can learn that AI was used and how a decision was reached?', 'transparency', 'disclosure and explanation'),
        sa('Which principle means a named person or team owns the system and its harms?', 'accountability', 'someone is answerable'),
        mc('Comparing approval rates between groups supports which principle?', 'fairness', ['accountability', 'availability', 'latency'], 'outcomes are checked across groups', 'application'),
        mc('Which use of AI needs the most extra care?', 'deciding who gets a loan', ['suggesting a playlist', 'sorting photos by date', 'fixing typos'], 'high-impact decisions', 'application'),
        mc('Why offer people a way to appeal an automated decision?', 'models can be wrong or unfair', ['it makes the model faster', 'it removes the need for data', 'it hides the system'], 'recourse protects people', 'understanding'),
      ],
    },
  ],
});
