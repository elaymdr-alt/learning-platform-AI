import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "system-design-foundations-draft",
  "domain_slug": "system-design",
  "title": "System Design Fundamentals",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_system-design-foundations-draft",
    "title": "System Design foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/system-design-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_system-design-scalability-basics",
      "title": "Scalability Fundamentals",
      "objective": "Define scalability and explain how systems grow to handle more users and data.",
      "skill_ids": [
        "skl_system-design-scalability-basics"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 20,
      "exit_criteria": "You can describe vertical and horizontal scaling with a concrete example of each.",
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
      "unit_id": "unt_system-design-fundamentals-of-distributed-systems",
      "title": "Fundamentals of Distributed Systems",
      "objective": "Identify the core building blocks of distributed systems, including load balancers, caches, databases, and message queues.",
      "skill_ids": [
        "skl_system-design-fundamentals-of-distributed-systems"
      ],
      "prerequisite_unit_ids": [
        "unt_system-design-scalability-basics"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "You can label the role of each component in a simple request-to-response flow.",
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
      "unit_id": "unt_system-design-data-structures-and-storage",
      "title": "Data Storage and Data Structures",
      "objective": "Choose appropriate data structures and storage types for different access patterns and workloads.",
      "skill_ids": [
        "skl_system-design-data-structures-and-storage"
      ],
      "prerequisite_unit_ids": [
        "unt_system-design-fundamentals-of-distributed-systems"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "You can compare relational and non-relational databases and justify when to use each.",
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
      "unit_id": "unt_system-design-caching-and-content-delivery",
      "title": "Caching and Content Delivery",
      "objective": "Improve performance by applying caching strategies and content delivery networks to your architecture.",
      "skill_ids": [
        "skl_system-design-caching-and-content-delivery"
      ],
      "prerequisite_unit_ids": [
        "unt_system-design-data-structures-and-storage"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 25,
      "exit_criteria": "You can pick a cache expiration strategy and explain how a CDN reduces latency.",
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
      "unit_id": "unt_system-design-designing-a-url-shortener",
      "title": "Designing a URL Shortener",
      "objective": "Design an end-to-end system architecture that balances reliability, consistency, and cost.",
      "skill_ids": [
        "skl_system-design-designing-a-url-shortener"
      ],
      "prerequisite_unit_ids": [
        "unt_system-design-caching-and-content-delivery"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "You can present a high-level design with capacity estimates, failure handling, and scaling strategy.",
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
      "skill_id": "skl_system-design-scalability-basics",
      "label": "Scalability Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Scalability is the ability of a system to handle increasing load by adding resources or improving design. It involves growing to support more users, data, or transactions without degrading performance. Horizontal scaling adds more machines, while vertical scaling upgrades a single machine. Load balancers distribute traffic, and caching reduces repeated work. Monitoring metrics helps predict growth needs. Understanding these concepts lets engineers design systems that remain responsive as demand rises, using techniques like partitioning, replication, and efficient resource allocation.",
      "worked_example": "If a service processes 1,000 requests per second and you add an identical server, the combined capacity becomes 2,000 requests per second, demonstrating linear scaling.",
      "misconception_hint": "Remember, scalability is not just about adding more hardware; it also involves design choices like load balancing and partitioning.",
      "key_points": [
        "Horizontal scaling adds machines",
        "Vertical scaling upgrades a single machine",
        "Load balancing distributes traffic",
        "Monitoring metrics guides growth planning"
      ],
      "questions": [
        {
          "question_id": "qst_system-design-scalability-basics-1",
          "version_id": "qvr_system-design-scalability-basics-1-1",
          "prompt": "What is the main difference between horizontal and vertical scaling?",
          "expected_answer": "Horizontal adds machines",
          "rubric": [
            "Identifies horizontal scaling",
            "Mentions adding machines"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_system-design-scalability-basics-2",
          "version_id": "qvr_system-design-scalability-basics-2-1",
          "prompt": "Why is load balancing important for scalability?",
          "expected_answer": "Distributes traffic evenly",
          "rubric": [
            "Explains traffic distribution",
            "Links to scalability"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_system-design-scalability-basics-3",
          "version_id": "qvr_system-design-scalability-basics-3-1",
          "prompt": "Which of the following is a common technique to achieve horizontal scalability?",
          "expected_answer": "Sharding data across servers",
          "rubric": [
            "Selects correct technique",
            "Explains why others are not horizontal scaling"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Using a single powerful database",
            "Sharding data across servers",
            "Caching all responses locally",
            "Reducing request size"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_system-design-fundamentals-of-distributed-systems",
      "label": "Distributed Systems Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Distributed systems spread work across many computers to improve performance, reliability, and scalability. The core building blocks include load balancers, which direct traffic to healthy servers; caches, which store frequently accessed data for fast retrieval; databases, which persistently store and retrieve information; and message queues, which enable asynchronous communication between components. Together they help handle large request volumes, tolerate failures, and keep latency low. Understanding how each piece fits ensures you can design systems that remain responsive as they grow.",
      "worked_example": "When a web service receives spikes, a load balancer distributes requests to multiple web servers; if one server fails, the balancer redirects traffic to the others, ensuring continuous service.",
      "misconception_hint": "A message queue is not just a storage bucket; it coordinates timing and order of tasks between producers and consumers.",
      "key_points": [
        "Load balancer distributes traffic",
        "Cache reduces latency",
        "Database provides persistence",
        "Message queue enables async communication"
      ],
      "questions": [
        {
          "question_id": "qst_system-design-fundamentals-of-distributed-systems-1",
          "version_id": "qvr_system-design-fundamentals-of-distributed-systems-1-1",
          "prompt": "Which component directs incoming requests to healthy servers?",
          "expected_answer": "Load balancer",
          "rubric": [
            "Identifies load balancer",
            "Explains function"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_system-design-fundamentals-of-distributed-systems-2",
          "version_id": "qvr_system-design-fundamentals-of-distributed-systems-2-1",
          "prompt": "What building block stores frequently accessed data for fast retrieval?",
          "expected_answer": "Cache",
          "rubric": [
            "Names cache",
            "Describes purpose"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_system-design-fundamentals-of-distributed-systems-3",
          "version_id": "qvr_system-design-fundamentals-of-distributed-systems-3-1",
          "prompt": "Which component ensures asynchronous communication between services?",
          "expected_answer": "Message queue",
          "rubric": [
            "Selects correct async component",
            "Explains why others are wrong"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Database",
            "Load balancer",
            "Message queue",
            "Cache server"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_system-design-data-structures-and-storage",
      "label": "Data Storage & Structures",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "When designing a system you must decide how to keep data and which structures to use. The choice depends on how often data is read or written, whether you need fast lookups, range queries, or ordered traversal, and how much memory each piece of data consumes. Simple arrays work well for sequential access, while hash maps give constant‑time lookups for unique keys. Trees handle ordered searches, and specialized storages like object stores or caches fit specific workloads. Picking the right combination improves performance and reduces cost.",
      "worked_example": "Suppose you need to store user profiles indexed by user ID and retrieve them quickly. You would choose a hash map (or dictionary) because it provides O(1) average lookup. The key is the user ID, the value is the profile object, and you can insert or update profiles in constant time.",
      "misconception_hint": "A stack is not the right choice for random access; it only supports LIFO operations.",
      "key_points": [
        "Choose based on access pattern",
        "Match storage to workload",
        "Consider memory and latency",
        "Use appropriate abstractions"
      ],
      "questions": [
        {
          "question_id": "qst_system-design-data-structures-and-storage-1",
          "version_id": "qvr_system-design-data-structures-and-storage-1-1",
          "prompt": "Which data structure provides O(1) average‑time lookups for unique keys?",
          "expected_answer": "Hash map",
          "rubric": [
            "Correct structure for key‑value lookup",
            "Matches O(1) lookup requirement"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_system-design-data-structures-and-storage-2",
          "version_id": "qvr_system-design-data-structures-and-storage-2-1",
          "prompt": "What simple structure is best for iterating over a list of items in order?",
          "expected_answer": "Array",
          "rubric": [
            "Correct for sequential access",
            "Matches iteration need"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_system-design-data-structures-and-storage-3",
          "version_id": "qvr_system-design-data-structures-and-storage-3-1",
          "prompt": "Which storage type is most appropriate for storing large binary objects (e.g., images) with infrequent updates?",
          "expected_answer": "Object storage",
          "rubric": [
            "Chooses suitable storage for BLOBs",
            "Considers update frequency"
          ],
          "difficulty": 0.6,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Relational DB",
            "NoSQL document store",
            "In‑memory cache",
            "Object storage"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_system-design-caching-and-content-delivery",
      "label": "Caching & CDN Basics",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Caching stores frequently accessed data in a fast, temporary location so requests can be served without hitting slower backend systems. Common strategies include using in‑memory stores like Redis, implementing LRU eviction, setting TTLs for freshness, and pre‑warming caches with warm data. Content Delivery Networks (CDNs) extend this idea by replicating assets across edge servers near users, reducing latency and network load. Together they improve response times, lower origin server load, and help scale applications globally.",
      "worked_example": "A user requests a product image. The CDN checks its edge cache; if the image exists (cache hit), it returns the image in ~20 ms. If missing, the CDN fetches from the origin, stores it, and serves subsequent requests from the edge.",
      "misconception_hint": "Remember that caching does not guarantee data consistency; you still need proper invalidation strategies.",
      "key_points": [
        "Cache hit vs miss",
        "TTL and invalidation",
        "Edge servers in CDNs",
        "Choosing right cache type"
      ],
      "questions": [
        {
          "question_id": "qst_system-design-caching-and-content-delivery-1",
          "version_id": "qvr_system-design-caching-and-content-delivery-1-1",
          "prompt": "What is the primary benefit of using a cache?",
          "expected_answer": "Reduced latency",
          "rubric": [
            "Identify benefit",
            "Explain improvement"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_system-design-caching-and-content-delivery-2",
          "version_id": "qvr_system-design-caching-and-content-delivery-2-1",
          "prompt": "Which algorithm is commonly used for cache eviction?",
          "expected_answer": "LRU eviction",
          "rubric": [
            "Name algorithm",
            "Describe function"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_system-design-caching-and-content-delivery-3",
          "version_id": "qvr_system-design-caching-and-content-delivery-3-1",
          "prompt": "Which of the following is a common caching strategy?",
          "expected_answer": "LRU eviction",
          "rubric": [
            "Select correct strategy",
            "Explain why others are less common"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "LRU eviction",
            "Random replacement",
            "FIFO only",
            "Static storage"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_system-design-designing-a-url-shortener",
      "label": "URL Shortener Design",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Designing a URL shortener means creating a system that converts long URLs into short, shareable links while keeping the service reliable, fast, and cost‑effective. You need to generate unique short codes, store the mapping, and redirect users quickly. Choose a compact encoding like Base62, use a distributed cache for hot links, and persist mappings in a scalable database. Handle collisions, ensure low latency, and design for read‑heavy traffic. Load balancing, health checks, and monitoring help maintain uptime, while auto‑scaling controls costs as usage grows.",
      "worked_example": "Input: https://example.com/very/long/path. Compute a hash, encode with Base62, get short code \"aB3xK9\". Store {\"short\":\"aB3xK9\",\"long\":\"https://example.com/very/long/path\"} in the DB. When a user visits http://short.ly/aB3xK9, the system reads the DB and performs a 302 redirect to the original URL.",
      "misconception_hint": "Remember that each long URL must have a unique short code; reusing codes creates conflicts and broken links.",
      "key_points": [
        "Unique short code generation",
        "Compact encoding (Base62)",
        "Fast lookup with cache",
        "Scalable storage and redundancy"
      ],
      "questions": [
        {
          "question_id": "qst_system-design-designing-a-url-shortener-1",
          "version_id": "qvr_system-design-designing-a-url-shortener-1-1",
          "prompt": "What encoding is commonly used to make URL short codes compact?",
          "expected_answer": "Base62",
          "rubric": [
            "identifies encoding",
            "basic knowledge"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_system-design-designing-a-url-shortener-2",
          "version_id": "qvr_system-design-designing-a-url-shortener-2-1",
          "prompt": "Why is a distributed cache useful in a URL shortener?",
          "expected_answer": "For fast redirects",
          "rubric": [
            "explains cache role",
            "shows understanding"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_system-design-designing-a-url-shortener-3",
          "version_id": "qvr_system-design-designing-a-url-shortener-3-1",
          "prompt": "Which component is primarily responsible for persisting the mapping between short and long URLs?",
          "expected_answer": "Database",
          "rubric": [
            "identifies storage component",
            "applies system knowledge"
          ],
          "difficulty": 0.7,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Load Balancer",
            "Database",
            "Cache",
            "CDN"
          ]
        }
      ]
    }
  ]
};
