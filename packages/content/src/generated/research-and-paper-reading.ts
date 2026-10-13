import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "research-and-paper-reading-foundations-draft",
  "domain_slug": "research-and-paper-reading",
  "title": "Intro to Research and Paper Reading",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_research-and-paper-reading-foundations-draft",
    "title": "Research And Paper Reading foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/research-and-paper-reading-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_research-and-paper-reading-research-basics",
      "title": "Understanding Research Fundamentals",
      "objective": "Identify the purpose and scope of academic research.",
      "skill_ids": [
        "skl_research-and-paper-reading-research-basics"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 20,
      "exit_criteria": "Explain the difference between research questions and hypotheses.",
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
      "unit_id": "unt_research-and-paper-reading-reading-research-papers",
      "title": "How to Read a Research Paper",
      "objective": "Apply a systematic approach to skim and comprehend a paper.",
      "skill_ids": [
        "skl_research-and-paper-reading-reading-research-papers"
      ],
      "prerequisite_unit_ids": [
        "unt_research-and-paper-reading-research-basics"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Summarize the methodology and main findings of a short paper.",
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
      "unit_id": "unt_research-and-paper-reading-literature-review-basics",
      "title": "Conducting a Literature Review",
      "objective": "Locate and evaluate relevant sources for a topic.",
      "skill_ids": [
        "skl_research-and-paper-reading-literature-review-basics"
      ],
      "prerequisite_unit_ids": [
        "unt_research-and-paper-reading-reading-research-papers"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Create a preliminary outline of sources and citations.",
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
      "unit_id": "unt_research-and-paper-reading-data-analysis-fundamentals",
      "title": "Analyzing Research Data",
      "objective": "Interpret basic statistical results in research papers.",
      "skill_ids": [
        "skl_research-and-paper-reading-data-analysis-fundamentals"
      ],
      "prerequisite_unit_ids": [
        "unt_research-and-paper-reading-literature-review-basics"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Critically assess the validity of data interpretations.",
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
      "unit_id": "unt_research-and-paper-reading-academic-writing-and-publishing",
      "title": "Writing and Publishing Your Research",
      "objective": "Draft a concise research paper following journal guidelines.",
      "skill_ids": [
        "skl_research-and-paper-reading-academic-writing-and-publishing"
      ],
      "prerequisite_unit_ids": [
        "unt_research-and-paper-reading-data-analysis-fundamentals"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Produce a complete draft ready for submission.",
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
      "skill_id": "skl_research-and-paper-reading-research-basics",
      "label": "Research Fundamentals Overview",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Academic research aims to generate new knowledge, solve problems, or answer questions within a specific field. Its purpose is to contribute credible, verifiable information that advances understanding and informs practice. The scope defines the boundaries of the study—such as population, time period, or geographic area—and guides decisions about methods, data collection, and analysis. By clearly stating purpose and scope, researchers ensure their work is focused, manageable, and relevant to the broader scholarly conversation.",
      "worked_example": "A researcher wants to know if a new teaching method improves student test scores. The purpose is to determine effectiveness, and the scope is high‑school students in District X over one semester.",
      "misconception_hint": "Remember, research purpose is not just to collect data; it guides the whole study.",
      "key_points": [
        "Define research problem",
        "State purpose and questions",
        "Set scope and boundaries"
      ],
      "questions": [
        {
          "question_id": "qst_research-and-paper-reading-research-basics-1",
          "version_id": "qvr_research-and-paper-reading-research-basics-1-1",
          "prompt": "What is the primary purpose of academic research?",
          "expected_answer": "To discover new knowledge",
          "rubric": [
            "Identifies purpose",
            "Correct phrase"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_research-and-paper-reading-research-basics-2",
          "version_id": "qvr_research-and-paper-reading-research-basics-2-1",
          "prompt": "How does the scope of a study influence its design?",
          "expected_answer": "It limits focus and resources",
          "rubric": [
            "Explains scope impact",
            "Clear description"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        }
      ]
    },
    {
      "skill_id": "skl_research-and-paper-reading-reading-research-papers",
      "label": "Reading Research Papers",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Learning to read a research paper efficiently means using a structured approach. First, skim the title, abstract, and headings to grasp the main idea and methods. Next, read the introduction to understand the problem and objectives. Then examine the methodology and results sections for key findings. Finally, review the conclusion and references to see how the work fits into the field. This systematic skimming and focused reading helps you retain essential information without getting lost in details.",
      "worked_example": "Suppose you open ‘Improving Image Segmentation with Attention Mechanisms’ (2023). 1) Skim title → know it’s about segmentation. 2) Read abstract → learn the problem (low accuracy) and method (attention). 3) Scan introduction → see motivation and contributions. 4) Glance methods → note CNN + attention module. 5) Glance results → accuracy improved by 5%. 6) Read conclusion → summary and future work. This quick pass gives you the paper’s core without deep reading.",
      "misconception_hint": "A common mistake is to read every word verbatim; focus on structure and key sentences instead.",
      "key_points": [
        "Title & abstract overview",
        "Structure scanning",
        "Identify methods & results",
        "Check conclusions"
      ],
      "questions": [
        {
          "question_id": "qst_research-and-paper-reading-reading-research-papers-1",
          "version_id": "qvr_research-and-paper-reading-reading-research-papers-1-1",
          "prompt": "What is the primary purpose of the abstract in a research paper?",
          "expected_answer": "Summarize main findings",
          "rubric": [
            "Identify abstract function",
            "Check comprehension"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_research-and-paper-reading-reading-research-papers-2",
          "version_id": "qvr_research-and-paper-reading-reading-research-papers-2-1",
          "prompt": "Which section typically describes how data were collected?",
          "expected_answer": "Methodology section",
          "rubric": [
            "Locate methods",
            "Confirm understanding"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_research-and-paper-reading-reading-research-papers-3",
          "version_id": "qvr_research-and-paper-reading-reading-research-papers-3-1",
          "prompt": "In a typical research paper, where are the key results usually presented?",
          "expected_answer": "Results section",
          "rubric": [
            "Select correct section",
            "Explain why others are wrong"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Discussion section",
            "Results section",
            "Methodology section",
            "Conclusion section"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_research-and-paper-reading-literature-review-basics",
      "label": "Literature Review Basics",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "A literature review gathers and evaluates existing studies related to your research question. You start by defining a clear scope, using keywords and databases to find relevant articles, books, and reports. After collecting sources, you read them critically, noting methodologies, findings, and gaps. Organizing the review chronologically, thematically, or methodologically helps present the current state of knowledge and identify where your work can contribute. This systematic approach ensures your research builds on reliable evidence.",
      "worked_example": "Suppose you are researching remote learning effectiveness. You search Google Scholar with terms “remote learning outcomes” and “student engagement”. You find 12 peer‑reviewed articles, 3 books, and 2 reports. You import them into Zotero, read each abstract, keep the 8 studies that used quantitative methods, and organize them by research design in a table. This table becomes the backbone of your literature review, showing how each study contributes to the overall picture.",
      "misconception_hint": "A common mistake is to copy and paste abstracts without analyzing their methods; always evaluate the research quality before including it.",
      "key_points": [
        "Define clear research scope",
        "Use keywords and databases",
        "Critically evaluate sources",
        "Organize findings logically"
      ],
      "questions": [
        {
          "question_id": "qst_research-and-paper-reading-literature-review-basics-1",
          "version_id": "qvr_research-and-paper-reading-literature-review-basics-1-1",
          "prompt": "What are two essential steps to start a literature review?",
          "expected_answer": "Define scope and search keywords",
          "rubric": [
            "Identifies scope",
            "Mentions search terms"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_research-and-paper-reading-literature-review-basics-2",
          "version_id": "qvr_research-and-paper-reading-literature-review-basics-2-1",
          "prompt": "Why is it important to evaluate sources before including them?",
          "expected_answer": "Check credibility and relevance",
          "rubric": [
            "Assesses source quality",
            "Explains relevance"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_research-and-paper-reading-literature-review-basics-3",
          "version_id": "qvr_research-and-paper-reading-literature-review-basics-3-1",
          "prompt": "Which tool is most helpful for organizing references during a literature review?",
          "expected_answer": "Citation manager",
          "rubric": [
            "Selects appropriate tool",
            "Explains usage"
          ],
          "difficulty": 0.7,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Word processor",
            "Statistical software",
            "Citation manager",
            "Web browser"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_research-and-paper-reading-data-analysis-fundamentals",
      "label": "Analyzing Research Data",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Analyzing research data means reading the numbers that authors present and understanding what they show about their findings. You will look for basic statistics such as means, standard deviations, and sample sizes to grasp the central tendency and spread of the data. A p‑value tells you whether the observed effect is likely due to chance, while confidence intervals give a range that probably contains the true value. By interpreting these elements you can judge the reliability and relevance of the study’s conclusions.",
      "worked_example": "A paper reports: \"The treatment group had a mean reduction of 15 mmHg (SD = 4 mmHg) compared with control, p = 0.01.\" Interpretation: The average drop in blood pressure was 15 mmHg, the typical variation was 4 mmHg, and the probability of seeing such a difference by chance alone is 1%, indicating a statistically significant effect.",
      "misconception_hint": "A common mistake is thinking a p‑value tells you the probability that the hypothesis is true.",
      "key_points": [
        "Read statistical symbols",
        "Interpret means and standard deviations",
        "Understand p‑values and significance",
        "Check confidence intervals"
      ],
      "questions": [
        {
          "question_id": "qst_research-and-paper-reading-data-analysis-fundamentals-1",
          "version_id": "qvr_research-and-paper-reading-data-analysis-fundamentals-1-1",
          "prompt": "What does a p-value of 0.04 indicate in a study?",
          "expected_answer": "Statistically significant at 5%",
          "rubric": [
            "Identify significance",
            "Correct interpretation"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_research-and-paper-reading-data-analysis-fundamentals-2",
          "version_id": "qvr_research-and-paper-reading-data-analysis-fundamentals-2-1",
          "prompt": "How would you describe a 95% confidence interval of [10, 20]?",
          "expected_answer": "Likely contains true mean",
          "rubric": [
            "Interpret CI",
            "Correct description"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_research-and-paper-reading-data-analysis-fundamentals-3",
          "version_id": "qvr_research-and-paper-reading-data-analysis-fundamentals-3-1",
          "prompt": "Which of the following best describes a mean?",
          "expected_answer": "Average value",
          "rubric": [
            "Identify mean definition",
            "Select correct option"
          ],
          "difficulty": 0.3,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "Median value",
            "Mode value",
            "Range value",
            "Average value"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_research-and-paper-reading-academic-writing-and-publishing",
      "label": "Writing & Publishing Research",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "In this unit you will learn how to turn your research findings into a polished manuscript that meets a journal’s requirements. You will discover the essential sections of a research paper, how to format headings, citations, and figures, and why adhering to word limits and style guides matters. You will also explore the submission process, including choosing the right journal, preparing a cover letter, and responding to peer reviewers. By the end, you will have a complete draft ready for publication.",
      "worked_example": "Title: \"Optimizing Solar Panel Efficiency Using Nanocoating Techniques\"\\nAbstract: This study investigates the impact of a novel nanocoating on solar panel performance under varying temperatures. Results show a 12% increase in efficiency compared to uncoated panels.\\nKeywords: solar panels, nanocoating, efficiency, renewable energy\\n1. Introduction\\n...\\n2. Methodology\\n...\\n3. Results\\n...\\n4. Discussion\\n...\\n5. Conclusion\\n...",
      "misconception_hint": "Remember, ignoring journal guidelines will likely lead to immediate rejection.",
      "key_points": [
        "Follow journal formatting rules",
        "Structure your paper with clear sections",
        "Include proper citations and references",
        "Select the right journal and prepare a cover letter"
      ],
      "questions": [
        {
          "question_id": "qst_research-and-paper-reading-academic-writing-and-publishing-1",
          "version_id": "qvr_research-and-paper-reading-academic-writing-and-publishing-1-1",
          "prompt": "What is the first section typically written after the abstract in a standard research paper?",
          "expected_answer": "Results section",
          "rubric": [
            "Identify correct order",
            "Check section hierarchy"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_research-and-paper-reading-academic-writing-and-publishing-2",
          "version_id": "qvr_research-and-paper-reading-academic-writing-and-publishing-2-1",
          "prompt": "Which element ensures your work is linked to prior studies?",
          "expected_answer": "Citation list",
          "rubric": [
            "Include references",
            "Show source connections"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_research-and-paper-reading-academic-writing-and-publishing-3",
          "version_id": "qvr_research-and-paper-reading-academic-writing-and-publishing-3-1",
          "prompt": "What should you do if a journal requires a specific word count?",
          "expected_answer": "Edit to fit",
          "rubric": [
            "Adhere to guidelines",
            "Manage length"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Edit to fit",
            "Ignore the limit",
            "Double the limit",
            "Submit anyway"
          ]
        }
      ]
    }
  ]
};
