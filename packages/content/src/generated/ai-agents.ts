import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "ai-agents-foundations-draft",
  "domain_slug": "ai-agents",
  "title": "Introductory Course to AI Agents",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_ai-agents-foundations-draft",
    "title": "Ai Agents foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/ai-agents-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_ai-agents-intro-to-ai-agents",
      "title": "Introduction to AI Agents",
      "objective": "Explore what AI agents are and their basic concepts.",
      "skill_ids": [
        "skl_ai-agents-intro-to-ai-agents"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Explain the difference between AI agents and traditional software.",
      "mastery_criteria": {
        "required_aspects": [
          "knowledge",
          "practical_skill"
        ],
        "mastery_threshold": 0.7,
        "min_evidence_count": 4,
        "min_confidence": 0.4,
        "allow_assessment_gate": true
      },
      "expected_evidence": [
        "activity_completion",
        "assessment_result"
      ],
      "suggested_activity_types": [
        "explain",
        "guided_practice",
        "assessment"
      ]
    },
    {
      "unit_id": "unt_ai-agents-core-concepts-of-ai-agents",
      "title": "Core Concepts of AI Agents",
      "objective": "Identify key components such as perception, decision-making, and action in AI agents.",
      "skill_ids": [
        "skl_ai-agents-core-concepts-of-ai-agents"
      ],
      "prerequisite_unit_ids": [
        "unt_ai-agents-intro-to-ai-agents"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "Describe how perception, decision-making, and action work together in a simple agent.",
      "mastery_criteria": {
        "required_aspects": [
          "knowledge",
          "practical_skill"
        ],
        "mastery_threshold": 0.7,
        "min_evidence_count": 4,
        "min_confidence": 0.4,
        "allow_assessment_gate": true
      },
      "expected_evidence": [
        "activity_completion"
      ],
      "suggested_activity_types": [
        "worked_example",
        "guided_practice",
        "independent_practice"
      ]
    },
    {
      "unit_id": "unt_ai-agents-building-a-simple-agent",
      "title": "Building a Simple AI Agent",
      "objective": "Create a basic rule‑based agent using Python code.",
      "skill_ids": [
        "skl_ai-agents-building-a-simple-agent"
      ],
      "prerequisite_unit_ids": [
        "unt_ai-agents-core-concepts-of-ai-agents"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Demonstrate a working agent that responds to a simple environment.",
      "mastery_criteria": {
        "required_aspects": [
          "knowledge",
          "practical_skill"
        ],
        "mastery_threshold": 0.7,
        "min_evidence_count": 4,
        "min_confidence": 0.4,
        "allow_assessment_gate": true
      },
      "expected_evidence": [
        "activity_completion",
        "problem_solving"
      ],
      "suggested_activity_types": [
        "explain",
        "guided_practice",
        "problem_solving"
      ]
    },
    {
      "unit_id": "unt_ai-agents-testing-and-debugging-agents",
      "title": "Testing and Debugging AI Agents",
      "objective": "Apply debugging techniques to identify and fix issues in your agent code.",
      "skill_ids": [
        "skl_ai-agents-testing-and-debugging-agents"
      ],
      "prerequisite_unit_ids": [
        "unt_ai-agents-building-a-simple-agent"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Run a test suite that validates the agent's behavior and fix any failures.",
      "mastery_criteria": {
        "required_aspects": [
          "knowledge",
          "practical_skill"
        ],
        "mastery_threshold": 0.7,
        "min_evidence_count": 4,
        "min_confidence": 0.4,
        "allow_assessment_gate": true
      },
      "expected_evidence": [
        "activity_completion",
        "problem_solving"
      ],
      "suggested_activity_types": [
        "worked_example",
        "independent_practice",
        "problem_solving"
      ]
    },
    {
      "unit_id": "unt_ai-agents-extending-agents-with-learning",
      "title": "Extending Agents with Learning",
      "objective": "Integrate a basic machine‑learning model to enable adaptive behavior.",
      "skill_ids": [
        "skl_ai-agents-extending-agents-with-learning"
      ],
      "prerequisite_unit_ids": [
        "unt_ai-agents-testing-and-debugging-agents"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Build an agent that learns from experience and improves its performance over time.",
      "mastery_criteria": {
        "required_aspects": [
          "knowledge",
          "practical_skill"
        ],
        "mastery_threshold": 0.7,
        "min_evidence_count": 4,
        "min_confidence": 0.4,
        "allow_assessment_gate": true
      },
      "expected_evidence": [
        "problem_solving",
        "practical_task"
      ],
      "suggested_activity_types": [
        "problem_solving",
        "worked_example",
        "review"
      ]
    }
  ],
  "skills": [
    {
      "skill_id": "skl_ai-agents-intro-to-ai-agents",
      "label": "Intro to AI Agents",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "AI agents are software systems that perceive their surroundings and act to achieve goals. They operate within an environment, using sensors to gather information and actuators to effect change. An agent’s decision‑making is guided by a knowledge base and reasoning methods, allowing it to select actions that best fit its objectives. Simple examples include recommendation systems, chatbots, and autonomous robots. Understanding agents involves recognizing their components, the interaction loop, and how they adapt to dynamic contexts.",
      "worked_example": "A thermostat senses room temperature, compares it to a desired set point, and turns heating or cooling on or off accordingly.",
      "misconception_hint": "Remember, an agent must have a goal and a way to act, not just data.",
      "key_points": [
        "Perception and action",
        "Goal‑directed behavior",
        "Environment interaction",
        "Decision loop"
      ],
      "questions": [
        {
          "question_id": "qst_ai-agents-intro-to-ai-agents-1",
          "version_id": "qvr_ai-agents-intro-to-ai-agents-1-1",
          "prompt": "What is the primary purpose of an AI agent's perception component?",
          "expected_answer": "To gather information",
          "rubric": [
            "identifies perception purpose",
            "states information gathering"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_ai-agents-intro-to-ai-agents-2",
          "version_id": "qvr_ai-agents-intro-to-ai-agents-2-1",
          "prompt": "Name one type of actuator used in a simple robot agent.",
          "expected_answer": "Motor control",
          "rubric": [
            "identifies actuator type",
            "provides example"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_ai-agents-intro-to-ai-agents-3",
          "version_id": "qvr_ai-agents-intro-to-ai-agents-3-1",
          "prompt": "Which of the following best describes an AI agent's environment?",
          "expected_answer": "External world",
          "rubric": [
            "selects correct definition",
            "excludes incorrect options"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Internal memory",
            "External world",
            "Programming language",
            "Data storage"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_ai-agents-core-concepts-of-ai-agents",
      "label": "Core Concepts of AI Agents",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Core Concepts of AI Agents explores the essential parts that enable an agent to interact with its world. First, perception lets the agent gather information through sensors or data sources, creating a view of the environment. Next, decision‑making processes this information, using rules, algorithms, or learned models to choose appropriate actions. Finally, action executes those choices, changing the environment or producing an output. Together these components form a feedback loop, allowing the agent to adapt and achieve its goals over time.",
      "worked_example": "The agent perceives the room temperature is 20 °C, decides heating is needed because the target is 22 °C, and turns on the heater (action).",
      "misconception_hint": "A common mistake is thinking perception alone is enough; agents also need to decide and act to influence their environment.",
      "key_points": [
        "Perception: senses the environment",
        "Decision‑making: chooses actions",
        "Action: executes behavior",
        "Feedback loop: continuous interaction"
      ],
      "questions": [
        {
          "question_id": "qst_ai-agents-core-concepts-of-ai-agents-1",
          "version_id": "qvr_ai-agents-core-concepts-of-ai-agents-1-1",
          "prompt": "What does perception do in an AI agent?",
          "expected_answer": "Senses the environment",
          "rubric": [
            "Identifies perception function",
            "Links perception to environment"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_ai-agents-core-concepts-of-ai-agents-2",
          "version_id": "qvr_ai-agents-core-concepts-of-ai-agents-2-1",
          "prompt": "Which component follows decision‑making in an agent?",
          "expected_answer": "Executes actions",
          "rubric": [
            "Recognizes action component",
            "Describes sequence"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_ai-agents-core-concepts-of-ai-agents-3",
          "version_id": "qvr_ai-agents-core-concepts-of-ai-agents-3-1",
          "prompt": "Which of the following is NOT a core component of an AI agent?",
          "expected_answer": "Memory storage",
          "rubric": [
            "Selects correct component",
            "Explains why others are core"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Perception",
            "Decision-making",
            "Memory storage",
            "Action"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_ai-agents-building-a-simple-agent",
      "label": "Building Simple AI Agent",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Building a simple AI agent starts with defining a set of rules that map situations to actions. In Python, you can implement this using a dictionary where keys are conditions and values are corresponding responses. The agent evaluates the current state against each rule, selecting the first matching action. This rule‑based approach is easy to understand and modify, making it ideal for beginners. By coding a basic agent, you’ll see how logical decisions are automated without complex machine‑learning libraries.",
      "worked_example": "rules = {\\n    \"weather\": {\"sunny\": \"go_outside\", \"rainy\": \"read_book\"},\\n    \"time\":   {\"morning\": \"exercise\", \"night\": \"sleep\"}\\n}\\ndef simple_agent(state):\\n    for category, options in rules.items():\\n        if state.get(category) in options:\\n            return options[state[category]]\\n    return \"default_action\"",
      "misconception_hint": "Remember to include a fallback action when no rule matches, otherwise the agent may crash or return None.",
      "key_points": [
        "Define rule dictionary",
        "Implement matching logic",
        "Add fallback handling",
        "Test with various states"
      ],
      "questions": [
        {
          "question_id": "qst_ai-agents-building-a-simple-agent-1",
          "version_id": "qvr_ai-agents-building-a-simple-agent-1-1",
          "prompt": "What data structure is commonly used to store rules in a simple rule‑based agent?",
          "expected_answer": "dictionary",
          "rubric": [
            "Identify data structure",
            "Explain usage"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_ai-agents-building-a-simple-agent-2",
          "version_id": "qvr_ai-agents-building-a-simple-agent-2-1",
          "prompt": "Write the Python expression that returns the first matching action in the agent.",
          "expected_answer": "if condition else",
          "rubric": [
            "Describe conditional logic",
            "Show code pattern"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_ai-agents-building-a-simple-agent-3",
          "version_id": "qvr_ai-agents-building-a-simple-agent-3-1",
          "prompt": "Which component decides which action an agent should take based on the current state?",
          "expected_answer": "Decision tree",
          "rubric": [
            "Choose correct component",
            "Explain agent decision process"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Random walk",
            "Neural net",
            "Greedy algorithm",
            "Decision tree"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_ai-agents-testing-and-debugging-agents",
      "label": "Testing & Debugging",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "When you build an AI agent, you need to verify it works as intended and fix any unexpected behavior. Start by adding logging statements to see what the agent is doing step‑by‑step. Write small unit tests that check specific actions or outputs, and run them after each change. Inspect the agent’s internal state, such as its memory or decision history, to spot where logic diverges from expectations. Use a debugger or print statements to pause execution and examine variables. Finally, iterate: make a small change, test it, and repeat until the agent behaves correctly. This systematic approach helps you locate bugs quickly and ensures your agent remains reliable as it grows.",
      "worked_example": "# Example: Adding logging to an agent\\nimport logging\\nlogging.basicConfig(level=logging.INFO)\\n\\nclass SimpleAgent:\\n    def __init__(self):\\n        self.state = 0\\n    \\n    def act(self, observation):\\n        logging.info(f\\\"State: {self.state}, Observation: {observation}\\\")\\n        self.state += 1\\n        return self.state\\n\\nagent = SimpleAgent()\\nprint(agent.act(5))  # Logs state and returns 1",
      "misconception_hint": "A common mistake is assuming logs are only for output, not for tracking state changes.",
      "key_points": [
        "Add logging statements",
        "Write unit tests",
        "Inspect agent state",
        "Iterative debugging"
      ],
      "questions": [
        {
          "question_id": "qst_ai-agents-testing-and-debugging-agents-1",
          "version_id": "qvr_ai-agents-testing-and-debugging-agents-1-1",
          "prompt": "What is one effective way to track an agent's decisions during debugging?",
          "expected_answer": "Add logging statements",
          "rubric": [
            "Identifies logging use",
            "Shows debugging technique"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_ai-agents-testing-and-debugging-agents-2",
          "version_id": "qvr_ai-agents-testing-and-debugging-agents-2-1",
          "prompt": "Why should you run unit tests after modifying an agent?",
          "expected_answer": "Catch regressions early",
          "rubric": [
            "Detects test purpose",
            "Emphasizes early detection"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_ai-agents-testing-and-debugging-agents-3",
          "version_id": "qvr_ai-agents-testing-and-debugging-agents-3-1",
          "prompt": "Which of the following is NOT a recommended practice when debugging AI agents?",
          "expected_answer": "Ignore unexpected observations",
          "rubric": [
            "Identifies bad practice",
            "Highlights proper debugging focus"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Ignore unexpected observations",
            "Add print statements for output",
            "Use unit tests to verify behavior",
            "Log internal state changes"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_ai-agents-extending-agents-with-learning",
      "label": "Learning Integration",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "In this unit you will learn how to add a basic machine‑learning component to an AI agent so it can adapt its behavior over time. You will explore concepts such as experience collection, model training loops, and updating the agent’s decision policy. By integrating a simple learning algorithm—like a Q‑learning update or a policy‑gradient step‑the agent can respond to new data instead of relying on static rules. The unit also covers best practices for storing experiences, choosing learning rates, and debugging learning loops.",
      "worked_example": "# Extend agent with simple Q‑learning\ndef update_agent(state, action, reward, next_state):\n    # compute Q‑value update\n    old = agent.q_table.get((state, action), 0)\n    target = reward + discount * max(agent.q_table.get((next_state, a), 0) for a in actions)\n    agent.q_table[(state, action)] = old + alpha * (target - old)\n    # store experience for later batch training\n    agent.memory.append((state, action, reward, next_state))",
      "misconception_hint": "Remember that learning requires the agent to actually experience data; simply adding code won’t make it learn without interaction.",
      "key_points": [
        "Add a learning loop",
        "Store experiences",
        "Update model parameters"
      ],
      "questions": [
        {
          "question_id": "qst_ai-agents-extending-agents-with-learning-1",
          "version_id": "qvr_ai-agents-extending-agents-with-learning-1-1",
          "prompt": "What term describes a learning method that adjusts the agent's policy based on estimated gradients?",
          "expected_answer": "policy gradient",
          "rubric": [
            "Identify gradient‑based policy method"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_ai-agents-extending-agents-with-learning-2",
          "version_id": "qvr_ai-agents-extending-agents-with-learning-2-1",
          "prompt": "Name one advantage of using online learning in an AI agent.",
          "expected_answer": "adaptability",
          "rubric": [
            "State a key benefit"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_ai-agents-extending-agents-with-learning-3",
          "version_id": "qvr_ai-agents-extending-agents-with-learning-3-1",
          "prompt": "Which of the following is a common approach for enabling an agent to learn from experience?",
          "expected_answer": "reinforcement learning",
          "rubric": [
            "Select correct learning paradigm"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "rule‑based tuning",
            "reinforcement learning",
            "static scripting",
            "hard‑coded responses"
          ]
        }
      ]
    }
  ]
};
