import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts (model "learning"). Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "technical-english-foundations-draft",
  "domain_slug": "technical-english",
  "title": "Technical English for Beginners",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_technical-english-foundations-draft",
    "title": "Technical English foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/technical-english-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_technical-english-basic-vocabulary-and-terminology",
      "title": "Everyday Technical Vocabulary",
      "objective": "Learn essential technical terms used in professional communication.",
      "skill_ids": [
        "skl_technical-english-basic-vocabulary-and-terminology"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Can correctly use ten common technical terms in written and spoken sentences.",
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
      "unit_id": "unt_technical-english-technical-email-writing",
      "title": "Writing Clear Technical Emails",
      "objective": "Practice composing concise and polite emails for routine workplace requests.",
      "skill_ids": [
        "skl_technical-english-technical-email-writing"
      ],
      "prerequisite_unit_ids": [
        "unt_technical-english-basic-vocabulary-and-terminology"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "Can draft a complete email covering purpose, request, and professional closing.",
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
      "unit_id": "unt_technical-english-reading-technical-documents",
      "title": "Reading Simple Technical Documents",
      "objective": "Develop skills to skim and scan technical manuals and guidelines.",
      "skill_ids": [
        "skl_technical-english-reading-technical-documents"
      ],
      "prerequisite_unit_ids": [
        "unt_technical-english-technical-email-writing"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Can extract key instructions from a short technical document.",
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
      "unit_id": "unt_technical-english-presenting-technical-information",
      "title": "Presenting Technical Information",
      "objective": "Learn how to structure and deliver a brief technical presentation.",
      "skill_ids": [
        "skl_technical-english-presenting-technical-information"
      ],
      "prerequisite_unit_ids": [
        "unt_technical-english-reading-technical-documents"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Can deliver a five‑minute presentation with slides and answer basic questions.",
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
      "unit_id": "unt_technical-english-advanced-technical-writing",
      "title": "Advanced Technical Report Writing",
      "objective": "Write a concise technical report including abstract, methodology, and conclusions.",
      "skill_ids": [
        "skl_technical-english-advanced-technical-writing"
      ],
      "prerequisite_unit_ids": [
        "unt_technical-english-presenting-technical-information"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Can produce a full technical report that meets standard formatting and clarity criteria.",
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
      "skill_id": "skl_technical-english-basic-vocabulary-and-terminology",
      "label": "Everyday Technical Vocabulary",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "In this unit you will learn the most common technical words that appear in everyday workplace communication. You will practice identifying prefixes, suffixes, and core terms such as device, process, data, and system. Understanding these words helps you read instructions, write clear emails, and participate in meetings without confusion. You will also see how context clues can reveal the meaning of unfamiliar terms and how correct pronunciation builds confidence. By the end of the unit you will be able to use essential technical vocabulary accurately in both written and spoken situations.",
      "worked_example": "The engineer reported that the sensor's calibration error was within tolerance.",
      "misconception_hint": "You might think 'protocol' means a social convention, but in technical contexts it refers to a set of rules for communication.",
      "key_points": [
        "Common prefixes and suffixes",
        "Core terms: device, process, data, system",
        "Context clues for meaning",
        "Pronunciation of technical terms"
      ],
      "questions": [
        {
          "question_id": "qst_technical-english-basic-vocabulary-and-terminology-1",
          "version_id": "qvr_technical-english-basic-vocabulary-and-terminology-1-1",
          "prompt": "What does the term 'calibration' mean in a technical setting?",
          "expected_answer": "adjusting equipment to ensure accuracy",
          "rubric": [
            "definition correct",
            "relevant to technical context"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_technical-english-basic-vocabulary-and-terminology-2",
          "version_id": "qvr_technical-english-basic-vocabulary-and-terminology-2-1",
          "prompt": "Identify a technical term for a set of rules governing data exchange.",
          "expected_answer": "protocol",
          "rubric": [
            "term matches definition",
            "relevant to networking"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_technical-english-basic-vocabulary-and-terminology-3",
          "version_id": "qvr_technical-english-basic-vocabulary-and-terminology-3-1",
          "prompt": "Which of the following best describes the word 'interface' in technical usage?",
          "expected_answer": "the point where two systems connect",
          "rubric": [
            "correct definition",
            "technical context"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "a social gathering",
            "the point where two systems connect",
            "a type of musical instrument",
            "the process of cooking food"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_technical-english-technical-email-writing",
      "label": "Writing Clear Technical Emails",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "In this unit you will learn how to write concise and polite emails for routine workplace requests. You will practice using a clear subject line, a professional greeting, brief body paragraphs that state the purpose and request, and a courteous closing. You will also see how to keep messages short, avoid jargon, and include a call to action so the recipient knows exactly what to do. These skills help you communicate efficiently and maintain a positive professional image.",
      "worked_example": "Subject: Request for Project Timeline\n\nDear John,\n\nI hope you are well. I am writing to ask if you could share the updated project timeline by end of day Friday. Your assistance would help us plan the next steps.\n\nThank you,\nAlice",
      "misconception_hint": "A common mistake is using overly casual language or omitting a clear call to action.",
      "key_points": [
        "Clear subject line",
        "Polite greeting and closing",
        "Concise body with purpose",
        "Include call to action"
      ],
      "questions": [
        {
          "question_id": "qst_technical-english-technical-email-writing-1",
          "version_id": "qvr_technical-english-technical-email-writing-1-1",
          "prompt": "What should a technical email's subject line include?",
          "expected_answer": "purpose request",
          "rubric": [
            "identifies purpose",
            "mentions request"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_technical-english-technical-email-writing-2",
          "version_id": "qvr_technical-english-technical-email-writing-2-1",
          "prompt": "Which greeting is most appropriate for a formal technical email?",
          "expected_answer": "Dear Name",
          "rubric": [
            "formal greeting",
            "includes name"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_technical-english-technical-email-writing-3",
          "version_id": "qvr_technical-english-technical-email-writing-3-1",
          "prompt": "Which closing phrase is best for a polite request email?",
          "expected_answer": "Thanks in advance",
          "rubric": [
            "polite",
            "appropriate for request"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Sincerely",
            "Best regards",
            "Thanks in advance",
            "Please let me know"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_technical-english-reading-technical-documents",
      "label": "Reading Simple Technical Docs",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Reading simple technical documents means quickly finding the information you need without getting lost in every detail. Start by looking at the document’s structure: titles, headings, and subheadings act like signposts. Skim the introductory paragraph to grasp the purpose, then scan for bold or italic words, numbers, and diagrams. This approach saves time and helps you locate safety warnings, step‑by‑step instructions, or specifications efficiently.",
      "worked_example": "You open a user manual for a coffee maker, scan the 'Safety Precautions' section, locate the warning about not using metal objects, and note the steps to clean the filter.",
      "misconception_hint": "A common mistake is to read every word slowly, which wastes time; instead, focus on headings and keywords first.",
      "key_points": [
        "Use headings to locate info",
        "Identify keywords and numbers",
        "Skip non‑essential details",
        "Check diagrams and tables"
      ],
      "questions": [
        {
          "question_id": "qst_technical-english-reading-technical-documents-1",
          "version_id": "qvr_technical-english-reading-technical-documents-1-1",
          "prompt": "What is the first step in scanning a technical manual for a specific procedure?",
          "expected_answer": "Look at headings",
          "rubric": [
            "Identifies scanning strategy",
            "Mentions headings"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_technical-english-reading-technical-documents-2",
          "version_id": "qvr_technical-english-reading-technical-documents-2-1",
          "prompt": "Why should you ignore detailed paragraphs when you only need the steps to replace a filter?",
          "expected_answer": "To save time and focus on key actions",
          "rubric": [
            "Explains purpose of skipping details",
            "Mentions time efficiency"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_technical-english-reading-technical-documents-3",
          "version_id": "qvr_technical-english-reading-technical-documents-3-1",
          "prompt": "Which of the following is NOT a recommended technique for skimming a technical guideline?",
          "expected_answer": "Read every sentence carefully",
          "rubric": [
            "Identifies incorrect technique",
            "Selects non‑recommended method"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Read every sentence carefully",
            "Highlight bolded terms",
            "Check the table of contents",
            "Scan for numbers and symbols"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_technical-english-presenting-technical-information",
      "label": "Presenting Technical Info",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Learn how to organize a concise technical presentation. Start with a clear title and brief agenda, then break content into logical sections: introduction, core information, and conclusion. Use simple language, numbered points, and relevant visuals like charts or diagrams. Practice a steady pace and pause for audience questions. Rehearse to build confidence and ensure timing stays within limits. This unit builds confidence for delivering professional technical talks.",
      "worked_example": "Slide 1: Title – 'Network Performance Overview'; Slide 2: Agenda – list three topics; Slide 3: Data – bar chart with caption; Slide 4: Conclusion – summary and next steps.",
      "misconception_hint": "Remember that technical presentations should avoid jargon unless the audience is familiar with it.",
      "key_points": [
        "Structure slides logically",
        "Use clear visuals",
        "Practice pacing",
        "Engage audience"
      ],
      "questions": [
        {
          "question_id": "qst_technical-english-presenting-technical-information-1",
          "version_id": "qvr_technical-english-presenting-technical-information-1-1",
          "prompt": "What is the first step when structuring a technical presentation?",
          "expected_answer": "Start with an outline",
          "rubric": [
            "Identify opening step",
            "Explain importance"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_technical-english-presenting-technical-information-2",
          "version_id": "qvr_technical-english-presenting-technical-information-2-1",
          "prompt": "Which visual element helps clarify complex data?",
          "expected_answer": "Use simple diagrams",
          "rubric": [
            "Choose correct visual",
            "Justify choice"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_technical-english-presenting-technical-information-3",
          "version_id": "qvr_technical-english-presenting-technical-information-3-1",
          "prompt": "Which of the following is NOT recommended when presenting technical information?",
          "expected_answer": "Use jargon-heavy language",
          "rubric": [
            "Select inappropriate practice",
            "Explain why it's unsuitable"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Use jargon-heavy language",
            "Use clear visuals",
            "Practice timing",
            "Engage audience"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_technical-english-advanced-technical-writing",
      "label": "Advanced Report Writing",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Advanced Technical Report Writing teaches you how to create clear, professional documents that convey complex information efficiently. You will learn to structure a report with essential sections such as an abstract, methodology, results, and conclusions. The unit covers how to write concise abstracts that summarize the entire study, describe methods objectively, present data accurately, and draw logical conclusions. You will also practice formatting, referencing, and using appropriate technical language to ensure your report meets industry standards.",
      "worked_example": "Abstract: This report analyzes the efficiency of a new solar panel design. Methodology: We tested 10 prototypes under standard test conditions, measuring power output and temperature. Results: Average efficiency increased by 12% compared to the baseline. Conclusions: The new design significantly improves performance and is recommended for commercial use.",
      "misconception_hint": "Remember, the abstract should summarize the whole report, not just list methods.",
      "key_points": [
        "Structure report with standard sections",
        "Write concise abstract summarizing whole study",
        "Describe methodology objectively",
        "State data‑driven conclusions"
      ],
      "questions": [
        {
          "question_id": "qst_technical-english-advanced-technical-writing-1",
          "version_id": "qvr_technical-english-advanced-technical-writing-1-1",
          "prompt": "Which section of a technical report provides a brief overview of the entire study?",
          "expected_answer": "Abstract summary",
          "rubric": [
            "Identify correct section",
            "Use proper terminology"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_technical-english-advanced-technical-writing-2",
          "version_id": "qvr_technical-english-advanced-technical-writing-2-1",
          "prompt": "In a technical report, where would you describe the procedures and tools used in the research?",
          "expected_answer": "Methodology details",
          "rubric": [
            "Describe process",
            "Accurate term used"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_technical-english-advanced-technical-writing-3",
          "version_id": "qvr_technical-english-advanced-technical-writing-3-1",
          "prompt": "Which of the following is NOT a typical section in a technical report?",
          "expected_answer": "Budget forecast",
          "rubric": [
            "Select irrelevant section",
            "Recognize standard sections"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Executive summary",
            "Findings",
            "Methodology",
            "Budget forecast"
          ]
        }
      ]
    }
  ]
};
