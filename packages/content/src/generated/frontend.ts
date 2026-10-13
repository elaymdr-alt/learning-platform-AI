import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "frontend-foundations-draft",
  "domain_slug": "frontend",
  "title": "Introduction to Frontend Development",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_frontend-foundations-draft",
    "title": "Frontend foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/frontend-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_frontend-html-basics",
      "title": "HTML Fundamentals",
      "objective": "Learn the structure and syntax of HTML to create web documents.",
      "skill_ids": [
        "skl_frontend-html-basics"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 20,
      "exit_criteria": "Build a simple HTML page with headings, paragraphs, lists, and links.",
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
      "unit_id": "unt_frontend-css-fundamentals",
      "title": "CSS Styling Basics",
      "objective": "Master CSS selectors, properties, and layouts to style HTML elements.",
      "skill_ids": [
        "skl_frontend-css-fundamentals"
      ],
      "prerequisite_unit_ids": [
        "unt_frontend-html-basics"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 25,
      "exit_criteria": "Apply styles to an HTML page, adding colors, fonts, and basic layouts.",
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
      "unit_id": "unt_frontend-javascript-introduction",
      "title": "JavaScript Essentials",
      "objective": "Understand JavaScript programming concepts and DOM manipulation.",
      "skill_ids": [
        "skl_frontend-javascript-introduction"
      ],
      "prerequisite_unit_ids": [
        "unt_frontend-css-fundamentals"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Write simple scripts that respond to user interactions on a web page.",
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
      "unit_id": "unt_frontend-interactive-ui-components",
      "title": "Building Interactive UI Components",
      "objective": "Create reusable components and event‑driven features using JavaScript and CSS.",
      "skill_ids": [
        "skl_frontend-interactive-ui-components"
      ],
      "prerequisite_unit_ids": [
        "unt_frontend-javascript-introduction"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Develop a dynamic form with validation and a collapsible navigation menu.",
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
      "unit_id": "unt_frontend-full-stack-frontend-project",
      "title": "Complete Frontend Project",
      "objective": "Integrate HTML, CSS, and JavaScript to deliver a functional web application.",
      "skill_ids": [
        "skl_frontend-full-stack-frontend-project"
      ],
      "prerequisite_unit_ids": [
        "unt_frontend-interactive-ui-components"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Deploy a multi‑page web app that showcases all learned frontend skills.",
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
      "skill_id": "skl_frontend-html-basics",
      "label": "HTML Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "HTML (HyperText Markup Language) is the standard language used to create web pages. It defines the structure of content using elements called tags, which tell the browser how to display text, images, links, and other media. Every HTML document begins with a <!DOCTYPE> declaration to inform the browser which version is being used, followed by the <html> root element containing <head> and <body> sections. Understanding tags, attributes, and proper nesting is essential for building well‑formed, accessible web documents.",
      "worked_example": "<!DOCTYPE html>\n<html>\n<head>\n    <title>My Page</title>\n</head>\n<body>\n    <h1>Welcome</h1>\n    <p>Hello world!</p>\n</body>\n</html>",
      "misconception_hint": "Remember that HTML tags are case‑insensitive, but it's best to use lowercase for consistency.",
      "key_points": [
        "Document structure",
        "Tags and attributes",
        "Doctype declaration",
        "Semantic elements"
      ],
      "questions": [
        {
          "question_id": "qst_frontend-html-basics-1",
          "version_id": "qvr_frontend-html-basics-1-1",
          "prompt": "What is the purpose of the <!DOCTYPE html> declaration?",
          "expected_answer": "Declares document type",
          "rubric": [
            "Identifies purpose of doctype",
            "Explains HTML5 standard"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_frontend-html-basics-2",
          "version_id": "qvr_frontend-html-basics-2-1",
          "prompt": "Which tag is used to create a hyperlink?",
          "expected_answer": "a tag",
          "rubric": [
            "Names hyperlink tag",
            "Describes anchor element"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_frontend-html-basics-3",
          "version_id": "qvr_frontend-html-basics-3-1",
          "prompt": "Which of the following is a block‑level element?",
          "expected_answer": "div",
          "rubric": [
            "Identifies block-level element",
            "Distinguishes from inline elements"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "span",
            "div",
            "em",
            "strong"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_frontend-css-fundamentals",
      "label": "CSS Styling Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "In this unit you will learn how CSS works to style HTML elements. You will explore selectors that target elements, classes, and IDs, and discover common properties like color, font-size, and margin. The box model, padding, and layout techniques such as block and inline formatting are covered. You will also see how to link an external stylesheet and apply styles to improve visual appearance. By the end, you will be able to write simple CSS rules and understand how they affect page layout and design.",
      "worked_example": ".title {\n    color: darkblue;\n    font-size: 2em;\n    margin-bottom: 10px;\n}\n<h1 class=\"title\">Welcome</h1>",
      "misconception_hint": "CSS selectors target elements or classes, not the HTML tags themselves.",
      "key_points": [
        "CSS selectors (element, class, id)",
        "Common properties (color, font-size, margin)",
        "Box model and basic layouts",
        "Linking external stylesheets"
      ],
      "questions": [
        {
          "question_id": "qst_frontend-css-fundamentals-1",
          "version_id": "qvr_frontend-css-fundamentals-1-1",
          "prompt": "What does the CSS property 'margin' control?",
          "expected_answer": "Space around element",
          "rubric": [
            "Identifies margin purpose",
            "Describes visual effect"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_frontend-css-fundamentals-2",
          "version_id": "qvr_frontend-css-fundamentals-2-1",
          "prompt": "Which selector targets all paragraphs?",
          "expected_answer": "p element",
          "rubric": [
            "Recognizes element selector",
            "Names correct selector"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        }
      ]
    },
    {
      "skill_id": "skl_frontend-javascript-introduction",
      "label": "JavaScript Essentials Overview",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "JavaScript is a scripting language that adds interactivity to web pages. It runs in browsers, allowing you to change HTML and CSS dynamically. You write code in variables to store data, use functions to organize reusable logic, and control flow with conditionals and loops. The language is case‑sensitive and uses semicolons to end statements. Modern JavaScript (ES6+) introduces features like let/const for variables, arrow functions, and template literals, making code cleaner and more powerful. Understanding these basics is the foundation for building interactive UI components.",
      "worked_example": "const greeting = 'Welcome'; console.log(greeting); // Outputs: Welcome",
      "misconception_hint": "Remember that JavaScript variable declarations with var are function‑scoped, not block‑scoped like let and const.",
      "key_points": [
        "Variables store data",
        "Functions define reusable code",
        "Control flow with if/else and loops",
        "DOM manipulation changes HTML/CSS"
      ],
      "questions": [
        {
          "question_id": "qst_frontend-javascript-introduction-1",
          "version_id": "qvr_frontend-javascript-introduction-1-1",
          "prompt": "What keyword is used to declare a variable that cannot be reassigned?",
          "expected_answer": "const",
          "rubric": [
            "Identifies variable declaration keyword",
            "Distinguishes const from let/var"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_frontend-javascript-introduction-2",
          "version_id": "qvr_frontend-javascript-introduction-2-1",
          "prompt": "Which JavaScript method adds a new element to the end of an array?",
          "expected_answer": "push",
          "rubric": [
            "Names array method",
            "Understands array manipulation"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_frontend-javascript-introduction-3",
          "version_id": "qvr_frontend-javascript-introduction-3-1",
          "prompt": "Which of the following is a correct way to select an element by its ID using the DOM?",
          "expected_answer": "document.getElementById('myId')",
          "rubric": [
            "Identifies correct DOM method",
            "Knows difference between getElementById and other selectors"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "document.querySelectorAll('.class')",
            "document.getElementsByName('name')",
            "document.getElementById('myId')",
            "document.getElementByTagName('div')"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_frontend-interactive-ui-components",
      "label": "Interactive UI Components",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Building interactive UI components means creating elements that respond when a user clicks, hovers, or types. You will learn how to write JavaScript event listeners, update the DOM dynamically, and style changes with CSS classes. By making components reusable, you can keep your code clean and maintainable. You will practice turning static HTML into functional buttons, cards, and forms that provide immediate feedback. The unit focuses on practical examples that show how small pieces of JavaScript and CSS work together to create engaging user experiences.",
      "worked_example": "<button id=\\\"toggle\\\">Toggle Text</button>\\n<p id=\\\"msg\\\">Visible</p>\\n<script>\\ndocument.getElementById('toggle').addEventListener('click', ()=>{\\n  const msg=document.getElementById('msg');\\n  msg.textContent = msg.textContent==='Visible'?'Hidden':'Visible';\\n});\\n</script>",
      "misconception_hint": "Remember that event listeners must be attached after the element exists in the DOM.",
      "key_points": [
        "Use addEventListener",
        "Create reusable HTML templates",
        "Style with CSS classes",
        "Test interactions"
      ],
      "questions": [
        {
          "question_id": "qst_frontend-interactive-ui-components-1",
          "version_id": "qvr_frontend-interactive-ui-components-1-1",
          "prompt": "Which method attaches a click event to an element?",
          "expected_answer": "addEventListener",
          "rubric": [
            "Identify correct method",
            "Explain usage"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_frontend-interactive-ui-components-2",
          "version_id": "qvr_frontend-interactive-ui-components-2-1",
          "prompt": "What CSS class would you add to hide an element?",
          "expected_answer": "d-none",
          "rubric": [
            "Select appropriate utility class",
            "Explain visual effect"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_frontend-interactive-ui-components-3",
          "version_id": "qvr_frontend-interactive-ui-components-3-1",
          "prompt": "Which of the following is a reusable component pattern in frontend?",
          "expected_answer": "Component function",
          "rubric": [
            "Choose best practice",
            "Explain reusability"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Inline style",
            "Hard‑coded div",
            "Plain text",
            "Component function"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_frontend-full-stack-frontend-project",
      "label": "Full Project Integration",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "In this unit you will combine everything you have learned into a single, functional web application. You will build a to‑do list where users can add, view, and mark tasks as completed. You will write clean HTML for structure, style it with CSS for visual appeal, and add JavaScript to handle user actions like adding items and toggling completion. This project teaches you how the three core technologies work together to create real‑world web apps.",
      "worked_example": "<div>\\n  <h1>To‑Do List</h1>\\n  <input id=\"taskInput\" type=\"text\" placeholder=\"Add a task\">\n  <button onclick=\"addTask()\">Add</button>\\n  <ul id=\"taskList\"></ul>\\n</div>\\n<style>\\n  #taskList { list-style: none; padding: 0; }\\n  .completed { text-decoration: line-through; color: gray; }\\n</style>\\n<script>\\n  function addTask() {\\n    const input = document.getElementById('taskInput');\\n    const list = document.getElementById('taskList');\\n    const li = document.createElement('li');\\n    li.textContent = input.value;\\n    li.onclick = () => li.classList.toggle('completed');\\n    list.appendChild(li);\\n    input.value = '';\\n  }\\n</script>",
      "misconception_hint": "Make sure your script runs after the HTML elements exist, otherwise the DOM references will be null.",
      "key_points": [
        "Separate HTML structure, CSS styling, and JavaScript behavior",
        "Use event listeners to respond to user actions",
        "Test the app in a browser and fix any broken interactions",
        "Deploy the project using version control and a simple web host"
      ],
      "questions": [
        {
          "question_id": "qst_frontend-full-stack-frontend-project-2",
          "version_id": "qvr_frontend-full-stack-frontend-project-2-1",
          "prompt": "Which JavaScript method adds a new task to the list?",
          "expected_answer": "appendChild",
          "rubric": [
            "Selects appropriate DOM method",
            "Demonstrates knowledge of DOM manipulation"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_frontend-full-stack-frontend-project-3",
          "version_id": "qvr_frontend-full-stack-frontend-project-3-1",
          "prompt": "Which CSS property is used to give a to‑do item a strikethrough when completed?",
          "expected_answer": "text-decoration",
          "rubric": [
            "Chooses correct CSS property",
            "Understands styling for completed tasks"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "text-decoration",
            "color",
            "background-color",
            "font-weight"
          ]
        }
      ]
    }
  ]
};
