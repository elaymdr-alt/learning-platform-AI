import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "deep-learning-foundations-draft",
  "domain_slug": "deep-learning",
  "title": "Intro to Deep Learning",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_deep-learning-foundations-draft",
    "title": "Deep Learning foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/deep-learning-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_deep-learning-fundamentals-of-neural-networks",
      "title": "Understanding Neural Networks",
      "objective": "Learn what neural networks are and how they differ from traditional algorithms.",
      "skill_ids": [
        "skl_deep-learning-fundamentals-of-neural-networks"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Explain the basic structure of a neural network and identify its components.",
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
      "unit_id": "unt_deep-learning-activation-functions-and-layers",
      "title": "Core Building Blocks",
      "objective": "Explore activation functions and layer types that enable networks to learn complex patterns.",
      "skill_ids": [
        "skl_deep-learning-activation-functions-and-layers"
      ],
      "prerequisite_unit_ids": [
        "unt_deep-learning-fundamentals-of-neural-networks"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "Implement a simple feed‑forward network with ReLU and sigmoid activations.",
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
      "unit_id": "unt_deep-learning-training-deep-models",
      "title": "Training Deep Models",
      "objective": "Discover how loss functions and optimization algorithms drive model learning.",
      "skill_ids": [
        "skl_deep-learning-training-deep-models"
      ],
      "prerequisite_unit_ids": [
        "unt_deep-learning-activation-functions-and-layers"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Run a training loop, monitor loss, and adjust learning rate for better convergence.",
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
      "unit_id": "unt_deep-learning-convolutional-neural-networks",
      "title": "Image Processing with CNNs",
      "objective": "Apply convolutional layers to recognize objects in images using classic architectures.",
      "skill_ids": [
        "skl_deep-learning-convolutional-neural-networks"
      ],
      "prerequisite_unit_ids": [
        "unt_deep-learning-training-deep-models"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Build and train a CNN that classifies handwritten digits with reasonable accuracy.",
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
      "unit_id": "unt_deep-learning-building-and-deploying-a-simple-ai-app",
      "title": "From Model to Application",
      "objective": "Package a trained deep learning model for inference in a real‑world application.",
      "skill_ids": [
        "skl_deep-learning-building-and-deploying-a-simple-ai-app"
      ],
      "prerequisite_unit_ids": [
        "unt_deep-learning-convolutional-neural-networks"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Deploy a model as a web service and integrate it into a simple user interface.",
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
      "skill_id": "skl_deep-learning-fundamentals-of-neural-networks",
      "label": "Neural Networks Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Neural networks are computer models inspired by the brain, made up of layers of simple processing units called neurons. Each neuron receives numeric inputs, multiplies them by learned weights, adds a bias, and passes the result through an activation function to produce an output. By stacking many such layers, networks can capture complex patterns. Unlike traditional algorithms that rely on explicit rules, neural networks discover rules automatically from data during training, adjusting their internal parameters to minimize errors.",
      "worked_example": "Suppose a single neuron has inputs x1=2, x2=3, weights w1=0.5, w2=-0.2, and bias b=0.1. The net input is z = w1*x1 + w2*x2 + b = 0.5*2 + (-0.2)*3 + 0.1 = 1 - 0.6 + 0.1 = 0.5. Using a ReLU activation, the output is max(0, z) = 0.5.",
      "misconception_hint": "Remember, a neural network is not just a single mathematical formula; it consists of many interconnected neurons that learn from data.",
      "key_points": [
        "Neurons process inputs with weights",
        "Layers stack to form deep structures",
        "Training adjusts weights via data",
        "Non‑linear activation enables complex patterns"
      ],
      "questions": [
        {
          "question_id": "qst_deep-learning-fundamentals-of-neural-networks-1",
          "version_id": "qvr_deep-learning-fundamentals-of-neural-networks-1-1",
          "prompt": "What is the basic unit of a neural network called?",
          "expected_answer": "Neuron",
          "rubric": [
            "Identify basic unit"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_deep-learning-fundamentals-of-neural-networks-2",
          "version_id": "qvr_deep-learning-fundamentals-of-neural-networks-2-1",
          "prompt": "Which component determines whether a neuron fires?",
          "expected_answer": "Activation function",
          "rubric": [
            "Explain firing rule"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_deep-learning-fundamentals-of-neural-networks-3",
          "version_id": "qvr_deep-learning-fundamentals-of-neural-networks-3-1",
          "prompt": "Which of the following best describes how a neural network learns from data?",
          "expected_answer": "It adjusts weights using training examples.",
          "rubric": [
            "Describe learning mechanism"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "It follows a fixed set of hand‑written rules.",
            "It adjusts weights using training examples.",
            "It randomly guesses outputs.",
            "It copies the input exactly."
          ]
        }
      ]
    },
    {
      "skill_id": "skl_deep-learning-activation-functions-and-layers",
      "label": "Core Building Blocks",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Core Building Blocks introduces the essential components that let neural networks learn intricate patterns. Activation functions such as ReLU, sigmoid, and tanh add non‑linearity, enabling models to approximate complex relationships beyond simple linear combinations. Layer types like dense (fully connected), convolutional, and pooling layers define how data flows and is transformed across the network. Understanding these elements is crucial for designing effective architectures and troubleshooting training issues.",
      "worked_example": "Input: [-2, 3, 0]; ReLU(x) = max(0, x). Output: [0, 3, 0]",
      "misconception_hint": "Remember that ReLU outputs zero for any negative input, not the original value.",
      "key_points": [
        "Activation functions introduce non‑linearity",
        "Common activations: ReLU, sigmoid, tanh",
        "Layer types: dense, convolutional, pooling",
        "Why non‑linearity matters for complex patterns"
      ],
      "questions": [
        {
          "question_id": "qst_deep-learning-activation-functions-and-layers-1",
          "version_id": "qvr_deep-learning-activation-functions-and-layers-1-1",
          "prompt": "What does the ReLU activation return for a negative input?",
          "expected_answer": "Zero",
          "rubric": [
            "identifies ReLU behavior",
            "recognizes zero output"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_deep-learning-activation-functions-and-layers-2",
          "version_id": "qvr_deep-learning-activation-functions-and-layers-2-1",
          "prompt": "Which activation function maps inputs to the range (0,1)?",
          "expected_answer": "Sigmoid",
          "rubric": [
            "names sigmoid activation",
            "understands its range"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_deep-learning-activation-functions-and-layers-3",
          "version_id": "qvr_deep-learning-activation-functions-and-layers-3-1",
          "prompt": "Which of the following is a type of layer used in deep learning models?",
          "expected_answer": "Convolutional layer",
          "rubric": [
            "identifies layer types",
            "recognizes convolutional layer"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Dense layer",
            "Activation function",
            "Convolutional layer",
            "Pooling layer"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_deep-learning-training-deep-models",
      "label": "Training Deep Models",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "In deep learning, a loss function measures how far the model’s predictions are from the true targets, providing a scalar error to minimize. Optimization algorithms, such as stochastic gradient descent (SGD) or Adam, adjust the model’s weights by following the negative gradient of this loss. By repeatedly computing gradients on mini‑batches and updating weights, the model gradually reduces error and learns useful patterns. Understanding both the loss shape and the optimizer’s behavior is essential for effective training.",
      "worked_example": "Suppose y=3, ŷ=5, loss = (y-ŷ)^2 = 4. Gradient w.r.t. weight w is 2*(ŷ-y)=4, learning rate η=0.1, so w_new = w - η*gradient = w - 0.4.",
      "misconception_hint": "A common mistake is thinking the loss alone tells you how to improve; you also need the gradient direction from an optimizer.",
      "key_points": [
        "Loss functions quantify error",
        "Gradients guide weight updates",
        "Optimizers control step size and momentum",
        "Learning rate balances speed and stability"
      ],
      "questions": [
        {
          "question_id": "qst_deep-learning-training-deep-models-1",
          "version_id": "qvr_deep-learning-training-deep-models-1-1",
          "prompt": "Which optimizer combines adaptive learning rates with momentum?",
          "expected_answer": "Adam",
          "rubric": [
            "Identify optimizer",
            "Recall algorithm name"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_deep-learning-training-deep-models-2",
          "version_id": "qvr_deep-learning-training-deep-models-2-1",
          "prompt": "What does MSE stand for in regression loss?",
          "expected_answer": "Mean squared error",
          "rubric": [
            "Recall acronym",
            "State full name"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_deep-learning-training-deep-models-3",
          "version_id": "qvr_deep-learning-training-deep-models-3-1",
          "prompt": "Which of the following is a commonly used loss function for classification tasks?",
          "expected_answer": "Cross entropy loss",
          "rubric": [
            "Identify classification loss",
            "Select correct function"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Mean absolute error",
            "Huber loss",
            "R2 score",
            "Cross entropy loss"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_deep-learning-convolutional-neural-networks",
      "label": "Image Processing with CNNs",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Convolutional Neural Networks (CNNs) are designed to automatically learn hierarchical features from images. A convolutional layer slides small filters (kernels) across the image, computing dot products to detect edges, textures, and patterns. Pooling layers then downsample these features, reducing computational load while preserving important information. By stacking multiple convolutional and pooling layers, CNNs build increasingly complex representations, enabling accurate object recognition and classification in real‑world applications.",
      "worked_example": "Suppose we have a 32×32 grayscale image. We apply a 5×5 filter with stride 1 and ReLU activation, producing a 28×28 feature map. Then we apply 2×2 max‑pooling, shrinking it to 14×14. After two such blocks and a fully connected layer, the network outputs a probability for each object class, correctly identifying the object in the image.",
      "misconception_hint": "Remember that convolution uses shared weights across the image, not a separate weight for each pixel location.",
      "key_points": [
        "Extracts local patterns with shared filters",
        "Reduces spatial size using pooling",
        "Builds hierarchical feature representations",
        "Achieves translation invariance"
      ],
      "questions": [
        {
          "question_id": "qst_deep-learning-convolutional-neural-networks-1",
          "version_id": "qvr_deep-learning-convolutional-neural-networks-1-1",
          "prompt": "What does a convolutional layer do with an input image?",
          "expected_answer": "detects local patterns",
          "rubric": [
            "identifies purpose",
            "describes function"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_deep-learning-convolutional-neural-networks-2",
          "version_id": "qvr_deep-learning-convolutional-neural-networks-2-1",
          "prompt": "Why is max‑pooling used in CNNs?",
          "expected_answer": "reduces dimensions",
          "rubric": [
            "explains purpose",
            "states benefit"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_deep-learning-convolutional-neural-networks-3",
          "version_id": "qvr_deep-learning-convolutional-neural-networks-3-1",
          "prompt": "Which architecture is a classic example of a CNN for image classification?",
          "expected_answer": "AlexNet",
          "rubric": [
            "recognizes classic CNN",
            "selects correct model"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "AlexNet",
            "ResNet",
            "VGGNet",
            "Inception"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_deep-learning-building-and-deploying-a-simple-ai-app",
      "label": "Deploy Model",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Packaging a trained deep learning model for real‑world use means saving its architecture and learned weights, defining how inputs are processed, and providing a simple way to run predictions. You typically store the model in a standard format (e.g., PyTorch *.pt or TensorFlow SavedModel), create a configuration file for preprocessing steps, and write an inference script that loads the model, sets it to evaluation mode, and returns results. This pipeline lets developers integrate the model into APIs, mobile apps, or cloud services without re‑training.",
      "worked_example": "# Save model\\ntorch.save({\\n    'model_state_dict': model.state_dict(),\\n    'input_size': 28*28\\n}, 'mnist_cnn.pt')\\n\\n# Load for inference\\ncheckpoint = torch.load('mnist_cnn.pt')\\nmodel = CNN(input_size=checkpoint['input_size'])\\nmodel.load_state_dict(checkpoint['model_state_dict'])\\nmodel.eval()",
      "misconception_hint": "Forgetting to call model.eval() leaves dropout active, causing noisy predictions during deployment.",
      "key_points": [
        "Save model architecture and weights",
        "Define preprocessing config",
        "Write inference script with eval()",
        "Deploy via API or container"
      ],
      "questions": [
        {
          "question_id": "qst_deep-learning-building-and-deploying-a-simple-ai-app-1",
          "version_id": "qvr_deep-learning-building-and-deploying-a-simple-ai-app-1-1",
          "prompt": "What file format is commonly used to save a PyTorch model?",
          "expected_answer": "torchscript",
          "rubric": [
            "Identify correct format",
            "Explain typical usage"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_deep-learning-building-and-deploying-a-simple-ai-app-2",
          "version_id": "qvr_deep-learning-building-and-deploying-a-simple-ai-app-2-1",
          "prompt": "Why should you call model.eval() before inference?",
          "expected_answer": "turn off training layers",
          "rubric": [
            "Explain purpose of eval()",
            "Identify effect on layers"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_deep-learning-building-and-deploying-a-simple-ai-app-3",
          "version_id": "qvr_deep-learning-building-and-deploying-a-simple-ai-app-3-1",
          "prompt": "Which of the following is NOT a recommended practice when deploying a deep learning model?",
          "expected_answer": "Save only weights",
          "rubric": [
            "Identify best practice",
            "Recognize incorrect approach"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Use GPU for inference",
            "Save only weights",
            "Add input validation",
            "Version your model"
          ]
        }
      ]
    }
  ]
};
