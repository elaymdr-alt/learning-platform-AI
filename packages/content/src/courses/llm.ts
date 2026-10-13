import { defineCourse, mc, sa } from '../authoring.js';

/** Large language models: how they work, where they fail, and how to choose and evaluate one. */
export const llmCourse = defineCourse({
  domain: 'llm',
  title: 'Large language models: how they work and how to use them',
  units: [
    {
      slug: 'tokens',
      title: 'Tokens and tokenization',
      objective: 'Explain how text becomes tokens and why that matters for cost and limits.',
      exit: 'Estimates why a prompt is long in tokens and what tokens affect.',
      minutes: 25,
      label: 'Tokens',
      explanation:
        'A language model does not read letters or whole words; it reads tokens, pieces of text from a fixed vocabulary. A common word is often one token, a rare word is split into several, and punctuation and spaces count too. As a rough guide, an English word is about one and a third tokens. Tokens matter in three ways: the model has a limit on how many it can handle at once, providers charge per token for both input and output, and speed grows with the number generated. Text in some languages or code can need many more tokens than the same idea in English.',
      example:
        'The sentence "Unbelievably helpful!" might split into pieces such as "Un", "believ", "ably", " helpful", "!": five tokens for two words. A 3,000-word document is therefore roughly four thousand tokens, and you pay for those tokens on every request that includes it.',
      hint: 'Count tokens, not words or characters, when you reason about limits and cost.',
      points: [
        'models read tokens, not letters or words',
        'rare words and some languages need more tokens',
        'tokens set limits, cost and speed',
        'input and output tokens are both counted',
      ],
      questions: [
        sa('What is the unit of text a language model actually reads called?', 'token', 'models process tokens'),
        sa('What is the name for the fixed set of text pieces a tokenizer can produce?', 'vocabulary', 'the tokenizer vocabulary'),
        mc('Which usually needs more tokens for the same meaning?', 'rare long words', ['common short words', 'spaces only', 'single letters'], 'rare words are split into pieces', 'understanding'),
        mc('What do providers usually bill by?', 'tokens processed', ['characters typed', 'seconds of reading', 'number of users'], 'token usage drives cost', 'memorization', 0.35),
        mc('Why can the same idea cost more in another language?', 'it may need more tokens', ['the model is slower to start', 'punctuation is free', 'tokens are shorter'], 'tokenizers favour common languages', 'understanding'),
      ],
    },
    {
      slug: 'next-token',
      title: 'Next-token prediction',
      objective: 'Describe how a model generates text one token at a time.',
      exit: 'Explains autoregressive generation and why identical prompts can give different answers.',
      minutes: 30,
      label: 'Autoregressive generation',
      explanation:
        'At its core a language model does one job: given the tokens so far, produce a probability for every possible next token. The system picks one, appends it, and repeats, so text is generated left to right, one token at a time. This is called autoregressive generation. Nothing in this loop looks up facts or checks truth; the model has learned which continuations are likely from vast text. That explains both its fluency and its mistakes. Because choosing the next token usually involves some randomness, the same prompt can produce different answers.',
      example:
        'Given "The capital of France is", the model assigns a high probability to " Paris", lower ones to other tokens, picks one, then continues from "The capital of France is Paris". If it had picked a rarer token the rest of the sentence would change.',
      hint: 'The model continues text plausibly; it does not retrieve a stored answer.',
      points: [
        'the model predicts a probability for each possible next token',
        'one token is chosen and appended, then the process repeats',
        'it is trained on likely continuations, not verified facts',
        'randomness in choosing makes outputs vary',
      ],
      questions: [
        sa('What does a language model output at each step: a probability for every possible what?', 'next token', 'a distribution over next tokens'),
        sa('What word describes generating text one token at a time, each using the earlier ones?', 'autoregressive', 'outputs feed back as inputs'),
        mc('Why can the same prompt give different answers?', 'tokens are chosen with some randomness', ['the model forgets the prompt', 'the answer is stored randomly', 'the internet changes'], 'sampling adds variation', 'understanding'),
        mc('Does the generation loop check whether a statement is true?', 'no, it predicts likely text', ['yes, against a database', 'yes, with a search', 'only for numbers'], 'there is no built-in fact check', 'understanding'),
        mc('What is chosen at each step of generation?', 'one next token', ['a whole paragraph', 'a source document', 'a topic label'], 'one token is appended each time', 'memorization', 0.35),
      ],
    },
    {
      slug: 'transformer-attention',
      title: 'Transformers and attention',
      objective: 'Explain at a high level why attention lets models use context.',
      exit: 'States what attention does and why transformers replaced recurrent networks for language.',
      minutes: 35,
      label: 'Attention',
      explanation:
        'The transformer is the architecture behind modern language models. Its key idea is attention: for each token, the model computes how relevant every other token in the context is and blends their information accordingly. In "The trophy did not fit in the suitcase because it was too big", attention lets the model link "it" to "trophy". Earlier recurrent networks read strictly one token after another and struggled with long-range links; transformers look at all tokens at once, which also suits parallel hardware and made very large models practical. Stacking many attention layers builds up richer representations.',
      example:
        'When the model processes "it" in the trophy sentence, attention weights are high on "trophy" and "suitcase" and low on "the". Changing the last word to "small" shifts the weight towards "suitcase", which is how context disambiguates meaning.',
      hint: 'Attention is a learned relevance score between tokens, not a human-style focus of mind.',
      points: [
        'the transformer is the dominant architecture for language models',
        'attention scores how relevant each token is to the others',
        'all tokens are processed in parallel, unlike recurrent networks',
        'many stacked layers build richer meaning',
      ],
      questions: [
        sa('What mechanism lets a model weigh how relevant each token is to the others?', 'attention', 'the central transformer idea'),
        sa('Which architecture underlies modern large language models?', 'transformer', 'attention-based architecture'),
        mc('What advantage did transformers have over recurrent networks?', 'they process tokens in parallel', ['they need no data', 'they cannot be wrong', 'they read one letter at a time'], 'parallel processing and long-range links', 'understanding'),
        mc('In "The trophy did not fit in the suitcase because it was too big", attention helps link "it" to what?', 'the trophy', ['the word because', 'the full stop', 'the suitcase handle'], 'it refers to the trophy', 'application'),
        mc('What does stacking many attention layers achieve?', 'richer representations', ['lower memory use', 'removal of tokens', 'guaranteed accuracy'], 'depth builds abstraction', 'understanding', 0.5),
      ],
    },
    {
      slug: 'context-window',
      title: 'Context window and memory',
      objective: 'Work within the context limit and understand what the model "remembers".',
      exit: 'Explains why long conversations lose early details and how to manage context.',
      minutes: 30,
      label: 'Context window',
      explanation:
        'The context window is the maximum number of tokens the model can consider in one request, covering your instructions, the conversation so far, any documents you supply, and the reply it writes. The model has no memory beyond it: each request is processed fresh, and a chat feels continuous only because the application resends the earlier messages. When the history grows past the limit, the oldest content must be dropped or summarised, and details in the middle of very long contexts are used less reliably. Good practice is to keep prompts focused, include only what is relevant, and summarise long histories.',
      example:
        'A support chat has grown to 150 messages. The app keeps the system instructions, a short summary of messages 1 to 120, and the last 30 messages verbatim. The reply stays within the limit and the customer\'s order number, kept in the summary, is not lost.',
      hint: 'If the model "forgot" something, check whether it was still inside the context window.',
      points: [
        'the context window counts input and output tokens together',
        'the model itself keeps no memory between requests',
        'applications create continuity by resending history',
        'summarise or trim long histories; include only what is relevant',
      ],
      questions: [
        sa('What is the maximum amount of text a model can consider in one request called?', 'context window', 'the token limit per request'),
        sa('Applications create the feeling of memory by doing what with earlier messages? (one word)', 'resending', 'history is sent again each time'),
        mc('What counts towards the context window?', 'both input and output tokens', ['only the question', 'only the reply', 'only documents'], 'everything in the request plus the reply', 'understanding'),
        mc('A very long chat exceeds the limit. What is a sound strategy?', 'summarise older messages', ['delete the system rules', 'repeat every message twice', 'ignore the limit'], 'summaries preserve key details', 'application'),
        mc('Where is a detail used least reliably in very long contexts?', 'in the middle', ['at the start only', 'in the last line', 'in short messages'], 'models attend less well to the middle', 'understanding', 0.55),
      ],
    },
    {
      slug: 'training-stages',
      title: 'How models are trained',
      objective: 'Distinguish pretraining, instruction tuning and preference tuning.',
      exit: 'Orders the training stages and says what each adds.',
      minutes: 35,
      label: 'Training stages',
      explanation:
        'Most assistants are built in stages. Pretraining teaches the model to predict the next token over a huge text collection; it learns grammar, facts and patterns but is not yet a helpful assistant. Instruction tuning, also called supervised fine-tuning, then trains it on examples of questions paired with good answers so it follows requests. Preference tuning, such as reinforcement learning from human feedback, uses human or model judgements of which answers are better to make replies more helpful, honest and safe. Each stage is far cheaper than the one before, and none removes the need to verify output.',
      example:
        'After pretraining, "Write a poem about rain" might be continued with more instructions. After instruction tuning it writes a poem. After preference tuning it is more likely to decline harmful requests and to say when it is unsure.',
      hint: 'Pretraining gives knowledge, instruction tuning gives obedience, preference tuning gives judgement.',
      points: [
        'pretraining: next-token prediction on huge text',
        'instruction tuning: learn from question and answer examples',
        'preference tuning: improve using judgements of better answers',
        'later stages are cheaper than pretraining',
      ],
      questions: [
        sa('Which first stage trains a model to predict the next token on a huge text collection?', 'pretraining', 'the largest and first stage'),
        sa('What does RLHF stand for? (give the middle word group)', 'human feedback', 'reinforcement learning from human feedback'),
        mc('Which stage teaches the model to follow requests using example answers?', 'instruction tuning', ['pretraining', 'tokenization', 'inference'], 'supervised fine-tuning on instructions', 'understanding'),
        mc('What does preference tuning use as its signal?', 'judgements of better answers', ['raw web pages', 'random noise', 'the length of replies'], 'comparisons guide improvement', 'understanding'),
        mc('Which stage is the most expensive?', 'pretraining', ['instruction tuning', 'preference tuning', 'prompting'], 'it processes the most data', 'memorization', 0.4),
      ],
    },
    {
      slug: 'sampling-decoding',
      title: 'Sampling and decoding settings',
      objective: 'Tune randomness and length for the task.',
      exit: 'Chooses temperature, top-p and max tokens for creative versus precise tasks.',
      minutes: 30,
      label: 'Sampling settings',
      explanation:
        'After the model scores every possible next token, a decoding strategy picks one. Temperature controls randomness: near zero, the most likely token is almost always chosen, giving focused, repeatable output; higher values flatten the choice and make replies more varied, and eventually less coherent. Top-p, or nucleus sampling, limits the choice to the smallest set of tokens whose probabilities add up to p. A maximum-tokens setting caps the length of the reply and therefore cost. For extraction, classification and code, use low temperature; for brainstorming and creative writing, higher. Change one setting at a time.',
      example:
        'Extracting an invoice number: temperature 0, top-p 1, max tokens 50, so the same invoice always yields the same answer. Brainstorming slogans: temperature 0.9, max tokens 300, accepting that each run differs.',
      hint: 'Need the same answer every time? Lower the temperature. Need variety? Raise it a little.',
      points: [
        'temperature sets how random the choice of token is',
        'low temperature gives focused, repeatable output',
        'top-p restricts choices to the most probable set',
        'max tokens caps reply length and cost',
      ],
      questions: [
        sa('Which setting controls how random the choice of the next token is?', 'temperature', 'higher means more varied'),
        sa('Which setting caps the length of a reply? (two words)', 'max tokens', 'limits output length and cost'),
        mc('Which task suits a temperature near zero?', 'extracting an invoice number', ['writing poems', 'brainstorming names', 'telling stories'], 'precise, repeatable output', 'application'),
        mc('What does a higher temperature usually produce?', 'more varied output', ['identical output', 'shorter output', 'no output'], 'a flatter choice distribution', 'understanding'),
        mc('What does top-p restrict?', 'the set of candidate tokens', ['the number of users', 'the training data', 'the file size'], 'nucleus sampling', 'understanding', 0.5),
      ],
    },
    {
      slug: 'limits-and-evaluation',
      title: 'Limits, evaluation and choosing a model',
      objective: 'Name the main failure modes and pick a model by evidence.',
      exit: 'Lists key limitations and states how to compare models for a task.',
      minutes: 40,
      label: 'Limits and model choice',
      explanation:
        'Language models have known limits. They hallucinate, stating plausible falsehoods; they have a knowledge cutoff and know nothing newer unless you provide it; they can be inconsistent, struggle with exact arithmetic and long chains of logic, and are vulnerable to instructions hidden in the text they read. To choose a model, do not rely on public leaderboards alone: build a small test set from your own task, run each candidate on it, and compare quality, latency and cost. Smaller, cheaper models often suffice for simple tasks, and open-weight models give control over hosting and privacy at the cost of running them yourself.',
      example:
        'A team has 50 real customer emails with the correct category. They run three models on them: the large model scores 94 percent at high cost, the small one 91 percent at one fifth of the price. They choose the small model and keep the large one for hard cases.',
      hint: 'Your own test set beats a leaderboard: it measures your task, not someone else\'s.',
      points: [
        'hallucination, knowledge cutoff and inconsistency are normal limits',
        'models can be steered by instructions inside text they read',
        'compare models on your own test set for quality, latency and cost',
        'a smaller model is often enough',
      ],
      questions: [
        sa('What name is given to the date after which a model has no training knowledge?', 'knowledge cutoff', 'later events are unknown'),
        sa('What should you build to compare models on your own task?', 'test set', 'real examples with known answers'),
        mc('A leaderboard ranks a model first. What is the best next step for your task?', 'test it on your own examples', ['buy it immediately', 'ignore cost', 'skip evaluation'], 'general scores may not match your task', 'application'),
        mc('Which is a typical weakness of language models?', 'exact arithmetic', ['reading short text', 'matching patterns', 'fluent writing'], 'they approximate, not calculate', 'understanding'),
        mc('What is an advantage of an open-weight model?', 'control over where it runs', ['it never errs', 'it needs no hardware', 'it is always cheaper'], 'you host it yourself', 'understanding', 0.5),
      ],
    },
  ],
});
