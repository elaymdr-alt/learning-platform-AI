import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "critical-thinking-foundations-draft",
  "domain_slug": "critical-thinking",
  "title": "Critical Thinking for Beginners",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_critical-thinking-foundations-draft",
    "title": "Critical Thinking foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/critical-thinking-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_critical-thinking-intro-to-critical-thinking",
      "title": "What Is Critical Thinking?",
      "objective": "Recognize the definition and importance of critical thinking in everyday life.",
      "skill_ids": [
        "skl_critical-thinking-intro-to-critical-thinking"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 20,
      "exit_criteria": "Explain in your own words what critical thinking means and why it matters.",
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
      "unit_id": "unt_critical-thinking-understanding-bias",
      "title": "Identifying Personal Bias",
      "objective": "Detect common cognitive biases that influence our judgments.",
      "skill_ids": [
        "skl_critical-thinking-understanding-bias"
      ],
      "prerequisite_unit_ids": [
        "unt_critical-thinking-intro-to-critical-thinking"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 25,
      "exit_criteria": "List at least three personal biases you may hold and describe how they affect your thinking.",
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
      "unit_id": "unt_critical-thinking-evaluating-arguments",
      "title": "Evaluating Arguments and Evidence",
      "objective": "Assess the strength of arguments by examining premises and evidence.",
      "skill_ids": [
        "skl_critical-thinking-evaluating-arguments"
      ],
      "prerequisite_unit_ids": [
        "unt_critical-thinking-understanding-bias"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Critically evaluate a short news article, identifying its main claim, supporting evidence, and any logical flaws.",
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
      "unit_id": "unt_critical-thinking-logical-fallacies",
      "title": "Recognizing Logical Fallacies",
      "objective": "Identify typical logical fallacies used in persuasive communication.",
      "skill_ids": [
        "skl_critical-thinking-logical-fallacies"
      ],
      "prerequisite_unit_ids": [
        "unt_critical-thinking-evaluating-arguments"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Spot and name at least five fallacies in a given debate excerpt and explain why each is flawed.",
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
      "unit_id": "unt_critical-thinking-problem-solving-decision-making",
      "title": "Applying Critical Thinking to Problem Solving",
      "objective": "Use structured critical thinking steps to solve real‑world problems.",
      "skill_ids": [
        "skl_critical-thinking-problem-solving-decision-making"
      ],
      "prerequisite_unit_ids": [
        "unt_critical-thinking-logical-fallacies"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Complete a step‑by‑step analysis of a personal or community issue, reaching a well‑justified decision.",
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
      "skill_id": "skl_critical-thinking-intro-to-critical-thinking",
      "label": "Critical Thinking Overview",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Critical thinking is the ability to carefully analyze information, arguments, or situations before forming a judgment. It involves asking questions, examining evidence, recognizing personal biases, and evaluating the logic of claims. In everyday life, this skill helps you make better decisions, avoid misinformation, and solve problems more effectively. By thinking critically, you become more independent in your thought process and less likely to be swayed by emotions or persuasive tactics. Developing critical thinking improves both personal and professional outcomes.",
      "worked_example": "When deciding which phone to buy, you list features, compare pros and cons, check reviews, and choose the option that best fits your needs.",
      "misconception_hint": "You might think critical thinking is just being skeptical, but it also involves open‑minded analysis.",
      "key_points": [
        "Definition of critical thinking",
        "Everyday relevance",
        "Benefits of questioning",
        "Steps to improve"
      ],
      "questions": [
        {
          "question_id": "qst_critical-thinking-intro-to-critical-thinking-1",
          "version_id": "qvr_critical-thinking-intro-to-critical-thinking-1-1",
          "prompt": "What is the primary goal of critical thinking?",
          "expected_answer": "To analyze and evaluate information",
          "rubric": [
            "Identifies purpose",
            "Provides clear definition"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_critical-thinking-intro-to-critical-thinking-2",
          "version_id": "qvr_critical-thinking-intro-to-critical-thinking-2-1",
          "prompt": "Name one everyday situation where critical thinking is useful.",
          "expected_answer": "Planning your morning routine",
          "rubric": [
            "Gives example",
            "Shows relevance"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_critical-thinking-intro-to-critical-thinking-3",
          "version_id": "qvr_critical-thinking-intro-to-critical-thinking-3-1",
          "prompt": "Which of the following best describes critical thinking?",
          "expected_answer": "Questioning and evaluating information",
          "rubric": [
            "Selects correct definition",
            "Rejects misconceptions"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Accepting information without doubt",
            "Questioning and evaluating information",
            "Memorizing facts quickly",
            "Following opinions blindly"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_critical-thinking-understanding-bias",
      "label": "Identifying Personal Bias",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Personal bias refers to the automatic tendencies that shape how we gather, interpret, and remember information. These mental shortcuts, or heuristics, help us process data quickly but can lead to systematic errors in judgment. Common biases include confirmation bias, where we favor evidence that supports existing beliefs, and availability bias, where recent or vivid examples dominate our thinking. Recognizing these patterns is the first step toward more objective decision‑making and clearer reasoning.",
      "worked_example": "You notice that whenever you read an article about a new diet, you immediately start buying the products advertised. This is an example of availability bias. You catch the pattern, then deliberately look for peer‑reviewed studies on the diet before deciding whether to try it.",
      "misconception_hint": "Bias isn’t a flaw in intelligence; it’s a natural mental shortcut that affects everyone, even the most careful thinkers.",
      "key_points": [
        "Know common bias types",
        "Practice self‑reflection",
        "See impact on decisions",
        "Use strategies to counter bias"
      ],
      "questions": [
        {
          "question_id": "qst_critical-thinking-understanding-bias-1",
          "version_id": "qvr_critical-thinking-understanding-bias-1-1",
          "prompt": "What is confirmation bias?",
          "expected_answer": "seek confirming info",
          "rubric": [
            "identifies bias",
            "describes behavior"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_critical-thinking-understanding-bias-2",
          "version_id": "qvr_critical-thinking-understanding-bias-2-1",
          "prompt": "Name one technique to reduce personal bias.",
          "expected_answer": "consider opposing views",
          "rubric": [
            "suggests method",
            "explains rationale"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_critical-thinking-understanding-bias-3",
          "version_id": "qvr_critical-thinking-understanding-bias-3-1",
          "prompt": "Which of the following is an example of anchoring bias?",
          "expected_answer": "relying on first info",
          "rubric": [
            "identifies anchoring bias",
            "selects correct option"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "preferring familiar options",
            "ignoring contradictory evidence",
            "relying on first info",
            "favoring people from same group"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_critical-thinking-evaluating-arguments",
      "label": "Evaluating Arguments",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Evaluating arguments means looking closely at the reasons (premises) and the evidence used to support a claim. First, verify that each premise is factually true and not based on assumptions. Next, check that the evidence is relevant to the claim and reliable. Then, examine the logical connection between premises and conclusion to ensure no gaps or leaps. Finally, consider alternative explanations or counterexamples that might weaken the argument. This systematic approach helps you judge whether an argument is strong or weak.",
      "worked_example": "Example: Argument: All mammals lay eggs. Whales are mammals. Therefore whales lay eggs. Evaluation: The first premise is false (most mammals do not lay eggs). Because a premise is false, the argument is weak, even though the structure is valid.",
      "misconception_hint": "If you think an argument is strong just because it sounds logical, remember that false premises can still make it weak.",
      "key_points": [
        "Check premise truth",
        "Assess evidence relevance",
        "Identify logical connection",
        "Consider alternative explanations"
      ],
      "questions": [
        {
          "question_id": "qst_critical-thinking-evaluating-arguments-1",
          "version_id": "qvr_critical-thinking-evaluating-arguments-1-1",
          "prompt": "What is the first step in evaluating an argument?",
          "expected_answer": "Check premises",
          "rubric": [
            "Identify premises",
            "Assess truth"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_critical-thinking-evaluating-arguments-2",
          "version_id": "qvr_critical-thinking-evaluating-arguments-2-1",
          "prompt": "Why is relevance important for evidence?",
          "expected_answer": "It must support claim",
          "rubric": [
            "Evidence relevance",
            "Link to claim"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_critical-thinking-evaluating-arguments-3",
          "version_id": "qvr_critical-thinking-evaluating-arguments-3-1",
          "prompt": "Which of the following is a strong indicator of a weak argument?",
          "expected_answer": "Premises are false or irrelevant",
          "rubric": [
            "Identify weak premise",
            "Check relevance"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Premises are true and relevant",
            "Conclusion is stated clearly",
            "Argument uses emotional language",
            "Premises are false or irrelevant"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_critical-thinking-logical-fallacies",
      "label": "Recognizing Logical Fallacies",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Recognizing logical fallacies helps you spot when arguments rely on tricks rather than solid reasoning. A fallacy is an error in thinking that makes a claim less convincing. Common types include attacking a person (ad hominem), appealing to popularity, distorting an opponent’s view (straw man), and assuming something is true because it’s familiar (appeal to tradition). By learning to name these patterns, you can evaluate information more objectively and avoid being misled by persuasive but flawed reasoning.",
      "worked_example": "In a debate, someone says: \"You can't trust the scientist's research on climate change because she drives a gas‑guzzling car.\" This is an ad hominem fallacy because it attacks the person rather than addressing the argument.",
      "misconception_hint": "You might think it's just an insult, but the key is that it attacks the person, not the argument.",
      "key_points": [
        "Identify error in reasoning",
        "Name common fallacy types",
        "Distinguish relevance of evidence",
        "Avoid being misled"
      ],
      "questions": [
        {
          "question_id": "qst_critical-thinking-logical-fallacies-1",
          "version_id": "qvr_critical-thinking-logical-fallacies-1-1",
          "prompt": "What is the name of the fallacy that attacks a person's character instead of addressing their argument?",
          "expected_answer": "Ad hominem",
          "rubric": [
            "Names the fallacy",
            "Explains its focus"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_critical-thinking-logical-fallacies-2",
          "version_id": "qvr_critical-thinking-logical-fallacies-2-1",
          "prompt": "Which fallacy occurs when someone argues that a claim must be true because most people believe it?",
          "expected_answer": "Appeal to popularity",
          "rubric": [
            "Identifies the fallacy",
            "Describes the reasoning error"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        }
      ]
    },
    {
      "skill_id": "skl_critical-thinking-problem-solving-decision-making",
      "label": "Problem Solving Steps",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Applying critical thinking to problem solving means using a clear, step‑by‑step method to turn a messy situation into a manageable plan. First, you state the problem in simple terms so everyone knows what you’re tackling. Next, you collect facts, data, and opinions that relate to the issue. Then you brainstorm several possible solutions, looking for pros and cons of each. After that, you weigh the options against your goals and evidence, pick the best one, and act. Finally, you review the results and adjust if needed. This structured approach helps you avoid jumping to conclusions and makes real‑world problems easier to solve.",
      "worked_example": "You notice your phone dies quickly. 1) Define problem: battery drains fast. 2) Gather info: check usage, age, charging habits. 3) Generate solutions: replace battery, lower brightness, close background apps. 4) Evaluate: battery replacement is most effective. 5) Choose and act: replace battery. 6) Review: phone now lasts all day.",
      "misconception_hint": "Assuming a single cause without checking evidence is a common mistake.",
      "key_points": [
        "Define the problem clearly",
        "Gather relevant evidence",
        "Generate multiple solutions",
        "Evaluate and select the best option"
      ],
      "questions": [
        {
          "question_id": "qst_critical-thinking-problem-solving-decision-making-1",
          "version_id": "qvr_critical-thinking-problem-solving-decision-making-1-1",
          "prompt": "What is the first step in the critical thinking problem‑solving process?",
          "expected_answer": "Define problem",
          "rubric": [
            "Identify first step",
            "State step clearly"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_critical-thinking-problem-solving-decision-making-2",
          "version_id": "qvr_critical-thinking-problem-solving-decision-making-2-1",
          "prompt": "Why should you gather evidence before choosing a solution?",
          "expected_answer": "To check facts",
          "rubric": [
            "Explain need for evidence",
            "Reference fact‑checking"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_critical-thinking-problem-solving-decision-making-3",
          "version_id": "qvr_critical-thinking-problem-solving-decision-making-3-1",
          "prompt": "Which step comes first when applying critical thinking to a problem?",
          "expected_answer": "Define problem",
          "rubric": [
            "Select correct first step",
            "Justify choice"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Define problem",
            "Gather evidence",
            "Generate solutions",
            "Evaluate outcomes"
          ]
        }
      ]
    }
  ]
};
