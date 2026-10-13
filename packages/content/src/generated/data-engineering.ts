import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "data-engineering-foundations-draft",
  "domain_slug": "data-engineering",
  "title": "Introductory Data Engineering",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_data-engineering-foundations-draft",
    "title": "Data Engineering foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/data-engineering-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_data-engineering-data-engineering-foundations",
      "title": "Understanding Data Engineering Basics",
      "objective": "Learn the core concepts and terminology of data engineering.",
      "skill_ids": [
        "skl_data-engineering-data-engineering-foundations"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Explain the role of data pipelines, storage, and processing in a data-driven organization.",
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
      "unit_id": "unt_data-engineering-data-types-and-storage",
      "title": "Exploring Data Types and Storage Solutions",
      "objective": "Identify appropriate data types and storage systems for different use cases.",
      "skill_ids": [
        "skl_data-engineering-data-types-and-storage"
      ],
      "prerequisite_unit_ids": [
        "unt_data-engineering-data-engineering-foundations"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "Choose and compare cloud storage options and local databases for a sample project.",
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
      "unit_id": "unt_data-engineering-building-data-pipelines",
      "title": "Building Simple Data Pipelines",
      "objective": "Create a basic data pipeline using tools like Apache Airflow or Python scripts.",
      "skill_ids": [
        "skl_data-engineering-building-data-pipelines"
      ],
      "prerequisite_unit_ids": [
        "unt_data-engineering-data-types-and-storage"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Design and run a pipeline that extracts, transforms, and loads data from a CSV source.",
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
      "unit_id": "unt_data-engineering-data-engineering-with-cloud",
      "title": "Leveraging Cloud Platforms for Data Engineering",
      "objective": "Deploy data engineering workflows on major cloud services such as AWS or Azure.",
      "skill_ids": [
        "skl_data-engineering-data-engineering-with-cloud"
      ],
      "prerequisite_unit_ids": [
        "unt_data-engineering-building-data-pipelines"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Set up a cloud-based data pipeline with scalable storage and compute resources.",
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
      "unit_id": "unt_data-engineering-advanced-data-engineering-concepts",
      "title": "Advanced Data Engineering: Real‑Time Processing and Monitoring",
      "objective": "Implement real‑time data processing and monitoring strategies in production.",
      "skill_ids": [
        "skl_data-engineering-advanced-data-engineering-concepts"
      ],
      "prerequisite_unit_ids": [
        "unt_data-engineering-data-engineering-with-cloud"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Develop a real‑time pipeline with streaming data and set up basic monitoring dashboards.",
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
      "skill_id": "skl_data-engineering-data-engineering-foundations",
      "label": "Data Engineering Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Data engineering focuses on building reliable systems to collect, store, and process data at scale. It involves designing pipelines that move data from sources to destinations, transforming raw information into usable formats, and ensuring data quality and accessibility for analytics. Core activities include extracting data from various sources, cleaning and enriching it, loading it into warehouses or lakes, and monitoring the flow. Understanding terminology like ETL, ELT, pipelines, and data quality helps you communicate and implement effective data solutions.",
      "worked_example": "A data engineer reads a CSV file with customer records, renames 'cust_id' to 'customer_id', adds a derived column 'full_name' by concatenating first and last name, and writes the transformed rows to a PostgreSQL table.",
      "misconception_hint": "Remember that data engineering is not just coding; it also includes designing robust data flows and guaranteeing data quality throughout the pipeline.",
      "key_points": [
        "Data pipelines",
        "ETL/ELT processes",
        "Data quality & reliability",
        "Core terminology"
      ],
      "questions": [
        {
          "question_id": "qst_data-engineering-data-engineering-foundations-1",
          "version_id": "qvr_data-engineering-data-engineering-foundations-1-1",
          "prompt": "What does the acronym ETL stand for?",
          "expected_answer": "Extract Transform Load",
          "rubric": [
            "Terminology",
            "Definition"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_data-engineering-data-engineering-foundations-2",
          "version_id": "qvr_data-engineering-data-engineering-foundations-2-1",
          "prompt": "Name one key activity in a data engineering pipeline.",
          "expected_answer": "Data transformation",
          "rubric": [
            "Process step",
            "Pipeline component"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        }
      ]
    },
    {
      "skill_id": "skl_data-engineering-data-types-and-storage",
      "label": "Data Types & Storage Solutions",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Understanding data types and storage solutions is essential for designing efficient pipelines. Choose the right type—like INT for whole numbers or VARCHAR for text—to match the data’s nature and reduce waste. Pair types with appropriate storage, such as relational databases for structured data or object stores for large binary files. Consider access patterns: frequently queried data benefits from columnar formats like Parquet, while real‑time feeds may need low‑latency stores like Kafka. Balancing performance, cost, and scalability ensures your system meets user needs.",
      "worked_example": "If you need to store timestamps for events, use a TIMESTAMP data type in a relational DB and store the tables in Parquet format for efficient querying.",
      "misconception_hint": "A common mistake is assuming all numeric types can store any number without considering precision and range.",
      "key_points": [
        "Match data type semantics to content",
        "Select storage based on access patterns",
        "Consider scalability and cost",
        "Understand trade‑offs between relational and NoSQL"
      ],
      "questions": [
        {
          "question_id": "qst_data-engineering-data-types-and-storage-1",
          "version_id": "qvr_data-engineering-data-types-and-storage-1-1",
          "prompt": "Which data type is most appropriate for storing a person's email address?",
          "expected_answer": "VARCHAR",
          "rubric": [
            "Identify correct type",
            "Explain suitability"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_data-engineering-data-types-and-storage-2",
          "version_id": "qvr_data-engineering-data-types-and-storage-2-1",
          "prompt": "What columnar file format is commonly used for efficient analytics on cloud storage?",
          "expected_answer": "parquet",
          "rubric": [
            "Identify format",
            "Explain why columnar"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_data-engineering-data-types-and-storage-3",
          "version_id": "qvr_data-engineering-data-types-and-storage-3-1",
          "prompt": "Which storage format is best suited for hierarchical, semi‑structured data?",
          "expected_answer": "JSON",
          "rubric": [
            "Select appropriate format",
            "Explain format characteristics"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "CSV",
            "JSON",
            "Parquet",
            "Avro"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_data-engineering-building-data-pipelines",
      "label": "Building Simple Data Pipelines",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "A data pipeline moves data from a source to a destination through a series of processing steps. In this unit you’ll learn to build a simple pipeline using either Apache Airflow for scheduling tasks or Python scripts for direct data handling. You’ll define the extract, transform, and load (ETL) stages, add error handling, and log progress so the pipeline runs reliably. By creating a basic DAG in Airflow or a script that reads, cleans, and writes data, you’ll see how pipelines automate data flow for analysis.",
      "worked_example": "import pandas as pd\n# Extract\ndf = pd.read_csv('input.csv')\n# Transform\ndf['value'] = df['value'].str.strip()\ndf['value'] = pd.to_numeric(df['value'], errors='coerce')\n# Load\ndf.to_csv('output.csv', index=False)",
      "misconception_hint": "Remember that a pipeline must include error handling and not just raw data movement.",
      "key_points": [
        "Define source and destination",
        "Use scheduling tools (Airflow)",
        "Add logging and monitoring",
        "Test each pipeline step"
      ],
      "questions": [
        {
          "question_id": "qst_data-engineering-building-data-pipelines-1",
          "version_id": "qvr_data-engineering-building-data-pipelines-1-1",
          "prompt": "What is the primary purpose of the extract phase in a data pipeline?",
          "expected_answer": "Retrieve raw data from source",
          "rubric": [
            "Identify extraction step",
            "Explain data source"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_data-engineering-building-data-pipelines-2",
          "version_id": "qvr_data-engineering-building-data-pipelines-2-1",
          "prompt": "Which Python library is commonly used for data transformation in simple pipelines?",
          "expected_answer": "pandas library",
          "rubric": [
            "Name transformation tool",
            "Specify library"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_data-engineering-building-data-pipelines-3",
          "version_id": "qvr_data-engineering-building-data-pipelines-3-1",
          "prompt": "Which of the following tools is best suited for scheduling and monitoring data pipelines?",
          "expected_answer": "Apache Airflow",
          "rubric": [
            "Select scheduling tool",
            "Identify monitoring capability"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Docker",
            "Git",
            "Apache Airflow",
            "MySQL"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_data-engineering-data-engineering-with-cloud",
      "label": "Cloud Platforms Overview",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "In this unit you will learn how to run data engineering pipelines on major cloud platforms like AWS and Azure. You’ll explore services such as AWS Glue, Amazon S3, and Azure Data Factory, and see how to store, extract, and transform data at scale. The lessons cover setting up a cloud account, configuring storage, scheduling jobs, and monitoring performance. By the end you’ll be able to deploy a simple ETL workflow on either platform and understand the trade‑offs between the services.",
      "worked_example": "Create an AWS Glue job that reads a CSV from S3, transforms it with a simple script, and writes the result back to another S3 bucket.",
      "misconception_hint": "Remember that cloud storage is not free; each service incurs costs that you must monitor and manage.",
      "key_points": [
        "Choose appropriate cloud storage",
        "Set up orchestration services",
        "Configure access and security",
        "Monitor and optimize costs"
      ],
      "questions": [
        {
          "question_id": "qst_data-engineering-data-engineering-with-cloud-1",
          "version_id": "qvr_data-engineering-data-engineering-with-cloud-1-1",
          "prompt": "Which AWS service is primarily used for orchestrating data pipelines?",
          "expected_answer": "AWS Glue",
          "rubric": [
            "Identify orchestration service",
            "Explain its role"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_data-engineering-data-engineering-with-cloud-2",
          "version_id": "qvr_data-engineering-data-engineering-with-cloud-2-1",
          "prompt": "What is the main purpose of Azure Data Factory in a data engineering workflow?",
          "expected_answer": "Orchestrate and transform data",
          "rubric": [
            "Describe its purpose",
            "Name key functionality"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_data-engineering-data-engineering-with-cloud-3",
          "version_id": "qvr_data-engineering-data-engineering-with-cloud-3-1",
          "prompt": "Which of the following services is best suited for storing large, immutable datasets?",
          "expected_answer": "AWS S3",
          "rubric": [
            "Select correct storage service",
            "Explain why it's suitable"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "AWS Lambda",
            "Azure Functions",
            "Azure Blob Storage",
            "AWS S3"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_data-engineering-advanced-data-engineering-concepts",
      "label": "Real‑Time Processing Monitoring",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "In production, real‑time data engineering means processing events as they arrive, detecting anomalies instantly, and keeping systems healthy. You’ll design streaming pipelines with low‑latency engines like Apache Flink or Spark Structured Streaming, connect them to message queues such as Kafka, and store results in fast stores like Cassandra. Continuous monitoring uses metrics collectors (Prometheus), visualization tools (Grafana), and alerting to catch failures early, ensuring the pipeline stays reliable and performant.",
      "worked_example": "A typical workflow: ingest click events into Kafka, transform them with Apache Flink to compute page‑view counts per minute, write the aggregated results to a Cassandra table, and expose pipeline metrics via Prometheus, visualized in Grafana for real‑time dashboards.",
      "misconception_hint": "Remember that real‑time processing demands low‑latency pipelines and continuous monitoring, not just batch jobs, to keep your system responsive and reliable.",
      "key_points": [
        "Choose low‑latency stream processors",
        "Set up comprehensive monitoring with Prometheus/Grafana",
        "Implement alerting and dashboards for visibility",
        "Handle backpressure and failure recovery"
      ],
      "questions": [
        {
          "question_id": "qst_data-engineering-advanced-data-engineering-concepts-1",
          "version_id": "qvr_data-engineering-advanced-data-engineering-concepts-1-1",
          "prompt": "What is a common tool for real‑time stream processing in data engineering?",
          "expected_answer": "Apache Flink",
          "rubric": [
            "identifies tool",
            "states purpose"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_data-engineering-advanced-data-engineering-concepts-2",
          "version_id": "qvr_data-engineering-advanced-data-engineering-concepts-2-1",
          "prompt": "Which monitoring system is often paired with Grafana for metrics collection?",
          "expected_answer": "Prometheus",
          "rubric": [
            "identifies monitoring system"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_data-engineering-advanced-data-engineering-concepts-3",
          "version_id": "qvr_data-engineering-advanced-data-engineering-concepts-3-1",
          "prompt": "Which of the following is a suitable sink for real‑time data pipelines?",
          "expected_answer": "Apache Kafka",
          "rubric": [
            "selects correct sink",
            "explains suitability"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Apache Kafka",
            "Amazon S3",
            "Google Sheets",
            "CSV file"
          ]
        }
      ]
    }
  ]
};
