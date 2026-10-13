import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "linux-foundations-draft",
  "domain_slug": "linux",
  "title": "Introduction to Linux for Beginners",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_linux-foundations-draft",
    "title": "Linux foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/linux-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_linux-linux-basics",
      "title": "Linux Fundamentals",
      "objective": "Explore the Linux environment and understand its core concepts.",
      "skill_ids": [
        "skl_linux-linux-basics"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Navigate the desktop, locate files, and identify basic system components.",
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
      "unit_id": "unt_linux-installing-linux",
      "title": "Installing and Setting Up Linux",
      "objective": "Install a Linux distribution on virtual hardware or dual-boot.",
      "skill_ids": [
        "skl_linux-installing-linux"
      ],
      "prerequisite_unit_ids": [
        "unt_linux-linux-basics"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "Complete a fresh Linux installation and verify basic functionality.",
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
      "unit_id": "unt_linux-command-line-basics",
      "title": "Command Line Interface Essentials",
      "objective": "Learn to use the terminal for file and directory operations.",
      "skill_ids": [
        "skl_linux-command-line-basics"
      ],
      "prerequisite_unit_ids": [
        "unt_linux-installing-linux"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "Perform common tasks like listing, creating, moving, and deleting files via commands.",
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
      "unit_id": "unt_linux-shell-commands-and-scripts",
      "title": "Shell Commands and Simple Scripting",
      "objective": "Write and execute basic shell scripts to automate repetitive tasks.",
      "skill_ids": [
        "skl_linux-shell-commands-and-scripts"
      ],
      "prerequisite_unit_ids": [
        "unt_linux-command-line-basics"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Create a functional script that performs a useful task, such as backing up files.",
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
      "unit_id": "unt_linux-package-management-and-customization",
      "title": "Package Management and System Customization",
      "objective": "Manage software packages and personalize the Linux environment.",
      "skill_ids": [
        "skl_linux-package-management-and-customization"
      ],
      "prerequisite_unit_ids": [
        "unt_linux-shell-commands-and-scripts"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Install, update, and remove packages, and configure desktop settings to suit personal preferences.",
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
      "skill_id": "skl_linux-linux-basics",
      "label": "Linux Fundamentals Overview",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Linux is a free, open‑source operating system that powers everything from smartphones to supercomputers. It was created in the early 1990s by Linus Torvalds and follows a Unix‑like architecture. The system uses a monolithic kernel that manages hardware resources, while user‑space programs provide tools and services. Linux distributions (distros) bundle the kernel with additional software, making it easy to install and customize. Understanding these basics helps you navigate the Linux world confidently.",
      "worked_example": "Command: ls -l\nOutput:\ndrwxr-xr-x 5 user staff 170 Jan 1 12:00 .\ndrwxr-xr-x 3 user staff 68 Jan 1 11:55 ..",
      "misconception_hint": "A common mistake is thinking Linux is the same as Windows; remember Linux is open‑source and uses a different kernel.",
      "key_points": [
        "Open‑source operating system",
        "Monolithic kernel manages hardware",
        "Distributions package software",
        "Command‑line is primary interface"
      ],
      "questions": [
        {
          "question_id": "qst_linux-linux-basics-1",
          "version_id": "qvr_linux-linux-basics-1-1",
          "prompt": "What type of kernel does Linux use?",
          "expected_answer": "monolithic",
          "rubric": [
            "identifies kernel type",
            "recalls definition"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_linux-linux-basics-2",
          "version_id": "qvr_linux-linux-basics-2-1",
          "prompt": "Which Finnish student created Linux in 1991?",
          "expected_answer": "Linus Torvalds",
          "rubric": [
            "identifies creator",
            "states historical fact"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_linux-linux-basics-3",
          "version_id": "qvr_linux-linux-basics-3-1",
          "prompt": "Which of the following is a popular Linux distribution?",
          "expected_answer": "Ubuntu",
          "rubric": [
            "recognizes distribution name",
            "selects correct option"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Windows",
            "Ubuntu",
            "macOS",
            "iOS"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_linux-installing-linux",
      "label": "Install Linux",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Installing Linux lets you try new software, improve security, and work in a flexible environment. You can run it in a virtual machine using tools like VirtualBox or VMware, which creates a safe sandbox without affecting your current OS. For dual‑boot, you need to shrink an existing partition, create a new Linux partition, and set up a boot loader so you can choose at startup. The process involves downloading an ISO, preparing installation media, and following the distribution's installer to configure language, disk, and user accounts.",
      "worked_example": "Open VirtualBox, click New, name the VM, allocate 2 GB RAM and create a 20 GB VDI disk. Browse to the Ubuntu ISO, start the VM, and follow the installer: choose language, set disk partitioning, select \"Install alongside\" if dual‑boot, fill in user details, and reboot into the new system.",
      "misconception_hint": "Remember that dual‑booting requires separate partitions and you must not overwrite your existing operating system.",
      "key_points": [
        "Choose a distribution",
        "Create a boot loader",
        "Format a partition for Linux",
        "Test the installation"
      ],
      "questions": [
        {
          "question_id": "qst_linux-installing-linux-2",
          "version_id": "qvr_linux-installing-linux-2-1",
          "prompt": "Which file system is commonly used for USB sticks?",
          "expected_answer": "FAT32",
          "rubric": [
            "File system types",
            "USB compatibility"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_linux-installing-linux-3",
          "version_id": "qvr_linux-installing-linux-3-1",
          "prompt": "Which tool is best for creating a virtual machine to install Linux?",
          "expected_answer": "VirtualBox",
          "rubric": [
            "VM software",
            "Virtualization tools"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "VMware Workstation",
            "Wine",
            "VirtualBox",
            "Docker"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_linux-command-line-basics",
      "label": "CLI Essentials",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "The Command Line Interface (CLI) lets you interact directly with your Linux system using text commands instead of graphical menus. By typing commands, you can quickly navigate directories, view files, create or delete items, and run programs. This unit introduces basic terminal operations such as moving between folders with `cd`, listing contents with `ls`, showing your current path with `pwd`, and creating empty files with `touch`. Mastering these commands gives you fast, precise control over your computer and is the foundation for more advanced scripting and system administration.",
      "worked_example": "$ pwd\n/home/user\n\nThis shows the current working directory is `/home/user`.",
      "misconception_hint": "Remember that `cd` changes the directory you are in, it does not rename files.",
      "key_points": [
        "Navigate directories with cd",
        "List directory contents with ls",
        "Show current path with pwd",
        "Create new files with touch"
      ],
      "questions": [
        {
          "question_id": "qst_linux-command-line-basics-1",
          "version_id": "qvr_linux-command-line-basics-1-1",
          "prompt": "What command prints the current working directory?",
          "expected_answer": "pwd",
          "rubric": [
            "Identifies command",
            "Shows current directory"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_linux-command-line-basics-2",
          "version_id": "qvr_linux-command-line-basics-2-1",
          "prompt": "Which command creates a new empty file named notes.txt?",
          "expected_answer": "touch notes.txt",
          "rubric": [
            "Creates a file",
            "Uses correct syntax"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_linux-command-line-basics-3",
          "version_id": "qvr_linux-command-line-basics-3-1",
          "prompt": "Which command displays the current working directory?",
          "expected_answer": "pwd",
          "rubric": [
            "Selects correct command",
            "Explains purpose"
          ],
          "difficulty": 0.3,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "ls",
            "cd",
            "mkdir",
            "pwd"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_linux-shell-commands-and-scripts",
      "label": "Shell Commands and Simple Scripting",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Unit 4 focuses on writing simple shell scripts to automate repetitive tasks. You will learn how to create a script file, add a shebang line to tell the system which interpreter to use, and write commands that run in sequence. Variables let you store values, while basic constructs like if statements and loops let you repeat actions based on conditions. By the end of this unit you will be able to write, test, and run scripts that save time and effort in everyday Linux work.",
      "worked_example": "#!/bin/bash\\n# Create a backup of important files\\nBACKUP_DIR=\\\"backup_$(date +%Y%m%d)\\\"\\nmkdir \\\"$BACKUP_DIR\\\"\\ncp -r ~/documents \\\"$BACKUP_DIR/\\\"\\necho \\\"Backup created in $BACKUP_DIR\\\"",
      "misconception_hint": "Remember to quote variables when they contain spaces to avoid unexpected splitting.",
      "key_points": [
        "Shebang line sets interpreter",
        "Variables store data",
        "if and while control flow",
        "Scripts automate repetitive tasks"
      ],
      "questions": [
        {
          "question_id": "qst_linux-shell-commands-and-scripts-1",
          "version_id": "qvr_linux-shell-commands-and-scripts-1-1",
          "prompt": "What is the purpose of the shebang line in a shell script?",
          "expected_answer": "Tells interpreter which program to use",
          "rubric": [
            "Identifies shebang purpose",
            "Mentions interpreter"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_linux-shell-commands-and-scripts-2",
          "version_id": "qvr_linux-shell-commands-and-scripts-2-1",
          "prompt": "Write a command that prints 'Hello World' in a script.",
          "expected_answer": "echo Hello World",
          "rubric": [
            "Shows echo usage",
            "Correct output"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_linux-shell-commands-and-scripts-3",
          "version_id": "qvr_linux-shell-commands-and-scripts-3-1",
          "prompt": "Which command is used to make a directory in Bash?",
          "expected_answer": "mkdir",
          "rubric": [
            "Identifies directory creation",
            "Chooses correct command"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "mkdir",
            "ls",
            "cat",
            "rm"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_linux-package-management-and-customization",
      "label": "Package Management Basics",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Package management lets you add, update, or remove software easily. On Debian‑based systems you use **apt**, while Red Hat‑based systems use **yum** or **dnf**. First, run `sudo apt update` (or `sudo yum check-update`) to refresh the package lists. Then install software with `sudo apt install <pkg>` (or the equivalent yum/dnf command). To remove a program, use `sudo apt remove` or `sudo apt purge` for a thorough cleanup. After installing, you can tweak the look and feel by selecting themes, icons, and fonts through the system settings or configuration files.",
      "worked_example": "sudo apt update && sudo apt install git -y",
      "misconception_hint": "Think about the distribution: apt works on Debian/Ubuntu, while yum/dnf is for Red Hat‑based systems.",
      "key_points": [
        "Use apt/yum/dnf for package management",
        "Update package lists before installing",
        "Install, upgrade, and remove packages with appropriate commands",
        "Customize appearance with themes and desktop settings"
      ],
      "questions": [
        {
          "question_id": "qst_linux-package-management-and-customization-1",
          "version_id": "qvr_linux-package-management-and-customization-1-1",
          "prompt": "What command updates the package list before installing new software on Ubuntu?",
          "expected_answer": "sudo apt update",
          "rubric": [
            "identifies update command",
            "includes sudo"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_linux-package-management-and-customization-2",
          "version_id": "qvr_linux-package-management-and-customization-2-1",
          "prompt": "Which command removes a package and its configuration files on Ubuntu?",
          "expected_answer": "sudo apt purge",
          "rubric": [
            "identifies purge command",
            "includes sudo"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_linux-package-management-and-customization-3",
          "version_id": "qvr_linux-package-management-and-customization-3-1",
          "prompt": "Which of the following commands is used to install a package on a Debian-based system?",
          "expected_answer": "sudo apt install",
          "rubric": [
            "selects correct package manager command",
            "recognizes apt syntax"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "sudo yum install",
            "sudo apt install",
            "sudo dnf install",
            "sudo apt remove"
          ]
        }
      ]
    }
  ]
};
