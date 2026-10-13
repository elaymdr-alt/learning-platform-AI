import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "financial-literacy-foundations-draft",
  "domain_slug": "financial-literacy",
  "title": "Financial Literacy for Adults",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_financial-literacy-foundations-draft",
    "title": "Financial Literacy foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/financial-literacy-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_financial-literacy-understanding-money-basics",
      "title": "What Is Money?",
      "objective": "Identify the basic forms and functions of money in daily life.",
      "skill_ids": [
        "skl_financial-literacy-understanding-money-basics"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Explain how money is used as a medium of exchange, unit of account, and store of value.",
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
      "unit_id": "unt_financial-literacy-budgeting-fundamentals",
      "title": "Creating a Simple Budget",
      "objective": "Create a basic monthly budget that tracks income and essential expenses.",
      "skill_ids": [
        "skl_financial-literacy-budgeting-fundamentals"
      ],
      "prerequisite_unit_ids": [
        "unt_financial-literacy-understanding-money-basics"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "Demonstrate a functional budget that balances income with spending categories.",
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
      "unit_id": "unt_financial-literacy-managing-credit-responsibly",
      "title": "Understanding Credit and Its Impact",
      "objective": "Recognize how credit works and why maintaining good credit matters.",
      "skill_ids": [
        "skl_financial-literacy-managing-credit-responsibly"
      ],
      "prerequisite_unit_ids": [
        "unt_financial-literacy-budgeting-fundamentals"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Explain the components of a credit report and the importance of timely payments.",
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
      "unit_id": "unt_financial-literacy-basic-investing-concepts",
      "title": "Introduction to Investing",
      "objective": "Explore different investment options such as savings accounts, bonds, and stocks.",
      "skill_ids": [
        "skl_financial-literacy-basic-investing-concepts"
      ],
      "prerequisite_unit_ids": [
        "unt_financial-literacy-managing-credit-responsibly"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Identify a suitable low‑risk investment strategy based on personal goals.",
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
      "unit_id": "unt_financial-literacy-financial-planning-for-goals",
      "title": "Setting and Achieving Financial Goals",
      "objective": "Develop a realistic financial plan to meet short‑ and long‑term objectives.",
      "skill_ids": [
        "skl_financial-literacy-financial-planning-for-goals"
      ],
      "prerequisite_unit_ids": [
        "unt_financial-literacy-basic-investing-concepts"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Produce a step‑by‑step action plan with timelines and milestones for major financial goals.",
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
      "skill_id": "skl_financial-literacy-understanding-money-basics",
      "label": "What Is Money?",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Money is anything widely accepted as payment for goods and services. It comes in physical forms like coins and paper bills, as well as digital forms such as bank balances and mobile payments. Money serves three key functions: it acts as a medium of exchange, allowing people to trade without barter; it provides a unit of account, giving prices a common measure; and it stores value, letting people save purchasing power for later. Understanding these basics helps you manage everyday transactions.",
      "worked_example": "If you buy a coffee for $3, you give the shop $3 in cash (coins and bills), which the shop can use to pay for its supplies, store it, or count prices.",
      "misconception_hint": "Money is not just paper; it includes digital balances and other forms.",
      "key_points": [
        "Physical forms",
        "Digital forms",
        "Three functions",
        "Everyday use"
      ],
      "questions": [
        {
          "question_id": "qst_financial-literacy-understanding-money-basics-1",
          "version_id": "qvr_financial-literacy-understanding-money-basics-1-1",
          "prompt": "Name two common physical forms of money.",
          "expected_answer": "coins and bills",
          "rubric": [
            "Identify physical forms",
            "Recall examples"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_financial-literacy-understanding-money-basics-2",
          "version_id": "qvr_financial-literacy-understanding-money-basics-2-1",
          "prompt": "What are the three main functions of money?",
          "expected_answer": "medium of exchange",
          "rubric": [
            "Explain functions",
            "State key roles"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        }
      ]
    },
    {
      "skill_id": "skl_financial-literacy-budgeting-fundamentals",
      "label": "Creating a Simple Budget",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Creating a simple budget helps you see where your money goes each month. First, write down all sources of income, such as wages or benefits. Next, list essential expenses like rent, utilities, groceries, and transportation. Add any optional costs you want to include, such as entertainment. Subtract total expenses from income to find your surplus or deficit. If you have a deficit, look for areas to cut back. A clear budget lets you plan for savings and avoid debt.",
      "worked_example": "Income: $2,500 (job). Expenses: Rent $1,200, Utilities $150, Groceries $300, Transportation $100. Total expenses = $1,750. Surplus = $2,500 - $1,750 = $750. The budget shows $750 left for savings each month.",
      "misconception_hint": "A budget must include all regular bills to be useful; ignoring them gives a false picture of your finances.",
      "key_points": [
        "List all income sources",
        "Identify essential expenses",
        "Calculate surplus/deficit",
        "Adjust to save money"
      ],
      "questions": [
        {
          "question_id": "qst_financial-literacy-budgeting-fundamentals-1",
          "version_id": "qvr_financial-literacy-budgeting-fundamentals-1-1",
          "prompt": "What is the first step in creating a simple budget?",
          "expected_answer": "Write down all income sources",
          "rubric": [
            "Identify income",
            "List sources"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_financial-literacy-budgeting-fundamentals-2",
          "version_id": "qvr_financial-literacy-budgeting-fundamentals-2-1",
          "prompt": "How do you find out if you have money left over each month?",
          "expected_answer": "Subtract expenses from income",
          "rubric": [
            "Calculate surplus",
            "Use subtraction"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_financial-literacy-budgeting-fundamentals-3",
          "version_id": "qvr_financial-literacy-budgeting-fundamentals-3-1",
          "prompt": "Which of the following is NOT considered an essential expense?",
          "expected_answer": "Gym membership",
          "rubric": [
            "Identify non-essential",
            "Select correct option"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Rent",
            "Gym membership",
            "Utilities",
            "Groceries"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_financial-literacy-managing-credit-responsibly",
      "label": "Credit Basics Overview",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Credit is a borrowing tool that lets you obtain money or goods now and pay later. Lenders evaluate your reliability using a credit score, which reflects your repayment history. A good score means banks see you as low risk, offering lower interest rates and easier loan approvals. Poor credit can result in higher rates or denied credit, increasing borrowing costs. Understanding how credit works and keeping a strong score helps you save money and achieve financial goals more easily.",
      "worked_example": "Borrow $1,000 at 5% annual interest. Monthly payment = $85.60 for 12 months. Total paid = $1,027.20, so $27.20 is interest. This shows how interest adds cost when using credit.",
      "misconception_hint": "Remember, credit is not free money; it must be repaid with interest.",
      "key_points": [
        "What credit is",
        "How interest works",
        "Why credit scores matter",
        "Building good credit habits"
      ],
      "questions": [
        {
          "question_id": "qst_financial-literacy-managing-credit-responsibly-1",
          "version_id": "qvr_financial-literacy-managing-credit-responsibly-1-1",
          "prompt": "What does a credit score represent?",
          "expected_answer": "A numeric rating",
          "rubric": [
            "Correct definition",
            "Mentions numeric rating"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_financial-literacy-managing-credit-responsibly-2",
          "version_id": "qvr_financial-literacy-managing-credit-responsibly-2-1",
          "prompt": "Why is maintaining good credit important?",
          "expected_answer": "It lowers interest rates",
          "rubric": [
            "Shows benefit of good credit",
            "Mentions interest rates"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_financial-literacy-managing-credit-responsibly-3",
          "version_id": "qvr_financial-literacy-managing-credit-responsibly-3-1",
          "prompt": "Which of the following best describes a credit score?",
          "expected_answer": "Creditworthiness rating",
          "rubric": [
            "Select correct definition",
            "Identify credit score meaning"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Your bank balance",
            "A savings account number",
            "Creditworthiness rating",
            "Your employment history"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_financial-literacy-basic-investing-concepts",
      "label": "Intro to Investing",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Investing means using money today to potentially earn more in the future. You can choose different tools: a savings account offers low risk and modest interest, bonds provide fixed payments and moderate risk, and stocks represent ownership in companies that can grow or decline. Each option has its own return level and risk profile, so it’s important to understand how they work before deciding where to place your money. Starting small and learning the basics helps build confidence and a solid financial foundation.",
      "worked_example": "If you deposit $2,000 in a high‑yield savings account that pays 3% interest per year, after one year you will have $2,060 ($2,000 + $60 interest).",
      "misconception_hint": "Remember, stocks can rise or fall sharply, so past gains do not guarantee future returns.",
      "key_points": [
        "Savings accounts: low risk, modest returns",
        "Bonds: fixed interest, moderate risk",
        "Stocks: ownership, higher potential return",
        "Diversify: spread risk across options"
      ],
      "questions": [
        {
          "question_id": "qst_financial-literacy-basic-investing-concepts-1",
          "version_id": "qvr_financial-literacy-basic-investing-concepts-1-1",
          "prompt": "What is a key characteristic of bonds?",
          "expected_answer": "Fixed interest payments",
          "rubric": [
            "Identifies fixed interest",
            "Mentions moderate risk"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_financial-literacy-basic-investing-concepts-2",
          "version_id": "qvr_financial-literacy-basic-investing-concepts-2-1",
          "prompt": "Why might someone choose a savings account over stocks?",
          "expected_answer": "Lower risk",
          "rubric": [
            "Explains risk preference"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_financial-literacy-basic-investing-concepts-3",
          "version_id": "qvr_financial-literacy-basic-investing-concepts-3-1",
          "prompt": "Which investment typically offers the highest potential return?",
          "expected_answer": "Stocks",
          "rubric": [
            "Identifies highest return",
            "Explains risk‑return trade‑off"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Savings account",
            "Bonds",
            "CDs",
            "Stocks"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_financial-literacy-financial-planning-for-goals",
      "label": "Financial Goal Setting",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Setting and achieving financial goals helps you direct your money toward what matters most, whether it’s an emergency fund, a home down‑payment, or retirement. This unit teaches you how to define clear, realistic goals, break them into timelines, and create a simple plan that tracks progress. You’ll learn to prioritize goals, estimate required savings, and adjust your budget accordingly, ensuring each step moves you closer to your financial dreams.",
      "worked_example": "If you want a $5,000 vacation in 2 years and currently have $1,000 saved, you need $4,000 more. With 24 months left, you must save $4,000 ÷ 24 = $167 per month. Adjust your budget to free up this amount, and set a monthly reminder to transfer $167 to a dedicated vacation account.",
      "misconception_hint": "A common mistake is setting goals without a timeline, which makes it hard to track progress and stay motivated.",
      "key_points": [
        "Define specific, measurable goals",
        "Create a timeline and break goals into steps",
        "Calculate required savings and adjust budget",
        "Review and adjust plan regularly"
      ],
      "questions": [
        {
          "question_id": "qst_financial-literacy-financial-planning-for-goals-1",
          "version_id": "qvr_financial-literacy-financial-planning-for-goals-1-1",
          "prompt": "What is the first step in setting a financial goal?",
          "expected_answer": "Make it specific",
          "rubric": [
            "Identifies need for specificity",
            "Recognizes SMART element"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_financial-literacy-financial-planning-for-goals-2",
          "version_id": "qvr_financial-literacy-financial-planning-for-goals-2-1",
          "prompt": "How can you determine how much you need to save each month for a $12,000 car in 4 years?",
          "expected_answer": "Divide total by months",
          "rubric": [
            "Calculates monthly savings",
            "Uses division method"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_financial-literacy-financial-planning-for-goals-3",
          "version_id": "qvr_financial-literacy-financial-planning-for-goals-3-1",
          "prompt": "Which of the following is NOT a recommended practice when tracking financial goals?",
          "expected_answer": "Ignore unexpected expenses",
          "rubric": [
            "Identifies poor habit",
            "Recognizes best practice"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Ignore unexpected expenses",
            "Set unrealistic deadlines",
            "Update your budget monthly",
            "Use a savings tracker"
          ]
        }
      ]
    }
  ]
};
