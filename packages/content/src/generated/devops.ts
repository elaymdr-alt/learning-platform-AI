import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "devops-foundations-draft",
  "domain_slug": "devops",
  "title": "Introductory DevOps Fundamentals",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_devops-foundations-draft",
    "title": "Devops foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/devops-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_devops-introduction-to-devops",
      "title": "Introduction to DevOps",
      "objective": "Explain the core principles and benefits of DevOps",
      "skill_ids": [
        "skl_devops-introduction-to-devops"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Define DevOps, list its key principles, and describe why it matters for software delivery.",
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
      "unit_id": "unt_devops-linux-fundamentals-for-devops",
      "title": "Linux Fundamentals for DevOps",
      "objective": "Identify essential Linux commands and file system navigation",
      "skill_ids": [
        "skl_devops-linux-fundamentals-for-devops"
      ],
      "prerequisite_unit_ids": [
        "unt_devops-introduction-to-devops"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Navigate directories, use basic commands (ls, cd, cat, pwd), and manage files using the terminal.",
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
      "unit_id": "unt_devops-version-control-with-git",
      "title": "Version Control with Git",
      "objective": "Use Git to track code changes and collaborate on projects",
      "skill_ids": [
        "skl_devops-version-control-with-git"
      ],
      "prerequisite_unit_ids": [
        "unt_devops-linux-fundamentals-for-devops"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Create a repository, commit changes, and push/pull code to a remote repository.",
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
      "unit_id": "unt_devops-continuous-integration-ci-with-jenkins",
      "title": "Continuous Integration with Jenkins",
      "objective": "Set up and configure a basic Jenkins pipeline for automated builds",
      "skill_ids": [
        "skl_devops-continuous-integration-ci-with-jenkins"
      ],
      "prerequisite_unit_ids": [
        "unt_devops-version-control-with-git"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Install Jenkins, configure a job, and run a pipeline that builds a simple project.",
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
      "unit_id": "unt_devops-infrastructure-as-code-with-terraform",
      "title": "Infrastructure as Code with Terraform",
      "objective": "Define and provision cloud infrastructure using Terraform",
      "skill_ids": [
        "skl_devops-infrastructure-as-code-with-terraform"
      ],
      "prerequisite_unit_ids": [
        "unt_devops-continuous-integration-ci-with-jenkins"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Write Terraform configuration files, initialize a workspace, and apply changes to create a simple cloud resource.",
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
      "skill_id": "skl_devops-introduction-to-devops",
      "label": "Intro to DevOps",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "DevOps is a set of practices that unites software development and IT operations to deliver value faster and more reliably. Its core principles include collaboration, automation, continuous integration and delivery, and rapid feedback. By breaking down silos, teams can share responsibility for code quality, reduce manual errors, and respond quickly to user needs. The benefits are shorter development cycles, higher deployment frequency, and improved system stability, ultimately leading to happier customers and a more innovative organization.",
      "worked_example": "When a developer commits code to Git, a Jenkins pipeline automatically builds, tests, and deploys the application to a cloud server, eliminating manual steps and catching bugs early.",
      "misconception_hint": "You might think DevOps is only about tools, but it's really about culture and collaboration.",
      "key_points": [
        "Collaboration between teams",
        "Automation of processes",
        "Continuous integration and delivery",
        "Rapid feedback loops"
      ],
      "questions": [
        {
          "question_id": "qst_devops-introduction-to-devops-1",
          "version_id": "qvr_devops-introduction-to-devops-1-1",
          "prompt": "What is the primary goal of DevOps?",
          "expected_answer": "Faster delivery",
          "rubric": [
            "Identifies primary goal",
            "States speed improvement"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_devops-introduction-to-devops-2",
          "version_id": "qvr_devops-introduction-to-devops-2-1",
          "prompt": "Which cultural practice helps break down silos?",
          "expected_answer": "Collaboration",
          "rubric": [
            "Shows cultural aspect",
            "Mentions teamwork"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_devops-introduction-to-devops-3",
          "version_id": "qvr_devops-introduction-to-devops-3-1",
          "prompt": "Which of the following is a key benefit of DevOps?",
          "expected_answer": "Faster deployment cycles",
          "rubric": [
            "Selects correct benefit",
            "Rejects incorrect options"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Higher hardware costs",
            "Faster deployment cycles",
            "Slower release processes",
            "Reduced automation"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_devops-linux-fundamentals-for-devops",
      "label": "Linux Fundamentals for DevOps",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "In DevOps, Linux is the backbone for servers, containers, and automation. You’ll learn essential commands to move through the file system, view directory contents, and inspect files. Mastering commands like pwd, ls, cd, and cat lets you explore system structure, locate logs, and manage configuration files efficiently. Understanding these basics helps you script, deploy, and troubleshoot in any Linux‑based environment.",
      "worked_example": "To see where you are and list files with details, run: pwd; ls -l",
      "misconception_hint": "A common mistake is thinking 'cd ..' moves you to a sibling folder, but it actually navigates to the parent directory.",
      "key_points": [
        "Navigate directories with cd",
        "List contents with ls",
        "View file details with cat/head/tail",
        "Manage files with mkdir/rm/cp"
      ],
      "questions": [
        {
          "question_id": "qst_devops-linux-fundamentals-for-devops-1",
          "version_id": "qvr_devops-linux-fundamentals-for-devops-1-1",
          "prompt": "What command displays the current working directory?",
          "expected_answer": "pwd",
          "rubric": [
            "Identify command for current directory",
            "Recall basic shell command"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_devops-linux-fundamentals-for-devops-2",
          "version_id": "qvr_devops-linux-fundamentals-for-devops-2-1",
          "prompt": "Which command lists files and directories in the current location?",
          "expected_answer": "ls -l",
          "rubric": [
            "Identify listing command",
            "Include options for details"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_devops-linux-fundamentals-for-devops-3",
          "version_id": "qvr_devops-linux-fundamentals-for-devops-3-1",
          "prompt": "Which command is used to create a new directory?",
          "expected_answer": "mkdir newdir",
          "rubric": [
            "Select correct command for directory creation",
            "Distinguish from removal commands"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "rmdir newdir",
            "touch newdir",
            "mkdir newdir",
            "ls newdir"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_devops-version-control-with-git",
      "label": "Git Version Control Basics",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Git is a distributed version‑control system that lets you track changes to your code over time. You start by initializing a repository with `git init`, then add files and commit them with descriptive messages. Branches let you work on features independently, and merging combines them safely. Remote repositories host your project on services like GitHub, allowing you to push your commits and pull updates from others. Using these core commands helps teams collaborate efficiently and maintain a clear history of all modifications.",
      "worked_example": "$ git init\n$ echo \"print('Hello')\" > app.py\n$ git add app.py\n$ git commit -m \"Add initial app\"\n$ git remote add origin https://github.com/user/repo.git\n$ git push origin main",
      "misconception_hint": "A common mistake is thinking that `git commit` automatically pushes changes to remote; you must use `git push`.",
      "key_points": [
        "Initialize a repository",
        "Make and view commits",
        "Create and merge branches",
        "Collaborate with remote repos"
      ],
      "questions": [
        {
          "question_id": "qst_devops-version-control-with-git-1",
          "version_id": "qvr_devops-version-control-with-git-1-1",
          "prompt": "What command creates a new Git repository?",
          "expected_answer": "git init",
          "rubric": [
            "Identifies initialization command",
            "Uses correct case"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_devops-version-control-with-git-2",
          "version_id": "qvr_devops-version-control-with-git-2-1",
          "prompt": "Which flag stages all changes for commit?",
          "expected_answer": "git add -A",
          "rubric": [
            "Recognizes staging flag",
            "Shows proper usage"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_devops-version-control-with-git-3",
          "version_id": "qvr_devops-version-control-with-git-3-1",
          "prompt": "Which command updates your local branch with changes from the remote?",
          "expected_answer": "git pull origin main",
          "rubric": [
            "Selects correct remote update command",
            "Distinguishes pull from push"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "git push origin main",
            "git merge origin main",
            "git fetch origin main",
            "git pull origin main"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_devops-continuous-integration-ci-with-jenkins",
      "label": "CI with Jenkins",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "In this unit you will learn how to set up Jenkins to automate software builds. You will install Jenkins, create a Jenkinsfile using Declarative Pipeline syntax, and configure basic build triggers. The pipeline will typically include stages for checking out code, building the project, running tests, and optionally deploying artifacts. You will also explore how to view build history, configure tools, and troubleshoot common issues, giving you a solid foundation for implementing continuous integration in real‑world DevOps workflows.",
      "worked_example": "pipeline {\n    agent any\n    stages {\n        stage('Checkout') {\n            steps {\n                git url: 'https://github.com/example/repo.git'\n            }\n        }\n        stage('Build') {\n            steps {\n                sh 'mvn clean compile'\n            }\n        }\n        stage('Test') {\n            steps {\n                sh 'npm test'\n            }\n        }\n    }\n}",
      "misconception_hint": "A common mistake is thinking Jenkins runs builds automatically without defining a pipeline.",
      "key_points": [
        "Define a Jenkinsfile",
        "Use Declarative Pipeline syntax",
        "Configure build triggers",
        "View build history and logs"
      ],
      "questions": [
        {
          "question_id": "qst_devops-continuous-integration-ci-with-jenkins-1",
          "version_id": "qvr_devops-continuous-integration-ci-with-jenkins-1-1",
          "prompt": "What is the primary file used to define a Jenkins pipeline?",
          "expected_answer": "Jenkinsfile",
          "rubric": [
            "Identifies pipeline definition file",
            "Names Jenkinsfile"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_devops-continuous-integration-ci-with-jenkins-2",
          "version_id": "qvr_devops-continuous-integration-ci-with-jenkins-2-1",
          "prompt": "Which Jenkins pipeline syntax is recommended for beginners?",
          "expected_answer": "Declarative Pipeline",
          "rubric": [
            "Chooses recommended syntax",
            "Names Declarative Pipeline"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_devops-continuous-integration-ci-with-jenkins-3",
          "version_id": "qvr_devops-continuous-integration-ci-with-jenkins-3-1",
          "prompt": "Which step is typically used to run unit tests in a Jenkins pipeline?",
          "expected_answer": "sh 'npm test'",
          "rubric": [
            "Selects correct test command",
            "Recognizes shell step for tests"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "sh 'npm test'",
            "gitCheckout",
            "mvnTest",
            "dockerBuild"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_devops-infrastructure-as-code-with-terraform",
      "label": "Terraform IaC Basics",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Terraform lets you describe and provision cloud resources using a simple, declarative language called HCL. You define the desired state of your infrastructure in configuration files, and Terraform manages the creation, updates, and deletion of those resources across multiple cloud providers. It tracks the current state in a state file, supports versioning, and can be run locally or in teams using remote backends. By using modules and workspaces, you can reuse and isolate environments, making infrastructure management consistent and repeatable.",
      "worked_example": "# main.tf\nprovider \"aws\" {\n  region = \"us-east-1\"\n}\n\nresource \"aws_s3_bucket\" \"example\" {\n  bucket = \"my-example-bucket-123\"\n}",
      "misconception_hint": "A common mistake is thinking Terraform only runs commands without managing state or dependencies.",
      "key_points": [
        "Define infrastructure in declarative code",
        "Use providers to connect to cloud APIs",
        "Manage state with backend",
        "Apply changes safely with plan and apply"
      ],
      "questions": [
        {
          "question_id": "qst_devops-infrastructure-as-code-with-terraform-1",
          "version_id": "qvr_devops-infrastructure-as-code-with-terraform-1-1",
          "prompt": "What is the primary file that contains Terraform configuration?",
          "expected_answer": "main.tf",
          "rubric": [
            "Identifies main config file",
            "Recognizes file name"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_devops-infrastructure-as-code-with-terraform-2",
          "version_id": "qvr_devops-infrastructure-as-code-with-terraform-2-1",
          "prompt": "Which command shows what changes Terraform will make before applying?",
          "expected_answer": "terraform plan",
          "rubric": [
            "Names plan command",
            "Recalls preview step"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_devops-infrastructure-as-code-with-terraform-3",
          "version_id": "qvr_devops-infrastructure-as-code-with-terraform-3-1",
          "prompt": "Which of the following is a valid Terraform provider block for AWS?",
          "expected_answer": "provider \"aws\" {}",
          "rubric": [
            "Selects correct provider block",
            "Identifies AWS provider syntax"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "provider \"google\" {}",
            "provider \"aws\" {}",
            "resource \"aws_s3_bucket\" {}",
            "output \"region\" {}"
          ]
        }
      ]
    }
  ]
};
