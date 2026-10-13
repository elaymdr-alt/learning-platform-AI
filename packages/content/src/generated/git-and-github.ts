import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "git-and-github-foundations-draft",
  "domain_slug": "git-and-github",
  "title": "Introduction to Git and GitHub for Beginners",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_git-and-github-foundations-draft",
    "title": "Git And Github foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/git-and-github-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_git-and-github-getting-started-with-git",
      "title": "Understanding Version Control Basics",
      "objective": "Learn what version control is and why Git is essential for tracking changes.",
      "skill_ids": [
        "skl_git-and-github-getting-started-with-git"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "You can explain the concept of version control and describe the primary benefits of using Git.",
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
      "unit_id": "unt_git-and-github-installing-and-configuring-git",
      "title": "Install and Configure Git on Your Machine",
      "objective": "Install Git locally and set up your user credentials for personalized commits.",
      "skill_ids": [
        "skl_git-and-github-installing-and-configuring-git"
      ],
      "prerequisite_unit_ids": [
        "unt_git-and-github-getting-started-with-git"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Your Git installation is verified, and you can run git --version and configure your name/email.",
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
      "unit_id": "unt_git-and-github-basic-git-commands",
      "title": "Perform Essential Git Operations",
      "objective": "Practice core Git commands like init, add, commit, status, and log to manage a repository.",
      "skill_ids": [
        "skl_git-and-github-basic-git-commands"
      ],
      "prerequisite_unit_ids": [
        "unt_git-and-github-installing-and-configuring-git"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "You can create a new repository, stage and commit changes, and view commit history.",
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
      "unit_id": "unt_git-and-github-branching-and-merging",
      "title": "Work with Branches and Merges",
      "objective": "Create and switch branches, merge changes, and understand branch workflow for collaboration.",
      "skill_ids": [
        "skl_git-and-github-branching-and-merging"
      ],
      "prerequisite_unit_ids": [
        "unt_git-and-github-basic-git-commands"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "You can create a feature branch, make changes, merge back to main, and resolve simple merge conflicts.",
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
      "unit_id": "unt_git-and-github-intro-to-github",
      "title": "Publish and Collaborate on GitHub",
      "objective": "Set up a remote GitHub repository, push local code, and collaborate using pull requests.",
      "skill_ids": [
        "skl_git-and-github-intro-to-github"
      ],
      "prerequisite_unit_ids": [
        "unt_git-and-github-branching-and-merging"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Your code is hosted on GitHub, and you can clone a repository, make a pull request, and merge changes.",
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
      "skill_id": "skl_git-and-github-getting-started-with-git",
      "label": "Version Control Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Version control is a way to track changes to your files over time so you can go back to earlier versions if something goes wrong. A version control system records who changed what, when, and why. Git is the most widely used version control system, and GitHub is an online service that hosts Git repositories so people can collaborate. With Git, instead of keeping files like report_final_v2.doc, you save small snapshots called commits, name them with messages, and move between them freely. This makes experimenting safer, teamwork clearer, and mistakes easy to undo.",
      "worked_example": "You are writing notes.md. On Monday you create a commit with the message \"Add title\". On Tuesday you rewrite a paragraph and save that state as \"Fix intro\". On Wednesday you realize the rewrite was wrong, so you use git log to see both commits, then run git checkout with the Monday commit's ID to get the earlier version back, while your newest version stays safe in the history.",
      "misconception_hint": "Remember: Git does not just keep one backup copy, it stores a full history of snapshots that you can browse and restore.",
      "key_points": [
        "Version control tracks changes over time",
        "Git is a version control system",
        "GitHub hosts Git repositories online",
        "Commits are saved snapshots with messages"
      ],
      "questions": [
        {
          "question_id": "qst_git-and-github-getting-started-with-git-1",
          "version_id": "qvr_git-and-github-getting-started-with-git-1-1",
          "prompt": "What does a Git commit represent?",
          "expected_answer": "a saved snapshot of changes",
          "rubric": [
            "Mentions a snapshot or saved version of files",
            "Notes it is recorded in the repository history"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_git-and-github-getting-started-with-git-2",
          "version_id": "qvr_git-and-github-getting-started-with-git-2-1",
          "prompt": "What is GitHub, in relation to Git?",
          "expected_answer": "an online hosting service",
          "rubric": [
            "Says it hosts or stores Git repositories online",
            "Does not claim it is the version control system itself"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        }
      ]
    },
    {
      "skill_id": "skl_git-and-github-installing-and-configuring-git",
      "label": "Install and Configure Git",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Installing Git on your computer lets you track changes locally before sharing them online. First, download the installer from git-scm.com or use your OS package manager, then run it and follow the prompts. After installation, open a terminal and run `git --version` to confirm it works. To personalize commits, set your name and email globally with `git config --global user.name \"Your Name\"` and `git config --global user.email \"you@example.com\"`. These settings tell Git who made each change.",
      "worked_example": "$ sudo apt-get update\n$ sudo apt-get install git\n$ git --version\ngit version 2.30.0\n$ git config --global user.name \"Jane Doe\"\n$ git config --global user.email \"jane@example.com\"",
      "misconception_hint": "Remember that user credentials are stored globally with `--global` unless you specify a local repository.",
      "key_points": [
        "Download and run Git installer",
        "Verify installation with git --version",
        "Set global user.name and user.email",
        "Check settings with git config --list"
      ],
      "questions": [
        {
          "question_id": "qst_git-and-github-installing-and-configuring-git-1",
          "version_id": "qvr_git-and-github-installing-and-configuring-git-1-1",
          "prompt": "What command displays the installed Git version?",
          "expected_answer": "git --version",
          "rubric": [
            "checks version",
            "command syntax"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_git-and-github-installing-and-configuring-git-2",
          "version_id": "qvr_git-and-github-installing-and-configuring-git-2-1",
          "prompt": "Which Git command sets your user email globally?",
          "expected_answer": "git config --global user.email",
          "rubric": [
            "global config",
            "email setting"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        }
      ]
    },
    {
      "skill_id": "skl_git-and-github-basic-git-commands",
      "label": "Essential Git Operations",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "In this unit you will practice the core Git commands that let you manage a repository. You will learn to start a new repo with `git init`, stage changes using `git add`, record those changes with `git commit -m`, check the current state with `git status`, and view past commits via `git log`. These steps form the foundation for tracking file changes, collaborating with others, and maintaining a clear history of your project’s development.",
      "worked_example": "1. `git init` creates a new repository in the current folder.\\n2. `git add README.md` stages the README file.\\n3. `git commit -m \"Initial commit\"` records the staged changes.\\n4. `git status` shows the repository is clean.\\n5. `git log --oneline` displays the commit history with short hashes.",
      "misconception_hint": "Remember that `git add` only stages changes; it does not create a commit itself.",
      "key_points": [
        "Initialize repo with git init",
        "Stage files using git add",
        "Create commits with git commit -m",
        "View status and history with git status / git log"
      ],
      "questions": [
        {
          "question_id": "qst_git-and-github-basic-git-commands-1",
          "version_id": "qvr_git-and-github-basic-git-commands-1-1",
          "prompt": "What command creates a new Git repository?",
          "expected_answer": "git init",
          "rubric": [
            "Correct command",
            "Basic initialization"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_git-and-github-basic-git-commands-2",
          "version_id": "qvr_git-and-github-basic-git-commands-2-1",
          "prompt": "Which command records changes to the repository?",
          "expected_answer": "git commit",
          "rubric": [
            "Correct command",
            "Records changes"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_git-and-github-basic-git-commands-3",
          "version_id": "qvr_git-and-github-basic-git-commands-3-1",
          "prompt": "Which command shows the current staging area and untracked files?",
          "expected_answer": "git status",
          "rubric": [
            "Identifies status command",
            "Shows working directory state"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "git log",
            "git status",
            "git diff",
            "git branch"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_git-and-github-branching-and-merging",
      "label": "Branching & Merging Basics",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "When working on a project, multiple people often edit different parts at the same time. Branches let you create separate lines of development, keeping changes isolated until they are ready to be combined. You can create a new branch, switch to it, make edits, and later merge those edits back into the main branch. This workflow helps avoid conflicts and makes collaboration smoother. Understanding how to create, switch, and merge branches is essential for using Git effectively with a team.",
      "worked_example": "1. Create and switch to a new branch: git checkout -b feature-login\\n2. Make changes and commit: git add login.html && git commit -m \\\"Add login form\\\"\\n3. Return to the main branch: git checkout main\\n4. Merge the feature branch: git merge feature-login",
      "misconception_hint": "A common mistake is trying to merge a branch that hasn't been fully tested, which can introduce conflicts.",
      "key_points": [
        "Create a new branch",
        "Switch between branches",
        "Merge changes",
        "Resolve merge conflicts"
      ],
      "questions": [
        {
          "question_id": "qst_git-and-github-branching-and-merging-1",
          "version_id": "qvr_git-and-github-branching-and-merging-1-1",
          "prompt": "What command creates a new branch and switches to it?",
          "expected_answer": "git checkout -b",
          "rubric": [
            "Identify the correct command",
            "Explain its purpose"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_git-and-github-branching-and-merging-2",
          "version_id": "qvr_git-and-github-branching-and-merging-2-1",
          "prompt": "Which command stages changes for a commit?",
          "expected_answer": "git add",
          "rubric": [
            "Identify staging command",
            "Explain its use"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_git-and-github-branching-and-merging-3",
          "version_id": "qvr_git-and-github-branching-and-merging-3-1",
          "prompt": "Which command merges changes from another branch into the current branch?",
          "expected_answer": "git merge",
          "rubric": [
            "Select correct merge command",
            "Explain merge purpose"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "git branch",
            "git push",
            "git merge",
            "git pull"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_git-and-github-intro-to-github",
      "label": "Publish on GitHub",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Publishing your code on GitHub lets others see, use, and improve your work. First, create a new repository on GitHub or turn an existing local folder into a remote one with git remote add. Then push your local commits to the remote branch using git push. To collaborate, ask contributors to fork the repo, make changes in their own branches, and open a pull request. Review the changes, discuss, and merge when ready. This workflow keeps history clear and teamwork efficient.",
      "worked_example": "git remote add origin https://github.com/username/repo.git\\ngit push -u origin main\\nOn GitHub, click the Pull requests button, select the branch you want to merge, and click Create pull request.",
      "misconception_hint": "You don’t need to push before creating a pull request; the branch must be up‑to‑date on GitHub.",
      "key_points": [
        "Create remote repository",
        "Push local branches",
        "Open pull request",
        "Review and merge"
      ],
      "questions": [
        {
          "question_id": "qst_git-and-github-intro-to-github-1",
          "version_id": "qvr_git-and-github-intro-to-github-1-1",
          "prompt": "What command adds a remote GitHub repository?",
          "expected_answer": "git remote add origin",
          "rubric": [
            "Identify correct git command",
            "Recall syntax"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_git-and-github-intro-to-github-2",
          "version_id": "qvr_git-and-github-intro-to-github-2-1",
          "prompt": "How do you request changes from another contributor?",
          "expected_answer": "Open a pull request",
          "rubric": [
            "Describe collaboration step",
            "Explain purpose"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_git-and-github-intro-to-github-3",
          "version_id": "qvr_git-and-github-intro-to-github-3-1",
          "prompt": "Which branch is typically used for stable releases?",
          "expected_answer": "main",
          "rubric": [
            "Select correct branch name",
            "Explain stability"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "develop",
            "feature/login",
            "gh-pages",
            "main"
          ]
        }
      ]
    }
  ]
};
