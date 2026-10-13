import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "llm-foundations-draft",
  "domain_slug": "llm",
  "title": "Introductory Course to LLMs",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_llm-foundations-draft",
    "title": "Llm foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/llm-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_llm-introduction-to-llms",
      "title": "What Are Large Language Models?",
      "objective": "Understand the basic concepts and terminology of large language models.",
      "skill_ids": [
        "skl_llm-introduction-to-llms"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Explain what an LLM is, its core components, and its typical applications.",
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
      "unit_id": "unt_llm-how-llms-process-text",
      "title": "How LLMs Process and Generate Text",
      "objective": "Learn the step‑by‑step process of text generation in LLMs.",
      "skill_ids": [
        "skl_llm-how-llms-process-text"
      ],
      "prerequisite_unit_ids": [
        "unt_llm-introduction-to-llms"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "Describe the tokenization, attention, and decoding stages used by an LLM.",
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
      "unit_id": "unt_llm-prompt-engineering-fundamentals",
      "title": "Fundamentals of Prompt Engineering",
      "objective": "Create simple, effective prompts to guide LLM responses.",
      "skill_ids": [
        "skl_llm-prompt-engineering-fundamentals"
      ],
      "prerequisite_unit_ids": [
        "unt_llm-how-llms-process-text"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Write clear prompts that elicit accurate and relevant information from an LLM.",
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
      "unit_id": "unt_llm-evaluating-and-refining-output",
      "title": "Evaluating and Refining LLM Output",
      "objective": "Assess the quality of LLM responses and apply basic refinement techniques.",
      "skill_ids": [
        "skl_llm-evaluating-and-refining-output"
      ],
      "prerequisite_unit_ids": [
        "unt_llm-prompt-engineering-fundamentals"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Identify common errors in LLM output and apply strategies to improve accuracy.",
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
      "unit_id": "unt_llm-building-a-simple-llm-application",
      "title": "Building a Simple LLM Application",
      "objective": "Develop a basic application that uses an LLM to solve a real‑world problem.",
      "skill_ids": [
        "skl_llm-building-a-simple-llm-application"
      ],
      "prerequisite_unit_ids": [
        "unt_llm-evaluating-and-refining-output"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Create a functional prototype that integrates an LLM, processes user input, and presents results.",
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
      "skill_id": "skl_llm-introduction-to-llms",
      "label": "What Are LLMs?",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Large Language Models (LLMs) are neural networks trained on vast text corpora to understand and generate human‑like language. They rely on architectures such as Transformers, using self‑attention to capture relationships between words. During training, models learn patterns, facts, and reasoning strategies, enabling tasks like translation, summarization, and question answering. Key characteristics include their scale (billions of parameters), contextual awareness, and the ability to produce coherent, fluent text based on prompts.",
      "worked_example": "Example: A user asks \"What is the capital of France?\" The LLM returns \"Paris\" because it has learned the fact from its training data.",
      "misconception_hint": "A common mistake is thinking LLMs have personal opinions or consciousness; they simply predict next words based on patterns.",
      "key_points": [
        "Neural network architecture",
        "Massive text training",
        "Contextual generation",
        "No real‑world knowledge storage"
      ],
      "questions": [
        {
          "question_id": "qst_llm-introduction-to-llms-1",
          "version_id": "qvr_llm-introduction-to-llms-1-1",
          "prompt": "What type of architecture do most modern LLMs use?",
          "expected_answer": "transformer",
          "rubric": [
            "Identify architecture",
            "Recall term"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_llm-introduction-to-llms-2",
          "version_id": "qvr_llm-introduction-to-llms-2-1",
          "prompt": "Why can LLMs generate coherent text?",
          "expected_answer": "they learn language patterns",
          "rubric": [
            "Explain generation reason",
            "Describe learning aspect"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_llm-introduction-to-llms-3",
          "version_id": "qvr_llm-introduction-to-llms-3-1",
          "prompt": "Which of the following is a core component that helps LLMs understand word relationships?",
          "expected_answer": "attention mechanism",
          "rubric": [
            "Select key component",
            "Recall mechanism"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "batch normalization",
            "attention mechanism",
            "gradient descent",
            "data augmentation"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_llm-how-llms-process-text",
      "label": "LLM Text Processing",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Large language models turn raw text into numbers before generating new words. First, the input is split into tokens (words or sub‑words) and each token gets an embedding vector. These vectors are processed by layers of self‑attention, which computes relationships between all tokens, followed by feed‑forward layers that add complexity. During generation, the model predicts the next token’s probability, samples from that distribution, and appends it to the output, repeating until a stop condition. This cycle of encoding context and decoding new tokens creates coherent text.",
      "worked_example": "Prompt: \"Explain why the sky is blue.\"\\n1. Tokenization: [\"Explain\", \"why\", \"the\", \"sky\", \"is\", \"blue\", \"...\"]\\n2. Embed each token → vectors.\\n3. Self‑attention computes relationships (e.g., \"sky\" relates to \"blue\").\\n4. Feed‑forward refines representations.\\n5. Model predicts next token probabilities, samples \"because\", appends.\\n6. Repeat until full answer generated.",
      "misconception_hint": "A common mistake is thinking LLMs write text word‑by‑word without using attention over the whole input.",
      "key_points": [
        "Tokenization splits text into tokens",
        "Embedding converts tokens to vectors",
        "Self‑attention weighs token relationships",
        "Decoding samples next tokens using probabilities"
      ],
      "questions": [
        {
          "question_id": "qst_llm-how-llms-process-text-1",
          "version_id": "qvr_llm-how-llms-process-text-1-1",
          "prompt": "What is the first step in processing text for an LLM?",
          "expected_answer": "tokenization",
          "rubric": [
            "identifies first step",
            "names tokenization"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_llm-how-llms-process-text-2",
          "version_id": "qvr_llm-how-llms-process-text-2-1",
          "prompt": "Which component allows the model to weigh the importance of different words?",
          "expected_answer": "attention",
          "rubric": [
            "identifies attention",
            "explains weighting"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_llm-how-llms-process-text-3",
          "version_id": "qvr_llm-how-llms-process-text-3-1",
          "prompt": "During text generation, what does the model use to choose the next token?",
          "expected_answer": "probability distribution",
          "rubric": [
            "chooses correct mechanism",
            "explains next token selection"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "random number",
            "previous token only",
            "probability distribution",
            "fixed rule"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_llm-prompt-engineering-fundamentals",
      "label": "Prompt Engineering Basics",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Prompt engineering is the art of writing clear, specific instructions that guide a large language model toward the desired response. By stating the task, defining the format, setting constraints like length or tone, and providing examples, you reduce ambiguity. Effective prompts help the model stay on topic, produce accurate information, and match the audience’s needs, saving time and improving output quality.",
      "worked_example": "Prompt: 'Write a 120‑word product description for a waterproof hiking jacket, highlighting durability, breathability, and price.'\\nLLM response: 'The waterproof hiking jacket offers superior durability with reinforced seams and a high‑performance membrane, ensuring you stay dry in harsh weather. Its breathable fabric prevents overheating, while the lightweight design adds comfort. Priced at $89.99, it delivers excellent value for outdoor enthusiasts.'",
      "misconception_hint": "A vague prompt will often give irrelevant or generic answers; be specific.",
      "key_points": [
        "Be specific and clear",
        "Add constraints and format",
        "Iterate and refine",
        "Match tone to audience"
      ],
      "questions": [
        {
          "question_id": "qst_llm-prompt-engineering-fundamentals-1",
          "version_id": "qvr_llm-prompt-engineering-fundamentals-1-1",
          "prompt": "What is one technique to make a prompt more effective?",
          "expected_answer": "Use clear instructions",
          "rubric": [
            "Specificity",
            "Clarity"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_llm-prompt-engineering-fundamentals-2",
          "version_id": "qvr_llm-prompt-engineering-fundamentals-2-1",
          "prompt": "Why should you include format constraints in a prompt?",
          "expected_answer": "To control output structure",
          "rubric": [
            "Structure",
            "Control"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_llm-prompt-engineering-fundamentals-3",
          "version_id": "qvr_llm-prompt-engineering-fundamentals-3-1",
          "prompt": "Which of the following is a best practice in prompt engineering?",
          "expected_answer": "Specify the desired tone and style",
          "rubric": [
            "Best practice",
            "Tone specification"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Use clear, specific instructions",
            "Keep the prompt vague to encourage creativity",
            "Omit any constraints to allow freedom",
            "Specify the desired tone and style"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_llm-evaluating-and-refining-output",
      "label": "Evaluating LLM Output",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Evaluating LLM output means checking whether the model’s response matches the user’s intent and meets quality standards. You look for relevance (does it answer the question?), correctness (are facts accurate?), completeness (are all parts included?), coherence (is the text logical?), and safety (are there harmful or biased statements?). Basic refinement techniques include re‑phrasing the prompt, asking the model to add specifics, using post‑processing filters, and iterating until the answer meets the desired criteria.",
      "worked_example": "Prompt: Describe the steps of the water cycle.\\nModel output: The water cycle includes evaporation, condensation, precipitation, and collection.\\nEvaluation: The response is relevant, factually correct, and complete.\\nRefinement: Ask the model to add a brief explanation for each step.\\nResult: Evaporation: water turns to vapor; Condensation: vapor forms clouds; Precipitation: water falls as rain/snow; Collection: water gathers in oceans, lakes, and rivers.",
      "misconception_hint": "A common mistake is thinking evaluation only means counting words, but you also need to assess meaning and factual accuracy.",
      "key_points": [
        "Check relevance and factual correctness",
        "Use standard metrics (BLEU, ROUGE, BERTScore)",
        "Iteratively refine prompts and post‑process",
        "Apply human review for bias and safety"
      ],
      "questions": [
        {
          "question_id": "qst_llm-evaluating-and-refining-output-1",
          "version_id": "qvr_llm-evaluating-and-refining-output-1-1",
          "prompt": "What is a common metric for evaluating text generation quality?",
          "expected_answer": "BLEU",
          "rubric": [
            "checks metric knowledge",
            "checks term recall"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_llm-evaluating-and-refining-output-2",
          "version_id": "qvr_llm-evaluating-and-refining-output-2-1",
          "prompt": "Which step helps improve factual accuracy of an LLM response?",
          "expected_answer": "fact checking",
          "rubric": [
            "checks refinement step",
            "checks process knowledge"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_llm-evaluating-and-refining-output-3",
          "version_id": "qvr_llm-evaluating-and-refining-output-3-1",
          "prompt": "Which of the following is NOT a typical evaluation metric for LLM output?",
          "expected_answer": "WordCount",
          "rubric": [
            "checks metric knowledge",
            "checks discrimination"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "WordCount",
            "BLEU",
            "ROUGE",
            "BERTScore"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_llm-building-a-simple-llm-application",
      "label": "Simple LLM App",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Building a simple LLM application means turning a real‑world task into code that calls an LLM and uses its output. First, define the problem clearly, such as summarizing emails or answering FAQs. Next, choose a library like OpenAI’s Python package or Hugging Face’s transformers and set up an API key. Write a function that sends a prompt to the model, receives the response, and formats it for your use case. Finally, test the app with sample inputs and refine prompts or error handling as needed.",
      "worked_example": "import openai\n\nopenai.api_key = \"sk-...\"\n\ndef summarize(text):\n    response = openai.Completion.create(\n        engine=\"text-davinci-003\",\n        prompt=f\"Summarize this: {text}\",\n        max_tokens=60,\n        temperature=0.5\n    )\n    return response.choices[0].text.strip()\n\nprint(summarize(\"Artificial intelligence is transforming many fields.\"))",
      "misconception_hint": "A common mistake is forgetting to set the API key, which will cause authentication errors.",
      "key_points": [
        "Define a clear problem",
        "Use the right library",
        "Test and iterate"
      ],
      "questions": [
        {
          "question_id": "qst_llm-building-a-simple-llm-application-2",
          "version_id": "qvr_llm-building-a-simple-llm-application-2-1",
          "prompt": "What does a prompt tell an LLM to do?",
          "expected_answer": "guide the model",
          "rubric": [
            "Explain prompt role",
            "Clear description"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_llm-building-a-simple-llm-application-3",
          "version_id": "qvr_llm-building-a-simple-llm-application-3-1",
          "prompt": "Which of the following is a typical issue when building a simple LLM application?",
          "expected_answer": "not handling API rate limits",
          "rubric": [
            "Identify common error",
            "Select correct error"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "using overly complex prompts",
            "not handling API rate limits",
            "ignoring model temperature",
            "hardcoding API keys"
          ]
        }
      ]
    }
  ]
};
