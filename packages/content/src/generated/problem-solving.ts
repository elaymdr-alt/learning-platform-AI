import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "problem-solving-foundations-draft",
  "domain_slug": "problem-solving",
  "title": "Introduction to Problem Solving for Adults",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_problem-solving-foundations-draft",
    "title": "Problem Solving foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/problem-solving-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_problem-solving-understanding-problems",
      "title": "Understanding the Problem",
      "objective": "Identify and clarify the core elements of a problem statement.",
      "skill_ids": [
        "skl_problem-solving-understanding-problems"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 20,
      "exit_criteria": "You can break down a real‑world scenario into its key components and restate the problem in clear terms.",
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
      "unit_id": "unt_problem-solving-breaking-down-problems",
      "title": "Decomposing Problems",
      "objective": "Divide a complex problem into smaller, manageable parts.",
      "skill_ids": [
        "skl_problem-solving-breaking-down-problems"
      ],
      "prerequisite_unit_ids": [
        "unt_problem-solving-understanding-problems"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "You can create a step‑by‑step breakdown of a multi‑step challenge and list each sub‑task.",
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
      "unit_id": "unt_problem-solving-generating-solutions",
      "title": "Generating Possible Solutions",
      "objective": "Brainstorm multiple approaches to address a given problem.",
      "skill_ids": [
        "skl_problem-solving-generating-solutions"
      ],
      "prerequisite_unit_ids": [
        "unt_problem-solving-breaking-down-problems"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 25,
      "exit_criteria": "You can produce at least three distinct solution ideas for a simple problem and evaluate their feasibility.",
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
      "unit_id": "unt_problem-solving-evaluating-and-selecting",
      "title": "Evaluating and Selecting Solutions",
      "objective": "Assess solution options based on criteria and choose the best one.",
      "skill_ids": [
        "skl_problem-solving-evaluating-and-selecting"
      ],
      "prerequisite_unit_ids": [
        "unt_problem-solving-generating-solutions"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "You can compare at least three solutions using defined criteria and justify your final choice.",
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
      "unit_id": "unt_problem-solving-implementing-and-reflecting",
      "title": "Implementing and Reflecting on Solutions",
      "objective": "Apply a chosen solution and review its effectiveness.",
      "skill_ids": [
        "skl_problem-solving-implementing-and-reflecting"
      ],
      "prerequisite_unit_ids": [
        "unt_problem-solving-evaluating-and-selecting"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "You can execute a plan, monitor results, and reflect on outcomes to improve future problem‑solving.",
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
      "skill_id": "skl_problem-solving-understanding-problems",
      "label": "Understanding the Problem",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Understanding the problem means breaking it down into its essential parts. First, identify the desired outcome or goal—what you want to achieve. Next, describe the current situation or the gap that exists. Then list any constraints, such as resources, time, or rules, and define success criteria that will tell you when the problem is solved. Finally, clarify the scope to avoid wandering off track. By clearly stating these core elements, you set a solid foundation for finding effective solutions.",
      "worked_example": "Problem: The library is open 9‑5, but customers complain about long waits. Core elements: Goal – reduce average wait time; Current situation – customers experience long waits; Constraints – limited staff and opening hours; Success criteria – average wait under 5 minutes.",
      "misconception_hint": "A common mistake is to jump straight to solutions without first clarifying what exactly needs to be achieved.",
      "key_points": [
        "Identify the goal",
        "Note the current situation",
        "List constraints and criteria",
        "Clarify scope and boundaries"
      ],
      "questions": [
        {
          "question_id": "qst_problem-solving-understanding-problems-1",
          "version_id": "qvr_problem-solving-understanding-problems-1-1",
          "prompt": "What is the primary goal in the problem statement?",
          "expected_answer": "Reduce wait time",
          "rubric": [
            "Identifies goal",
            "Relevant to problem"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_problem-solving-understanding-problems-2",
          "version_id": "qvr_problem-solving-understanding-problems-2-1",
          "prompt": "Which element describes the current state of the situation?",
          "expected_answer": "Long waits",
          "rubric": [
            "Identifies current state",
            "Correct element"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_problem-solving-understanding-problems-3",
          "version_id": "qvr_problem-solving-understanding-problems-3-1",
          "prompt": "Which of the following is NOT a core element of a problem statement?",
          "expected_answer": "Solution",
          "rubric": [
            "Recognizes non‑core element",
            "Selects correct option"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Goal",
            "Solution",
            "Constraints",
            "Current state"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_problem-solving-breaking-down-problems",
      "label": "Break Down Problems",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "When a problem feels overwhelming, the first thing to do is split it into smaller pieces. By breaking it down, you can focus on one part at a time, see how the pieces connect, and manage the work more easily. Think of it like assembling furniture—you wouldn’t try to follow the whole instruction sheet at once; you follow each step separately. Decomposition helps you identify what needs to be done, estimate effort, and keep track of progress without getting lost.",
      "worked_example": "Problem: Plan a weekend hiking trip.\\n1. Identify the main goal – a safe, enjoyable hike.\\n2. Choose location, check weather, and set a budget.\\n3. List activities – route planning, gear packing, meals, transportation.\\n4. Prioritize tasks – reserve parking, buy supplies, inform friends.\\n5. Create a timeline with deadlines for each sub‑task.\\nEach step is manageable and the overall plan stays organized.",
      "misconception_hint": "Remember, decomposition means splitting the problem into smaller parts, not just listing unrelated items.",
      "key_points": [
        "Identify sub‑tasks",
        "Prioritize parts",
        "Use hierarchical structure",
        "Check completeness"
      ],
      "questions": [
        {
          "question_id": "qst_problem-solving-breaking-down-problems-1",
          "version_id": "qvr_problem-solving-breaking-down-problems-1-1",
          "prompt": "What is the first step in decomposing a problem?",
          "expected_answer": "Identify main goal",
          "rubric": [
            "Recognizes primary objective",
            "Clear articulation"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_problem-solving-breaking-down-problems-2",
          "version_id": "qvr_problem-solving-breaking-down-problems-2-1",
          "prompt": "Name two benefits of breaking a problem into smaller parts.",
          "expected_answer": "Simpler planning, easier tracking",
          "rubric": [
            "Shows advantages",
            "Mentions two benefits"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_problem-solving-breaking-down-problems-3",
          "version_id": "qvr_problem-solving-breaking-down-problems-3-1",
          "prompt": "Which of the following is NOT a recommended step when decomposing a problem?",
          "expected_answer": "Ignore sub‑tasks",
          "rubric": [
            "Recognizes incorrect step",
            "Explains why it's wrong"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "List sub‑problems",
            "Prioritize tasks",
            "Ignore sub‑tasks",
            "Create timeline"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_problem-solving-generating-solutions",
      "label": "Generate Solutions",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Generating possible solutions is the creative phase of problem solving where you explore many ways to address an issue. Start by gathering your thoughts in a free‑form brainstorm, allowing any idea—no matter how wild—to be recorded. Use structured techniques such as SCAMPER, mind‑mapping, or the “five whys” to expand your perspective. Encourage divergent thinking, combine related ideas, and keep a list of all options before narrowing down. This approach helps ensure you don’t miss viable alternatives and builds confidence that the final choice is well‑considered.",
      "worked_example": "Problem: The office printer repeatedly jams. Solution steps: 1) Open the printer and remove any stuck paper carefully. 2) Check the paper tray for misaligned or torn sheets. 3) Clean the rollers with a damp cloth. 4) Reset the printer by turning it off and on again. 5) If jams continue, inspect the feed path for foreign objects or schedule a technician visit.",
      "misconception_hint": "Remember to explore multiple options before deciding on a single solution.",
      "key_points": [
        "Brainstorm freely",
        "Use techniques (SCAMPER, mind map)",
        "Combine ideas",
        "Document all options"
      ],
      "questions": [
        {
          "question_id": "qst_problem-solving-generating-solutions-1",
          "version_id": "qvr_problem-solving-generating-solutions-1-1",
          "prompt": "What is the first step in generating possible solutions?",
          "expected_answer": "List all ideas without judgment",
          "rubric": [
            "Identifies brainstorming step",
            "Mentions non‑judgment"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_problem-solving-generating-solutions-2",
          "version_id": "qvr_problem-solving-generating-solutions-2-1",
          "prompt": "Name a technique that helps you think of new uses for an object.",
          "expected_answer": "SCAMPER",
          "rubric": [
            "Names a brainstorming method",
            "Provides correct acronym"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_problem-solving-generating-solutions-3",
          "version_id": "qvr_problem-solving-generating-solutions-3-1",
          "prompt": "Which of the following is NOT a recommended step when evaluating solutions?",
          "expected_answer": "Ignore consequences",
          "rubric": [
            "Identifies non‑recommended step",
            "Explains why ignoring consequences is wrong"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Check feasibility",
            "Consider cost",
            "Test impact",
            "Ignore consequences"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_problem-solving-evaluating-and-selecting",
      "label": "Evaluating and Selecting Solutions",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "When you have several possible solutions, you need a simple way to decide which one works best. First, list the criteria that matter—like cost, time, safety, or ease of use. Then, score each option against those criteria, using numbers or symbols to show how well it meets them. After comparing the scores, look for patterns and trade‑offs. Finally, pick the solution that best matches your priorities, keeping in mind any limits such as budget or resources. This systematic approach reduces guesswork and helps you choose confidently.",
      "worked_example": "A bakery needs a new oven. Options: (A) Gas oven $500, (B) Electric oven $800. Criteria: cost, baking speed, energy efficiency. Scores: A cheap but slower, B faster and efficient. Choose B.",
      "misconception_hint": "Don’t pick the cheapest option without checking if it meets all your important criteria first.",
      "key_points": [
        "Define clear criteria",
        "Score each option",
        "Compare and weigh trade‑offs",
        "Select best fit"
      ],
      "questions": [
        {
          "question_id": "qst_problem-solving-evaluating-and-selecting-1",
          "version_id": "qvr_problem-solving-evaluating-and-selecting-1-1",
          "prompt": "What is the first step in evaluating solutions?",
          "expected_answer": "Define criteria",
          "rubric": [
            "Identify evaluation criteria",
            "Match answer to criteria"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_problem-solving-evaluating-and-selecting-2",
          "version_id": "qvr_problem-solving-evaluating-and-selecting-2-1",
          "prompt": "Why is it important to consider multiple criteria when selecting a solution?",
          "expected_answer": "To balance trade‑offs",
          "rubric": [
            "Explain trade‑off consideration",
            "Show awareness of criteria"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_problem-solving-evaluating-and-selecting-3",
          "version_id": "qvr_problem-solving-evaluating-and-selecting-3-1",
          "prompt": "Which of the following is NOT a typical evaluation criterion for solutions?",
          "expected_answer": "Color",
          "rubric": [
            "Identify non‑relevant factor",
            "Select correct option"
          ],
          "difficulty": 0.2,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Color",
            "Speed",
            "Cost",
            "Reliability"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_problem-solving-implementing-and-reflecting",
      "label": "Implement & Reflect on Solutions",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "After you choose a solution, putting it into action is only the start. You need to follow a clear plan, assign tasks, set timelines, and monitor progress. While the solution runs, collect data or feedback to see if it meets the goals. Afterward, compare the outcomes with your expectations, note what worked well and what didn’t, and document these insights. This reflection helps you improve future problem‑solving cycles and avoid repeating mistakes.",
      "worked_example": "Example: A community center notices its meeting rooms are often overcrowded. The team decides to rearrange furniture to create two smaller spaces. They move half the chairs, add partitions, and label the new areas. After one month they survey users; satisfaction rises from 3 to 4 out of 5. The group notes the simple layout change solved the issue and plans to apply the same method for the library.",
      "misconception_hint": "A frequent error is to stop checking after implementation; always keep measuring and be ready to adjust your approach.",
      "key_points": [
        "Plan implementation steps",
        "Gather feedback during rollout",
        "Document outcomes and lessons",
        "Iterate and refine based on results"
      ],
      "questions": [
        {
          "question_id": "qst_problem-solving-implementing-and-reflecting-1",
          "version_id": "qvr_problem-solving-implementing-and-reflecting-1-1",
          "prompt": "What should you do continuously while a solution is being implemented?",
          "expected_answer": "monitor progress",
          "rubric": [
            "checks ongoing oversight",
            "applies implementation step"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_problem-solving-implementing-and-reflecting-2",
          "version_id": "qvr_problem-solving-implementing-and-reflecting-2-1",
          "prompt": "Why is it important to reflect after a solution is implemented?",
          "expected_answer": "identify improvements",
          "rubric": [
            "recognizes reflection purpose",
            "applies learning cycle"
          ],
          "difficulty": 0.7,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_problem-solving-implementing-and-reflecting-3",
          "version_id": "qvr_problem-solving-implementing-and-reflecting-3-1",
          "prompt": "Which of the following is a key step in the reflection phase?",
          "expected_answer": "Gather feedback",
          "rubric": [
            "selects correct reflection step",
            "understands feedback role"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Ignore data",
            "Gather feedback",
            "Skip evaluation",
            "Avoid documentation"
          ]
        }
      ]
    }
  ]
};
