import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "data-science-foundations-draft",
  "domain_slug": "data-science",
  "title": "Introduction to Data Science for Adults",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_data-science-foundations-draft",
    "title": "Data Science foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/data-science-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_data-science-intro-to-data-science",
      "title": "What Is Data Science?",
      "objective": "Explore the definition and real-world applications of data science.",
      "skill_ids": [
        "skl_data-science-intro-to-data-science"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 20,
      "exit_criteria": "You will identify common data science projects and their impact on business decisions.",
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
      "unit_id": "unt_data-science-understanding-data",
      "title": "Types and Sources of Data",
      "objective": "Learn how to classify different data types and locate reliable data sources.",
      "skill_ids": [
        "skl_data-science-understanding-data"
      ],
      "prerequisite_unit_ids": [
        "unt_data-science-intro-to-data-science"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 25,
      "exit_criteria": "You will categorize sample datasets and describe where each originates.",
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
      "unit_id": "unt_data-science-basic-statistics-and-probability",
      "title": "Foundations of Statistics",
      "objective": "Master essential statistical concepts needed for data analysis.",
      "skill_ids": [
        "skl_data-science-basic-statistics-and-probability"
      ],
      "prerequisite_unit_ids": [
        "unt_data-science-understanding-data"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "You will compute basic descriptive statistics and interpret their meaning.",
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
      "unit_id": "unt_data-science-programming-for-data-analysis",
      "title": "Programming Basics with Python",
      "objective": "Acquire fundamental Python skills for data manipulation and visualization.",
      "skill_ids": [
        "skl_data-science-programming-for-data-analysis"
      ],
      "prerequisite_unit_ids": [
        "unt_data-science-basic-statistics-and-probability"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "You will write simple scripts to clean and plot a small dataset.",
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
      "unit_id": "unt_data-science-machine-learning-fundamentals",
      "title": "Intro to Machine Learning",
      "objective": "Understand core machine learning ideas and simple algorithms.",
      "skill_ids": [
        "skl_data-science-machine-learning-fundamentals"
      ],
      "prerequisite_unit_ids": [
        "unt_data-science-programming-for-data-analysis"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "You will train a basic model on sample data and explain its predictions.",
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
      "skill_id": "skl_data-science-intro-to-data-science",
      "label": "Data Science Overview",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Data science is the field that turns raw data into useful knowledge. It blends domain expertise, mathematical methods, and computer programming to explore patterns, predict outcomes, and guide decisions. By collecting, cleaning, and analyzing data from sources like surveys, sensors, or web logs, data scientists create insights that businesses, governments, and researchers can act on. The ultimate aim is to turn numbers into actionable strategies that improve products, services, and understanding of the world.",
      "worked_example": "A retailer uses sales data to predict next month's inventory needs by analyzing past sales trends.",
      "misconception_hint": "Remember, data science combines domain expertise, math, and computing—not just coding.",
      "key_points": [
        "Turns data into insights",
        "Combines statistics and programming",
        "Drives decision‑making",
        "Applied across many fields"
      ],
      "questions": [
        {
          "question_id": "qst_data-science-intro-to-data-science-1",
          "version_id": "qvr_data-science-intro-to-data-science-1-1",
          "prompt": "What is the primary goal of data science?",
          "expected_answer": "Extract insights",
          "rubric": [
            "Identify core purpose",
            "Define key outcome"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_data-science-intro-to-data-science-2",
          "version_id": "qvr_data-science-intro-to-data-science-2-1",
          "prompt": "Name one real‑world application of data science.",
          "expected_answer": "Retail forecasting",
          "rubric": [
            "Provide example",
            "Show practical use"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_data-science-intro-to-data-science-3",
          "version_id": "qvr_data-science-intro-to-data-science-3-1",
          "prompt": "Which of the following is NOT a typical step in a data science project?",
          "expected_answer": "Collecting hardware components",
          "rubric": [
            "Identify incorrect step",
            "Select non‑standard activity"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Data collection",
            "Collecting hardware components",
            "Exploratory analysis",
            "Model training"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_data-science-understanding-data",
      "label": "Data Types & Sources",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Data Science works with many kinds of information. You can sort data into types such as numeric (numbers like age), categorical (labels like city names), text (free‑form sentences), time‑series (measurements over time), and spatial (geographic coordinates). Data also falls into structured forms that fit neatly into tables, and unstructured forms like images or social‑media posts. Finding good data means checking reliable sources such as government databases, public APIs, academic repositories, and curated platforms like Kaggle.",
      "worked_example": "If you load a CSV with columns 'Age' (numeric) and 'City' (categorical), you classify Age as numeric data and City as categorical data. You can obtain this dataset from the US Census Bureau website, which provides reliable, licensed public data.",
      "misconception_hint": "Remember, not all data is numeric—categorical data records labels, not numbers.",
      "key_points": [
        "Identify data type (numeric, categorical, text, time‑series, spatial)",
        "Distinguish structured vs unstructured data",
        "Locate reputable sources (government, academic, public APIs)",
        "Check data quality and licensing"
      ],
      "questions": [
        {
          "question_id": "qst_data-science-understanding-data-1",
          "version_id": "qvr_data-science-understanding-data-1-1",
          "prompt": "What are the two main categories of data based on structure?",
          "expected_answer": "Structured and unstructured",
          "rubric": [
            "Identify main structural categories",
            "Recall basic classification"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_data-science-understanding-data-2",
          "version_id": "qvr_data-science-understanding-data-2-1",
          "prompt": "Name one reliable source for open government data.",
          "expected_answer": "US Census Bureau",
          "rubric": [
            "Recall example source",
            "Identify official data provider"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_data-science-understanding-data-3",
          "version_id": "qvr_data-science-understanding-data-3-1",
          "prompt": "Which of the following is an example of categorical data?",
          "expected_answer": "City of residence",
          "rubric": [
            "Distinguish categorical vs numeric",
            "Select correct data type"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Age in years",
            "Temperature in Celsius",
            "City of residence",
            "Stock price daily"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_data-science-basic-statistics-and-probability",
      "label": "Foundations of Statistics",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Statistics helps you turn raw numbers into useful insights. You’ll learn how to summarize data with measures like mean, median, and mode, understand variability with range and standard deviation, and explore relationships using basic probability. These tools let you describe patterns, make predictions, and evaluate uncertainty—key skills for any data science project. By the end of this unit, you’ll be comfortable interpreting simple data sets and choosing the right statistical method for your analysis.",
      "worked_example": "To find the mean of 2, 4, 6, 8: sum = 2+4+6+8 = 20; count = 4; mean = 20 ÷ 4 = 5.",
      "misconception_hint": "Remember, the mean is the sum divided by the count, not the middle value.",
      "key_points": [
        "Mean, median, mode",
        "Range and standard deviation",
        "Basic probability",
        "Choosing appropriate measures"
      ],
      "questions": [
        {
          "question_id": "qst_data-science-basic-statistics-and-probability-1",
          "version_id": "qvr_data-science-basic-statistics-and-probability-1-1",
          "prompt": "What is the formula for calculating the mean of a data set?",
          "expected_answer": "Sum divided by count",
          "rubric": [
            "Identify correct formula",
            "State sum/count relationship"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_data-science-basic-statistics-and-probability-2",
          "version_id": "qvr_data-science-basic-statistics-and-probability-2-1",
          "prompt": "Which measure of central tendency is most affected by outliers?",
          "expected_answer": "Mean",
          "rubric": [
            "Know impact of outliers",
            "Select appropriate measure"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_data-science-basic-statistics-and-probability-3",
          "version_id": "qvr_data-science-basic-statistics-and-probability-3-1",
          "prompt": "In a normal distribution, approximately what percentage of data lies within one standard deviation of the mean?",
          "expected_answer": "Sixty eight percent",
          "rubric": [
            "Recall empirical rule",
            "Select correct percentage"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "68%",
            "95%",
            "99.7%",
            "Sixty eight percent"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_data-science-programming-for-data-analysis",
      "label": "Python Basics for Data",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Programming Basics with Python introduces you to the core tools you’ll use for data manipulation and visualization. You’ll learn how to declare variables, work with common data types like numbers, strings, and lists, and perform basic operations. The unit covers writing simple scripts, importing libraries such as pandas and matplotlib, and using functions to clean and explore data. By the end, you’ll be able to load a CSV file, filter rows, and create a basic plot, giving you a solid foundation for more advanced data‑science tasks.",
      "worked_example": "import pandas as pd\ndf = pd.read_csv('data.csv')\nadult = df[df['age'] > 30]\nadult.plot(x='year', y='sales')",
      "misconception_hint": "A common mistake is forgetting to import the required library before using its functions, which will cause a NameError.",
      "key_points": [
        "Variables and data types",
        "Basic operators and expressions",
        "Reading/writing CSV files with pandas",
        "Creating simple plots with matplotlib"
      ],
      "questions": [
        {
          "question_id": "qst_data-science-programming-for-data-analysis-1",
          "version_id": "qvr_data-science-programming-for-data-analysis-1-1",
          "prompt": "What is the purpose of the pandas library in data science?",
          "expected_answer": "Data manipulation and analysis",
          "rubric": [
            "Identify purpose",
            "Library function"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_data-science-programming-for-data-analysis-2",
          "version_id": "qvr_data-science-programming-for-data-analysis-2-1",
          "prompt": "Which function is used to read a CSV file into a DataFrame?",
          "expected_answer": "read_csv",
          "rubric": [
            "Recall function name",
            "CSV import"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        }
      ]
    },
    {
      "skill_id": "skl_data-science-machine-learning-fundamentals",
      "label": "Intro to Machine Learning",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Machine learning is a way for computers to learn patterns from data without being explicitly programmed. Instead of writing rules, you give the system examples and it finds relationships to make predictions or decisions. The process usually involves splitting data into training and testing sets, choosing an algorithm, training the model on the training data, and evaluating its performance. Simple algorithms like linear regression for numeric predictions or decision trees for classification are great starting points for beginners.",
      "worked_example": "Predict house prices using linear regression: given data of size and price, we calculate slope and intercept, then predict price for new size.",
      "misconception_hint": "Remember, machine learning requires data, not just code.",
      "key_points": [
        "What is ML",
        "Supervised vs unsupervised",
        "Simple algorithms like linear regression",
        "Model training basics"
      ],
      "questions": [
        {
          "question_id": "qst_data-science-machine-learning-fundamentals-1",
          "version_id": "qvr_data-science-machine-learning-fundamentals-1-1",
          "prompt": "What type of machine learning uses labeled data to train a model?",
          "expected_answer": "Supervised learning",
          "rubric": [
            "Identify correct ML type",
            "Recall definition"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_data-science-machine-learning-fundamentals-2",
          "version_id": "qvr_data-science-machine-learning-fundamentals-2-1",
          "prompt": "Which algorithm predicts a continuous value by fitting a line to data?",
          "expected_answer": "Linear regression",
          "rubric": [
            "Identify algorithm",
            "Recall purpose"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_data-science-machine-learning-fundamentals-3",
          "version_id": "qvr_data-science-machine-learning-fundamentals-3-1",
          "prompt": "Which of the following is an example of an unsupervised learning algorithm?",
          "expected_answer": "K‑means clustering",
          "rubric": [
            "Select correct unsupervised method",
            "Distinguish supervised vs unsupervised"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "K‑means clustering",
            "Linear regression",
            "Decision tree",
            "Random forest"
          ]
        }
      ]
    }
  ]
};
