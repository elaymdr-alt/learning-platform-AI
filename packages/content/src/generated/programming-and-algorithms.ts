import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "programming-and-algorithms-foundations-draft",
  "domain_slug": "programming-and-algorithms",
  "title": "Introductory Programming and Algorithms for Adults",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_programming-and-algorithms-foundations-draft",
    "title": "Programming And Algorithms foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/programming-and-algorithms-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_programming-and-algorithms-getting-started-with-programming",
      "title": "Understanding Programming Concepts",
      "objective": "Learn what programming is and why it’s useful for everyday problem solving.",
      "skill_ids": [
        "skl_programming-and-algorithms-getting-started-with-programming"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Write a simple script that prints a greeting and a variable’s value.",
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
      "unit_id": "unt_programming-and-algorithms-variables-and-data-types",
      "title": "Working with Variables and Data Types",
      "objective": "Master storing and manipulating data using variables and basic data types.",
      "skill_ids": [
        "skl_programming-and-algorithms-variables-and-data-types"
      ],
      "prerequisite_unit_ids": [
        "unt_programming-and-algorithms-getting-started-with-programming"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "Create a program that calculates the area of a rectangle using user input.",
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
      "unit_id": "unt_programming-and-algorithms-control-flow-and-conditionals",
      "title": "Controlling Program Flow with Conditionals",
      "objective": "Use if‑else statements and loops to make programs respond to different conditions.",
      "skill_ids": [
        "skl_programming-and-algorithms-control-flow-and-conditionals"
      ],
      "prerequisite_unit_ids": [
        "unt_programming-and-algorithms-variables-and-data-types"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Build a program that checks a number’s parity and prints the result.",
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
      "unit_id": "unt_programming-and-algorithms-functions-and-modular-design",
      "title": "Writing Reusable Functions",
      "objective": "Break down problems into reusable functions to improve code organization.",
      "skill_ids": [
        "skl_programming-and-algorithms-functions-and-modular-design"
      ],
      "prerequisite_unit_ids": [
        "unt_programming-and-algorithms-control-flow-and-conditionals"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Develop a small utility library with at least three functions and call them from a main script.",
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
      "unit_id": "unt_programming-and-algorithms-basic-algorithms-and-problem-solving",
      "title": "Introducing Fundamental Algorithms",
      "objective": "Apply sorting and searching algorithms to solve common computational problems.",
      "skill_ids": [
        "skl_programming-and-algorithms-basic-algorithms-and-problem-solving"
      ],
      "prerequisite_unit_ids": [
        "unt_programming-and-algorithms-functions-and-modular-design"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Implement a bubble sort and binary search on a list of numbers and verify correctness.",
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
      "skill_id": "skl_programming-and-algorithms-getting-started-with-programming",
      "label": "Understanding Programming Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Programming is the process of creating instructions that a computer can follow to solve problems or perform tasks. By writing clear, step‑by‑step code, you turn ideas into actions that a machine understands. This skill helps you automate repetitive work, analyze data, and build useful tools, making everyday challenges easier and more efficient. Learning programming also teaches logical thinking and problem‑solving strategies that apply beyond the computer.",
      "worked_example": "total = 10 + 5; print(total)  # outputs 15",
      "misconception_hint": "Programming isn’t just typing; it’s about planning each step to solve a problem clearly.",
      "key_points": [
        "Programming turns ideas into instructions",
        "Code tells computers what to do",
        "Algorithms are step‑by‑step recipes",
        "Testing ensures correctness"
      ],
      "questions": [
        {
          "question_id": "qst_programming-and-algorithms-getting-started-with-programming-1",
          "version_id": "qvr_programming-and-algorithms-getting-started-with-programming-1-1",
          "prompt": "What is the primary purpose of programming?",
          "expected_answer": "to give instructions",
          "rubric": [
            "identifies purpose",
            "uses correct terminology"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_programming-and-algorithms-getting-started-with-programming-2",
          "version_id": "qvr_programming-and-algorithms-getting-started-with-programming-2-1",
          "prompt": "Why is an algorithm useful in programming?",
          "expected_answer": "it provides clear steps",
          "rubric": [
            "explains algorithm benefit",
            "uses key term algorithm"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_programming-and-algorithms-getting-started-with-programming-3",
          "version_id": "qvr_programming-and-algorithms-getting-started-with-programming-3-1",
          "prompt": "Which of the following best describes programming?",
          "expected_answer": "writing code for computers",
          "rubric": [
            "selects correct definition",
            "recognizes programming activity"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "painting pictures",
            "writing code for computers",
            "playing video games",
            "listening to music"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_programming-and-algorithms-variables-and-data-types",
      "label": "Variables and Data Types",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Variables are named storage locations in a program that hold data, allowing you to store, retrieve, and modify information as your code runs. Choosing the right data type (like int for whole numbers, float for decimals, string for text, or boolean for true/false) ensures efficient memory use and correct operations. You declare a variable by specifying its name and type, then assign a value. Updating a variable changes its stored data, enabling dynamic behavior in programs. Understanding these basics is essential for writing clear and functional code.",
      "worked_example": "int score = 10;   // declares integer variable score and sets it to 10\nscore = score + 5; // adds 5 to score, now score holds 15",
      "misconception_hint": "Variables are not the data itself; they are containers that hold references to data.",
      "key_points": [
        "Declare variables with a name and type",
        "Assign values to variables",
        "Use appropriate data types",
        "Update variables with new values"
      ],
      "questions": [
        {
          "question_id": "qst_programming-and-algorithms-variables-and-data-types-1",
          "version_id": "qvr_programming-and-algorithms-variables-and-data-types-1-1",
          "prompt": "What is the correct way to declare an integer variable named count in Python?",
          "expected_answer": "count = 0",
          "rubric": [
            "identifies variable declaration",
            "uses correct syntax"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_programming-and-algorithms-variables-and-data-types-2",
          "version_id": "qvr_programming-and-algorithms-variables-and-data-types-2-1",
          "prompt": "In JavaScript, which keyword is used to declare a constant variable?",
          "expected_answer": "const",
          "rubric": [
            "recognizes constant declaration",
            "knows keyword"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_programming-and-algorithms-variables-and-data-types-3",
          "version_id": "qvr_programming-and-algorithms-variables-and-data-types-3-1",
          "prompt": "Which of the following data types can store a sequence of characters?",
          "expected_answer": "string",
          "rubric": [
            "selects correct type",
            "understands character storage"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "int",
            "float",
            "string",
            "boolean"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_programming-and-algorithms-control-flow-and-conditionals",
      "label": "Conditionals and Loops",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Conditionals let a program choose different actions based on whether a condition is true or false. The `if` statement runs a block of code when its condition holds, while `else` provides an alternative block when the condition is false. Loops such as `while` repeat a block as long as a condition stays true, allowing repeated actions without writing the same code many times. By combining `if‑else` and loops, you can make programs react dynamically to changing data and solve problems that involve repetition and decision‑making.",
      "worked_example": "age = 20\\nif age >= 18:\\n    print('Adult')\\nelse:\\n    print('Minor')\\nfor i in range(3):\\n    print(i)",
      "misconception_hint": "Remember that the condition in an if statement must be evaluated to a boolean value; you cannot compare strings with numbers directly.",
      "key_points": [
        "if syntax",
        "else alternative",
        "while loop",
        "nesting conditionals"
      ],
      "questions": [
        {
          "question_id": "qst_programming-and-algorithms-control-flow-and-conditionals-1",
          "version_id": "qvr_programming-and-algorithms-control-flow-and-conditionals-1-1",
          "prompt": "What keyword is used to start an if statement in most programming languages?",
          "expected_answer": "if",
          "rubric": [
            "syntax",
            "keywords"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_programming-and-algorithms-control-flow-and-conditionals-2",
          "version_id": "qvr_programming-and-algorithms-control-flow-and-conditionals-2-1",
          "prompt": "How does a while loop continue to execute?",
          "expected_answer": "while condition true",
          "rubric": [
            "loop control",
            "condition"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        }
      ]
    },
    {
      "skill_id": "skl_programming-and-algorithms-functions-and-modular-design",
      "label": "Writing Reusable Functions",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "A function is a named block of instructions you save and run whenever you need it. Writing functions lets you break a big problem into small, focused pieces instead of one long stretch of code. Each function does one job, has a name that describes that job, and can take inputs (parameters) and hand back a result (return value). Because the code lives in one place, fixing or improving it updates every place that uses it. Reuse also shortens programs and makes them far easier to read, test, and debug.",
      "worked_example": "Task: print the area of any rectangle.\n\nFunction:\ndef area(length, width):\n    return length * width\n\nCalls:\nprint(area(5, 3))   # 15\nprint(area(2, 7))   # 14\n\nStep by step: area(5, 3) passes 5 as length and 3 as width. The body runs 5 * 3 = 15 and returns 15, which print displays. The same function is then reused with new inputs, giving 2 * 7 = 14.",
      "misconception_hint": "A function's parameters are placeholders for values, not fixed values, so the same function can run with different inputs each time.",
      "key_points": [
        "A function packages steps under a name you can call repeatedly.",
        "Parameters are inputs; a return value is the result handed back.",
        "One clear job per function keeps code easy to read and test.",
        "Fixing a function's logic updates every call site at once."
      ],
      "questions": [
        {
          "question_id": "qst_programming-and-algorithms-functions-and-modular-design-1",
          "version_id": "qvr_programming-and-algorithms-functions-and-modular-design-1-1",
          "prompt": "In `def total(a, b): return a + b`, what is `a` in this definition?",
          "expected_answer": "parameter",
          "rubric": [
            "Names an input passed into the function",
            "Distinguishes it from a call value"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_programming-and-algorithms-functions-and-modular-design-2",
          "version_id": "qvr_programming-and-algorithms-functions-and-modular-design-2-1",
          "prompt": "You wrote `area(4, 6)` and the function is `def area(l, w): return l * w`. What does the function return?",
          "expected_answer": "24",
          "rubric": [
            "Multiplies the arguments correctly",
            "Gives 24"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_programming-and-algorithms-functions-and-modular-design-3",
          "version_id": "qvr_programming-and-algorithms-functions-and-modular-design-3-1",
          "prompt": "Which word best describes giving a function a descriptive name and one single job?",
          "expected_answer": "reuse",
          "rubric": [
            "Selects reuse",
            "Connects naming and single purpose to reuse"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "recursion",
            "compilation",
            "iteration",
            "reuse"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_programming-and-algorithms-basic-algorithms-and-problem-solving",
      "label": "Fundamental Algorithms Overview",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Unit 5 introduces fundamental algorithms, which are step‑by‑step procedures for solving common problems. You will learn how sorting algorithms organize data (e.g., arranging numbers from smallest to largest) and how searching algorithms locate items efficiently. By comparing simple methods like linear search with faster options like binary search, you’ll see why choosing the right algorithm matters. Practical examples show how these algorithms work, helping you apply them to real‑world tasks such as sorting a list of scores or finding a contact in a directory.",
      "worked_example": "Bubble sort example: start with [3,1,4,2]. First pass: compare 3 and 1 → swap → [1,3,4,2]; compare 3 and 4 → no swap; compare 4 and 2 → swap → [1,3,2,4]. Second pass: compare 1 and 3 → no swap; compare 3 and 2 → swap → [1,2,3,4]; compare 3 and 4 → no swap. Sorted list is [1,2,3,4].",
      "misconception_hint": "You might think any search works the same, but binary search needs sorted data to be efficient.",
      "key_points": [
        "Sorting orders data for easier access",
        "Searching finds items quickly",
        "Common sorting: bubble sort, quick sort",
        "Choose algorithm based on data size and order"
      ],
      "questions": [
        {
          "question_id": "qst_programming-and-algorithms-basic-algorithms-and-problem-solving-1",
          "version_id": "qvr_programming-and-algorithms-basic-algorithms-and-problem-solving-1-1",
          "prompt": "What is the main advantage of using binary search over linear search?",
          "expected_answer": "Faster for sorted data",
          "rubric": [
            "Identify advantage",
            "Explain efficiency"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_programming-and-algorithms-basic-algorithms-and-problem-solving-2",
          "version_id": "qvr_programming-and-algorithms-basic-algorithms-and-problem-solving-2-1",
          "prompt": "Name a sorting algorithm that repeatedly swaps adjacent elements if they are in the wrong order.",
          "expected_answer": "Bubble sort",
          "rubric": [
            "Recall algorithm",
            "Describe mechanism"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_programming-and-algorithms-basic-algorithms-and-problem-solving-3",
          "version_id": "qvr_programming-and-algorithms-basic-algorithms-and-problem-solving-3-1",
          "prompt": "Which algorithm would you use to find a name in a phonebook?",
          "expected_answer": "Binary search",
          "rubric": [
            "Select appropriate algorithm",
            "Explain why binary search fits"
          ],
          "difficulty": 0.7,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Binary search",
            "Linear search",
            "Bubble sort",
            "Stack traversal"
          ]
        }
      ]
    }
  ]
};
