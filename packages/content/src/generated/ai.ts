import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "ai-foundations-draft",
  "domain_slug": "ai",
  "title": "Introduction to Artificial Intelligence",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_ai-foundations-draft",
    "title": "Ai foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/ai-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_ai-ai-basics",
      "title": "What is Artificial Intelligence?",
      "objective": "Define artificial intelligence and its core concepts.",
      "skill_ids": [
        "skl_ai-ai-basics"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Explain AI in your own words and list three real-world examples.",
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
      "unit_id": "unt_ai-history-evolution",
      "title": "A Brief History of AI",
      "objective": "Trace the major milestones and evolution of AI development.",
      "skill_ids": [
        "skl_ai-history-evolution"
      ],
      "prerequisite_unit_ids": [
        "unt_ai-ai-basics"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Summarize key events and how they shaped modern AI.",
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
      "unit_id": "unt_ai-fundamental-concepts",
      "title": "Core Concepts: Machine Learning and Neural Networks",
      "objective": "Identify machine learning and neural network fundamentals.",
      "skill_ids": [
        "skl_ai-fundamental-concepts"
      ],
      "prerequisite_unit_ids": [
        "unt_ai-history-evolution"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Describe how a simple neural network processes data.",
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
      "unit_id": "unt_ai-hands-on-python-intro",
      "title": "Getting Started with Python for AI",
      "objective": "Install Python and essential libraries for AI programming.",
      "skill_ids": [
        "skl_ai-hands-on-python-intro"
      ],
      "prerequisite_unit_ids": [
        "unt_ai-fundamental-concepts"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Write a short script that loads a dataset and prints its shape.",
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
      "unit_id": "unt_ai-simple-ai-project",
      "title": "Build a Basic AI Project",
      "objective": "Create a simple AI model to solve a practical problem.",
      "skill_ids": [
        "skl_ai-simple-ai-project"
      ],
      "prerequisite_unit_ids": [
        "unt_ai-hands-on-python-intro"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Deploy a functional AI model that makes predictions on new data.",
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
      "skill_id": "skl_ai-ai-basics",
      "label": "What is AI?",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Artificial Intelligence (AI) refers to computer systems designed to perform tasks that typically require human intelligence, such as learning, reasoning, perception, and language understanding. These systems use algorithms and large amounts of data to recognize patterns, make decisions, and adapt over time. Unlike simple programmed instructions, AI can improve its performance through experience. AI aims to create machines that can think, solve problems, and interact with users in ways that mimic or augment human cognitive abilities.",
      "worked_example": "A smartphone voice assistant that understands spoken commands and responds appropriately.",
      "misconception_hint": "Remember, AI is not just a robot; it includes software that can learn and reason.",
      "key_points": [
        "Definition of AI",
        "Core capabilities (learning, reasoning, perception)",
        "Everyday examples",
        "Difference from traditional programming"
      ],
      "questions": [
        {
          "question_id": "qst_ai-ai-basics-1",
          "version_id": "qvr_ai-ai-basics-1-1",
          "prompt": "What is the primary goal of artificial intelligence?",
          "expected_answer": "To mimic human intelligence",
          "rubric": [
            "Defines AI's aim",
            "Uses correct terminology"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_ai-ai-basics-2",
          "version_id": "qvr_ai-ai-basics-2-1",
          "prompt": "Which of the following is an example of narrow AI?",
          "expected_answer": "Siri voice assistant",
          "rubric": [
            "Identifies narrow AI",
            "Provides real-world example"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_ai-ai-basics-3",
          "version_id": "qvr_ai-ai-basics-3-1",
          "prompt": "What distinguishes general AI from narrow AI?",
          "expected_answer": "Can perform any human task",
          "rubric": [
            "Explains scope difference",
            "Correctly identifies general AI"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Works only on one task",
            "Can perform any human task",
            "Requires no training data",
            "Runs faster than narrow AI"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_ai-history-evolution",
      "label": "History of AI",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Artificial Intelligence has evolved through key moments that shaped its direction. In the 1940s, neural network ideas emerged, leading to the 1950 Turing Test as a benchmark for machine thinking. The 1956 Dartmouth workshop officially named the field and set its goals. Early successes were followed by funding cuts and the first AI winter in the 1970s. The 1980s saw expert systems, while the 1990s revived interest with machine learning. Deep learning breakthroughs in the 2010s propelled AI into everyday applications.",
      "worked_example": "In 1956, the Dartmouth workshop was organized by Marvin Minsky, John McCarthy, and Claude Shannon, marking the birth of the term 'Artificial Intelligence'.",
      "misconception_hint": "A common mistake is thinking AI only started with modern deep learning; it has a rich history dating back to the 1940s.",
      "key_points": [
        "Turing Test (1950)",
        "Dartmouth workshop (1956)",
        "AI winters (1970s, 1990s)",
        "Deep learning rise (2010s)"
      ],
      "questions": [
        {
          "question_id": "qst_ai-history-evolution-1",
          "version_id": "qvr_ai-history-evolution-1-1",
          "prompt": "Which scientist is most often credited with coining the term 'AI'?",
          "expected_answer": "McCarthy",
          "rubric": [
            "Recall Dartmouth founder"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_ai-history-evolution-2",
          "version_id": "qvr_ai-history-evolution-2-1",
          "prompt": "What event marked the start of the first AI winter?",
          "expected_answer": "funding cuts",
          "rubric": [
            "Identify cause of AI winter"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_ai-history-evolution-3",
          "version_id": "qvr_ai-history-evolution-3-1",
          "prompt": "Which year is widely regarded as the birth year of the term 'Artificial Intelligence'?",
          "expected_answer": "1956",
          "rubric": [
            "Recall AI origin year"
          ],
          "difficulty": 0.2,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "1943",
            "1950",
            "1956",
            "1970"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_ai-fundamental-concepts",
      "label": "ML & NN Basics",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Machine learning is the field where computers learn patterns from data instead of following explicit instructions. It includes supervised learning (learning from labeled examples), unsupervised learning (finding hidden structure), and reinforcement learning (learning through rewards). Neural networks are a type of algorithm inspired by the brain, composed of layers of simple processing units called neurons. Each neuron receives inputs, applies weights and a bias, then passes the result through an activation function. By adjusting these weights during training, neural networks can approximate complex functions, enabling tasks like image recognition and language modeling.",
      "worked_example": "Imagine a single neuron with input x = 2, weight w = 3, bias b = 1, and ReLU activation. Compute z = w·x + b = 3*2 + 1 = 7. Apply ReLU: output = max(0, z) = 7. This shows how a neuron transforms input into an output using weights, bias, and activation.",
      "misconception_hint": "A common mistake is thinking neural networks can learn without any data; they need labeled examples to adjust their weights correctly.",
      "key_points": [
        "Machine learning learns patterns from data",
        "Neural networks use layers and weights",
        "Training adjusts parameters to minimize error"
      ],
      "questions": [
        {
          "question_id": "qst_ai-fundamental-concepts-1",
          "version_id": "qvr_ai-fundamental-concepts-1-1",
          "prompt": "What is the primary goal of a supervised learning model?",
          "expected_answer": "Predict output labels",
          "rubric": [
            "Identify purpose of supervised learning",
            "State prediction focus"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_ai-fundamental-concepts-2",
          "version_id": "qvr_ai-fundamental-concepts-2-1",
          "prompt": "Which activation function outputs values between 0 and 1?",
          "expected_answer": "Sigmoid function",
          "rubric": [
            "Recall activation functions",
            "Identify sigmoid range"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_ai-fundamental-concepts-3",
          "version_id": "qvr_ai-fundamental-concepts-3-1",
          "prompt": "Which of the following best describes backpropagation?",
          "expected_answer": "Calculate gradients to adjust weights",
          "rubric": [
            "Identify correct description of backpropagation",
            "Select appropriate method"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Updating weights using random guesses",
            "Removing layers from the network",
            "Storing data in a database",
            "Calculate gradients to adjust weights"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_ai-hands-on-python-intro",
      "label": "Python Setup for AI",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Getting started with Python for AI begins with installing the latest Python 3.x version from python.org. After installation, open a terminal or command prompt and use pip, the Python package manager, to install essential libraries such as NumPy for numerical arrays, pandas for data handling, scikit‑learn for machine‑learning algorithms, and matplotlib for plotting. These packages provide the foundation needed to write, test, and deploy AI models efficiently.",
      "worked_example": "Open a terminal and run: pip install numpy pandas scikit-learn",
      "misconception_hint": "Remember to use pip install to add packages, not pip download, which only retrieves them.",
      "key_points": [
        "Install Python 3.x",
        "Use pip for package installation",
        "Essential AI libraries: NumPy, pandas, scikit-learn, matplotlib",
        "Verify installation by importing libraries"
      ],
      "questions": [
        {
          "question_id": "qst_ai-hands-on-python-intro-1",
          "version_id": "qvr_ai-hands-on-python-intro-1-1",
          "prompt": "What command installs the NumPy library using pip?",
          "expected_answer": "pip install numpy",
          "rubric": [
            "Identify correct pip command",
            "Package name"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_ai-hands-on-python-intro-2",
          "version_id": "qvr_ai-hands-on-python-intro-2-1",
          "prompt": "Which library provides data structures for efficient numerical arrays?",
          "expected_answer": "NumPy",
          "rubric": [
            "Recall library name",
            "Purpose of library"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_ai-hands-on-python-intro-3",
          "version_id": "qvr_ai-hands-on-python-intro-3-1",
          "prompt": "Which of the following is a common library for building neural networks in AI?",
          "expected_answer": "TensorFlow",
          "rubric": [
            "Identify neural network library",
            "Select correct option"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "TensorFlow",
            "Requests",
            "BeautifulSoup",
            "SQLite"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_ai-simple-ai-project",
      "label": "Basic AI Project",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "In this unit you will create a simple AI model to solve a real‑world problem. You will start by gathering a dataset, clean it, and split it into training and testing parts. Then you will choose a basic algorithm, such as linear regression, and train it using scikit‑learn. Finally you will make predictions on new data and measure how well the model works. This hands‑on project gives you a complete workflow from data to a usable AI solution.",
      "worked_example": "Load the Boston housing dataset, preprocess with StandardScaler, split with train_test_split, instantiate LinearRegression, fit on X_train, predict on X_test, and compute MSE. The code runs in a few lines and produces a numeric error score that tells you how close the predictions are to the actual prices.",
      "misconception_hint": "Always clean and label your data before training; noisy or incorrectly labeled data will lead to unreliable model predictions.",
      "key_points": [
        "Load and preprocess data",
        "Split into train and test sets",
        "Train a simple model (e.g., linear regression)",
        "Evaluate using a regression metric"
      ],
      "questions": [
        {
          "question_id": "qst_ai-simple-ai-project-1",
          "version_id": "qvr_ai-simple-ai-project-1-1",
          "prompt": "Which scikit-learn class would you use to create a simple linear regression model?",
          "expected_answer": "LinearRegression",
          "rubric": [
            "Identify correct class",
            "State model type"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_ai-simple-ai-project-2",
          "version_id": "qvr_ai-simple-ai-project-2-1",
          "prompt": "What function is used to split data into training and testing sets in scikit-learn?",
          "expected_answer": "train_test_split",
          "rubric": [
            "Name function",
            "Explain purpose"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_ai-simple-ai-project-3",
          "version_id": "qvr_ai-simple-ai-project-3-1",
          "prompt": "Which metric is most appropriate for evaluating a regression model's accuracy?",
          "expected_answer": "Mean Squared Error",
          "rubric": [
            "Select correct metric",
            "Explain why regression uses error metrics"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Accuracy",
            "Mean Squared Error",
            "Precision",
            "Recall"
          ]
        }
      ]
    }
  ]
};
