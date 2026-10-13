import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "research-and-learning-skills-foundations-draft",
  "domain_slug": "research-and-learning-skills",
  "title": "Research and Learning Skills for Adults",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_research-and-learning-skills-foundations-draft",
    "title": "Research And Learning Skills foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/research-and-learning-skills-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_research-and-learning-skills-understanding-research-process",
      "title": "Understanding the Research Process",
      "objective": "Identify the fundamental steps of a research project.",
      "skill_ids": [
        "skl_research-and-learning-skills-understanding-research-process"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "You can list and briefly describe each stage of research, from question formulation to reporting.",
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
      "unit_id": "unt_research-and-learning-skills-effective-information-sources",
      "title": "Finding and Evaluating Information Sources",
      "objective": "Locate and assess credible sources using appropriate tools.",
      "skill_ids": [
        "skl_research-and-learning-skills-effective-information-sources"
      ],
      "prerequisite_unit_ids": [
        "unt_research-and-learning-skills-understanding-research-process"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "You can select at least three reliable sources for a given topic and justify their relevance.",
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
      "unit_id": "unt_research-and-learning-skills-note-taking-and-organizing-ideas",
      "title": "Note‑Taking and Organizing Ideas",
      "objective": "Apply systematic note‑taking methods to capture key information.",
      "skill_ids": [
        "skl_research-and-learning-skills-note-taking-and-organizing-ideas"
      ],
      "prerequisite_unit_ids": [
        "unt_research-and-learning-skills-effective-information-sources"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Your notes are organized with headings, citations, and summaries ready for drafting.",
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
      "unit_id": "unt_research-and-learning-skills-critical-thinking-and-analysis",
      "title": "Critical Thinking and Analysis of Sources",
      "objective": "Analyze source material to distinguish facts from opinions and identify bias.",
      "skill_ids": [
        "skl_research-and-learning-skills-critical-thinking-and-analysis"
      ],
      "prerequisite_unit_ids": [
        "unt_research-and-learning-skills-note-taking-and-organizing-ideas"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "You can summarize the main arguments of a source, highlighting strengths, weaknesses, and potential biases.",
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
      "unit_id": "unt_research-and-learning-skills-research-project-planning-and-writing",
      "title": "Planning and Writing a Research Project",
      "objective": "Develop and execute a complete research project from start to finish.",
      "skill_ids": [
        "skl_research-and-learning-skills-research-project-planning-and-writing"
      ],
      "prerequisite_unit_ids": [
        "unt_research-and-learning-skills-critical-thinking-and-analysis"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "You produce a draft research report that includes a clear thesis, evidence‑based arguments, and proper citations.",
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
      "skill_id": "skl_research-and-learning-skills-understanding-research-process",
      "label": "Research Process Overview",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Understanding the research process helps adults approach projects systematically. It begins with clarifying a purpose and asking a focused question, then planning how to answer it. Next, you explore existing literature to see what is already known, which guides your methodology. You then collect and evaluate relevant data, analyze findings, and organize results into a coherent report. Each step builds on the previous one, ensuring credibility, logical flow, and successful completion of any research endeavor.",
      "worked_example": "A student wonders why leaves turn red in autumn. She asks: \"What causes red leaf color?\" She reads scientific articles on pigments, takes notes on chlorophyll breakdown, hypothesizes that carotenoids become visible, measures pigment levels in leaves, analyzes the data, and writes a report explaining the process.",
      "misconception_hint": "A common mistake is thinking research starts with data collection; actually you must first define a clear question.",
      "key_points": [
        "Define a research question",
        "Plan methodology and sources",
        "Gather and evaluate sources",
        "Analyze and report findings"
      ],
      "questions": [
        {
          "question_id": "qst_research-and-learning-skills-understanding-research-process-1",
          "version_id": "qvr_research-and-learning-skills-understanding-research-process-1-1",
          "prompt": "What is the first step in a research project?",
          "expected_answer": "Define research question",
          "rubric": [
            "Identify the initial step",
            "Explain its importance"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_research-and-learning-skills-understanding-research-process-2",
          "version_id": "qvr_research-and-learning-skills-understanding-research-process-2-1",
          "prompt": "Why is it important to evaluate sources during research?",
          "expected_answer": "Ensure credibility and relevance",
          "rubric": [
            "Explain evaluation purpose",
            "Describe benefits"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_research-and-learning-skills-understanding-research-process-3",
          "version_id": "qvr_research-and-learning-skills-understanding-research-process-3-1",
          "prompt": "Which of the following is NOT a typical step in the research process?",
          "expected_answer": "Data fabrication",
          "rubric": [
            "Identify incorrect step",
            "Select the unethical option"
          ],
          "difficulty": 0.3,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Formulating a hypothesis",
            "Data fabrication",
            "Conducting a literature review",
            "Analyzing results"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_research-and-learning-skills-effective-information-sources",
      "label": "Finding and Evaluating Sources",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Learning to locate and assess credible information is essential for adult learners. You will explore academic databases, library catalogs, and reputable websites, then apply criteria such as author expertise, publication date, peer‑review status, and publisher reputation. By using search tools effectively and critically reviewing each source, you can ensure the research you gather is reliable and suitable for your projects.",
      "worked_example": "A student needs a recent article on renewable energy policy. They open Google Scholar, type \"renewable energy policy 2023\", filter results to \"2023‑2024\", and select a peer‑reviewed article from a university press. They read the abstract, check the author’s PhD and institutional affiliation, verify the journal’s impact factor, and note the citation count to confirm credibility.",
      "misconception_hint": "A common mistake is assuming that any source appearing on the first page of a search engine is automatically trustworthy.",
      "key_points": [
        "Use academic databases",
        "Check author credentials",
        "Assess publication date",
        "Verify publisher reputation"
      ],
      "questions": [
        {
          "question_id": "qst_research-and-learning-skills-effective-information-sources-1",
          "version_id": "qvr_research-and-learning-skills-effective-information-sources-1-1",
          "prompt": "What is one key criterion for evaluating the credibility of a scholarly article?",
          "expected_answer": "author credentials",
          "rubric": [
            "identifies credibility factor",
            "mentions author"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_research-and-learning-skills-effective-information-sources-2",
          "version_id": "qvr_research-and-learning-skills-effective-information-sources-2-1",
          "prompt": "Name a reputable academic database that students can use to find peer‑reviewed sources.",
          "expected_answer": "JSTOR",
          "rubric": [
            "names database",
            "recognizes source"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_research-and-learning-skills-effective-information-sources-3",
          "version_id": "qvr_research-and-learning-skills-effective-information-sources-3-1",
          "prompt": "Which of the following is NOT a reliable indicator of source credibility?",
          "expected_answer": "author’s social media followers",
          "rubric": [
            "identifies unreliable indicator",
            "chooses correct option"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "peer‑reviewed status",
            "publication date",
            "author’s social media followers",
            "publisher reputation"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_research-and-learning-skills-note-taking-and-organizing-ideas",
      "label": "Note Taking Basics",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Systematic note‑taking helps you capture the most important information while keeping your thoughts organized. Start by previewing the material to grasp its structure, then read or listen carefully, pausing to record main ideas using a consistent method such as bullet points or the Cornell system. Summarize each point in your own words, add supporting details, and create clear headings or categories. After class, review and revise your notes to fill gaps and reinforce learning. This habit reduces overload, improves recall, and makes later study and writing tasks much easier.",
      "worked_example": "Reading a short article on renewable energy: Text: \"Solar panels convert sunlight into electricity using photovoltaic cells.\" Note: • Solar panels: devices that turn sunlight into electricity. • Mechanism: photovoltaic cells capture light and generate electric current. • Outcome: clean, renewable power.",
      "misconception_hint": "A common mistake is copying entire paragraphs verbatim; focus on summarizing key ideas in your own words.",
      "key_points": [
        "Use a consistent note‑taking system",
        "Capture main ideas, not every word",
        "Organize notes with headings and subheadings",
        "Review and revise notes regularly"
      ],
      "questions": [
        {
          "question_id": "qst_research-and-learning-skills-note-taking-and-organizing-ideas-1",
          "version_id": "qvr_research-and-learning-skills-note-taking-and-organizing-ideas-1-1",
          "prompt": "What is the purpose of using bullet points in note‑taking?",
          "expected_answer": "Highlight main ideas",
          "rubric": [
            "Identifies purpose",
            "Uses key terms"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_research-and-learning-skills-note-taking-and-organizing-ideas-2",
          "version_id": "qvr_research-and-learning-skills-note-taking-and-organizing-ideas-2-1",
          "prompt": "Name one step in the Cornell method of note‑taking.",
          "expected_answer": "Create cues column",
          "rubric": [
            "Lists a Cornell step",
            "Mentions cue column"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_research-and-learning-skills-note-taking-and-organizing-ideas-3",
          "version_id": "qvr_research-and-learning-skills-note-taking-and-organizing-ideas-3-1",
          "prompt": "Which of the following is a recommended practice for organizing notes?",
          "expected_answer": "Use headings",
          "rubric": [
            "Selects correct organization technique",
            "Avoids verbatim copying"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Copy entire text verbatim",
            "Write in long paragraphs",
            "Ignore key points",
            "Use headings"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_research-and-learning-skills-critical-thinking-and-analysis",
      "label": "Critical Thinking Basics",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Critical thinking helps you separate facts from opinions and spot bias in any source. Start by looking for verifiable data, dates, or citations that can be confirmed elsewhere. Then read for language that shows the author’s feelings, such as strong adjectives or emotional words. Check who funded or published the source, and consider if the author has a particular agenda. By comparing multiple viewpoints and questioning assumptions, you can evaluate information more objectively and make informed decisions.",
      "worked_example": "Suppose you read a health article claiming that ‘all sugary drinks cause diabetes.’ You note the first part is a claim without citation, an opinion, while the second part is a broad generalization lacking evidence. The author uses alarmist language (‘all’) and has no expert references, indicating potential bias. You would label this as opinion/biased, not a verified fact.",
      "misconception_hint": "A common mistake is to treat every statement in a source as fact, ignoring the author's viewpoint, emotional language, or underlying assumptions.",
      "key_points": [
        "Identify factual claims vs. opinions",
        "Look for language cues indicating bias",
        "Check source credibility and funding",
        "Consider alternative perspectives"
      ],
      "questions": [
        {
          "question_id": "qst_research-and-learning-skills-critical-thinking-and-analysis-1",
          "version_id": "qvr_research-and-learning-skills-critical-thinking-and-analysis-1-1",
          "prompt": "In the sentence 'The new smartphone is the best on the market,' identify whether the underlined part is a fact or an opinion.",
          "expected_answer": "opinion",
          "rubric": [
            "Recognizes opinion language",
            "Distinguishes fact vs opinion"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_research-and-learning-skills-critical-thinking-and-analysis-2",
          "version_id": "qvr_research-and-learning-skills-critical-thinking-and-analysis-2-1",
          "prompt": "What cue in a source suggests possible bias?",
          "expected_answer": "funding source",
          "rubric": [
            "Identifies bias indicator",
            "Explains source influence"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_research-and-learning-skills-critical-thinking-and-analysis-3",
          "version_id": "qvr_research-and-learning-skills-critical-thinking-and-analysis-3-1",
          "prompt": "Which of the following is a reliable indicator of credibility for academic sources?",
          "expected_answer": "Peer‑review status",
          "rubric": [
            "Selects credible indicator",
            "Explains why other options are less reliable"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Peer‑review status",
            "Author's social media followers",
            "Length of the article",
            "Publication date"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_research-and-learning-skills-research-project-planning-and-writing",
      "label": "Planning and Writing",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Planning and writing a research project means turning an idea into a finished paper. Start by narrowing your topic and asking a clear question that guides your study. Next, make a timeline and outline the main sections—introduction, literature review, methodology, results, discussion, and conclusion. Gather reliable sources, take organized notes, and cite everything correctly. Write a draft, then revise for argument flow, evidence strength, and grammar. Finally, proofread and format according to the required style guide.",
      "worked_example": "A student chooses “The effects of caffeine on sleep quality.” She formulates the question, creates an outline, searches academic databases, takes notes on key studies, writes a draft, cites sources, and revises for clarity and coherence.",
      "misconception_hint": "A common error is to ignore the literature review, which can cause the research to miss important context and weaken the argument.",
      "key_points": [
        "Define a clear research question",
        "Create a detailed outline",
        "Use credible sources and cite correctly",
        "Revise and edit for coherence and grammar"
      ],
      "questions": [
        {
          "question_id": "qst_research-and-learning-skills-research-project-planning-and-writing-1",
          "version_id": "qvr_research-and-learning-skills-research-project-planning-and-writing-1-1",
          "prompt": "What is the first step in planning a research project?",
          "expected_answer": "Define your research question",
          "rubric": [
            "Identifies initial planning step",
            "Provides concise answer"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_research-and-learning-skills-research-project-planning-and-writing-2",
          "version_id": "qvr_research-and-learning-skills-research-project-planning-and-writing-2-1",
          "prompt": "Which element ensures your work is credible?",
          "expected_answer": "Proper citation",
          "rubric": [
            "Recognizes importance of citations",
            "States key credibility factor"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_research-and-learning-skills-research-project-planning-and-writing-3",
          "version_id": "qvr_research-and-learning-skills-research-project-planning-and-writing-3-1",
          "prompt": "Which of the following is NOT a recommended step when writing a research project?",
          "expected_answer": "Skipping the literature review",
          "rubric": [
            "Selects incorrect step",
            "Explains why it's not recommended"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Creating an outline",
            "Skipping the literature review",
            "Conducting peer review",
            "Revising drafts"
          ]
        }
      ]
    }
  ]
};
