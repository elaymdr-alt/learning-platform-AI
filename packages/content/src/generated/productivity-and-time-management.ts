import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "productivity-and-time-management-foundations-draft",
  "domain_slug": "productivity-and-time-management",
  "title": "Productivity And Time Management",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_productivity-and-time-management-foundations-draft",
    "title": "Productivity And Time Management foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/productivity-and-time-management-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_productivity-and-time-management-intro-to-productivity",
      "title": "Understanding Productivity Basics",
      "objective": "Identify personal productivity challenges and define what productivity means for you.",
      "skill_ids": [
        "skl_productivity-and-time-management-intro-to-productivity"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "You can list three common productivity barriers and one personal goal.",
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
      "unit_id": "unt_productivity-and-time-management-time-tracking-fundamentals",
      "title": "Tracking Your Time Effectively",
      "objective": "Learn to log daily activities using simple tools to see where your time goes.",
      "skill_ids": [
        "skl_productivity-and-time-management-time-tracking-fundamentals"
      ],
      "prerequisite_unit_ids": [
        "unt_productivity-and-time-management-intro-to-productivity"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "You can complete a full day time log and categorize your activities.",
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
      "unit_id": "unt_productivity-and-time-management-prioritization-with-eisenhower",
      "title": "Prioritizing Tasks with the Eisenhower Matrix",
      "objective": "Apply the Eisenhower Matrix to sort tasks into four urgency/importance categories.",
      "skill_ids": [
        "skl_productivity-and-time-management-prioritization-with-eisenhower"
      ],
      "prerequisite_unit_ids": [
        "unt_productivity-and-time-management-time-tracking-fundamentals"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "You can categorize a list of five tasks using the matrix and explain each quadrant.",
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
      "unit_id": "unt_productivity-and-time-management-building-productive-habits",
      "title": "Creating and Maintaining Productive Habits",
      "objective": "Design a habit stack that supports your top priority and embed it into your daily routine.",
      "skill_ids": [
        "skl_productivity-and-time-management-building-productive-habits"
      ],
      "prerequisite_unit_ids": [
        "unt_productivity-and-time-management-prioritization-with-eisenhower"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "You can write a three‑day habit plan and commit to one new habit for the week.",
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
      "unit_id": "unt_productivity-and-time-management-advanced-time-management-strategies",
      "title": "Advanced Strategies: Blocking, Delegation, and Tools",
      "objective": "Implement time blocking, delegate appropriately, and choose digital tools to automate repetitive tasks.",
      "skill_ids": [
        "skl_productivity-and-time-management-advanced-time-management-strategies"
      ],
      "prerequisite_unit_ids": [
        "unt_productivity-and-time-management-building-productive-habits"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "You can create a weekly schedule using time blocks, delegate two tasks, and recommend two productivity tools.",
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
      "skill_id": "skl_productivity-and-time-management-intro-to-productivity",
      "label": "Productivity Basics Overview",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Productivity is about accomplishing the tasks that matter most, using time and energy efficiently. It isn’t simply working longer hours; it means focusing on high‑impact activities and minimizing distractions. By recognizing your personal challenges—such as constant email checks, endless meetings, or task overload—you can create realistic goals and habits that align with your values. Understanding these basics helps you measure progress, stay motivated, and build a sustainable workflow that supports both short‑term wins and long‑term success.",
      "worked_example": "If you often check email constantly, note each time you switch, then calculate total minutes wasted, and set a goal to check email only three times per day.",
      "misconception_hint": "Remember, productivity isn’t about working faster; it’s about working on the right tasks.",
      "key_points": [
        "Define personal productivity goals",
        "Identify common time‑wasters",
        "Distinguish busyness from effectiveness",
        "Set measurable productivity targets"
      ],
      "questions": [
        {
          "question_id": "qst_productivity-and-time-management-intro-to-productivity-1",
          "version_id": "qvr_productivity-and-time-management-intro-to-productivity-1-1",
          "prompt": "What is one personal productivity challenge you might face?",
          "expected_answer": "Constant email interruptions",
          "rubric": [
            "Identifies a common distraction",
            "Mentions specific behavior"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_productivity-and-time-management-intro-to-productivity-2",
          "version_id": "qvr_productivity-and-time-management-intro-to-productivity-2-1",
          "prompt": "How would you define productivity for yourself?",
          "expected_answer": "Accomplish key goals quickly",
          "rubric": [
            "Defines personal productivity",
            "Uses concise language"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_productivity-and-time-management-intro-to-productivity-3",
          "version_id": "qvr_productivity-and-time-management-intro-to-productivity-3-1",
          "prompt": "Which of the following is NOT a typical productivity challenge?",
          "expected_answer": "Clear priorities",
          "rubric": [
            "Recognizes non‑challenge",
            "Selects correct option"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Procrastination",
            "Clear priorities",
            "Multitasking",
            "Unplanned interruptions"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_productivity-and-time-management-time-tracking-fundamentals",
      "label": "Tracking Your Time",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Learning to track your time helps you see exactly how you spend each day. By logging activities in simple ways—like using a notebook, spreadsheet, or app—you capture where hours disappear. This awareness lets you identify patterns, reduce wasted moments, and plan more intentionally. Regular tracking builds a clear picture of your workload, supporting better decisions about priorities and breaks. Over time, this habit improves productivity and reduces stress by turning vague feelings of busyness into concrete data you can act on.",
      "worked_example": "You start your day at 8 am, spend 45 min on emails, 2 h on a main project, 30 min in a quick meeting, and 1 h on administrative tasks. Your time log looks like: 8‑8:45 am – Emails (45 min); 8:45 am‑10:45 am – Project work (2 h); 10:45‑11:15 am – Meeting (30 min); 11:15‑12:15 pm – Admin (1 h). This shows 4 h 15 min of work‑related activities.",
      "misconception_hint": "Skipping small tasks in your log hides the true sources of time loss.",
      "key_points": [
        "Use a simple time log or app",
        "Record activities in 15‑minute blocks",
        "Review weekly to spot patterns",
        "Adjust habits based on findings"
      ],
      "questions": [
        {
          "question_id": "qst_productivity-and-time-management-time-tracking-fundamentals-1",
          "version_id": "qvr_productivity-and-time-management-time-tracking-fundamentals-1-1",
          "prompt": "What is a common tool for tracking time?",
          "expected_answer": "A time log sheet",
          "rubric": [
            "Identifies a tracking tool",
            "Mentions logging"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_productivity-and-time-management-time-tracking-fundamentals-2",
          "version_id": "qvr_productivity-and-time-management-time-tracking-fundamentals-2-1",
          "prompt": "How often should you record activities when using time blocks?",
          "expected_answer": "15 minute blocks",
          "rubric": [
            "Describes block size",
            "Emphasizes consistency"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_productivity-and-time-management-time-tracking-fundamentals-3",
          "version_id": "qvr_productivity-and-time-management-time-tracking-fundamentals-3-1",
          "prompt": "Which of the following is NOT a benefit of time tracking?",
          "expected_answer": "Increases procrastination",
          "rubric": [
            "Selects the incorrect outcome",
            "Rejects a negative effect"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Reduces stress",
            "Improves focus",
            "Increases procrastination",
            "Identifies time wasters"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_productivity-and-time-management-prioritization-with-eisenhower",
      "label": "Eisenhower Matrix Prioritization",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "The Eisenhower Matrix helps you decide what to work on first by splitting tasks into four boxes based on urgency and importance. Urgent and important tasks (like a deadline) go in the top‑left quadrant and should be done immediately. Important but not urgent tasks (like strategic planning) go top‑right and are scheduled. Urgent but not important tasks (like interruptions) go bottom‑left and are delegated or minimized. Non‑urgent, non‑important tasks go bottom‑right and can be dropped. Using this simple grid reduces overwhelm and focuses effort on high‑impact work.",
      "worked_example": "You have three tasks: finish report (important, urgent), schedule meeting (important, not urgent), answer emails (urgent, not important). Using Eisenhower: report → Urgent/Important (do now); meeting → Important/Not urgent (schedule); emails → Urgent/Not important (delegate or do quickly).",
      "misconception_hint": "Remember, tasks that feel urgent are not automatically important; always consider both dimensions before deciding.",
      "key_points": [
        "Urgent vs Important distinction",
        "Two‑quadrant focus",
        "Regular review process",
        "Avoid over‑delegation"
      ],
      "questions": [
        {
          "question_id": "qst_productivity-and-time-management-prioritization-with-eisenhower-1",
          "version_id": "qvr_productivity-and-time-management-prioritization-with-eisenhower-1-1",
          "prompt": "What action should you take for tasks in the Urgent & Important quadrant?",
          "expected_answer": "Do now",
          "rubric": [
            "Identify correct quadrant",
            "State appropriate action"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_productivity-and-time-management-prioritization-with-eisenhower-3",
          "version_id": "qvr_productivity-and-time-management-prioritization-with-eisenhower-3-1",
          "prompt": "Which of the following best represents an 'Important, Not Urgent' task?",
          "expected_answer": "Plan your annual professional development",
          "rubric": [
            "Select correct quadrant",
            "Identify importance without urgency"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Answer a client emergency",
            "Reply to a spam email",
            "Attend a mandatory meeting tomorrow",
            "Plan your annual professional development"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_productivity-and-time-management-building-productive-habits",
      "label": "Habit Stack Design",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Creating a habit stack means linking small, repeatable actions so they trigger each other naturally throughout your day. Start by picking a clear cue—like waking up or finishing a meal—and attach the habit that supports your top priority to that cue. Then add a second habit that follows logically, forming a chain. Keep each step simple and brief, and place the stack where you’ll see or feel the cue regularly. Over time the sequence becomes automatic, reducing decision fatigue and reinforcing progress toward your main goal.",
      "worked_example": "If your top priority is writing 1,000 words, you could stack: (1) 5 am wake‑up, (2) 5:05 am coffee & review goals, (3) 5:10 am dedicated writing, (4) 5:45 am review progress, (5) 6 am exercise, (6) 6:15 am breakfast, (7) 6:30 am check emails. Doing this every day embeds the habit.",
      "misconception_hint": "Remember, a habit stack works best when each cue triggers the next action automatically; simply adding tasks without linking them rarely sticks.",
      "key_points": [
        "Identify core habit cue",
        "Chain habits in order of priority",
        "Use implementation intentions",
        "Track consistency daily"
      ],
      "questions": [
        {
          "question_id": "qst_productivity-and-time-management-building-productive-habits-1",
          "version_id": "qvr_productivity-and-time-management-building-productive-habits-1-1",
          "prompt": "What is the first step in building a habit stack for your top priority?",
          "expected_answer": "Define the cue",
          "rubric": [
            "Identify cue",
            "Link to priority"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_productivity-and-time-management-building-productive-habits-2",
          "version_id": "qvr_productivity-and-time-management-building-productive-habits-2-1",
          "prompt": "How can you ensure a habit stack becomes automatic?",
          "expected_answer": "Use consistent timing",
          "rubric": [
            "Explain consistency",
            "Tie to routine"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        }
      ]
    },
    {
      "skill_id": "skl_productivity-and-time-management-advanced-time-management-strategies",
      "label": "Advanced Time Management",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Advanced strategies take basic planning to the next level. Time blocking means reserving specific calendar slots for tasks, reducing interruptions and giving clear start/stop points. Delegation involves identifying tasks that can be handed off to others, matching skill sets, and setting clear expectations and deadlines. Digital tools such as task managers, automation platforms, and templates automate repetitive work, freeing mental space for higher‑value activities. Together, these techniques create a structured, scalable system that boosts productivity and reduces stress.",
      "worked_example": "Sarah sets three 90‑minute blocks in her calendar for writing, client calls, and email. She delegates data entry to an assistant, specifying a deadline of end‑of‑day. She uses Zapier to auto‑import form submissions into her spreadsheet, saving 30 minutes daily.",
      "misconception_hint": "Effective delegation requires clear instructions and accountability, not just passing tasks to anyone.",
      "key_points": [
        "Time blocking schedule",
        "Delegate with criteria",
        "Automate repetitive tasks",
        "Review and adjust weekly"
      ],
      "questions": [
        {
          "question_id": "qst_productivity-and-time-management-advanced-time-management-strategies-1",
          "version_id": "qvr_productivity-and-time-management-advanced-time-management-strategies-1-1",
          "prompt": "What is the primary benefit of using time blocking?",
          "expected_answer": "Reduces interruptions",
          "rubric": [
            "identifies benefit",
            "explains impact"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_productivity-and-time-management-advanced-time-management-strategies-2",
          "version_id": "qvr_productivity-and-time-management-advanced-time-management-strategies-2-1",
          "prompt": "Which tool can automatically move form entries into a spreadsheet?",
          "expected_answer": "Zapier",
          "rubric": [
            "names tool",
            "states function"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_productivity-and-time-management-advanced-time-management-strategies-3",
          "version_id": "qvr_productivity-and-time-management-advanced-time-management-strategies-3-1",
          "prompt": "Which of the following is a key step in effective delegation?",
          "expected_answer": "Set clear deadlines",
          "rubric": [
            "identifies delegation step",
            "explains why important"
          ],
          "difficulty": 0.7,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Set clear deadlines",
            "Ignore the task",
            "Do it yourself",
            "Wait indefinitely"
          ]
        }
      ]
    }
  ]
};
