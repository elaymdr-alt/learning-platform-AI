import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "backend-and-api-foundations-draft",
  "domain_slug": "backend-and-api",
  "title": "Intro to Backend and APIs",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_backend-and-api-foundations-draft",
    "title": "Backend And Api foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/backend-and-api-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_backend-and-api-basics-of-http-and-apis",
      "title": "HTTP Fundamentals and APIs Overview",
      "objective": "Explain how HTTP works and the role of APIs in backend development.",
      "skill_ids": [
        "skl_backend-and-api-basics-of-http-and-apis"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 20,
      "exit_criteria": "Students can describe HTTP methods, status codes, and the client‑server model.",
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
      "unit_id": "unt_backend-and-api-setting-up-nodejs-environment",
      "title": "Installing and Configuring Node.js",
      "objective": "Set up a local Node.js development environment on Windows, macOS, or Linux.",
      "skill_ids": [
        "skl_backend-and-api-setting-up-nodejs-environment"
      ],
      "prerequisite_unit_ids": [
        "unt_backend-and-api-basics-of-http-and-apis"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 25,
      "exit_criteria": "Students can run node -v and npm -v commands and create a new project folder.",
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
      "unit_id": "unt_backend-and-api-building-a-simple-rest-api",
      "title": "Creating a Basic REST API with Express",
      "objective": "Build a minimal Express server that responds to GET, POST, PUT, and DELETE requests.",
      "skill_ids": [
        "skl_backend-and-api-building-a-simple-rest-api"
      ],
      "prerequisite_unit_ids": [
        "unt_backend-and-api-setting-up-nodejs-environment"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Students can start the server, test endpoints with a tool like Postman, and return JSON data.",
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
      "unit_id": "unt_backend-and-api-working-with-databases-using-mongodb",
      "title": "Connecting MongoDB and Storing Data",
      "objective": "Integrate MongoDB into an Express API to perform CRUD operations.",
      "skill_ids": [
        "skl_backend-and-api-working-with-databases-using-mongodb"
      ],
      "prerequisite_unit_ids": [
        "unt_backend-and-api-building-a-simple-rest-api"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Students can add a MongoDB collection, insert documents, and retrieve them via API routes.",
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
      "unit_id": "unt_backend-and-api-deploying-and-scaling-your-api",
      "title": "Deploying the API to the Cloud",
      "objective": "Deploy the completed API to a cloud platform and configure basic scaling.",
      "skill_ids": [
        "skl_backend-and-api-deploying-and-scaling-your-api"
      ],
      "prerequisite_unit_ids": [
        "unt_backend-and-api-working-with-databases-using-mongodb"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Students can host the API on a service like Heroku or Render and verify it is accessible online.",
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
      "skill_id": "skl_backend-and-api-basics-of-http-and-apis",
      "label": "HTTP Basics Overview",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "HTTP is the protocol that web browsers and servers use to communicate. A client sends a request line (method, path, version) and headers, then the server returns a status line, headers, and optional body. Common methods are GET (retrieve), POST (create), PUT/PATCH (update), DELETE (remove). Status codes like 200 OK, 404 Not Found, and 500 Internal Server Error indicate request outcomes. APIs define a set of rules and endpoints that let applications exchange data using HTTP, turning backend services into reusable, network‑accessible functions.",
      "worked_example": "GET /api/users HTTP/1.1\\nHost: example.com\\n\\n200 OK",
      "misconception_hint": "Remember that HTTP is just a transport protocol; it doesn’t store data itself—APIs define the data shapes and business logic.",
      "key_points": [
        "HTTP request/response cycle",
        "Common methods (GET, POST, etc.)",
        "Status code families",
        "API as contract between client and server"
      ],
      "questions": [
        {
          "question_id": "qst_backend-and-api-basics-of-http-and-apis-1",
          "version_id": "qvr_backend-and-api-basics-of-http-and-apis-1-1",
          "prompt": "What HTTP method is used to retrieve data?",
          "expected_answer": "GET",
          "rubric": [
            "identifies method"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_backend-and-api-basics-of-http-and-apis-2",
          "version_id": "qvr_backend-and-api-basics-of-http-and-apis-2-1",
          "prompt": "Which status code indicates a successful request?",
          "expected_answer": "200 OK",
          "rubric": [
            "understands status codes"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_backend-and-api-basics-of-http-and-apis-3",
          "version_id": "qvr_backend-and-api-basics-of-http-and-apis-3-1",
          "prompt": "Which of the following is a typical endpoint for creating a new resource?",
          "expected_answer": "POST /items",
          "rubric": [
            "chooses correct HTTP verb"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "GET /items",
            "POST /items",
            "PUT /items",
            "DELETE /items"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_backend-and-api-setting-up-nodejs-environment",
      "label": "Installing Node.js",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Node.js is the JavaScript runtime that lets you run server-side code on your own computer. You install it from the official site nodejs.org, choosing the LTS build, which is the stable version recommended for most learners. Use the installer wizard, or on macOS and Linux you can use the version manager nvm instead. After installing, open a fresh terminal and type node -v to check the version. You also get a package tool called npm that installs libraries for your projects. Having Node and npm working locally is the first step before building an Express API.",
      "worked_example": "1. Download the LTS Windows Installer (.msi) from nodejs.org and run it, accepting the defaults.\n2. Close and reopen PowerShell so the PATH change is picked up.\n3. Run: node -v -> output: v20.11.1\n4. Run: npm -v -> output: 10.2.4\n5. Create a folder and check it works: mkdir my-api, cd my-api, npm init -y, then node -e \"console.log('API ready')\" which prints API ready.",
      "misconception_hint": "Node.js is not the JavaScript language itself; it is a runtime that executes JavaScript outside the browser.",
      "key_points": [
        "Download the LTS build from nodejs.org",
        "node -v checks the version, npm -v checks the package tool",
        "Reopen the terminal after installing so PATH updates",
        "npm init -y creates a new project package.json"
      ],
      "questions": [
        {
          "question_id": "qst_backend-and-api-setting-up-nodejs-environment-1",
          "version_id": "qvr_backend-and-api-setting-up-nodejs-environment-1-1",
          "prompt": "Which Node.js download should you choose on nodejs.org as a beginner?",
          "expected_answer": "LTS",
          "rubric": [
            "Names the LTS version",
            "Mentions long-term support"
          ],
          "difficulty": 0.2,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "Experimental nightly",
            "Current unstable",
            "LTS",
            "Legacy archive"
          ]
        },
        {
          "question_id": "qst_backend-and-api-setting-up-nodejs-environment-2",
          "version_id": "qvr_backend-and-api-setting-up-nodejs-environment-2-1",
          "prompt": "What command prints the installed Node.js version?",
          "expected_answer": "node -v",
          "rubric": [
            "Shows node with the version flag",
            "Correct command order"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_backend-and-api-setting-up-nodejs-environment-3",
          "version_id": "qvr_backend-and-api-setting-up-nodejs-environment-3-1",
          "prompt": "You install Node.js but node -v says command not found. What should you do first?",
          "expected_answer": "Restart terminal",
          "rubric": [
            "Says to reopen the terminal",
            "Mentions PATH or environment refresh"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        }
      ]
    },
    {
      "skill_id": "skl_backend-and-api-building-a-simple-rest-api",
      "label": "Building REST Endpoints",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Express lets you build a web server with very little code. You import the express package, create an app with express(), and register handlers that match a method and path. GET reads data, POST creates it, PUT updates it, and DELETE removes it. Calling app.listen(port) starts the server and keeps it waiting for requests. Each handler receives req (the request) and res (the response), and must send something back, such as res.json() or res.send().",
      "worked_example": "// server.js\nconst express = require('express');\nconst app = express();\n\napp.use(express.json());\n\nlet items = [{ id: 1, name: 'book' }];\n\napp.get('/items', (req, res) => {\n  res.json(items);\n});\n\napp.post('/items', (req, res) => {\n  const item = { id: items.length + 1, name: req.body.name };\n  items.push(item);\n  res.status(201).json(item);\n});\n\napp.put('/items/1', (req, res) => {\n  items[0].name = req.body.name;\n  res.json(items[0]);\n});\n\napp.delete('/items/1', (req, res) => {\n  items.pop();\n  res.status(204).send();\n});\n\napp.listen(3000, () => console.log('Server on http://localhost:3000'));",
      "misconception_hint": "Express does not respond automatically; if you forget to send a reply with res, the request will simply hang until it times out.",
      "key_points": [
        "app.get/post/put/delete map a method and path to a handler function",
        "express.json() middleware parses incoming JSON bodies into req.body",
        "res.json() sends data, res.status() sets the HTTP status code",
        "app.listen(3000) starts the server so requests can reach it"
      ],
      "questions": [
        {
          "question_id": "qst_backend-and-api-building-a-simple-rest-api-1",
          "version_id": "qvr_backend-and-api-building-a-simple-rest-api-1-1",
          "prompt": "Which Express method starts your server listening on port 3000?",
          "expected_answer": "app.listen",
          "rubric": [
            "Names app.listen(3000)",
            "Identifies it as the startup call"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_backend-and-api-building-a-simple-rest-api-2",
          "version_id": "qvr_backend-and-api-building-a-simple-rest-api-2-1",
          "prompt": "Which middleware makes incoming JSON request bodies available as req.body?",
          "expected_answer": "express.json",
          "rubric": [
            "Answers express.json()",
            "Mentions calling app.use(express.json())"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_backend-and-api-building-a-simple-rest-api-3",
          "version_id": "qvr_backend-and-api-building-a-simple-rest-api-3-1",
          "prompt": "Which HTTP method is used to create a new resource?",
          "expected_answer": "POST",
          "rubric": [
            "Selects POST",
            "Links POST to resource creation"
          ],
          "difficulty": 0.2,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "GET",
            "DELETE",
            "PATCH",
            "POST"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_backend-and-api-working-with-databases-using-mongodb",
      "label": "MongoDB Integration",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Connecting MongoDB to your Express API lets you store and retrieve data persistently. First, install the MongoDB driver or Mongoose, then set the connection string with the database name and credentials. Use mongoose.connect() to establish a link, handle connection events, and define schemas that shape your documents. With a model, you can perform CRUD operations: create with .save() or .create(), read with .find() or .findOne(), update with .findByIdAndUpdate(), and delete with .findByIdAndDelete(). This integration turns your API into a full‑stack service.",
      "worked_example": "// 1. Install mongoose\nnpm install mongoose\n\n// 2. Connect\nconst mongoose = require('mongoose');\nmongoose.connect('mongodb://localhost:27017/mydb')\n  .then(() => console.log('Connected'))\n  .catch(err => console.error(err));\n\n// 3. Define schema and model\nconst bookSchema = new mongoose.Schema({ title: String, author: String });\nconst Book = mongoose.model('Book', bookSchema);\n\n// 4. Create a document\nconst newBook = new Book({ title: 'The Hobbit', author: 'J.R.R. Tolkien' });\nnewBook.save()\n  .then(doc => console.log('Saved:', doc))\n  .catch(err => console.error(err));",
      "misconception_hint": "Remember that you must call .save() or .create() to persist documents, not just instantiate a model.",
      "key_points": [
        "Install MongoDB driver",
        "Set connection URI",
        "Define Mongoose schema",
        "Perform CRUD operations"
      ],
      "questions": [
        {
          "question_id": "qst_backend-and-api-working-with-databases-using-mongodb-1",
          "version_id": "qvr_backend-and-api-working-with-databases-using-mongodb-1-1",
          "prompt": "Which MongoDB method inserts a single document into a collection?",
          "expected_answer": "insertOne",
          "rubric": [
            "Identify correct MongoDB method",
            "Basic CRUD"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_backend-and-api-working-with-databases-using-mongodb-2",
          "version_id": "qvr_backend-and-api-working-with-databases-using-mongodb-2-1",
          "prompt": "What is the primary function used to connect an Express app to MongoDB using Mongoose?",
          "expected_answer": "mongoose.connect",
          "rubric": [
            "Show connection syntax",
            "Integration"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "application"
        }
      ]
    },
    {
      "skill_id": "skl_backend-and-api-deploying-and-scaling-your-api",
      "label": "Deploying to Cloud",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Deploying the API to the cloud makes it accessible from anywhere and allows automatic scaling as traffic grows. First, you commit your code to a version‑control system like Git and push it to a platform such as Heroku or Vercel. The platform reads a Procfile or package.json to determine start commands, then builds the app and runs it on a dyno. You set environment variables for secrets, choose a pricing tier, and configure the number of web dyno instances. Finally, you monitor logs and adjust scaling rules to keep response times low while controlling costs.",
      "worked_example": "git push heroku main\nheroku ps:scale web=1",
      "misconception_hint": "A common mistake is forgetting to set the Node.js buildpack, which leads to missing dependencies.",
      "key_points": [
        "Set environment variables",
        "Use version control",
        "Configure scaling",
        "Monitor logs"
      ],
      "questions": [
        {
          "question_id": "qst_backend-and-api-deploying-and-scaling-your-api-1",
          "version_id": "qvr_backend-and-api-deploying-and-scaling-your-api-1-1",
          "prompt": "What command pushes your code to Heroku?",
          "expected_answer": "git push heroku main",
          "rubric": [
            "deployment",
            "git"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_backend-and-api-deploying-and-scaling-your-api-2",
          "version_id": "qvr_backend-and-api-deploying-and-scaling-your-api-2-1",
          "prompt": "Which file defines the web dyno size?",
          "expected_answer": "Procfile",
          "rubric": [
            "config",
            "dyno"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        }
      ]
    }
  ]
};
