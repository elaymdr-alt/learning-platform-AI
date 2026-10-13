import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "databases-foundations-draft",
  "domain_slug": "databases",
  "title": "Introductory Databases Course",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_databases-foundations-draft",
    "title": "Databases foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/databases-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_databases-basic-concepts",
      "title": "Understanding What a Database Is",
      "objective": "Explain what a database is and why it is useful for storing data.",
      "skill_ids": [
        "skl_databases-basic-concepts"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "You can describe a database, differentiate between data and information, and list common uses.",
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
      "unit_id": "unt_databases-relational-model",
      "title": "Exploring the Relational Model",
      "objective": "Identify the basic components of a relational database such as tables, rows, and columns.",
      "skill_ids": [
        "skl_databases-relational-model"
      ],
      "prerequisite_unit_ids": [
        "unt_databases-basic-concepts"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "You can create a simple table structure and understand how data is organized in rows and columns.",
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
      "unit_id": "unt_databases-sql-fundamentals",
      "title": "Writing Simple SQL Queries",
      "objective": "Write basic SQL SELECT statements to retrieve data from a single table.",
      "skill_ids": [
        "skl_databases-sql-fundamentals"
      ],
      "prerequisite_unit_ids": [
        "unt_databases-relational-model"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "You can write and run SELECT queries, filter results with WHERE, and order output with ORDER BY.",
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
      "unit_id": "unt_databases-data-modeling",
      "title": "Designing a Simple Data Model",
      "objective": "Design an entity-relationship diagram and translate it into a relational schema.",
      "skill_ids": [
        "skl_databases-data-modeling"
      ],
      "prerequisite_unit_ids": [
        "unt_databases-sql-fundamentals"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "You can draw a basic ER diagram, create table definitions, and define primary and foreign keys.",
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
      "unit_id": "unt_databases-basic-reporting",
      "title": "Creating a Simple Report",
      "objective": "Generate a report using SQL queries and a basic reporting tool.",
      "skill_ids": [
        "skl_databases-basic-reporting"
      ],
      "prerequisite_unit_ids": [
        "unt_databases-data-modeling"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "You can combine multiple queries, format output, and export a report as PDF or CSV.",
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
      "skill_id": "skl_databases-basic-concepts",
      "label": "What is a Database?",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "A database is a structured collection of data that is stored and managed electronically. It organizes information so that it can be easily accessed, updated, and retrieved. Instead of scattered files, a database provides a unified view, enforces rules to keep data accurate, and supports many users at the same time. Common uses include business records, school grades, and inventory lists. By using a database, organizations can save time, reduce errors, and make better decisions based on reliable information.",
      "worked_example": "A small library keeps a list of books, authors, and publication years. They create a database table called Books with columns: BookID, Title, Author, Year. When a new book is added, they insert a row: (101, 'Introduction to Databases', 'John Smith', 2023). This allows the librarian to quickly find books by author or title using queries.",
      "misconception_hint": "A spreadsheet is not a database because it lacks a structured query language and concurrent access.",
      "key_points": [
        "Collection of data",
        "Organized structure",
        "Fast retrieval",
        "Data integrity"
      ],
      "questions": [
        {
          "question_id": "qst_databases-basic-concepts-1",
          "version_id": "qvr_databases-basic-concepts-1-1",
          "prompt": "What is the primary purpose of a database?",
          "expected_answer": "Store and manage data",
          "rubric": [
            "Identifies purpose",
            "Mentions management"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_databases-basic-concepts-2",
          "version_id": "qvr_databases-basic-concepts-2-1",
          "prompt": "Name one benefit of using a database over plain files.",
          "expected_answer": "Efficient querying",
          "rubric": [
            "Provides benefit",
            "Mentions querying"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_databases-basic-concepts-3",
          "version_id": "qvr_databases-basic-concepts-3-1",
          "prompt": "Which of the following best describes a relational database?",
          "expected_answer": "Organized tables with rows and columns",
          "rubric": [
            "Selects correct definition",
            "Rejects incorrect options"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "A file system storing binary data",
            "Organized tables with rows and columns",
            "A network of linked documents",
            "A spreadsheet with formulas"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_databases-relational-model",
      "label": "Relational Model Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "In the relational model, data is organized into structures called tables. Each table consists of columns, which define the type of information stored (like name, age, email), and rows, which hold individual records that fit those columns. Think of a table as a spreadsheet: columns are the headings, rows are the data entries. This simple layout lets you query and manage data using a standard language like SQL. Understanding these basic components is essential before you start writing queries or designing more complex databases.",
      "worked_example": "CREATE TABLE Students (id INT PRIMARY KEY, name VARCHAR(50), grade INT); INSERT INTO Students VALUES (1, 'Alice', 12);",
      "misconception_hint": "Rows are individual records, not the column headings.",
      "key_points": [
        "Tables represent entities",
        "Rows are records",
        "Columns are attributes",
        "Primary keys uniquely identify rows"
      ],
      "questions": [
        {
          "question_id": "qst_databases-relational-model-1",
          "version_id": "qvr_databases-relational-model-1-1",
          "prompt": "What is a row in a relational table?",
          "expected_answer": "a record",
          "rubric": [
            "identifies row definition",
            "basic terminology"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_databases-relational-model-2",
          "version_id": "qvr_databases-relational-model-2-1",
          "prompt": "Which component holds the attribute names in a table?",
          "expected_answer": "columns",
          "rubric": [
            "identifies column role",
            "basic terminology"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_databases-relational-model-3",
          "version_id": "qvr_databases-relational-model-3-1",
          "prompt": "In the relational model, what uniquely identifies each row?",
          "expected_answer": "primary key",
          "rubric": [
            "identifies unique identifier",
            "key concept"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "foreign key",
            "index",
            "primary key",
            "view"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_databases-sql-fundamentals",
      "label": "Simple SQL SELECT",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Writing simple SQL queries lets you pull the exact information you need from a database table. You start with the SELECT keyword, followed by the column names you want, then FROM the table name. A basic query looks like SELECT column1, column2 FROM table_name. You can also add a WHERE clause to filter rows, and ORDER BY to sort results. Mastering this foundation helps you explore data, create reports, and build more complex queries later.",
      "worked_example": "SELECT first_name, last_name FROM employees WHERE department = 'Sales';",
      "misconception_hint": "You placed the table name before the column list or omitted the SELECT keyword; remember to start with SELECT column(s) FROM table.",
      "key_points": [
        "Use SELECT to choose columns",
        "Specify table with FROM",
        "Filter rows with WHERE",
        "Sort results with ORDER BY"
      ],
      "questions": [
        {
          "question_id": "qst_databases-sql-fundamentals-2",
          "version_id": "qvr_databases-sql-fundamentals-2-1",
          "prompt": "Which clause filters rows in a query?",
          "expected_answer": "WHERE",
          "rubric": [
            "Identify filtering clause",
            "Recall WHERE usage"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_databases-sql-fundamentals-4",
          "version_id": "qvr_databases-sql-fundamentals-4-1",
          "prompt": "Which SQL keyword begins a query that reads data from a table?",
          "expected_answer": "SELECT",
          "rubric": [
            "SELECT starts every read query"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_databases-sql-fundamentals-5",
          "version_id": "qvr_databases-sql-fundamentals-5-1",
          "prompt": "Which clause sorts the rows of a query result?",
          "expected_answer": "ORDER BY",
          "rubric": [
            "ORDER BY sorts results",
            "WHERE filters and GROUP BY aggregates"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "ORDER BY",
            "LIMIT",
            "WHERE",
            "DISTINCT"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_databases-data-modeling",
      "label": "Data Model Design",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Designing a simple data model means turning a real‑world situation into an Entity‑Relationship (ER) diagram and then into tables you can store in a database. First you list the main entities (e.g., Customer, Order) and their attributes (e.g., name, email, date). Next you decide which attributes uniquely identify each entity – these become primary keys – and which link entities together – these become foreign keys. Finally you draw the ER diagram to visualize relationships, then write CREATE TABLE statements that reflect the diagram, ensuring data integrity and clear structure.",
      "worked_example": "ER Diagram: Customer (CustomerID PK, Name, Email); Order (OrderID PK, CustomerID FK, OrderDate, Amount).\\nRelational schema:\\nCREATE TABLE Customer (CustomerID INT PRIMARY KEY, Name VARCHAR(100), Email VARCHAR(100));\\nCREATE TABLE Orders (OrderID INT PRIMARY KEY, CustomerID INT, OrderDate DATE, Amount DECIMAL, FOREIGN KEY (CustomerID) REFERENCES Customer(CustomerID));",
      "misconception_hint": "A common mistake is adding relationship data as columns instead of creating a separate table with a foreign key.",
      "key_points": [
        "Identify entities and attributes",
        "Define primary keys",
        "Create foreign keys for relationships",
        "Translate ER to CREATE TABLE statements"
      ],
      "questions": [
        {
          "question_id": "qst_databases-data-modeling-1",
          "version_id": "qvr_databases-data-modeling-1-1",
          "prompt": "What is the primary key of the Customer table in the example?",
          "expected_answer": "CustomerID",
          "rubric": [
            "identifies primary key",
            "matches example"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_databases-data-modeling-2",
          "version_id": "qvr_databases-data-modeling-2-1",
          "prompt": "Which table stores the order date?",
          "expected_answer": "Orders",
          "rubric": [
            "identifies correct table",
            "relates date attribute"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_databases-data-modeling-3",
          "version_id": "qvr_databases-data-modeling-3-1",
          "prompt": "Which of the following is a foreign key in the Orders table?",
          "expected_answer": "CustomerID",
          "rubric": [
            "recognizes foreign key",
            "selects correct reference"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "OrderID",
            "OrderDate",
            "Amount",
            "CustomerID"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_databases-basic-reporting",
      "label": "Creating a Simple Report",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Creating a simple report means pulling data from a database and presenting it in an easy‑to‑read format. First you write a SELECT query that chooses the columns you need, adds GROUP BY to total values, and uses ORDER BY to sort the rows. Then you run the query in a reporting tool—such as a GUI client or a basic report wizard—and apply formatting like headings, totals, and page breaks. The result is a clear summary that stakeholders can use without digging into raw tables.",
      "worked_example": "SELECT region, SUM(sales) AS total_sales FROM sales_data GROUP BY region ORDER BY total_sales DESC;  // Run this query in a reporting tool, add headings, and format the output to produce a clean sales‑by‑region report.",
      "misconception_hint": "Remember to group by the correct column; otherwise the totals will be wrong.",
      "key_points": [
        "Use SELECT to choose columns",
        "Add GROUP BY for totals",
        "Apply ORDER BY for sorting",
        "Format output in the reporting tool"
      ],
      "questions": [
        {
          "question_id": "qst_databases-basic-reporting-1",
          "version_id": "qvr_databases-basic-reporting-1-1",
          "prompt": "What SQL clause is used to summarize data by category?",
          "expected_answer": "GROUP BY",
          "rubric": [
            "Identify correct clause",
            "Summarize data"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_databases-basic-reporting-2",
          "version_id": "qvr_databases-basic-reporting-2-1",
          "prompt": "Why is ORDER BY important in a report?",
          "expected_answer": "To sort results",
          "rubric": [
            "Explain purpose",
            "Sorting"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_databases-basic-reporting-3",
          "version_id": "qvr_databases-basic-reporting-3-1",
          "prompt": "Which of the following is NOT a typical step when creating a simple report?",
          "expected_answer": "Delete all records",
          "rubric": [
            "Identify incorrect step",
            "Choose non-step"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Delete all records",
            "Write SELECT query",
            "Design chart layout",
            "Compile data"
          ]
        }
      ]
    }
  ]
};
