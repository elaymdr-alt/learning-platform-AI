import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "prompt-engineering-foundations-draft",
  "domain_slug": "prompt-engineering",
  "title": "Introduction to Prompt Engineering",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_prompt-engineering-foundations-draft",
    "title": "Prompt Engineering foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/prompt-engineering-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_prompt-engineering-what-is-a-prompt",
      "title": "What Is a Prompt?",
      "objective": "Explain what a prompt is and why it matters in AI interactions.",
      "skill_ids": [
        "skl_prompt-engineering-what-is-a-prompt"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 20,
      "exit_criteria": "Create a simple prompt that asks for a short answer.",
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
      "unit_id": "unt_prompt-engineering-basic-prompt-structures",
      "title": "Basic Prompt Structures",
      "objective": "Identify and use common prompt structures like instructions, context, and questions.",
      "skill_ids": [
        "skl_prompt-engineering-basic-prompt-structures"
      ],
      "prerequisite_unit_ids": [
        "unt_prompt-engineering-what-is-a-prompt"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 25,
      "exit_criteria": "Write a prompt using an instruction, context, and a question.",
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
      "unit_id": "unt_prompt-engineering-refining-prompts-for-clarity",
      "title": "Refining Prompts for Clarity",
      "objective": "Apply techniques to make prompts clearer and more specific.",
      "skill_ids": [
        "skl_prompt-engineering-refining-prompts-for-clarity"
      ],
      "prerequisite_unit_ids": [
        "unt_prompt-engineering-basic-prompt-structures"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Rewrite a vague prompt to be clear and specific.",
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
      "unit_id": "unt_prompt-engineering-adding-context-and-examples",
      "title": "Adding Context and Examples",
      "objective": "Incorporate context and examples into prompts to improve AI responses.",
      "skill_ids": [
        "skl_prompt-engineering-adding-context-and-examples"
      ],
      "prerequisite_unit_ids": [
        "unt_prompt-engineering-refining-prompts-for-clarity"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Create a prompt that includes background context and illustrative examples.",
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
      "unit_id": "unt_prompt-engineering-advanced-prompt-engineering-strategies",
      "title": "Advanced Prompt Engineering Strategies",
      "objective": "Combine multiple strategies to craft sophisticated prompts for complex tasks.",
      "skill_ids": [
        "skl_prompt-engineering-advanced-prompt-engineering-strategies"
      ],
      "prerequisite_unit_ids": [
        "unt_prompt-engineering-adding-context-and-examples"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Design a multi-step prompt that handles a complex request with multiple constraints.",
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
      "skill_id": "skl_prompt-engineering-what-is-a-prompt",
      "label": "What Is a Prompt?",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "A prompt is the text you give an AI model to guide its response. It tells the model what you want, how you want it, and any rules to follow. Good prompts are clear, specific, and include context when needed, which helps the AI generate accurate and useful answers. Without a prompt, an AI has no direction and may produce irrelevant or generic output. Understanding prompts is the first step to effectively communicating with AI systems and achieving desired results.",
      "worked_example": "Prompt: 'Translate this English sentence into Spanish: Hello, how are you?' → AI returns: 'Hola, ¿cómo estás?'",
      "misconception_hint": "A prompt is not the answer; it’s the instruction you give the AI.",
      "key_points": [
        "Defines AI instruction",
        "Guides model behavior",
        "Sets context and format",
        "Improves output accuracy"
      ],
      "questions": [
        {
          "question_id": "qst_prompt-engineering-what-is-a-prompt-1",
          "version_id": "qvr_prompt-engineering-what-is-a-prompt-1-1",
          "prompt": "What is the primary purpose of a prompt in AI interactions?",
          "expected_answer": "Guides AI output",
          "rubric": [
            "States purpose",
            "Uses key term"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_prompt-engineering-what-is-a-prompt-2",
          "version_id": "qvr_prompt-engineering-what-is-a-prompt-2-1",
          "prompt": "Why is clarity important in a prompt?",
          "expected_answer": "Ensures accurate AI response",
          "rubric": [
            "Explains clarity role",
            "Mentions accuracy"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_prompt-engineering-what-is-a-prompt-3",
          "version_id": "qvr_prompt-engineering-what-is-a-prompt-3-1",
          "prompt": "Which of the following best describes a prompt?",
          "expected_answer": "Instruction for AI model",
          "rubric": [
            "Selects correct definition",
            "Rejects incorrect options"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Result from AI",
            "Instruction for AI model",
            "Random text input",
            "User's feedback"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_prompt-engineering-basic-prompt-structures",
      "label": "Basic Prompt Structures",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "In this unit you will learn the three basic building blocks that make a prompt clear for an AI. A prompt usually contains a context that gives background information, an instruction that tells the model what action to perform, and a question that asks for a specific piece of information or a particular format. By arranging these elements in a logical order, you can guide the model to produce accurate, relevant, and well‑structured responses. Mastering these structures is the first step toward more advanced prompt engineering techniques.",
      "worked_example": "Prompt: Context: You are a travel agent. Instruction: Suggest a weekend itinerary for a first‑time visitor to Paris. Question: What are three must‑see attractions and a sample dinner restaurant?",
      "misconception_hint": "Leaving out the context often results in vague or off‑topic answers, so always include relevant background information in your prompt.",
      "key_points": [
        "Identify context, instruction, question",
        "Combine them in a logical order",
        "Use clear language for each part",
        "Test prompts for clarity"
      ],
      "questions": [
        {
          "question_id": "qst_prompt-engineering-basic-prompt-structures-1",
          "version_id": "qvr_prompt-engineering-basic-prompt-structures-1-1",
          "prompt": "What are the three main components of a basic prompt structure?",
          "expected_answer": "Context, instruction, and question",
          "rubric": [
            "List all three components",
            "Ensure correct spelling"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_prompt-engineering-basic-prompt-structures-2",
          "version_id": "qvr_prompt-engineering-basic-prompt-structures-2-1",
          "prompt": "Which component of a prompt tells the model what action to perform?",
          "expected_answer": "Instruction",
          "rubric": [
            "Identify the instruction component",
            "Answer with the correct term"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_prompt-engineering-basic-prompt-structures-3",
          "version_id": "qvr_prompt-engineering-basic-prompt-structures-3-1",
          "prompt": "Which of the following is NOT a typical component of a basic prompt structure?",
          "expected_answer": "Date",
          "rubric": [
            "Select the non‑component",
            "Check that the answer matches the correct option"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Context",
            "Instruction",
            "Date",
            "Question"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_prompt-engineering-refining-prompts-for-clarity",
      "label": "Refine Prompts for Clarity",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "When a prompt is unclear, the model may produce irrelevant or incorrect results. To improve clarity, break the request into simple steps, state the desired format, and limit the scope. Use precise verbs, define any terms, and add constraints like length or style. Including examples shows the model exactly what output you expect. By refining prompts, you reduce ambiguity, save time, and get more reliable responses that match your needs.",
      "worked_example": "Original: Explain the study. Refined: Explain the study in 150 words, highlight the methodology, list the main steps, note any limitations, and present the answer as bullet points.",
      "misconception_hint": "A common mistake is assuming that longer prompts are always clearer; focus on precision instead.",
      "key_points": [
        "State desired format",
        "Define scope and constraints",
        "Use precise language",
        "Add examples for clarity"
      ],
      "questions": [
        {
          "question_id": "qst_prompt-engineering-refining-prompts-for-clarity-2",
          "version_id": "qvr_prompt-engineering-refining-prompts-for-clarity-2-1",
          "prompt": "How can you reduce vague language in a prompt?",
          "expected_answer": "Replace vague words with specific details",
          "rubric": [
            "Assesses ability to refine language",
            "Identifies specificity techniques"
          ],
          "difficulty": 0.7,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_prompt-engineering-refining-prompts-for-clarity-3",
          "version_id": "qvr_prompt-engineering-refining-prompts-for-clarity-3-1",
          "prompt": "Which of the following is a best practice for refining prompts?",
          "expected_answer": "Include concrete examples",
          "rubric": [
            "Checks knowledge of best practices",
            "Ensures selection of clear examples"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Use open-ended questions",
            "Write in passive voice",
            "Avoid constraints",
            "Include concrete examples"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_prompt-engineering-adding-context-and-examples",
      "label": "Context and Examples",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "When you give a prompt, adding context helps the AI understand the situation, audience, and any constraints. By providing a brief background or scenario, you set clear expectations. Including concrete examples shows the AI the exact format, style, or reasoning you want, reducing ambiguity. This combination guides the model to produce more relevant, accurate, and useful responses, saving time and avoiding misinterpretations.",
      "worked_example": "Prompt: Explain how to brew coffee. Context: You are writing a blog post for beginners. Example: \"Heat water to 195°F, pour over grounds, stir, and wait 3 minutes.\" AI response: \"First, heat the water to about 195°F. Then, pour it evenly over the coffee grounds, stir gently, and let it steep for roughly three minutes before filtering.\"",
      "misconception_hint": "A common mistake is to omit the context, which can lead to vague or irrelevant responses.",
      "key_points": [
        "Provide clear background",
        "Include concrete examples",
        "Specify format expectations",
        "Use relevant analogies"
      ],
      "questions": [
        {
          "question_id": "qst_prompt-engineering-adding-context-and-examples-1",
          "version_id": "qvr_prompt-engineering-adding-context-and-examples-1-1",
          "prompt": "Why is it helpful to include context in a prompt?",
          "expected_answer": "Clarifies topic and expectations",
          "rubric": [
            "Identifies purpose of context",
            "Explains benefit"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_prompt-engineering-adding-context-and-examples-2",
          "version_id": "qvr_prompt-engineering-adding-context-and-examples-2-1",
          "prompt": "Give an example of how an example can improve a prompt.",
          "expected_answer": "Shows desired format",
          "rubric": [
            "Provides example benefit",
            "Mentions format guidance"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_prompt-engineering-adding-context-and-examples-3",
          "version_id": "qvr_prompt-engineering-adding-context-and-examples-3-1",
          "prompt": "Which of the following is the best way to add context to a prompt?",
          "expected_answer": "Add a background sentence",
          "rubric": [
            "Selects correct method",
            "Rejects irrelevant options"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Add a background sentence",
            "Remove all extra words",
            "Use only emojis",
            "Focus only on the question"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_prompt-engineering-advanced-prompt-engineering-strategies",
      "label": "Advanced Prompt Strategies",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Advanced Prompt Engineering combines several basic techniques to create prompts that handle complex tasks. You start by defining a clear role for the model, then add step‑by‑step reasoning such as chain‑of‑thought, and include constraints like format or length. Providing concrete examples and specifying the desired output structure further guide the model. Finally, you iterate, testing the prompt and refining instructions based on feedback. This layered approach yields prompts that are precise, contextual, and capable of producing high‑quality results.",
      "worked_example": "Act as a senior Python developer. Write a function that takes a list of integers and returns a new list sorted in descending order. Use chain‑of‑thought reasoning to explain each step. Include an example input and expected output. Format the response as a code block with comments. Ensure the function handles empty lists gracefully.",
      "misconception_hint": "A common mistake is to overload the prompt with too many instructions, which can confuse the model.",
      "key_points": [
        "Combine multiple techniques",
        "Use chain‑of‑thought reasoning",
        "Specify role and constraints",
        "Iterate and refine"
      ],
      "questions": [
        {
          "question_id": "qst_prompt-engineering-advanced-prompt-engineering-strategies-1",
          "version_id": "qvr_prompt-engineering-advanced-prompt-engineering-strategies-1-1",
          "prompt": "Which technique explicitly guides the model through step‑by‑step reasoning?",
          "expected_answer": "Chain of thought",
          "rubric": [
            "Identify the named technique",
            "Recall definition"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_prompt-engineering-advanced-prompt-engineering-strategies-2",
          "version_id": "qvr_prompt-engineering-advanced-prompt-engineering-strategies-2-1",
          "prompt": "In a prompt that asks for code, what two elements should you include to improve correctness?",
          "expected_answer": "Input examples and output format",
          "rubric": [
            "Specify examples",
            "Specify format"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_prompt-engineering-advanced-prompt-engineering-strategies-3",
          "version_id": "qvr_prompt-engineering-advanced-prompt-engineering-strategies-3-1",
          "prompt": "Which of the following is NOT a recommended practice when crafting advanced prompts?",
          "expected_answer": "Using overly vague language",
          "rubric": [
            "Identify non‑recommended practice",
            "Select the incorrect option"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Providing clear role instructions",
            "Using overly vague language",
            "Including specific constraints",
            "Adding example inputs and outputs"
          ]
        }
      ]
    }
  ]
};
