import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "software-architecture-foundations-draft",
  "domain_slug": "software-architecture",
  "title": "Software Architecture for Beginners",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_software-architecture-foundations-draft",
    "title": "Software Architecture foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/software-architecture-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_software-architecture-intro-to-software-architecture",
      "title": "Introduction to Software Architecture",
      "objective": "Explain what software architecture is and why it matters.",
      "skill_ids": [
        "skl_software-architecture-intro-to-software-architecture"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Participants can define software architecture and list its key benefits.",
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
      "unit_id": "unt_software-architecture-basic-architecture-patterns",
      "title": "Fundamental Architecture Patterns",
      "objective": "Identify common architectural styles such as monolithic, layered, and client‑server.",
      "skill_ids": [
        "skl_software-architecture-basic-architecture-patterns"
      ],
      "prerequisite_unit_ids": [
        "unt_software-architecture-intro-to-software-architecture"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "Learners can match real‑world applications to basic architectural patterns.",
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
      "unit_id": "unt_software-architecture-designing-modular-systems",
      "title": "Designing Modular and Scalable Systems",
      "objective": "Apply modular design principles to break down a system into reusable components.",
      "skill_ids": [
        "skl_software-architecture-designing-modular-systems"
      ],
      "prerequisite_unit_ids": [
        "unt_software-architecture-basic-architecture-patterns"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Students can create a simple module diagram for a small application.",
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
      "unit_id": "unt_software-architecture-architecture-decision-making",
      "title": "Making Architecture Decisions",
      "objective": "Evaluate trade‑offs when choosing technologies and design patterns.",
      "skill_ids": [
        "skl_software-architecture-architecture-decision-making"
      ],
      "prerequisite_unit_ids": [
        "unt_software-architecture-designing-modular-systems"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Participants can justify an architecture choice for a given scenario.",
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
      "unit_id": "unt_software-architecture-case-study-architectural-review",
      "title": "Case Study: Architectural Review",
      "objective": "Conduct a full‑scale review of an existing system's architecture.",
      "skill_ids": [
        "skl_software-architecture-case-study-architectural-review"
      ],
      "prerequisite_unit_ids": [
        "unt_software-architecture-architecture-decision-making"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Learners can produce a concise architectural assessment report.",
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
      "skill_id": "skl_software-architecture-intro-to-software-architecture",
      "label": "Intro to Software Architecture",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Software architecture is the high‑level blueprint that describes a system's structure, components, interactions, and constraints. It captures the big picture decisions made by architects and developers, guiding how the software will be built, tested, and maintained. By defining modules, data flow, and technology choices, architecture helps teams communicate, reduces risk, and ensures the system can evolve, scale, and stay secure. In short, it turns a collection of code into a coherent, understandable, and adaptable solution for users and stakeholders overall.",
      "worked_example": "Consider an online shopping site: the user’s browser sends requests to a load balancer, which distributes traffic to several web server instances. Each web server accesses a shared database through a connection pool, and a message queue handles order processing asynchronously. This layout shows components (load balancer, web servers, database, queue), their connections, and constraints (scalable web tier, reliable messaging).",
      "misconception_hint": "Remember, architecture is not just the code you write; it’s the design decisions that shape how the system works for developers and stakeholders.",
      "key_points": [
        "Defines high‑level system structure",
        "Guides design and development decisions",
        "Influences scalability and maintainability",
        "Communicates system vision to stakeholders"
      ],
      "questions": [
        {
          "question_id": "qst_software-architecture-intro-to-software-architecture-1",
          "version_id": "qvr_software-architecture-intro-to-software-architecture-1-1",
          "prompt": "What is the primary purpose of software architecture?",
          "expected_answer": "Define high-level system structure",
          "rubric": [
            "identifies purpose",
            "recognizes definition"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_software-architecture-intro-to-software-architecture-2",
          "version_id": "qvr_software-architecture-intro-to-software-architecture-2-1",
          "prompt": "Why is architecture important for scaling a system?",
          "expected_answer": "It ensures design supports growth",
          "rubric": [
            "explains scaling relevance",
            "links architecture to growth"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_software-architecture-intro-to-software-architecture-3",
          "version_id": "qvr_software-architecture-intro-to-software-architecture-3-1",
          "prompt": "Which of the following is NOT a typical architectural pattern?",
          "expected_answer": "Database sharding",
          "rubric": [
            "recognizes non‑pattern",
            "selects correct option"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Monolithic architecture",
            "Database sharding",
            "Microservices",
            "Event-driven architecture"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_software-architecture-basic-architecture-patterns",
      "label": "Fundamental Architecture Patterns",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Fundamental Architecture Patterns introduce the basic ways software is organized. A monolithic architecture packs all features into a single, tightly coupled codebase that is deployed as one unit. The layered pattern splits the system into clear tiers—presentation, business, and data—allowing each layer to focus on a specific concern. The client‑server style separates devices that request services (clients) from those that provide them (servers), enabling distributed processing and easier maintenance. Understanding these styles helps you choose the right structure for new projects.",
      "worked_example": "A simple e‑commerce site built as a monolithic app where catalog, cart, and checkout all run in one codebase and are deployed together.",
      "misconception_hint": "Remember that layers are logical divisions, while a monolithic system is a single deployable unit; they are not the same thing.",
      "key_points": [
        "Monolithic: single, tightly coupled deployment.",
        "Layered: clear presentation, business, data tiers.",
        "Client‑Server: clients request, servers provide services."
      ],
      "questions": [
        {
          "question_id": "qst_software-architecture-basic-architecture-patterns-1",
          "version_id": "qvr_software-architecture-basic-architecture-patterns-1-1",
          "prompt": "What is a key characteristic of a monolithic architecture?",
          "expected_answer": "single deployment unit",
          "rubric": [
            "identifies coupling",
            "recognizes deployment"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_software-architecture-basic-architecture-patterns-2",
          "version_id": "qvr_software-architecture-basic-architecture-patterns-2-1",
          "prompt": "Which layer typically handles business logic in a layered architecture?",
          "expected_answer": "business layer",
          "rubric": [
            "identifies layer",
            "explains role"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_software-architecture-basic-architecture-patterns-3",
          "version_id": "qvr_software-architecture-basic-architecture-patterns-3-1",
          "prompt": "In a client‑server model, what is the primary responsibility of the server?",
          "expected_answer": "process client requests",
          "rubric": [
            "identifies server role",
            "selects correct function"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "display UI",
            "manage network",
            "process client requests",
            "render graphics"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_software-architecture-designing-modular-systems",
      "label": "Modular Design Basics",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Designing modular and scalable systems means splitting a large application into smaller, independent pieces called modules. Each module handles a specific function, making the system easier to build, test, and update. By keeping modules loosely coupled and highly cohesive, you can reuse components across different parts of the product. This approach also lets you scale individual modules without affecting the whole system, supporting growth and changing requirements while maintaining clear responsibilities.",
      "worked_example": "Suppose you are building an e‑commerce site. You create modules: Catalog (handles product listings), Cart (manages shopping cart), Checkout (processes payments), and UserAuth (handles login). Each module has its own API, can be developed independently, and can be reused in other projects such as a mobile app.",
      "misconception_hint": "Remember that modular components should have a single responsibility, not just be loosely grouped.",
      "key_points": [
        "Single Responsibility",
        "Loose Coupling",
        "High Cohesion",
        "Reusability"
      ],
      "questions": [
        {
          "question_id": "qst_software-architecture-designing-modular-systems-1",
          "version_id": "qvr_software-architecture-designing-modular-systems-1-1",
          "prompt": "What is the primary goal of modular design?",
          "expected_answer": "Separate concerns",
          "rubric": [
            "Identifies purpose",
            "States key benefit"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_software-architecture-designing-modular-systems-2",
          "version_id": "qvr_software-architecture-designing-modular-systems-2-1",
          "prompt": "Name one benefit of using modular components.",
          "expected_answer": "Reusability",
          "rubric": [
            "Lists benefit",
            "Explains reuse"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_software-architecture-designing-modular-systems-3",
          "version_id": "qvr_software-architecture-designing-modular-systems-3-1",
          "prompt": "Which pattern best supports scalability in modular design?",
          "expected_answer": "Event-Driven Architecture",
          "rubric": [
            "Chooses scalable pattern",
            "Explains why"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Monolithic Architecture",
            "Single-Tier Design",
            "Tight Coupling",
            "Event-Driven Architecture"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_software-architecture-architecture-decision-making",
      "label": "Architecture Decisions",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "When making architecture decisions, you need to balance different constraints such as performance, security, cost, and future growth. Evaluate how each option meets stakeholder requirements and consider trade‑offs like simplicity versus flexibility. Use prototypes or proofs of concept to test assumptions, and document the reasoning so the team can revisit the choice later. This systematic approach helps avoid over‑engineering or picking the newest technology without a clear benefit, ensuring the architecture supports the product’s long‑term goals.",
      "worked_example": "Suppose a startup needs to store user profiles and wants fast reads. The team evaluates a relational DB (MySQL) and a document store (MongoDB). MySQL offers strong ACID guarantees but requires schema changes for new fields. MongoDB allows flexible schemas and horizontal scaling, though it provides eventual consistency. After a small prototype, they choose MongoDB because the application prioritizes rapid feature addition over strict transactional safety.",
      "misconception_hint": "A common mistake is assuming the newest framework is always the best choice, but stability and team expertise matter more.",
      "key_points": [
        "Identify stakeholder needs",
        "Assess trade‑offs (performance vs. complexity)",
        "Validate with prototypes",
        "Document rationale"
      ],
      "questions": [
        {
          "question_id": "qst_software-architecture-architecture-decision-making-1",
          "version_id": "qvr_software-architecture-architecture-decision-making-1-1",
          "prompt": "What is one key trade‑off to consider when choosing a relational database versus a document store?",
          "expected_answer": "Scalability vs. ACID",
          "rubric": [
            "identifies performance vs consistency trade‑off",
            "mentions scalability"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_software-architecture-architecture-decision-making-2",
          "version_id": "qvr_software-architecture-architecture-decision-making-2-1",
          "prompt": "Why might a team decide to use microservices despite the added complexity?",
          "expected_answer": "Better fault isolation",
          "rubric": [
            "explains benefit of isolation",
            "mentions fault tolerance"
          ],
          "difficulty": 0.7,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_software-architecture-architecture-decision-making-3",
          "version_id": "qvr_software-architecture-architecture-decision-making-3-1",
          "prompt": "Which factor is most important when selecting an authentication mechanism for a web app?",
          "expected_answer": "MFA support",
          "rubric": [
            "chooses strongest security",
            "recognizes best practice"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "MFA support",
            "Password only",
            "Biometric login",
            "Social login"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_software-architecture-case-study-architectural-review",
      "label": "Architectural Review Case Study",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "In this case study you will walk through a complete architectural review of an existing system. You’ll learn how to gather stakeholder needs, list architectural drivers such as performance, security, and maintainability, and then evaluate the current design against those drivers. By examining the system’s modules, data flow, and technology stack you’ll identify strengths, weaknesses, and opportunities for improvement. The session ends with a documented set of recommendations that can be applied to real‑world projects.",
      "worked_example": "Review of an e‑commerce platform: The team notes that the checkout module is tightly coupled to the inventory service, causing slow response times. They propose extracting a dedicated Checkout API with its own database, applying the Service‑Oriented pattern. This change improves scalability and reduces coupling, and the documented plan includes deployment steps and testing.",
      "misconception_hint": "A common mistake is to focus only on code without considering the overall design decisions and stakeholder goals.",
      "key_points": [
        "Identify architectural drivers",
        "Evaluate modularity and scalability",
        "Document trade‑offs",
        "Propose actionable improvements"
      ],
      "questions": [
        {
          "question_id": "qst_software-architecture-case-study-architectural-review-1",
          "version_id": "qvr_software-architecture-case-study-architectural-review-1-1",
          "prompt": "What is the primary architectural driver for the system?",
          "expected_answer": "business scalability",
          "rubric": [
            "Identifies driver",
            "Relates to business goal"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_software-architecture-case-study-architectural-review-2",
          "version_id": "qvr_software-architecture-case-study-architectural-review-2-1",
          "prompt": "Which pattern was used to separate concerns?",
          "expected_answer": "Layered architecture",
          "rubric": [
            "Names pattern",
            "Explains purpose"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_software-architecture-case-study-architectural-review-3",
          "version_id": "qvr_software-architecture-case-study-architectural-review-3-1",
          "prompt": "What is the main drawback of the current data storage design?",
          "expected_answer": "Single point of failure",
          "rubric": [
            "Identifies drawback",
            "Explains impact"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Hardcoded schema",
            "Single point of failure",
            "Tight coupling",
            "All of the above"
          ]
        }
      ]
    }
  ]
};
