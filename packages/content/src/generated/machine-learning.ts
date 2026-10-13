import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "machine-learning-foundations-draft",
  "domain_slug": "machine-learning",
  "title": "Introductory Machine Learning for Adults",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_machine-learning-foundations-draft",
    "title": "Machine Learning foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/machine-learning-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_machine-learning-foundations-of-machine-learning",
      "title": "Understanding Machine Learning Basics",
      "objective": "Explain what machine learning is and its core concepts",
      "skill_ids": [
        "skl_machine-learning-foundations-of-machine-learning"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Learners can describe a real‑world example of ML and list its main components",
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
      "unit_id": "unt_machine-learning-data-handling",
      "title": "Working with Data",
      "objective": "Identify and prepare common data formats for ML tasks",
      "skill_ids": [
        "skl_machine-learning-data-handling"
      ],
      "prerequisite_unit_ids": [
        "unt_machine-learning-foundations-of-machine-learning"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "Learners can load a dataset, inspect its structure, and clean missing values",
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
      "unit_id": "unt_machine-learning-simple-models",
      "title": "Building Simple Predictive Models",
      "objective": "Implement a basic linear regression model using a high‑level library",
      "skill_ids": [
        "skl_machine-learning-simple-models"
      ],
      "prerequisite_unit_ids": [
        "unt_machine-learning-data-handling"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Learners can train, evaluate, and interpret a linear regression model on a small dataset",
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
      "unit_id": "unt_machine-learning-model-evaluation",
      "title": "Evaluating and Improving Models",
      "objective": "Assess model performance using common metrics and cross‑validation",
      "skill_ids": [
        "skl_machine-learning-model-evaluation"
      ],
      "prerequisite_unit_ids": [
        "unt_machine-learning-simple-models"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Learners can compare multiple models, select the best one, and explain why",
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
      "unit_id": "unt_machine-learning-end-to-end-project",
      "title": "End‑to‑End Machine Learning Project",
      "objective": "Complete a mini project that integrates data preprocessing, model training, and evaluation",
      "skill_ids": [
        "skl_machine-learning-end-to-end-project"
      ],
      "prerequisite_unit_ids": [
        "unt_machine-learning-model-evaluation"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Learners can deliver a functional ML pipeline that solves a simple real‑world problem",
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
      "skill_id": "skl_machine-learning-foundations-of-machine-learning",
      "label": "ML Basics Overview",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Machine learning is a way for computers to improve at tasks by learning from examples rather than following explicit instructions. It involves finding patterns in data, building a model that captures those patterns, and using the model to make predictions on new, unseen data. Core concepts include training (fitting the model to data), testing (evaluating performance), and generalization (how well the model works beyond the training set). Understanding these basics helps you see why data quality and appropriate algorithms matter.",
      "worked_example": "Suppose we have points (1,2), (2,4), (3,6). By fitting a line y = 2x we can predict that for x=4, y=8.",
      "misconception_hint": "You can’t just give a computer a goal and expect it to learn without providing data to learn from.",
      "key_points": [
        "Data drives learning",
        "Model learns patterns",
        "Training vs testing",
        "Generalization to new data"
      ],
      "questions": [
        {
          "question_id": "qst_machine-learning-foundations-of-machine-learning-1",
          "version_id": "qvr_machine-learning-foundations-of-machine-learning-1-1",
          "prompt": "What is the primary goal of a machine learning model?",
          "expected_answer": "Find patterns in data",
          "rubric": [
            "Identify goal",
            "Pattern recognition"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_machine-learning-foundations-of-machine-learning-2",
          "version_id": "qvr_machine-learning-foundations-of-machine-learning-2-1",
          "prompt": "Name one step in the ML workflow.",
          "expected_answer": "Train model",
          "rubric": [
            "List step",
            "Training phase"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        }
      ]
    },
    {
      "skill_id": "skl_machine-learning-data-handling",
      "label": "Working with Data",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "When starting a machine‑learning project you first need to recognize the formats your data may come in—CSV for tables, JSON for nested records, Parquet for large files, and images or text files for other modalities. You then clean the data, handle missing values, convert categorical text to numbers, and split it into training and test sets so the model can learn reliably.",
      "worked_example": "Suppose you have a CSV file sales.csv with columns Date, Region, Sales. Using pandas you load it with df = pd.read_csv('sales.csv'), inspect df.head(), replace empty Sales with 0 via df['Sales'].fillna(0, inplace=True), encode Region with one‑hot encoding via pd.get_dummies(df, columns=['Region']), and finally split into X = df[['Region_East','Region_West','Sales']] and y = df['Sales'] for modeling.",
      "misconception_hint": "Just because a file is named .csv does not mean it’s ready for modeling; you still need to parse and clean it.",
      "key_points": [
        "Identify common formats",
        "Clean and transform data",
        "Handle missing values",
        "Convert categorical to numeric"
      ],
      "questions": [
        {
          "question_id": "qst_machine-learning-data-handling-1",
          "version_id": "qvr_machine-learning-data-handling-1-1",
          "prompt": "Which file extension is most commonly used for tabular data in machine learning?",
          "expected_answer": "CSV",
          "rubric": [
            "identifies format",
            "correct answer"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_machine-learning-data-handling-2",
          "version_id": "qvr_machine-learning-data-handling-2-1",
          "prompt": "What is the primary purpose of one‑hot encoding?",
          "expected_answer": "Encode categories",
          "rubric": [
            "describes purpose",
            "correct answer"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_machine-learning-data-handling-3",
          "version_id": "qvr_machine-learning-data-handling-3-1",
          "prompt": "Which of the following data formats is best suited for storing large, columnar data efficiently?",
          "expected_answer": "Parquet",
          "rubric": [
            "selects efficient format",
            "correct answer"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "CSV",
            "Parquet",
            "JSON",
            "TXT"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_machine-learning-simple-models",
      "label": "Building Simple Predictive Models",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Building Simple Predictive Models introduces you to creating a linear regression model using a high‑level library such as scikit‑learn. You will load data, split it into training and testing sets, instantiate a LinearRegression object, and call its fit method to learn the relationship between input features and a numeric target. After fitting, you can use the model’s predict method to estimate outcomes for new data. This unit emphasizes practical steps and interpreting the model’s coefficients.",
      "worked_example": "import numpy as np\nfrom sklearn.linear_model import LinearRegression\n\nX = np.array([[1], [2], [3], [4]])\ny = np.array([2, 4, 6, 8])\nmodel = LinearRegression()\nmodel.fit(X, y)\nprint(model.predict([[5]]))  # Output: 10.0",
      "misconception_hint": "Remember that fit() trains the model, it does not make predictions; you need predict() for that.",
      "key_points": [
        "Load and prepare data for modeling",
        "Instantiate and fit a LinearRegression model",
        "Use predict to generate numeric forecasts",
        "Interpret coefficients to understand feature impact"
      ],
      "questions": [
        {
          "question_id": "qst_machine-learning-simple-models-1",
          "version_id": "qvr_machine-learning-simple-models-1-1",
          "prompt": "Which method is called to train a linear regression model in scikit‑learn?",
          "expected_answer": "fit",
          "rubric": [
            "identifies training method",
            "recognizes fit() usage"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_machine-learning-simple-models-2",
          "version_id": "qvr_machine-learning-simple-models-2-1",
          "prompt": "What attribute holds the learned coefficients of a LinearRegression model?",
          "expected_answer": "coef_",
          "rubric": [
            "recognizes coef_ attribute",
            "understands model parameters"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_machine-learning-simple-models-3",
          "version_id": "qvr_machine-learning-simple-models-3-1",
          "prompt": "Which metric is commonly used to evaluate regression models?",
          "expected_answer": "R-squared",
          "rubric": [
            "selects correct regression metric",
            "distinguishes regression from classification metrics"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Accuracy",
            "Precision",
            "R-squared",
            "Recall"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_machine-learning-model-evaluation",
      "label": "Model Evaluation Basics",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Evaluating a model means measuring how well it predicts new data. Common metrics include accuracy (fraction of correct predictions), precision (true positives among predicted positives), recall (true positives found), and the F1 score (average of precision and recall). Cross‑validation splits data into several folds, trains on some and tests on others, then averages results to reduce variance and give a more reliable estimate of performance.",
      "worked_example": "Confusion matrix: TP=10, FP=2, FN=5, TN=3 (total 20). Accuracy = (TP+TN)/20 = (10+3)/20 = 0.65. Precision = TP/(TP+FP) = 10/12 ≈ 0.833. Recall = TP/(TP+FN) = 10/15 ≈ 0.667. F1 = 2·P·R/(P+R) = 2·0.833·0.667/1.5 ≈ 0.741. 5‑fold CV accuracies: [0.60, 0.70, 0.65, 0.55, 0.68]; mean = (0.60+0.70+0.65+0.55+0.68)/5 ≈ 0.636.",
      "misconception_hint": "Remember that accuracy alone can be misleading if classes are imbalanced.",
      "key_points": [
        "Use appropriate metrics for your problem",
        "Cross‑validation gives a robust performance estimate",
        "Avoid overfitting by checking validation results",
        "Interpret metrics to guide model improvements"
      ],
      "questions": [
        {
          "question_id": "qst_machine-learning-model-evaluation-1",
          "version_id": "qvr_machine-learning-model-evaluation-1-1",
          "prompt": "What does accuracy measure in a classification model?",
          "expected_answer": "fraction correct",
          "rubric": [
            "checks understanding of accuracy",
            "requires correct definition"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_machine-learning-model-evaluation-2",
          "version_id": "qvr_machine-learning-model-evaluation-2-1",
          "prompt": "Which metric combines precision and recall into a single score?",
          "expected_answer": "F1 score",
          "rubric": [
            "assesses knowledge of F1",
            "requires correct metric name"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_machine-learning-model-evaluation-3",
          "version_id": "qvr_machine-learning-model-evaluation-3-1",
          "prompt": "When evaluating a model on imbalanced data, which metric best highlights the model’s ability to find positive cases?",
          "expected_answer": "Recall",
          "rubric": [
            "evaluates selection of appropriate metric",
            "checks understanding of class imbalance"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Accuracy",
            "Precision",
            "F1 score",
            "Recall"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_machine-learning-end-to-end-project",
      "label": "End-to-End ML Project",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "In this unit you will complete a mini project that mirrors a real‑world machine learning workflow. You will start by clarifying the problem and gathering the right data, then clean and split the dataset, apply preprocessing like scaling, train a simple model, tune its parameters, and finally evaluate performance using appropriate metrics. The project integrates all previous steps, helping you see how each piece fits together to deliver a usable predictive solution.",
      "worked_example": "Load a CSV (e.g., iris.csv), use train_test_split to create training and test sets, apply StandardScaler to normalize features, train a LogisticRegression model on the scaled training data, predict on the test set, and compute accuracy to assess how well the model generalizes.",
      "misconception_hint": "Remember that preprocessing prepares the data; you cannot skip it and still expect a reliable model.",
      "key_points": [
        "Define problem & data needs",
        "Preprocess & split data",
        "Train & tune model",
        "Evaluate & interpret results"
      ],
      "questions": [
        {
          "question_id": "qst_machine-learning-end-to-end-project-1",
          "version_id": "qvr_machine-learning-end-to-end-project-1-1",
          "prompt": "What is the name of the function commonly used to split data into training and test sets in scikit‑learn?",
          "expected_answer": "train_test_split",
          "rubric": [
            "Identify correct function name"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_machine-learning-end-to-end-project-2",
          "version_id": "qvr_machine-learning-end-to-end-project-2-1",
          "prompt": "Which scaler is often used to normalize features before training?",
          "expected_answer": "StandardScaler",
          "rubric": [
            "Identify correct preprocessing step"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_machine-learning-end-to-end-project-3",
          "version_id": "qvr_machine-learning-end-to-end-project-3-1",
          "prompt": "Which of the following is the first step after loading a dataset in an end‑to‑end ML project?",
          "expected_answer": "Data preprocessing",
          "rubric": [
            "Select appropriate workflow step"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Data preprocessing",
            "Model training",
            "Evaluation",
            "Deployment"
          ]
        }
      ]
    }
  ]
};
