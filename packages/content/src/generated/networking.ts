import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "networking-foundations-draft",
  "domain_slug": "networking",
  "title": "Introductory Networking",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_networking-foundations-draft",
    "title": "Networking foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/networking-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_networking-basic-concepts",
      "title": "Understanding Network Basics",
      "objective": "Explain the fundamental concepts of computer networks and their importance.",
      "skill_ids": [
        "skl_networking-basic-concepts"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Define key terms like LAN, WAN, and IP address, and describe how data moves across a simple network.",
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
      "unit_id": "unt_networking-network-devices",
      "title": "Identifying Network Devices",
      "objective": "Identify common networking hardware and their functions.",
      "skill_ids": [
        "skl_networking-network-devices"
      ],
      "prerequisite_unit_ids": [
        "unt_networking-basic-concepts"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 25,
      "exit_criteria": "List and describe the roles of devices such as routers, switches, and modems in a home network.",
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
      "unit_id": "unt_networking-ip-addressing",
      "title": "IP Addressing Fundamentals",
      "objective": "Apply basic IP addressing principles to assign addresses in a small network.",
      "skill_ids": [
        "skl_networking-ip-addressing"
      ],
      "prerequisite_unit_ids": [
        "unt_networking-network-devices"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Configure a simple IP address scheme for a four‑device network using IPv4.",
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
      "unit_id": "unt_networking-simple-routing",
      "title": "Basic Routing and Packet Forwarding",
      "objective": "Demonstrate how packets are routed between networks using a router.",
      "skill_ids": [
        "skl_networking-simple-routing"
      ],
      "prerequisite_unit_ids": [
        "unt_networking-ip-addressing"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Trace a packet's path through a router and explain the role of routing tables.",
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
      "unit_id": "unt_networking-network-security-basics",
      "title": "Introduction to Network Security",
      "objective": "Implement essential security practices to protect a small network.",
      "skill_ids": [
        "skl_networking-network-security-basics"
      ],
      "prerequisite_unit_ids": [
        "unt_networking-simple-routing"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Set up a basic firewall rule and configure a Wi‑Fi password to secure network access.",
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
      "skill_id": "skl_networking-basic-concepts",
      "label": "Network Basics Overview",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Computer networks allow devices to share resources and communicate. A network is a collection of connected nodes, typically using cables or wireless signals, that follow protocols to exchange data. Networks enable file sharing, internet access, and collaborative work. The basic model includes senders, receivers, and the medium that carries data. Understanding these fundamentals helps you troubleshoot, design, and secure network connections.",
      "worked_example": "When you send an email, your computer converts the text into packets, adds addressing information, and transmits them over the network to the recipient's server, which reassembles the packets into the original message.",
      "misconception_hint": "Remember, a network is not just a single device; it requires multiple nodes and shared protocols to function, enable communication, and allow resource sharing.",
      "key_points": [
        "Network components (devices, media, protocols)",
        "Data encapsulation and addressing",
        "Importance of standards and protocols",
        "Role of networks in resource sharing"
      ],
      "questions": [
        {
          "question_id": "qst_networking-basic-concepts-1",
          "version_id": "qvr_networking-basic-concepts-1-1",
          "prompt": "What is the term for a device that forwards data between computer networks?",
          "expected_answer": "Router",
          "rubric": [
            "Identifies core networking device",
            "Basic terminology"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_networking-basic-concepts-2",
          "version_id": "qvr_networking-basic-concepts-2-1",
          "prompt": "Why do networks use protocols?",
          "expected_answer": "To standardize communication",
          "rubric": [
            "Explains purpose of protocols",
            "Shows understanding of standards"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_networking-basic-concepts-3",
          "version_id": "qvr_networking-basic-concepts-3-1",
          "prompt": "Which of the following best describes the function of a switch in a LAN?",
          "expected_answer": "Forwards frames",
          "rubric": [
            "Selects correct switch function",
            "Distinguishes from router functions"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Routes packets by IP",
            "Forwards frames",
            "Encrypts data",
            "Assigns IP addresses"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_networking-network-devices",
      "label": "Identifying Network Devices",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Every network is built from a few basic hardware devices. A modem converts digital data from your computer into signals for a cable or phone line. A router connects different networks together and chooses the best path for data to travel. A switch connects several devices in one local network using MAC addresses. A wireless access point provides Wi-Fi and links wireless devices to a wired network. A hub repeats data to every port, which is wasteful. A firewall inspects traffic and blocks unwanted activity. Learning to tell these devices apart helps you understand how data actually moves.",
      "worked_example": "A small office has one internet connection. A modem brings the signal in from the provider. A router connects that modem to the office network and sends data between devices. Each computer connects by cable to a switch, which lets them share the connection. A wireless access point gives laptops Wi-Fi access to the same switch. A firewall sits between the router and the modem to block unwanted traffic.",
      "misconception_hint": "Do not confuse a switch with a router: a switch connects devices inside one local network, while a router connects different networks together.",
      "key_points": [
        "A router connects separate networks and chooses paths.",
        "A switch connects devices within one local network using MAC addresses.",
        "A modem carries signals over cable, phone, or fiber lines.",
        "A wireless access point provides Wi-Fi; a firewall filters traffic."
      ],
      "questions": [
        {
          "question_id": "qst_networking-network-devices-1",
          "version_id": "qvr_networking-network-devices-1-1",
          "prompt": "Which device connects several computers inside one local network and forwards data using MAC addresses?",
          "expected_answer": "switch",
          "rubric": [
            "Names the switch",
            "No mention of router or modem"
          ],
          "difficulty": 0.2,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "router",
            "modem",
            "switch",
            "hub"
          ]
        },
        {
          "question_id": "qst_networking-network-devices-2",
          "version_id": "qvr_networking-network-devices-2-1",
          "prompt": "Which device connects two different networks together and chooses the best path for data?",
          "expected_answer": "router",
          "rubric": [
            "Names the router",
            "Correct function stated"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_networking-network-devices-3",
          "version_id": "qvr_networking-network-devices-3-1",
          "prompt": "A laptop needs Wi-Fi access to a wired office network. Which device should be added?",
          "expected_answer": "wireless access point",
          "rubric": [
            "Names the wireless access point",
            "Links wireless to wired network"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        }
      ]
    },
    {
      "skill_id": "skl_networking-ip-addressing",
      "label": "IP Addressing Fundamentals",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "IP addressing is the method computers use to locate each other on a network. An IPv4 address consists of four numbers separated by dots, each ranging from 0 to 255, and a subnet mask that separates the network portion from the host portion. By applying the mask, you can determine which part of the address identifies the network and which part identifies individual devices. Understanding how to calculate network and broadcast addresses, count usable hosts, and choose appropriate masks is essential for designing small networks and ensuring traffic reaches the correct destinations.",
      "worked_example": "For a /24 network 10.0.0.0/24, the router gets 10.0.0.1, a PC gets 10.0.0.2, another PC gets 10.0.0.3, and the broadcast address is 10.0.0.255. This shows how the network, usable hosts, and broadcast address are identified.",
      "misconception_hint": "A common mistake is assigning the network or broadcast address to a host; remember these addresses are reserved and cannot be used by devices.",
      "key_points": [
        "Subnet mask defines network size",
        "Host bits determine usable addresses",
        "Network address is first address",
        "Broadcast address is last address"
      ],
      "questions": [
        {
          "question_id": "qst_networking-ip-addressing-1",
          "version_id": "qvr_networking-ip-addressing-1-1",
          "prompt": "What term describes the bits in an IP address that identify the network portion?",
          "expected_answer": "subnet mask",
          "rubric": [
            "identifies network bits",
            "defines network portion"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_networking-ip-addressing-2",
          "version_id": "qvr_networking-ip-addressing-2-1",
          "prompt": "What is the name of the first address in a subnet?",
          "expected_answer": "network address",
          "rubric": [
            "first usable address",
            "identifies subnet"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_networking-ip-addressing-3",
          "version_id": "qvr_networking-ip-addressing-3-1",
          "prompt": "Which address is used to send a packet to every host in a network?",
          "expected_answer": "broadcast address",
          "rubric": [
            "identifies all-host transmission",
            "used for network-wide messages"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "unicast address",
            "multicast address",
            "anycast address",
            "broadcast address"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_networking-simple-routing",
      "label": "Routing Basics",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Basic routing and packet forwarding explain how data moves from one network to another using a router. When a packet arrives at a router, the device checks its destination IP address against the routing table to find the best next hop. It then strips off the original source and destination MAC addresses, adds its own interface MAC as the new source, and sets the next‑hop MAC as the destination. This process repeats at each router until the packet reaches its final network, ensuring efficient delivery across multiple networks.",
      "worked_example": "Host A (192.168.1.10) sends a packet to 10.5.6.7. Router R checks its routing table, sees the route 10.0.0.0/8 via next‑hop 203.0.113.2. It replaces the packet’s Ethernet header: source MAC becomes R’s LAN MAC (00:11:22:33:44:55), destination MAC becomes the next‑hop’s MAC (66:77:88:99:AA:BB). The packet is forwarded out the WAN interface toward the destination network.",
      "misconception_hint": "A common mistake is thinking a router forwards packets based only on MAC addresses; in reality it decides using the destination IP address and the routing table.",
      "key_points": [
        "Lookup destination IP in routing table",
        "Select next‑hop interface",
        "Rewrite Ethernet header (MAC addresses)",
        "Forward packet to next hop"
      ],
      "questions": [
        {
          "question_id": "qst_networking-simple-routing-1",
          "version_id": "qvr_networking-simple-routing-1-1",
          "prompt": "What primary information does a router examine to decide where to send a packet?",
          "expected_answer": "Destination IP address",
          "rubric": [
            "Identify decision factor",
            "Explain routing logic"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_networking-simple-routing-2",
          "version_id": "qvr_networking-simple-routing-2-1",
          "prompt": "How does a router modify the packet's MAC addresses before forwarding?",
          "expected_answer": "Rewrites source MAC address",
          "rubric": [
            "Describe MAC rewriting step",
            "Explain packet header change"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_networking-simple-routing-3",
          "version_id": "qvr_networking-simple-routing-3-1",
          "prompt": "Which device is primarily responsible for forwarding packets between different networks?",
          "expected_answer": "Router",
          "rubric": [
            "Identify correct device",
            "Explain inter‑network forwarding"
          ],
          "difficulty": 0.2,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "Router",
            "Switch",
            "Hub",
            "Repeater"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_networking-network-security-basics",
      "label": "Network Security Basics",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Network security involves steps that keep unwanted users and malware from accessing or disrupting your small network. You should use strong wireless encryption like WPA2 or WPA3 to scramble data, enable the router’s built‑in firewall to filter harmful traffic, change default admin passwords so attackers can’t guess them, and separate guest devices from the main LAN. Regularly updating firmware also patches known vulnerabilities. Following these basic practices creates a solid defensive layer for home or office networks.",
      "worked_example": "To secure a small office Wi‑Fi, set the router’s SSID broadcast to hidden, enable WPA3 encryption, and configure a simple firewall rule to block inbound traffic from the internet.",
      "misconception_hint": "Remember, encryption alone does not protect against malicious devices connecting to the network.",
      "key_points": [
        "Use strong encryption (WPA3/WPA2)",
        "Enable firewall rules",
        "Change default admin credentials",
        "Segment network for guests"
      ],
      "questions": [
        {
          "question_id": "qst_networking-network-security-basics-1",
          "version_id": "qvr_networking-network-security-basics-1-1",
          "prompt": "What is the primary purpose of enabling WPA2 or WPA3 on a wireless network?",
          "expected_answer": "Encrypt wireless traffic",
          "rubric": [
            "Identifies encryption purpose",
            "Names WPA2/WPA3"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_networking-network-security-basics-3",
          "version_id": "qvr_networking-network-security-basics-3-1",
          "prompt": "Which of the following is a recommended practice for securing a small network?",
          "expected_answer": "Change default admin passwords",
          "rubric": [
            "Selects best practice",
            "Explains security benefit"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "Use open Wi‑Fi without encryption",
            "Change default admin passwords",
            "Disable firewall to improve speed",
            "Share admin credentials via email"
          ]
        }
      ]
    }
  ]
};
