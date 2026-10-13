import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "web-development-foundations-draft",
  "domain_slug": "web-development",
  "title": "Introductory Web Development for Adults",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_web-development-foundations-draft",
    "title": "Web Development foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/web-development-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_web-development-getting-started-with-html",
      "title": "Understanding HTML Fundamentals",
      "objective": "Learn how to structure web content using HTML tags.",
      "skill_ids": [
        "skl_web-development-getting-started-with-html"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Create a simple HTML page with headings, paragraphs, and a list.",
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
      "unit_id": "unt_web-development-styling-with-css",
      "title": "Adding Style with CSS",
      "objective": "Master basic CSS syntax to style HTML elements.",
      "skill_ids": [
        "skl_web-development-styling-with-css"
      ],
      "prerequisite_unit_ids": [
        "unt_web-development-getting-started-with-html"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Apply colors, fonts, and spacing to an HTML page.",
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
      "unit_id": "unt_web-development-basic-javascript-for-interactivity",
      "title": "Introduction to JavaScript",
      "objective": "Write simple JavaScript code to add interactivity to web pages.",
      "skill_ids": [
        "skl_web-development-basic-javascript-for-interactivity"
      ],
      "prerequisite_unit_ids": [
        "unt_web-development-styling-with-css"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Implement a clickable button that displays a message.",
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
      "unit_id": "unt_web-development-responsive-design-with-flexbox",
      "title": "Building Responsive Layouts",
      "objective": "Use CSS Flexbox to create flexible, responsive layouts.",
      "skill_ids": [
        "skl_web-development-responsive-design-with-flexbox"
      ],
      "prerequisite_unit_ids": [
        "unt_web-development-basic-javascript-for-interactivity"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Design a two‑column layout that adapts to different screen sizes.",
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
      "unit_id": "unt_web-development-building-a-simple-web-app",
      "title": "Creating a Minimal Web Application",
      "objective": "Combine HTML, CSS, and JavaScript to build a functional web app.",
      "skill_ids": [
        "skl_web-development-building-a-simple-web-app"
      ],
      "prerequisite_unit_ids": [
        "unt_web-development-responsive-design-with-flexbox"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Develop a to‑do list app that stores tasks locally.",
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
      "skill_id": "skl_web-development-getting-started-with-html",
      "label": "HTML Fundamentals",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "HTML (HyperText Markup Language) is the standard language used to create and structure web pages. It uses tags—elements surrounded by angle brackets—to define headings, paragraphs, links, images, and other content. By arranging these tags in a hierarchical order, you build the document outline that browsers interpret and display. Understanding basic tags like <html>, <head>, <title>, <body>, <h1>–<h6>, <p>, and <a> is essential for laying a solid foundation before adding style or interactivity.",
      "worked_example": "<!DOCTYPE html>\\n<html>\\n<head><title>My First Page</title></head>\\n<body>\\n<h1>Welcome to My Site</h1>\\n<p>This is a paragraph introducing the page.</p>\\n<a href=\\\"https://example.com\\\">Visit Example</a>\\n</body>\\n</html>",
      "misconception_hint": "Tags must be correctly nested and closed; forgetting this can break the page layout.",
      "key_points": [
        "HTML tags define structure",
        "Use proper nesting and closing",
        "Common tags: <h1>, <p>, <a>"
      ],
      "questions": [
        {
          "question_id": "qst_web-development-getting-started-with-html-1",
          "version_id": "qvr_web-development-getting-started-with-html-1-1",
          "prompt": "What does the <title> tag contain?",
          "expected_answer": "Page title",
          "rubric": [
            "Identifies purpose of <title>",
            "Shows knowledge of meta info"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_web-development-getting-started-with-html-2",
          "version_id": "qvr_web-development-getting-started-with-html-2-1",
          "prompt": "Which tag is used to create a hyperlink?",
          "expected_answer": "Anchor tag",
          "rubric": [
            "Recognizes <a> tag",
            "Links to URL concept"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        }
      ]
    },
    {
      "skill_id": "skl_web-development-styling-with-css",
      "label": "CSS Styling Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "In this unit you will learn how to add style to HTML using CSS. You will see how CSS rules consist of a selector, a set of properties, and values. You will practice writing simple rules to change colors, fonts, sizes, and spacing. The unit covers how to link a style sheet, use element, class, and id selectors, and understand basic units like pixels, ems, and percentages. By the end you will be able to create a small styled page and see how style enhances web content.",
      "worked_example": "h1 {\\n  color: darkblue;\\n  font-size: 2em;\\n  margin-bottom: 10px;\\n}",
      "misconception_hint": "Remember that CSS selectors target elements, not the HTML tags themselves.",
      "key_points": [
        "CSS syntax structure",
        "Selectors and properties",
        "Units and colors",
        "Responsive design basics"
      ],
      "questions": [
        {
          "question_id": "qst_web-development-styling-with-css-1",
          "version_id": "qvr_web-development-styling-with-css-1-1",
          "prompt": "What does the CSS rule `p { color: green; }` do?",
          "expected_answer": "makes text green",
          "rubric": [
            "identifies property",
            "explains effect"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_web-development-styling-with-css-2",
          "version_id": "qvr_web-development-styling-with-css-2-1",
          "prompt": "Which unit is used for specifying lengths that scale with the font size?",
          "expected_answer": "em unit",
          "rubric": [
            "identifies unit",
            "explains scaling"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_web-development-styling-with-css-3",
          "version_id": "qvr_web-development-styling-with-css-3-1",
          "prompt": "Which of the following is a valid CSS selector?",
          "expected_answer": ".class",
          "rubric": [
            "selects correct syntax",
            "recognizes class selector"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "#id",
            ".class",
            "tag",
            "all of the above"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_web-development-basic-javascript-for-interactivity",
      "label": "JavaScript Basics",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "JavaScript is a scripting language that adds interactivity to web pages. You include it in HTML using a <script> tag, either in the head or at the end of the body. Inside the script you can declare variables, run functions, and respond to events. A common way to check your code is console.log, which prints messages to the developer console for debugging. Learning these basics lets you create dynamic, user‑friendly web experiences.",
      "worked_example": "<script>\\n  console.log('Hello, world!');\\n</script>\\nThis script runs when the page loads and prints 'Hello, world!' to the console.",
      "misconception_hint": "Remember, console.log writes to the developer console, not directly to the visible webpage.",
      "key_points": [
        "JavaScript runs in browsers",
        "Use <script> tags to include code",
        "console.log for debugging",
        "Variables store data"
      ],
      "questions": [
        {
          "question_id": "qst_web-development-basic-javascript-for-interactivity-1",
          "version_id": "qvr_web-development-basic-javascript-for-interactivity-1-1",
          "prompt": "What method prints a message to the browser console?",
          "expected_answer": "console.log",
          "rubric": [
            "Identifies console output method",
            "Uses correct JavaScript syntax"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_web-development-basic-javascript-for-interactivity-2",
          "version_id": "qvr_web-development-basic-javascript-for-interactivity-2-1",
          "prompt": "Which keyword declares a variable in JavaScript?",
          "expected_answer": "let",
          "rubric": [
            "Names variable declaration keyword",
            "Correct JavaScript syntax"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "memorization"
        }
      ]
    },
    {
      "skill_id": "skl_web-development-responsive-design-with-flexbox",
      "label": "Responsive Layouts with Flexbox",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Flexbox is a CSS layout method that lets you design flexible, responsive layouts with minimal code. By applying flex to a container, you can easily align, distribute space, and wrap items. Setting properties like flex-direction, flex-wrap, align-items, and justify-content controls how elements flow and align. Adding media queries lets the layout adapt to different screen sizes, ensuring a smooth user experience on phones, tablets, and desktops. This unit teaches you to build clean, responsive designs using these powerful tools.",
      "worked_example": ".container { display: flex; flex-direction: row; flex-wrap: wrap; justify-content: space-between; align-items: stretch; }\n.item { flex: 1 1 45%; margin: 5px; background: #e0f7fa; }",
      "misconception_hint": "Remember that Flexbox controls the layout through the container, not by styling each individual item.",
      "key_points": [
        "Use flex container for layout",
        "Set flex-direction and wrap",
        "Align items with align-items",
        "Space distribution with justify-content"
      ],
      "questions": [
        {
          "question_id": "qst_web-development-responsive-design-with-flexbox-1",
          "version_id": "qvr_web-development-responsive-design-with-flexbox-1-1",
          "prompt": "What CSS property makes items wrap onto the next line in a flex container?",
          "expected_answer": "flex-wrap",
          "rubric": [
            "identifies property",
            "explains wrap behavior"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_web-development-responsive-design-with-flexbox-2",
          "version_id": "qvr_web-development-responsive-design-with-flexbox-2-1",
          "prompt": "Which property aligns items vertically within a flex container?",
          "expected_answer": "align-items",
          "rubric": [
            "identifies vertical alignment",
            "describes cross-axis alignment"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_web-development-responsive-design-with-flexbox-3",
          "version_id": "qvr_web-development-responsive-design-with-flexbox-3-1",
          "prompt": "Which of the following is NOT a main axis in Flexbox?",
          "expected_answer": "static axis",
          "rubric": [
            "recognizes axes",
            "excludes incorrect axis"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "main axis",
            "cross axis",
            "static axis",
            "none of the above"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_web-development-building-a-simple-web-app",
      "label": "Minimal Web App Example",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "In this unit you will combine HTML, CSS, and JavaScript to create a simple web application that lets users add and view tasks. You will write a basic HTML structure with a form and a list, style it with CSS to make it look tidy, and use JavaScript to handle the form submission, store tasks in an array, and display them dynamically. By the end you will have a working app you can run in a browser and extend later.",
      "worked_example": "<!DOCTYPE html>\\n<html>\\n<head>\\n  <title>Simple To‑Do</title>\\n  <link rel=\"stylesheet\" href=\"style.css\">\\n</head>\\n<body>\\n  <h1>Tasks</h1>\\n  <form id=\"taskForm\">\\n    <input type=\"text\" id=\"taskInput\" placeholder=\"New task\">\\n    <button type=\"submit\">Add</button>\\n  </form>\\n  <ul id=\"taskList\"></ul>\\n  <script src=\"app.js\"></script>\\n</body>\\n</html>\\n\\nstyle.css:\\nbody { font-family: sans-serif; margin: 20px; }\\ninput, button { padding: 8px; margin: 5px; }\\nul { list-style: none; padding: 0; }\\nli { padding: 5px; border-bottom: 1px solid #ddd; }\\n\\napp.js:\\nconst form = document.getElementById('taskForm');\\nconst input = document.getElementById('taskInput');\\nconst list = document.getElementById('taskList');\\nconst tasks = [];\\n\\nform.addEventListener('submit', e => {\\n  e.preventDefault();\\n  const text = input.value.trim();\\n  if (!text) return;\\n  tasks.push(text);\\n  const li = document.createElement('li');\\n  li.textContent = text;\\n  list.appendChild(li);\\n  input.value = '';\\n});",
      "misconception_hint": "A common mistake is forgetting to call preventDefault() on the form submit event, which would reload the page and erase the added tasks.",
      "key_points": [
        "Combine HTML, CSS, JS",
        "Handle form submission",
        "Display dynamic content",
        "Make app responsive"
      ],
      "questions": [
        {
          "question_id": "qst_web-development-building-a-simple-web-app-1",
          "version_id": "qvr_web-development-building-a-simple-web-app-1-1",
          "prompt": "What JavaScript method prevents the default form submission behavior?",
          "expected_answer": "preventDefault",
          "rubric": [
            "Identify correct method",
            "Explain purpose"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_web-development-building-a-simple-web-app-2",
          "version_id": "qvr_web-development-building-a-simple-web-app-2-1",
          "prompt": "Name the HTML element used to create a list of tasks in the example.",
          "expected_answer": "ul element",
          "rubric": [
            "Identify element",
            "Describe its role"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_web-development-building-a-simple-web-app-3",
          "version_id": "qvr_web-development-building-a-simple-web-app-3-1",
          "prompt": "Which CSS property is used to add spacing inside an input field?",
          "expected_answer": "padding",
          "rubric": [
            "Select correct property",
            "Explain its effect"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "border",
            "margin",
            "width",
            "padding"
          ]
        }
      ]
    }
  ]
};
