import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "cybersecurity-foundations-draft",
  "domain_slug": "cybersecurity",
  "title": "Introductory Cybersecurity",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_cybersecurity-foundations-draft",
    "title": "Cybersecurity foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/cybersecurity-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_cybersecurity-cybersecurity-basics",
      "title": "Cybersecurity Fundamentals",
      "objective": "Explain what cybersecurity is and why it matters for individuals and organizations.",
      "skill_ids": [
        "skl_cybersecurity-cybersecurity-basics"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Define key concepts such as confidentiality, integrity, and availability.",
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
      "unit_id": "unt_cybersecurity-threat-landscape",
      "title": "Understanding Common Threats",
      "objective": "Identify typical attack vectors like malware, phishing, and social engineering.",
      "skill_ids": [
        "skl_cybersecurity-threat-landscape"
      ],
      "prerequisite_unit_ids": [
        "unt_cybersecurity-cybersecurity-basics"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "List at least five common cyber threats and describe their primary characteristics.",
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
      "unit_id": "unt_cybersecurity-defense-strategies",
      "title": "Basic Defense Strategies",
      "objective": "Apply fundamental defensive measures including strong passwords, firewalls, and regular updates.",
      "skill_ids": [
        "skl_cybersecurity-defense-strategies"
      ],
      "prerequisite_unit_ids": [
        "unt_cybersecurity-threat-landscape"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Configure a simple firewall rule and implement strong password policies on a test system.",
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
      "unit_id": "unt_cybersecurity-incident-response",
      "title": "Initial Incident Response",
      "objective": "Recognize the immediate steps to take when a security incident is detected.",
      "skill_ids": [
        "skl_cybersecurity-incident-response"
      ],
      "prerequisite_unit_ids": [
        "unt_cybersecurity-defense-strategies"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Create a basic incident response plan outlining detection, containment, and recovery actions.",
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
      "unit_id": "unt_cybersecurity-career-pathways",
      "title": "Exploring Cybersecurity Careers",
      "objective": "Explore entry-level roles and required certifications in the cybersecurity field.",
      "skill_ids": [
        "skl_cybersecurity-career-pathways"
      ],
      "prerequisite_unit_ids": [
        "unt_cybersecurity-incident-response"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Identify at least three beginner-friendly certifications and the career paths they support.",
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
      "skill_id": "skl_cybersecurity-cybersecurity-basics",
      "label": "Cybersecurity Fundamentals",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Cybersecurity is the practice of protecting computers, networks, programs, and data from unauthorized access, damage, or disruption. It matters because people and organizations store valuable information online, from personal photos and passwords to medical records and bank details. Attacks can cause financial loss, stolen privacy, downtime, and legal problems. Cybersecurity combines technical tools, like firewalls and encryption, with careful habits, like strong passwords and regular updates. Everyone who uses technology plays a role in keeping information safe.",
      "worked_example": "A company stores customer addresses on a server. Staff enable multi-factor authentication, encrypt the stored addresses, and restrict access to only the employees who need them. If an attacker guesses one password, the second factor and encryption limit the damage.",
      "misconception_hint": "Cybersecurity is only about installing antivirus software; it also depends on human habits like unique passwords and prompt updates.",
      "key_points": [
        "Protects data, devices, and networks from unauthorized access",
        "Covers technical tools and safe human habits",
        "Prevents financial loss, theft of privacy, and downtime",
        "Applies to individuals, schools, and businesses alike"
      ],
      "questions": [
        {
          "question_id": "qst_cybersecurity-cybersecurity-basics-1",
          "version_id": "qvr_cybersecurity-cybersecurity-basics-1-1",
          "prompt": "What does cybersecurity primarily aim to protect?",
          "expected_answer": "Data from unauthorized access",
          "rubric": [
            "Names data or information",
            "Mentions unauthorized access or harm"
          ],
          "difficulty": 0.2,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "Computer speed from slow hardware",
            "Data from unauthorized access",
            "Battery life from heavy use",
            "Screen brightness from sunlight"
          ]
        },
        {
          "question_id": "qst_cybersecurity-cybersecurity-basics-2",
          "version_id": "qvr_cybersecurity-cybersecurity-basics-2-1",
          "prompt": "Why can a data breach harm an organization financially?",
          "expected_answer": "Recovery and downtime costs",
          "rubric": [
            "Mentions recovery or repair costs",
            "Mentions lost business or downtime"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_cybersecurity-cybersecurity-basics-3",
          "version_id": "qvr_cybersecurity-cybersecurity-basics-3-1",
          "prompt": "Your company encrypts customer records and requires multi-factor authentication. Which principle is being followed?",
          "expected_answer": "Defense in depth",
          "rubric": [
            "Names layered or multiple defenses",
            "Links to combining different controls"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "application"
        }
      ]
    },
    {
      "skill_id": "skl_cybersecurity-threat-landscape",
      "label": "Understanding Common Threats",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Common cyber threats target people, systems, and data in predictable ways. Malware includes viruses, worms, ransomware, and spyware that can infect devices when executed. Phishing uses deceptive emails or messages to trick users into revealing credentials or clicking malicious links. Social engineering manipulates human psychology, often masquerading as trusted sources, to extract information or gain access. Understanding these vectors helps you recognize warning signs, apply appropriate defenses, and respond promptly to limit damage.",
      "worked_example": "If a user receives an email claiming to be from their bank asking for login details, they should not click the link; instead, they should verify by calling the bank’s official number.",
      "misconception_hint": "Remember that phishing often looks legitimate, but checking sender addresses and avoiding unexpected links prevents most attacks.",
      "key_points": [
        "Malware types and how they spread",
        "Phishing techniques and red flags",
        "Social engineering tactics like pretexting",
        "Importance of verifying sources before acting"
      ],
      "questions": [
        {
          "question_id": "qst_cybersecurity-threat-landscape-1",
          "version_id": "qvr_cybersecurity-threat-landscape-1-1",
          "prompt": "What is the term for malicious software that locks users out of their data until a ransom is paid?",
          "expected_answer": "Ransomware",
          "rubric": [
            "Identifies correct malware type",
            "Provides concise answer"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_cybersecurity-threat-landscape-2",
          "version_id": "qvr_cybersecurity-threat-landscape-2-1",
          "prompt": "Which common attack tricks users into revealing passwords by pretending to be a trusted colleague?",
          "expected_answer": "Phishing",
          "rubric": [
            "Shows understanding of attack method",
            "Answer matches key term"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_cybersecurity-threat-landscape-3",
          "version_id": "qvr_cybersecurity-threat-landscape-3-1",
          "prompt": "A user receives an email that says 'Your account will be closed unless you click this link now.' Which action best mitigates the threat?",
          "expected_answer": "Contact the organization",
          "rubric": [
            "Chooses correct mitigation step",
            "Rejects obviously unsafe actions"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Click the link to verify your account",
            "Reply to the email with your password",
            "Contact the organization",
            "Delete the email without checking"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_cybersecurity-defense-strategies",
      "label": "Basic Defense Strategies",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "In this unit you will learn simple but effective ways to protect your devices and data. You’ll discover how to create strong, unique passwords, enable and configure basic firewalls, and keep software up‑to‑date. These steps form the first line of defense against attackers who exploit weak credentials, open ports, and unpatched vulnerabilities. By applying these habits regularly, you dramatically reduce the risk of compromise and build a solid foundation for more advanced security practices.",
      "worked_example": "Suppose you need a password for a new email account. Choose “BlueRiver!23” – it mixes uppercase, lowercase, a number, and a special character, making it hard to guess. Then enable the built‑in firewall on your Windows PC via Settings > Update & Security > Windows Security > Firewall & network protection, and turn it on. Finally, schedule Windows Update to install patches automatically each week.",
      "misconception_hint": "A common mistake is thinking that a simple password like “123456” is safe because it’s easy to remember; strong, unique passwords are essential to block attackers.",
      "key_points": [
        "Use strong, unique passwords",
        "Enable and configure firewalls",
        "Apply regular software updates",
        "Enable automatic security patches"
      ],
      "questions": [
        {
          "question_id": "qst_cybersecurity-defense-strategies-1",
          "version_id": "qvr_cybersecurity-defense-strategies-1-1",
          "prompt": "What is one key characteristic of a strong password?",
          "expected_answer": "Mix letters, numbers, symbols",
          "rubric": [
            "Identify password complexity",
            "Explain mixed characters"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_cybersecurity-defense-strategies-2",
          "version_id": "qvr_cybersecurity-defense-strategies-2-1",
          "prompt": "Which built-in Windows feature helps block unwanted network traffic?",
          "expected_answer": "Windows Defender Firewall",
          "rubric": [
            "Name the firewall tool",
            "Describe traffic blocking"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_cybersecurity-defense-strategies-3",
          "version_id": "qvr_cybersecurity-defense-strategies-3-1",
          "prompt": "Which of the following is the best practice for software updates?",
          "expected_answer": "Enable automatic updates",
          "rubric": [
            "Select correct update practice",
            "Explain why automatic is best"
          ],
          "difficulty": 0.2,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Install updates only when reminded",
            "Disable automatic updates to save time",
            "Wait for third‑party tools",
            "Enable automatic updates"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_cybersecurity-incident-response",
      "label": "Initial Incident Response",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "When a security incident is detected, the first priority is to act quickly and systematically. Begin by identifying what happened, where, and how many systems are affected. Immediately contain the threat by isolating the compromised device or network segment to prevent spread. Then work to eradicate the root cause, such as removing malware or resetting credentials. After the threat is gone, recover normal operations and verify that the system is safe. Finally, document the incident and report it to the appropriate response team for further analysis.",
      "worked_example": "A user reports that their email account sent suspicious messages. You check logs, find the account compromised, isolate the account by disabling login, reset the password, run antivirus, and notify the security team.",
      "misconception_hint": "A common mistake is to immediately delete logs, which can destroy evidence needed for investigation.",
      "key_points": [
        "Identify the incident",
        "Contain the threat",
        "Eradicate the cause",
        "Document actions"
      ],
      "questions": [
        {
          "question_id": "qst_cybersecurity-incident-response-1",
          "version_id": "qvr_cybersecurity-incident-response-1-1",
          "prompt": "What is the first step you should take after confirming a malware infection on a workstation?",
          "expected_answer": "Isolate the workstation",
          "rubric": [
            "Names containment step",
            "Mentions isolation"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_cybersecurity-incident-response-2",
          "version_id": "qvr_cybersecurity-incident-response-2-1",
          "prompt": "Why is it important to document an incident?",
          "expected_answer": "Preserve evidence",
          "rubric": [
            "Explains documentation purpose",
            "Mentions evidence preservation"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_cybersecurity-incident-response-3",
          "version_id": "qvr_cybersecurity-incident-response-3-1",
          "prompt": "Which action should be taken first when you discover a ransomware infection on a workstation?",
          "expected_answer": "Disconnect from network",
          "rubric": [
            "Selects correct immediate containment step",
            "Avoids actions that may spread ransomware"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Disconnect from network",
            "Run antivirus scan",
            "Restart the computer",
            "Delete the file"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_cybersecurity-career-pathways",
      "label": "Career Pathways",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Exploring entry‑level cybersecurity careers helps you see realistic paths after learning the basics. Common roles include Junior Security Analyst, SOC Analyst, and Entry‑Level Pen Tester. Employers typically look for certifications such as CompTIA Security+, Cisco CCNA Security, or (ISC)² SSCP. These credentials validate foundational knowledge and often lead to on‑the‑job training. Understanding these options lets you choose a study plan that matches your interests and improves job prospects.",
      "worked_example": "A recent graduate earned a CompTIA Security+ certification and landed a Junior Security Analyst role at a small firm.",
      "misconception_hint": "You might think any IT job is a cybersecurity role, but specialized knowledge and certifications are usually required.",
      "key_points": [
        "Common entry‑level roles",
        "Key certifications",
        "Career progression paths"
      ],
      "questions": [
        {
          "question_id": "qst_cybersecurity-career-pathways-1",
          "version_id": "qvr_cybersecurity-career-pathways-1-1",
          "prompt": "What is a common entry‑level certification for aspiring cybersecurity analysts?",
          "expected_answer": "CompTIA Security+",
          "rubric": [
            "Identify key certification",
            "Recall certification name"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_cybersecurity-career-pathways-2",
          "version_id": "qvr_cybersecurity-career-pathways-2-1",
          "prompt": "Name one entry‑level role that does not require prior experience.",
          "expected_answer": "SOC Analyst",
          "rubric": [
            "Recognize role",
            "State role title"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_cybersecurity-career-pathways-3",
          "version_id": "qvr_cybersecurity-career-pathways-3-1",
          "prompt": "Which of the following certifications is most often recommended for beginners starting in cybersecurity?",
          "expected_answer": "CompTIA Security+",
          "rubric": [
            "Select correct cert",
            "Distinguish beginner cert"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Google Cloud Security",
            "CompTIA Security+",
            "AWS Certified Cyber",
            "Microsoft Certified: Security Fundamentals"
          ]
        }
      ]
    }
  ]
};
