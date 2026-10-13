import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "communication-skills-foundations-draft",
  "domain_slug": "communication-skills",
  "title": "Introduction to Communication Skills",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_communication-skills-foundations-draft",
    "title": "Communication Skills foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/communication-skills-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_communication-skills-basic-listening",
      "title": "Understanding Active Listening",
      "objective": "Develop the ability to actively listen and retain key information",
      "skill_ids": [
        "skl_communication-skills-basic-listening"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 20,
      "exit_criteria": "Participant can demonstrate reflective listening by summarizing a short conversation",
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
      "unit_id": "unt_communication-skills-clear-speaking",
      "title": "Expressing Ideas Clearly",
      "objective": "Practice structuring thoughts to convey messages concisely",
      "skill_ids": [
        "skl_communication-skills-clear-speaking"
      ],
      "prerequisite_unit_ids": [
        "unt_communication-skills-basic-listening"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 25,
      "exit_criteria": "Participant delivers a 2-minute speech without filler words and stays on topic",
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
      "unit_id": "unt_communication-skills-nonverbal-awareness",
      "title": "Reading Nonverbal Cues",
      "objective": "Identify common body language signals and their meanings",
      "skill_ids": [
        "skl_communication-skills-nonverbal-awareness"
      ],
      "prerequisite_unit_ids": [
        "unt_communication-skills-clear-speaking"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Participant correctly interprets at least three nonverbal cues in a role-play scenario",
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
      "unit_id": "unt_communication-skills-conflict-resolution",
      "title": "Managing Conflict Constructively",
      "objective": "Apply de‑escalation techniques to resolve minor disagreements",
      "skill_ids": [
        "skl_communication-skills-conflict-resolution"
      ],
      "prerequisite_unit_ids": [
        "unt_communication-skills-nonverbal-awareness"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Participant leads a simulated conflict discussion and reaches a mutually agreeable solution",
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
      "unit_id": "unt_communication-skills-digital-communication",
      "title": "Effective Digital Messaging",
      "objective": "Craft professional and friendly messages across email, chat, and social platforms",
      "skill_ids": [
        "skl_communication-skills-digital-communication"
      ],
      "prerequisite_unit_ids": [
        "unt_communication-skills-conflict-resolution"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Participant sends a polished email and a concise instant‑message summary that meet workplace standards",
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
      "skill_id": "skl_communication-skills-basic-listening",
      "label": "Active Listening Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Active listening means fully focusing on the speaker instead of planning your response. It involves observing body language, nodding, and mentally noting key points. When you paraphrase what the other person said, you confirm you understood their message. Asking clarifying questions shows you care about accuracy. Avoiding interruptions lets the speaker finish thoughts, which builds trust. Practicing these habits improves communication, reduces misunderstandings, and helps you remember important details for later use.",
      "worked_example": "You are talking with a colleague who says, \"I missed the deadline because my computer crashed.\" You respond, \"So you weren’t able to finish on time due to a technical issue.\" This shows you captured the main point and the reason.",
      "misconception_hint": "Thinking you are listening while planning your reply is a common mistake; true listening requires focusing on the speaker’s words and feelings.",
      "key_points": [
        "Give full attention",
        "Reflect back key points",
        "Ask clarifying questions",
        "Avoid interrupting"
      ],
      "questions": [
        {
          "question_id": "qst_communication-skills-basic-listening-1",
          "version_id": "qvr_communication-skills-basic-listening-1-1",
          "prompt": "What is the first step in active listening?",
          "expected_answer": "Give full attention",
          "rubric": [
            "Identifies initial focus",
            "Mentions attention"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_communication-skills-basic-listening-2",
          "version_id": "qvr_communication-skills-basic-listening-2-1",
          "prompt": "Why is paraphrasing important in active listening?",
          "expected_answer": "Shows understanding",
          "rubric": [
            "Explains purpose",
            "Links to comprehension"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_communication-skills-basic-listening-3",
          "version_id": "qvr_communication-skills-basic-listening-3-1",
          "prompt": "Which of the following is NOT a component of active listening?",
          "expected_answer": "Interrupting the speaker",
          "rubric": [
            "Identifies incorrect component",
            "Selects best answer"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Giving eye contact",
            "Interrupting the speaker",
            "Summarizing the message",
            "Asking open-ended questions"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_communication-skills-clear-speaking",
      "label": "Expressing Ideas Clearly",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Expressing ideas clearly means organizing thoughts so the listener or reader can easily grasp the main message. Start by identifying the core point you want to convey, then support it with relevant details in a logical order. Use simple language, avoid jargon, and keep sentences short. Group related information with headings or bullet points, and end with a clear conclusion or call to action. Practicing this structure helps reduce misunderstandings and improves confidence in both spoken and written communication.",
      "worked_example": "Suppose you need to ask a colleague for a report revision. You could say: \"I reviewed the Q3 report and noticed three issues: the charts lack consistent axis labels, the summary table uses conflicting units, and the executive summary is missing a key metric. Could you please update the charts, fix the units, and add the metric to the summary?\" This structure presents the problem clearly, lists specific items, and ends with a concise request.",
      "misconception_hint": "A common mistake is to overload the message with unnecessary details, which can obscure the main point.",
      "key_points": [
        "State the main idea",
        "Use simple language",
        "Organize with bullet points",
        "End with a clear call to action"
      ],
      "questions": [
        {
          "question_id": "qst_communication-skills-clear-speaking-1",
          "version_id": "qvr_communication-skills-clear-speaking-1-1",
          "prompt": "What is the first step in structuring a message clearly?",
          "expected_answer": "State the main idea",
          "rubric": [
            "Identifies opening",
            "Provides main point"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_communication-skills-clear-speaking-2",
          "version_id": "qvr_communication-skills-clear-speaking-2-1",
          "prompt": "Which technique helps keep sentences concise?",
          "expected_answer": "Use active voice",
          "rubric": [
            "Recognizes active voice",
            "Explains brevity"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_communication-skills-clear-speaking-3",
          "version_id": "qvr_communication-skills-clear-speaking-3-1",
          "prompt": "Which of the following is a recommended practice for digital messaging?",
          "expected_answer": "Use bullet points for lists",
          "rubric": [
            "Selects best practice",
            "Explains clarity"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Use emojis to convey tone",
            "Write in long paragraphs",
            "Use bullet points for lists",
            "Avoid subject lines"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_communication-skills-nonverbal-awareness",
      "label": "Reading Nonverbal Cues",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Understanding nonverbal cues helps you interpret others’ feelings and intentions without relying solely on words. You will learn to notice facial expressions, eye contact, posture, and gestures, which together form a silent language. By recognizing these signals, you can respond more empathetically and avoid misunderstandings in everyday interactions. This skill is useful in personal relationships, school projects, and future workplaces where clear communication matters.",
      "worked_example": "If a speaker leans forward, maintains steady eye contact, and nods gently, these cues typically indicate interest and agreement rather than disengagement.",
      "misconception_hint": "Remember that the same gesture can mean different things depending on the situation and the person.",
      "key_points": [
        "Eye contact shows engagement",
        "Facial expressions reveal emotions",
        "Posture indicates confidence",
        "Gestures emphasize or replace words"
      ],
      "questions": [
        {
          "question_id": "qst_communication-skills-nonverbal-awareness-2",
          "version_id": "qvr_communication-skills-nonverbal-awareness-2-1",
          "prompt": "Which gesture often signals openness and trust?",
          "expected_answer": "Uncrossed arms",
          "rubric": [
            "Recognizes open posture",
            "Explains meaning"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_communication-skills-nonverbal-awareness-3",
          "version_id": "qvr_communication-skills-nonverbal-awareness-3-1",
          "prompt": "Which of the following is a common sign of boredom during a conversation?",
          "expected_answer": "Looking at watch or phone",
          "rubric": [
            "Selects correct cue",
            "Explains boredom signal"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Frequent nodding",
            "Slight head tilt",
            "Smiling broadly",
            "Looking at watch or phone"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_communication-skills-conflict-resolution",
      "label": "Managing Conflict Constructively",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Managing conflict constructively means handling disagreements calmly so both sides feel heard and respected. Start by staying quiet, breathing, and listening without interrupting. Identify the real issue behind the surface arguments, often unmet needs or misunderstandings. Use ‘I’ statements to express how the situation affects you, and ask open questions to clarify the other person’s viewpoint. Agree on a practical solution together, and follow up to ensure the resolution works. Practicing these steps helps prevent small tensions from growing into larger problems.",
      "worked_example": "If two teammates argue over meeting time, one says, \"I need the 9 am slot to prepare,\" the other replies, \"I prefer 10 am because of my commute.\" Both pause, acknowledge each other's needs, and agree to alternate weeks, ending the tension quickly.",
      "misconception_hint": "A common mistake is to blame or interrupt; remember to stay calm, listen, and focus on the issue, not the person.",
      "key_points": [
        "Stay calm and listen",
        "Identify underlying needs",
        "Use 'I' statements",
        "Find win‑win solutions"
      ],
      "questions": [
        {
          "question_id": "qst_communication-skills-conflict-resolution-1",
          "version_id": "qvr_communication-skills-conflict-resolution-1-1",
          "prompt": "What is the first step in de‑escalating a conflict?",
          "expected_answer": "Stay calm and listen",
          "rubric": [
            "Recognizes need for calm",
            "Shows active listening"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_communication-skills-conflict-resolution-2",
          "version_id": "qvr_communication-skills-conflict-resolution-2-1",
          "prompt": "Why are 'I' statements useful in conflict?",
          "expected_answer": "They focus on your perspective",
          "rubric": [
            "Explains personal ownership",
            "Shows empathy"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_communication-skills-conflict-resolution-3",
          "version_id": "qvr_communication-skills-conflict-resolution-3-1",
          "prompt": "Which of the following is NOT a recommended de‑escalation technique?",
          "expected_answer": "Yelling to assert dominance",
          "rubric": [
            "Identifies inappropriate method",
            "Chooses correct answer"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Yelling to assert dominance",
            "Ignoring the issue",
            "Taking a break",
            "Using sarcasm"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_communication-skills-digital-communication",
      "label": "Effective Digital Messaging",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Effective digital messaging means writing clear, courteous, and purpose‑driven notes across email, chat, and social platforms. Start with a concise subject line that tells the reader why the message matters. Use a friendly yet professional tone, keep paragraphs short, and proofread for spelling and grammar. Adapt your language to each channel—formal for email, casual but respectful for chat, and appropriately polished for social media. Ending with a clear call‑to‑action helps ensure the recipient knows what to do next.",
      "worked_example": "Subject: Follow‑up on Project Timeline\nHi Alex,\nI enjoyed our discussion on the project timeline. Could you share the revised schedule by end of day? Let me know if you need any information from my side.\nThanks,\nJordan",
      "misconception_hint": "A common mistake is using all caps or excessive emojis in formal emails, which can appear as shouting or unprofessional.",
      "key_points": [
        "Use clear subject lines",
        "Keep messages concise",
        "Adopt appropriate tone",
        "Proofread before sending"
      ],
      "questions": [
        {
          "question_id": "qst_communication-skills-digital-communication-1",
          "version_id": "qvr_communication-skills-digital-communication-1-1",
          "prompt": "What is the recommended length for a professional email subject line?",
          "expected_answer": "Brief and descriptive",
          "rubric": [
            "Checks understanding of subject line guidelines",
            "Evaluates concise communication"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_communication-skills-digital-communication-2",
          "version_id": "qvr_communication-skills-digital-communication-2-1",
          "prompt": "Which greeting is most appropriate for a new colleague in a chat message?",
          "expected_answer": "Hi",
          "rubric": [
            "Assesses appropriate greetings",
            "Recognizes informal chat norms"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_communication-skills-digital-communication-3",
          "version_id": "qvr_communication-skills-digital-communication-3-1",
          "prompt": "Which of the following is a best practice for digital messaging?",
          "expected_answer": "Use a friendly but professional tone",
          "rubric": [
            "Evaluates tone guidelines",
            "Tests knowledge of professional etiquette"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Use all caps to emphasize points",
            "Use a friendly but professional tone",
            "Avoid proofreading to save time",
            "Send messages at any hour regardless of timezone"
          ]
        }
      ]
    }
  ]
};
