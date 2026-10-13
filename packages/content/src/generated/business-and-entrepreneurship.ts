import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "business-and-entrepreneurship-foundations-draft",
  "domain_slug": "business-and-entrepreneurship",
  "title": "Introductory Business and Entrepreneurship for Adults",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_business-and-entrepreneurship-foundations-draft",
    "title": "Business And Entrepreneurship foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/business-and-entrepreneurship-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_business-and-entrepreneurship-understanding-entrepreneurship",
      "title": "What Is Entrepreneurship?",
      "objective": "Identify the core concepts and definitions of entrepreneurship.",
      "skill_ids": [
        "skl_business-and-entrepreneurship-understanding-entrepreneurship"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Explain in writing what entrepreneurship means and why it matters.",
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
      "unit_id": "unt_business-and-entrepreneurship-basic-business-models",
      "title": "Fundamentals of Business Models",
      "objective": "Analyze simple business model components such as value proposition and revenue streams.",
      "skill_ids": [
        "skl_business-and-entrepreneurship-basic-business-models"
      ],
      "prerequisite_unit_ids": [
        "unt_business-and-entrepreneurship-understanding-entrepreneurship"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "Create a one‑page summary of a basic business model for a hypothetical venture.",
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
      "unit_id": "unt_business-and-entrepreneurship-planning-a-minimum-viable-product",
      "title": "Developing a Minimum Viable Product (MVP)",
      "objective": "Apply the MVP concept to outline a simple product prototype.",
      "skill_ids": [
        "skl_business-and-entrepreneurship-planning-a-minimum-viable-product"
      ],
      "prerequisite_unit_ids": [
        "unt_business-and-entrepreneurship-basic-business-models"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Produce a concise MVP plan detailing key features, target users, and validation steps.",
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
      "unit_id": "unt_business-and-entrepreneurship-basic-financial-literacy",
      "title": "Essential Financial Literacy for Entrepreneurs",
      "objective": "Calculate basic financial metrics including startup costs and break‑even points.",
      "skill_ids": [
        "skl_business-and-entrepreneurship-basic-financial-literacy"
      ],
      "prerequisite_unit_ids": [
        "unt_business-and-entrepreneurship-planning-a-minimum-viable-product"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Prepare a simple budget and break‑even analysis for a small business idea.",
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
      "unit_id": "unt_business-and-entrepreneurship-launching-and-measuring-a-venture",
      "title": "Launching and Measuring Your Venture",
      "objective": "Implement a launch strategy and use key performance indicators to evaluate early performance.",
      "skill_ids": [
        "skl_business-and-entrepreneurship-launching-and-measuring-a-venture"
      ],
      "prerequisite_unit_ids": [
        "unt_business-and-entrepreneurship-basic-financial-literacy"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Develop a launch checklist and a set of measurable goals to track the first three months of operation.",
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
      "skill_id": "skl_business-and-entrepreneurship-understanding-entrepreneurship",
      "label": "Entrepreneurship Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Entrepreneurship is the process of identifying opportunities, organizing resources, and creating new ventures to produce goods or services. It involves recognizing unmet needs, developing innovative ideas, taking calculated risks, and managing uncertainty to deliver value. Entrepreneurs combine vision, creativity, and perseverance to turn concepts into sustainable businesses, often adapting to feedback and market changes. Understanding these core ideas helps adults see how they can start and grow successful enterprises.",
      "worked_example": "Maria notices coworkers have trouble finding trustworthy pet sitters. She surveys friends, builds a basic website listing vetted sitters, spends $200 on a domain and ads, and starts receiving bookings within a week, demonstrating the entrepreneurial cycle from idea to launch.",
      "misconception_hint": "Remember, entrepreneurship isn’t just about having a great idea; it also requires execution and risk management.",
      "key_points": [
        "Opportunity identification",
        "Resource mobilization",
        "Risk management",
        "Value creation"
      ],
      "questions": [
        {
          "question_id": "qst_business-and-entrepreneurship-understanding-entrepreneurship-1",
          "version_id": "qvr_business-and-entrepreneurship-understanding-entrepreneurship-1-1",
          "prompt": "What is the primary focus of entrepreneurship?",
          "expected_answer": "Identifying opportunities",
          "rubric": [
            "Recognizes core focus",
            "Provides definition"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_business-and-entrepreneurship-understanding-entrepreneurship-2",
          "version_id": "qvr_business-and-entrepreneurship-understanding-entrepreneurship-2-1",
          "prompt": "Which trait combines vision, creativity, and perseverance in entrepreneurship?",
          "expected_answer": "Innovation drive",
          "rubric": [
            "Shows understanding of key traits",
            "Links vision and creativity"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_business-and-entrepreneurship-understanding-entrepreneurship-3",
          "version_id": "qvr_business-and-entrepreneurship-understanding-entrepreneurship-3-1",
          "prompt": "Which of the following best defines entrepreneurship?",
          "expected_answer": "Creating new value through innovation",
          "rubric": [
            "Selects correct definition",
            "Rejects incorrect alternatives"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Running an existing business efficiently",
            "Creating new value through innovation",
            "Investing money without involvement in operations",
            "Copying established business models exactly"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_business-and-entrepreneurship-basic-business-models",
      "label": "Business Model Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "A business model explains how a company creates, delivers, and captures value. It outlines the value proposition—the unique benefit that attracts customers—and the revenue streams that generate income. Understanding these basics helps you see how products, costs, and activities fit together to sustain a venture. By analyzing simple components, you can assess whether your idea is viable and where improvements are needed. This unit focuses on identifying key parts like value proposition, revenue streams, cost structure, and key activities to build a clear, workable model.",
      "worked_example": "A local bakery offers fresh, organic bread; its value proposition is healthy flavor, and revenue streams come from daily sales and weekly subscription boxes.",
      "misconception_hint": "Think of a business model as a complete map, not just a single idea like the product alone.",
      "key_points": [
        "Value Proposition",
        "Revenue Streams",
        "Cost Structure",
        "Key Activities"
      ],
      "questions": [
        {
          "question_id": "qst_business-and-entrepreneurship-basic-business-models-1",
          "version_id": "qvr_business-and-entrepreneurship-basic-business-models-1-1",
          "prompt": "What is a value proposition in a business model?",
          "expected_answer": "Why customers choose product",
          "rubric": [
            "Identifies purpose",
            "Relates to value"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_business-and-entrepreneurship-basic-business-models-2",
          "version_id": "qvr_business-and-entrepreneurship-basic-business-models-2-1",
          "prompt": "Name one common revenue stream for a subscription service.",
          "expected_answer": "Recurring monthly fees",
          "rubric": [
            "Identifies recurring income",
            "Mentions subscription model"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_business-and-entrepreneurship-basic-business-models-3",
          "version_id": "qvr_business-and-entrepreneurship-basic-business-models-3-1",
          "prompt": "Which component of a business model describes how a company delivers value to customers?",
          "expected_answer": "Value Proposition",
          "rubric": [
            "Selects correct component",
            "Explains delivery method"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Cost Structure",
            "Key Resources",
            "Value Proposition",
            "Revenue Streams"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_business-and-entrepreneurship-planning-a-minimum-viable-product",
      "label": "Developing a Minimum Viable Product",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Developing a Minimum Viable Product (MVP) means creating the simplest version of a product that still delivers its core value to early users. The focus is not on building a complete solution but on learning quickly what customers really need. By releasing an MVP, entrepreneurs can test assumptions, gather real feedback, and iterate before investing heavily. This approach reduces risk, saves time, and helps align the product with market demand, ensuring that further development is guided by actual user behavior rather than guesswork.",
      "worked_example": "A small bakery creates a simple online ordering form with only two fields: name and phone number. They test it with 10 customers to see if the process works and gather feedback, then iterate.",
      "misconception_hint": "Remember, an MVP is not a finished product; it’s the smallest version that can be released to learn, not to impress.",
      "key_points": [
        "Define core value",
        "Build minimal features",
        "Test with real users",
        "Iterate based on feedback"
      ],
      "questions": [
        {
          "question_id": "qst_business-and-entrepreneurship-planning-a-minimum-viable-product-1",
          "version_id": "qvr_business-and-entrepreneurship-planning-a-minimum-viable-product-1-1",
          "prompt": "What is the primary goal of an MVP?",
          "expected_answer": "Validate assumptions",
          "rubric": [
            "Identify purpose",
            "Explain learning focus"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_business-and-entrepreneurship-planning-a-minimum-viable-product-2",
          "version_id": "qvr_business-and-entrepreneurship-planning-a-minimum-viable-product-2-1",
          "prompt": "Name one key activity performed during MVP development.",
          "expected_answer": "Test with users",
          "rubric": [
            "Describe testing",
            "Highlight feedback"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "application"
        }
      ]
    },
    {
      "skill_id": "skl_business-and-entrepreneurship-basic-financial-literacy",
      "label": "Financial Literacy Basics",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Understanding basic financial metrics helps entrepreneurs plan, monitor, and grow their ventures. You will learn to identify startup costs, separate fixed and variable expenses, and calculate the break‑even point—the moment when revenue covers all costs. By mastering these calculations, you can make informed decisions about pricing, funding needs, and profitability timelines, reducing risk and improving chances of success.",
      "worked_example": "Suppose a startup has $12,000 in total startup costs and expects a monthly profit of $800 (revenue $5,000 minus expenses $4,200). Break‑even months = Startup Costs ÷ Monthly Profit = $12,000 ÷ $800 = 15 months. After 15 months, the business will have recovered all its initial costs and become profitable.",
      "misconception_hint": "Remember, the break‑even point includes all fixed costs, not just a portion of them.",
      "key_points": [
        "Calculate startup costs",
        "Distinguish fixed vs variable costs",
        "Compute break‑even point",
        "Interpret profit margins"
      ],
      "questions": [
        {
          "question_id": "qst_business-and-entrepreneurship-basic-financial-literacy-1",
          "version_id": "qvr_business-and-entrepreneurship-basic-financial-literacy-1-1",
          "prompt": "If a business has $18,000 in startup costs and expects a monthly profit of $900, how many months will it take to break even?",
          "expected_answer": "20 months",
          "rubric": [
            "Correct calculation",
            "Units included"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_business-and-entrepreneurship-basic-financial-literacy-2",
          "version_id": "qvr_business-and-entrepreneurship-basic-financial-literacy-2-1",
          "prompt": "A company’s fixed costs are $7,500 and its contribution margin ratio is 0.3. What is the break‑even sales amount?",
          "expected_answer": "25000 dollars",
          "rubric": [
            "Correct formula use",
            "Units correct"
          ],
          "difficulty": 0.7,
          "format": "short_answer",
          "capability_level": "application"
        }
      ]
    },
    {
      "skill_id": "skl_business-and-entrepreneurship-launching-and-measuring-a-venture",
      "label": "Launch & Measure Venture",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Launching a venture means moving from idea to market presence and requires a clear plan that reaches your target customers, creates initial buzz, and establishes measurable goals. You need to set up distribution channels, promotional activities, and a simple tracking system for key performance indicators such as sales, website traffic, and customer feedback. By monitoring these metrics daily, you can quickly spot what works, adjust tactics, and ensure the business stays on a sustainable growth path.",
      "worked_example": "Suppose a new online course costs $3,000 to market and attracts 150 sign‑ups. The Customer Acquisition Cost (CAC) is $3,000 ÷ 150 = $20 per student. If each student pays $199 for the course, the Revenue Per User (RPU) is $199, giving a CAC‑to‑RPU ratio of about 0.10, indicating a profitable launch.",
      "misconception_hint": "Remember, a launch is not a one‑time event; you must continuously track metrics, gather customer feedback, and iterate your strategy to improve results and avoid early failure.",
      "key_points": [
        "Define target audience and launch channels",
        "Set clear KPIs and tracking systems",
        "Monitor daily and adjust tactics",
        "Measure ROI and profitability"
      ],
      "questions": [
        {
          "question_id": "qst_business-and-entrepreneurship-launching-and-measuring-a-venture-1",
          "version_id": "qvr_business-and-entrepreneurship-launching-and-measuring-a-venture-1-1",
          "prompt": "What does CAC stand for in entrepreneurial metrics?",
          "expected_answer": "Customer Acquisition Cost",
          "rubric": [
            "Identify acronym",
            "State full term"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_business-and-entrepreneurship-launching-and-measuring-a-venture-3",
          "version_id": "qvr_business-and-entrepreneurship-launching-and-measuring-a-venture-3-1",
          "prompt": "Which metric best indicates long‑term profitability of a venture?",
          "expected_answer": "Customer Lifetime Value",
          "rubric": [
            "Select correct metric",
            "Explain why it matters"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Monthly Recurring Revenue",
            "Gross Margin",
            "Break‑Even Point",
            "Customer Lifetime Value"
          ]
        }
      ]
    }
  ]
};
