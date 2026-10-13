import { defineCourse, mc, sa } from '../authoring.js';

/** AI agents: systems that decide and act with tools, and how to make them dependable. */
export const aiAgentsCourse = defineCourse({
  domain: 'ai-agents',
  title: 'AI agents: tools, planning, memory and reliability',
  units: [
    {
      slug: 'what-is-an-agent',
      title: 'What an agent is',
      objective: 'Distinguish an agent from a single model call and from a fixed workflow.',
      exit: 'Classifies a described system as a single call, a workflow or an agent.',
      minutes: 25,
      label: 'Agents versus workflows',
      explanation:
        'A single model call turns one prompt into one reply. A workflow chains several calls in an order that you, the developer, fixed in advance. An agent is different: the model itself decides what to do next, repeatedly, in a loop. It looks at the goal and the current state, chooses an action, usually calling a tool, sees the result, and decides again until it judges the goal met or a limit is reached. Agents are flexible but less predictable, slower and costlier. The guiding rule is to use the simplest design that works: a single call first, then a workflow, and an agent only when the steps cannot be known in advance.',
      example:
        '"Summarise this email" is a single call. "Classify the email, then draft a reply, then check tone" is a workflow, since the steps are fixed. "Research this company and book a meeting" is agent territory: the number and kind of steps depend on what it finds.',
      hint: 'If you can write the steps down in advance, build a workflow. Reach for an agent only when you cannot.',
      points: [
        'single call: one prompt, one reply',
        'workflow: fixed sequence chosen by the developer',
        'agent: the model chooses the next action in a loop',
        'prefer the simplest design that works',
      ],
      questions: [
        sa('In which design does the model itself decide the next action in a loop? (one word)', 'agent', 'the model controls the flow'),
        sa('What name is given to a fixed sequence of model calls decided by the developer?', 'workflow', 'predefined steps'),
        mc('A task needs the steps to be discovered as it goes. Which design fits?', 'an agent', ['a single call', 'a spreadsheet', 'a static page'], 'the steps depend on results', 'application'),
        mc('What is a typical cost of using an agent?', 'less predictability', ['no flexibility', 'no tool use', 'fixed steps'], 'flexibility trades off with predictability', 'understanding'),
        mc('Which should you try first?', 'the simplest design that works', ['a multi-agent system', 'the most complex design', 'no testing'], 'complexity must be earned', 'understanding'),
      ],
    },
    {
      slug: 'tools-function-calling',
      title: 'Tools and function calling',
      objective: 'Give a model safe, well-described tools and run them correctly.',
      exit: 'Writes a tool description and explains who executes the call.',
      minutes: 35,
      label: 'Tools',
      explanation:
        'A model on its own can only produce text. Tools let it act: search a database, call an API, run code, send a message. With function calling you describe each tool to the model by name, purpose and parameters. The model does not run anything itself: it replies with a structured request such as a tool name and arguments, your code validates that request and executes it, and you send the result back for the model to continue. Write descriptions as if for a new colleague, say when to use and not use the tool, and validate every argument, because the model can produce wrong or hostile values. Fewer, clearer tools beat many overlapping ones.',
      example:
        'Tool: get_order_status(order_id: string) - "Returns the shipping status of one order. Use only when the customer gives an order number." The model asks for get_order_status("A1234"); your code checks the id format, queries the system, and returns "shipped, arriving Friday".',
      hint: 'The model only asks. Your code decides whether to run the tool, and with which validated arguments.',
      points: [
        'tools let a model act beyond producing text',
        'the model requests a call; your code executes it',
        'describe tools clearly, including when not to use them',
        'validate every argument before running',
      ],
      questions: [
        sa('Who actually executes a tool call: the model or your code? (one word)', 'code', 'your application runs the tool'),
        sa('What is the technique called where the model returns a structured request to use a tool? (two words)', 'function calling', 'structured tool requests'),
        mc('What should happen to the arguments the model proposes?', 'they are validated before running', ['they are run unchecked', 'they are ignored', 'they are encrypted'], 'models can produce wrong values', 'application'),
        mc('Which set of tools is better?', 'a few clear tools', ['many overlapping tools', 'tools with no descriptions', 'one tool that does everything'], 'clarity reduces mistakes', 'understanding'),
        mc('What belongs in a tool description?', 'when to use and not use it', ['the model\'s internal weights', 'your API keys', 'a joke'], 'guidance improves selection', 'understanding'),
      ],
    },
    {
      slug: 'planning-decomposition',
      title: 'Planning and task decomposition',
      objective: 'Make agents break goals into steps and recover when plans fail.',
      exit: 'Describes plan-then-act, re-planning and stopping rules.',
      minutes: 35,
      label: 'Planning',
      explanation:
        'For anything beyond one step an agent needs a plan: an ordered list of sub-goals. It can plan up front and then act, or interleave thinking and acting, adjusting after each result. Real plans fail, so a good agent checks each step\'s outcome and re-plans when something unexpected happens, such as a missing file or an error. Every agent also needs stopping rules: a success condition, a maximum number of steps, a time or cost budget, and an instruction to ask a person when it is stuck. Without them an agent can loop forever, repeat failing actions, or spend a large budget on a misunderstood goal.',
      example:
        'Goal: prepare a weekly report. Plan: (1) fetch sales, (2) fetch support tickets, (3) compare with last week, (4) draft summary. Step 2 fails with a timeout, so the agent retries once, then notes the gap in the report instead of inventing data. A cap of twenty steps stops runaway loops.',
      hint: 'An agent without a step limit and a success test is a loop waiting to burn budget.',
      points: [
        'plan sub-goals, then act and check each result',
        're-plan when a step fails',
        'set success, step, time and cost limits',
        'ask a person when stuck instead of guessing',
      ],
      questions: [
        sa('What should an agent do after an unexpected failure in a step? (one word hyphenated)', 're-plan', 'adjust the plan'),
        sa('What limit stops an agent from looping forever? (two words)', 'step limit', 'a maximum number of steps'),
        mc('Which is a good stopping rule?', 'a success condition and a budget', ['run until the server stops', 'no limits', 'repeat the last action'], 'explicit limits prevent runaway', 'application'),
        mc('A step fails because data is missing. What is the safest agent behaviour?', 'note the gap, do not invent data', ['make up plausible data', 'delete the report', 'ignore the error silently'], 'honesty over fabrication', 'application'),
        mc('When should an agent ask a person for help?', 'when it is stuck or unsure', ['never', 'on every step', 'only at the end'], 'escalation prevents guessing', 'understanding'),
      ],
    },
    {
      slug: 'memory-state',
      title: 'Memory and state',
      objective: 'Choose what an agent remembers, where, and for how long.',
      exit: 'Distinguishes working memory, session state and long-term memory.',
      minutes: 30,
      label: 'Agent memory',
      explanation:
        'A model remembers nothing between calls, so memory is something the application builds. Working memory is the current context: the goal, recent steps and tool results, limited by the context window. Session state is structured data kept for the length of a task or conversation, such as the items already processed. Long-term memory persists across sessions, for example user preferences or past decisions, usually in a database and brought back by search when relevant. Store facts deliberately, not whole transcripts; record where each came from; let users view and delete what is remembered; and keep canonical state in ordinary code and databases, not in the model\'s prose.',
      example:
        'A travel agent keeps the current itinerary as structured session state, the last few messages as working memory, and "prefers aisle seats" in long-term memory with its date. When the user changes the preference, the old fact is replaced, not appended beside the new one.',
      hint: 'Keep truth in a database you control. Let the model read from it, not be it.',
      points: [
        'working memory is the current context',
        'session state is structured data for one task',
        'long-term memory persists and is retrieved when relevant',
        'store facts with sources, and let users delete them',
      ],
      questions: [
        sa('What is the term for the context currently held for the task at hand? (two words)', 'working memory', 'the current context'),
        sa('Where should authoritative state live: in the model or in a what? (one word)', 'database', 'canonical state belongs in your own storage'),
        mc('Which belongs in long-term memory?', 'a user\'s stated preference', ['the last tool result', 'a temporary variable', 'the current step number'], 'it should persist across sessions', 'application'),
        mc('A stored preference changes. What should happen?', 'replace the old fact', ['keep both and hope', 'delete all memory', 'ignore the change'], 'avoid contradictory memories', 'application'),
        mc('Why record the source of each remembered fact?', 'so it can be checked and corrected', ['to save tokens', 'to hide it', 'to speed up search'], 'provenance supports trust', 'understanding'),
      ],
    },
    {
      slug: 'agent-patterns',
      title: 'Agent patterns and architectures',
      objective: 'Recognise common agent designs and when each fits.',
      exit: 'Matches ReAct, plan-and-execute, router and multi-agent designs to needs.',
      minutes: 35,
      label: 'Agent patterns',
      explanation:
        'A few patterns recur. In ReAct the agent alternates reasoning and acting: think, call a tool, observe, think again. Plan-and-execute writes a full plan first, then runs it, which is more predictable for long tasks. A router sends each request to the right specialist prompt or tool, which is cheap and easy to test. In a multi-agent system several specialised agents, such as a researcher, a writer and a critic, hand work to one another, which can help when roles need different tools or instructions but adds cost, delay and coordination errors. Start with one agent and a few tools, and split only when a measured problem demands it.',
      example:
        'A support system uses a router: billing questions go to a billing prompt with refund tools; technical ones go to a technical prompt with diagnostics. Only the rare complex case escalates to a human, not to a swarm of agents.',
      hint: 'More agents means more cost and more places to fail. Split only when measurements say so.',
      points: [
        'ReAct alternates reasoning and tool calls',
        'plan-and-execute is more predictable for long tasks',
        'a router sends each request to a specialist',
        'multi-agent adds cost and coordination; start with one agent',
      ],
      questions: [
        sa('Which pattern alternates reasoning with tool calls, observing each result?', 'react', 'reason then act in turns'),
        sa('What component sends each request to the right specialist? (one word)', 'router', 'it routes by request type'),
        mc('Which pattern writes the full plan first and then runs it?', 'plan-and-execute', ['react', 'router', 'zero-shot'], 'plan up front, then act', 'memorization'),
        mc('What is a downside of multi-agent systems?', 'extra cost and coordination errors', ['they cannot use tools', 'they are always slower to write', 'they remove testing'], 'more moving parts', 'understanding'),
        mc('A team has a simple support bot. What should they try first?', 'one agent with a few tools', ['five agents', 'a custom framework', 'no tools'], 'complexity must be justified', 'application'),
      ],
    },
    {
      slug: 'reliability-guardrails',
      title: 'Reliability and guardrails',
      objective: 'Make an agent fail safely.',
      exit: 'Applies validation, retries, approvals and idempotency to an agent action.',
      minutes: 40,
      label: 'Reliability',
      explanation:
        'An agent will sometimes be wrong, so reliability comes from the system around the model. Validate every output and tool argument against a schema. Retry transient failures with limits and back-off, but do not retry the same bad action forever. Make actions idempotent where possible so repeating them is harmless: "set status to shipped" is safe to repeat, "add one to stock" is not. Require human approval for irreversible or costly actions. Add guardrails that check inputs and outputs for policy violations, keep deterministic code in charge of business rules, and always have a safe fallback, such as handing the case to a person.',
      example:
        'Refund agent: arguments validated (amount must be positive and not above the order total); refunds above 100 need manager approval; the refund call carries an idempotency key, so a retry after a timeout cannot pay twice; on repeated failure the case goes to a human queue.',
      hint: 'Ask of every action: what if this runs twice, or runs wrongly? Design so the answer is "nothing terrible".',
      points: [
        'validate outputs and arguments against a schema',
        'retry with limits; make actions idempotent',
        'human approval for irreversible or costly actions',
        'deterministic code owns business rules; keep a safe fallback',
      ],
      questions: [
        sa('What property means repeating an action has the same effect as doing it once?', 'idempotent', 'safe to repeat'),
        sa('Who should approve an irreversible, costly action? (one word)', 'human', 'a person signs off'),
        mc('Which action is idempotent?', 'set status to shipped', ['add one to stock', 'send another email', 'append a log line'], 'repeating gives the same state', 'application'),
        mc('A refund call times out. What prevents paying twice on retry?', 'an idempotency key', ['a louder prompt', 'a bigger model', 'a longer context'], 'the system recognises the repeat', 'application'),
        mc('Who should own business rules such as maximum refund?', 'deterministic code', ['the model\'s mood', 'the user prompt', 'a random choice'], 'rules must be exact and testable', 'understanding'),
      ],
    },
    {
      slug: 'evaluation-security',
      title: 'Evaluating, observing and securing agents',
      objective: 'Measure agent quality and limit what a compromised agent can do.',
      exit: 'Defines traces, task success metrics and least-privilege permissions for an agent.',
      minutes: 40,
      label: 'Agent evaluation and security',
      explanation:
        'You cannot improve what you cannot see. Record a trace of every run: the goal, each model call, tool call and result, cost and duration. Evaluate on a fixed set of realistic tasks and measure task success rate, number of steps, cost and the rate of unsafe actions, comparing versions before release. Review failed traces to find patterns. For security, assume an agent can be misled by text it reads, so apply least privilege: give each agent only the tools and data it needs, scope credentials narrowly, sandbox code execution, filter what leaves the system, and log every action for audit. Never let untrusted content decide which tools are available.',
      example:
        'A coding agent runs in a container without network access and with a read-only copy of the repository. Each run produces a trace. On 60 benchmark tasks version B succeeds in 48 against 41 for version A, with similar cost, so B ships.',
      hint: 'If a hostile web page took over this agent, what is the worst it could do? Shrink that.',
      points: [
        'record a trace of every model and tool call',
        'measure success rate, steps, cost and unsafe actions on a fixed task set',
        'apply least privilege to tools and credentials',
        'sandbox execution and log actions for audit',
      ],
      questions: [
        sa('What do you call the recorded sequence of model and tool calls in one agent run?', 'trace', 'the run record'),
        sa('Which security principle gives an agent only the access it needs? (two words)', 'least privilege', 'minimal permissions'),
        mc('Which metric tells you how often the agent finishes the task correctly?', 'task success rate', ['token count only', 'font size', 'response colour'], 'success on a fixed task set', 'understanding'),
        mc('Why sandbox code an agent runs?', 'to limit the damage of mistakes or attacks', ['to make it faster', 'to hide logs', 'to reduce prompts'], 'containment', 'application'),
        mc('Before releasing a new agent version, what should you do?', 'compare it on a fixed task set', ['trust the demo', 'skip logging', 'remove limits'], 'measure against the old version', 'application'),
      ],
    },
  ],
});
