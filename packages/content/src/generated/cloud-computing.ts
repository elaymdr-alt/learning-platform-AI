import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "cloud-computing-foundations-draft",
  "domain_slug": "cloud-computing",
  "title": "Introduction to Cloud Computing",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_cloud-computing-foundations-draft",
    "title": "Cloud Computing foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/cloud-computing-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_cloud-computing-cloud-basics",
      "title": "What Is Cloud Computing?",
      "objective": "Explain the fundamental concepts and service models of cloud computing.",
      "skill_ids": [
        "skl_cloud-computing-cloud-basics"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Participants can describe the difference between IaaS, PaaS, and SaaS.",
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
      "unit_id": "unt_cloud-computing-cloud-benefits",
      "title": "Benefits and Use Cases",
      "objective": "Identify common business benefits and real‑world scenarios where cloud is used.",
      "skill_ids": [
        "skl_cloud-computing-cloud-benefits"
      ],
      "prerequisite_unit_ids": [
        "unt_cloud-computing-cloud-basics"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Participants can list at least three advantages and matching use cases.",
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
      "unit_id": "unt_cloud-computing-cloud-providers",
      "title": "Major Cloud Providers Overview",
      "objective": "Compare leading cloud providers, pricing models, and geographic regions.",
      "skill_ids": [
        "skl_cloud-computing-cloud-providers"
      ],
      "prerequisite_unit_ids": [
        "unt_cloud-computing-cloud-benefits"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Participants can match a simple workload to the most suitable provider.",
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
      "unit_id": "unt_cloud-computing-cloud-security-basics",
      "title": "Basic Cloud Security and Compliance",
      "objective": "Describe essential security practices and compliance considerations in the cloud.",
      "skill_ids": [
        "skl_cloud-computing-cloud-security-basics"
      ],
      "prerequisite_unit_ids": [
        "unt_cloud-computing-cloud-providers"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Participants can outline key security controls and regulatory requirements.",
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
      "unit_id": "unt_cloud-computing-cloud-architecture",
      "title": "Simple Cloud Architecture and Deployment",
      "objective": "Design a minimal cloud architecture using a provider’s console.",
      "skill_ids": [
        "skl_cloud-computing-cloud-architecture"
      ],
      "prerequisite_unit_ids": [
        "unt_cloud-computing-cloud-security-basics"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Participants can provision a virtual machine, configure storage, and connect via SSH.",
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
      "skill_id": "skl_cloud-computing-cloud-basics",
      "label": "Cloud Computing Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Cloud computing delivers computing resources over the internet on an as‑needed basis, allowing users to access storage, servers, databases, and applications without managing physical hardware. Services are provided via standardized interfaces, enabling rapid provisioning, scalability, and pay‑as‑you‑go pricing. This model shifts responsibility for maintenance and updates to the cloud provider, letting businesses focus on using technology rather than maintaining it. It supports global access from any device with internet connectivity, making it a flexible solution for individuals and organizations alike.",
      "worked_example": "A student opens a web browser, logs into Google Docs, and creates a new document. The file is stored in the cloud, automatically saved, and accessible from any device, without installing any software locally.",
      "misconception_hint": "Remember, cloud computing isn’t just buying hardware online; it’s about on‑demand services delivered over the internet.",
      "key_points": [
        "On‑demand self‑service",
        "Broad network access",
        "Resource pooling",
        "Rapid elasticity"
      ],
      "questions": [
        {
          "question_id": "qst_cloud-computing-cloud-basics-1",
          "version_id": "qvr_cloud-computing-cloud-basics-1-1",
          "prompt": "What term describes the ability of users to provision computing resources automatically without human interaction?",
          "expected_answer": "On-demand self-service",
          "rubric": [
            "Definition of key concept",
            "Correct term identification"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_cloud-computing-cloud-basics-2",
          "version_id": "qvr_cloud-computing-cloud-basics-2-1",
          "prompt": "Which cloud service model provides software applications over the internet?",
          "expected_answer": "Software as a Service",
          "rubric": [
            "Service model identification",
            "Correct model name"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_cloud-computing-cloud-basics-3",
          "version_id": "qvr_cloud-computing-cloud-basics-3-1",
          "prompt": "Which of the following is NOT a primary characteristic of cloud computing?",
          "expected_answer": "Fixed location servers",
          "rubric": [
            "Identify non‑characteristic",
            "Select correct option"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "On-demand self-service",
            "Fixed location servers",
            "Resource pooling",
            "Rapid elasticity"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_cloud-computing-cloud-benefits",
      "label": "Benefits and Use Cases",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Cloud computing offers several business advantages. Companies save money by paying only for resources they use, avoiding large upfront hardware costs. They gain scalability, instantly adding or reducing capacity as demand changes. Cloud services enable rapid deployment of applications, supporting innovation and faster time‑to‑market. Access to data from anywhere improves collaboration, while built‑in disaster recovery and security features protect critical information. These benefits make cloud attractive for startups, enterprises, and governments alike.",
      "worked_example": "A small retailer moves its inventory system to AWS. Instead of buying servers, it pays $200 per month for on‑demand instances, scales up during Black Friday, and saves about 30% on hardware and maintenance costs.",
      "misconception_hint": "Remember, the cloud does not automatically guarantee security; you still need to configure proper controls and policies.",
      "key_points": [
        "Cost savings",
        "Scalability & elasticity",
        "Rapid deployment",
        "Disaster recovery"
      ],
      "questions": [
        {
          "question_id": "qst_cloud-computing-cloud-benefits-1",
          "version_id": "qvr_cloud-computing-cloud-benefits-1-1",
          "prompt": "What pricing model allows you to pay only for resources you use?",
          "expected_answer": "pay-as-you-go",
          "rubric": [
            "pricing model",
            "usage-based"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_cloud-computing-cloud-benefits-2",
          "version_id": "qvr_cloud-computing-cloud-benefits-2-1",
          "prompt": "What term describes the ability to quickly increase computing resources?",
          "expected_answer": "scalability",
          "rubric": [
            "resource scaling",
            "elasticity"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_cloud-computing-cloud-benefits-3",
          "version_id": "qvr_cloud-computing-cloud-benefits-3-1",
          "prompt": "Which of the following is a primary benefit of using cloud services?",
          "expected_answer": "Cost savings",
          "rubric": [
            "identify benefit",
            "select correct option"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Data loss",
            "Limited access",
            "Cost savings",
            "Higher latency"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_cloud-computing-cloud-providers",
      "label": "Cloud Provider Comparison",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Cloud providers differ in services, pricing structures, and regional availability. The three major public clouds—Amazon Web Services (AWS), Microsoft Azure, and Google Cloud Platform (GCP)—offer compute, storage, and networking options at varying costs. Pricing can be pay‑as‑you‑go, reserved instances, or spot VMs, influencing total expense. Geographic regions determine latency, data residency, and compliance. Understanding these factors helps you select the best fit for cost, performance, and legal requirements.",
      "worked_example": "Suppose a small e‑commerce site needs a web server and 100 GB storage. In AWS us‑east‑1 the on‑demand instance costs $0.0416 / hour and storage $0.023 / GB‑month. Azure eastus charges $0.045 / hour and $0.018 / GB‑month. GCP us‑central1 is $0.045 / hour and $0.020 / GB‑month. The cheapest overall is Azure in the eastus region.",
      "misconception_hint": "Remember that each provider offers different service bundles, so a lower per‑GB price doesn't always mean overall cheaper.",
      "key_points": [
        "Top providers: AWS, Azure, GCP",
        "Pricing models: on‑demand, reserved, spot",
        "Region selection impacts latency & compliance",
        "Service catalog differences affect cost and features"
      ],
      "questions": [
        {
          "question_id": "qst_cloud-computing-cloud-providers-1",
          "version_id": "qvr_cloud-computing-cloud-providers-1-1",
          "prompt": "Which cloud provider offers the largest global network of regions?",
          "expected_answer": "AWS",
          "rubric": [
            "Identify provider",
            "Global reach"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_cloud-computing-cloud-providers-2",
          "version_id": "qvr_cloud-computing-cloud-providers-2-1",
          "prompt": "What is a common pricing model that can reduce costs for long‑term workloads?",
          "expected_answer": "Reserved",
          "rubric": [
            "Name pricing model",
            "Cost‑saving option"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_cloud-computing-cloud-providers-3",
          "version_id": "qvr_cloud-computing-cloud-providers-3-1",
          "prompt": "Which of the following is a primary geographic region for Google Cloud Platform in North America?",
          "expected_answer": "us-central1",
          "rubric": [
            "Identify GCP region",
            "Geographic knowledge"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "us-east-1",
            "westus2",
            "eastus",
            "us-central1"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_cloud-computing-cloud-security-basics",
      "label": "Basic Cloud Security",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "In the cloud, security is a partnership between you and the provider. Use strong identity and access management to grant least‑privilege permissions, encrypt data both at rest and in transit, secure networks with firewalls and segmentation, and continuously monitor logs and configurations. Understand compliance standards such as ISO 27001, SOC 2, and GDPR, which dictate how data must be protected, audited, and reported. Regularly apply patches, employ multi‑factor authentication, and maintain backup and disaster‑recovery plans to protect against breaches and meet regulatory requirements.",
      "worked_example": "A company stores customer data in AWS S3. They enable server‑side encryption, assign IAM roles with least‑privilege, set bucket policies to restrict access, and activate AWS Config for continuous audit. This ensures data is encrypted, only authorized users can act, and any configuration changes are logged for compliance.",
      "misconception_hint": "Remember that cloud security is a shared duty; you cannot rely entirely on the provider to protect your data and access controls.",
      "key_points": [
        "Shared responsibility model",
        "Encryption at rest and in transit",
        "Identity & Access Management (IAM)",
        "Compliance frameworks (ISO, SOC, GDPR)"
      ],
      "questions": [
        {
          "question_id": "qst_cloud-computing-cloud-security-basics-1",
          "version_id": "qvr_cloud-computing-cloud-security-basics-1-1",
          "prompt": "What is the primary principle of the shared responsibility model in cloud security?",
          "expected_answer": "Customer manages access",
          "rubric": [
            "Identifies customer role",
            "Mentions provider role"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_cloud-computing-cloud-security-basics-2",
          "version_id": "qvr_cloud-computing-cloud-security-basics-2-1",
          "prompt": "Which encryption method protects data while stored in a cloud bucket?",
          "expected_answer": "Server-side encryption",
          "rubric": [
            "Names encryption type",
            "Explains storage protection"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_cloud-computing-cloud-security-basics-3",
          "version_id": "qvr_cloud-computing-cloud-security-basics-3-1",
          "prompt": "Which of the following is a common compliance framework for cloud services?",
          "expected_answer": "ISO 27001",
          "rubric": [
            "Selects correct framework",
            "Explains relevance"
          ],
          "difficulty": 0.7,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "ISO 27001",
            "TCP/IP",
            "HTTP",
            "DNS"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_cloud-computing-cloud-architecture",
      "label": "Simple Cloud Architecture",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Designing a minimal cloud architecture with a provider’s console means creating the essential components needed to run an application without unnecessary complexity. First, you select a cloud platform such as AWS, Azure, or GCP. Then you create a virtual network (VPC) to isolate resources, launch a compute instance like an EC2 VM or VM series, attach storage such as an S3 bucket or disk, and configure security rules to allow needed traffic. Finally, you deploy your application code and test connectivity.",
      "worked_example": "In the AWS Console, create a VPC with a /24 CIDR, launch an EC2 instance (t2.micro) in that VPC, attach an S3 bucket, open port 80 in the security group, and SSH into the instance to deploy a simple web page.",
      "misconception_hint": "Remember that you need a VPC or equivalent network to isolate and securely host your cloud resources.",
      "key_points": [
        "Choose a cloud provider",
        "Create a virtual network (VPC)",
        "Launch a compute instance",
        "Configure storage and security"
      ],
      "questions": [
        {
          "question_id": "qst_cloud-computing-cloud-architecture-1",
          "version_id": "qvr_cloud-computing-cloud-architecture-1-1",
          "prompt": "What is the purpose of a virtual network (VPC) in cloud architecture?",
          "expected_answer": "Isolate resources and control networking",
          "rubric": [
            "Identify purpose of VPC",
            "Explain isolation"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_cloud-computing-cloud-architecture-2",
          "version_id": "qvr_cloud-computing-cloud-architecture-2-1",
          "prompt": "Which AWS service is used to store objects in the cloud?",
          "expected_answer": "Amazon S3",
          "rubric": [
            "Identify storage service",
            "Name correct service"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_cloud-computing-cloud-architecture-3",
          "version_id": "qvr_cloud-computing-cloud-architecture-3-1",
          "prompt": "Which of the following is a basic security measure when deploying a cloud resource?",
          "expected_answer": "Encrypt data at rest",
          "rubric": [
            "Select secure practice",
            "Reject insecure options"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Disable all firewalls",
            "Encrypt data at rest",
            "Share root credentials publicly",
            "Use default passwords"
          ]
        }
      ]
    }
  ]
};
