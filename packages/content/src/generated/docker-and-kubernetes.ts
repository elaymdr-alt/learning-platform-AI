import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "docker-and-kubernetes-foundations-draft",
  "domain_slug": "docker-and-kubernetes",
  "title": "Docker and Kubernetes Introductory Course",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_docker-and-kubernetes-foundations-draft",
    "title": "Docker And Kubernetes foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/docker-and-kubernetes-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_docker-and-kubernetes-container-basics",
      "title": "Understanding Containers and Docker",
      "objective": "Explain what containers are and how Docker simplifies application deployment.",
      "skill_ids": [
        "skl_docker-and-kubernetes-container-basics"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 30,
      "exit_criteria": "Students can run a simple Docker container and inspect its image.",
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
      "unit_id": "unt_docker-and-kubernetes-docker-cli-commands",
      "title": "Using Docker CLI for Container Management",
      "objective": "Perform basic Docker commands to build, run, and manage containers.",
      "skill_ids": [
        "skl_docker-and-kubernetes-docker-cli-commands"
      ],
      "prerequisite_unit_ids": [
        "unt_docker-and-kubernetes-container-basics"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 35,
      "exit_criteria": "Students can create, start, stop, and remove containers using Docker CLI.",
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
      "unit_id": "unt_docker-and-kubernetes-dockerfiles-and-images",
      "title": "Creating Docker Images with Dockerfiles",
      "objective": "Write a Dockerfile to package an application into a reproducible image.",
      "skill_ids": [
        "skl_docker-and-kubernetes-dockerfiles-and-images"
      ],
      "prerequisite_unit_ids": [
        "unt_docker-and-kubernetes-docker-cli-commands"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "Students can build a Docker image from a Dockerfile and push it to a registry.",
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
      "unit_id": "unt_docker-and-kubernetes-kubernetes-fundamentals",
      "title": "Introduction to Kubernetes and Its Core Concepts",
      "objective": "Describe Kubernetes architecture, pods, nodes, and services.",
      "skill_ids": [
        "skl_docker-and-kubernetes-kubernetes-fundamentals"
      ],
      "prerequisite_unit_ids": [
        "unt_docker-and-kubernetes-dockerfiles-and-images"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "Students can explain the purpose of key Kubernetes resources and their relationships.",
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
      "unit_id": "unt_docker-and-kubernetes-k8s-deployment-management",
      "title": "Deploying and Managing Applications with Kubernetes",
      "objective": "Deploy a multi-container application using Kubernetes manifests and manage its lifecycle.",
      "skill_ids": [
        "skl_docker-and-kubernetes-k8s-deployment-management"
      ],
      "prerequisite_unit_ids": [
        "unt_docker-and-kubernetes-kubernetes-fundamentals"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 45,
      "exit_criteria": "Students can create deployments, expose services, and scale applications in a Kubernetes cluster.",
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
      "skill_id": "skl_docker-and-kubernetes-container-basics",
      "label": "Containers and Docker Basics",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Containers are lightweight, portable environments that package an application together with all the files, libraries, and settings it needs to run. Docker is a platform that builds, ships, and runs these containers using standardized images, making deployment consistent across any system that supports Docker. By isolating the app from the host OS, containers avoid conflicts and simplify scaling, testing, and management.",
      "worked_example": "docker pull hello-world\\ndocker run hello-world",
      "misconception_hint": "Remember, containers share the host OS kernel, they are not full virtual machines.",
      "key_points": [
        "Isolation and portability",
        "Layered filesystem",
        "Image reuse",
        "Simple deployment"
      ],
      "questions": [
        {
          "question_id": "qst_docker-and-kubernetes-container-basics-1",
          "version_id": "qvr_docker-and-kubernetes-container-basics-1-1",
          "prompt": "What does a container package together?",
          "expected_answer": "App and dependencies",
          "rubric": [
            "Identifies container purpose",
            "Mentions packaging"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_docker-and-kubernetes-container-basics-2",
          "version_id": "qvr_docker-and-kubernetes-container-basics-2-1",
          "prompt": "Which command pulls an image from a registry?",
          "expected_answer": "docker pull",
          "rubric": [
            "Command syntax",
            "Registry operation"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_docker-and-kubernetes-container-basics-3",
          "version_id": "qvr_docker-and-kubernetes-container-basics-3-1",
          "prompt": "What is the primary benefit of using Docker for deployment?",
          "expected_answer": "Consistent environment across machines",
          "rubric": [
            "Identifies main advantage",
            "Selects correct option"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Faster network speeds",
            "Consistent environment across machines",
            "Automatic code compilation",
            "Built-in database support"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_docker-and-kubernetes-docker-cli-commands",
      "label": "Docker CLI Commands",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "The Docker Command Line Interface (CLI) lets you interact with Docker daemon using text commands. You start by checking the Docker version, then pull images from a registry, build new images with Dockerfiles, and run containers. Commands like `docker ps` list running containers, while `docker logs` and `docker exec` let you inspect and modify them. Finally, you can stop, remove, or restart containers using `docker stop`, `docker rm`, and `docker start`. Mastering these basic commands is essential for everyday container management.",
      "worked_example": "Create a simple Dockerfile, build an image, and run a container:\\n\\ncat > Dockerfile <<EOF\\nFROM alpine\\nCMD echo \\\"Hello from Docker\\\"\\nEOF\\ndocker build -t hello .\\ndocker run --rm hello",
      "misconception_hint": "A common mistake is forgetting to include the container name when stopping it, which leads to an error.",
      "key_points": [
        "docker run syntax",
        "listing containers",
        "stopping & removing containers",
        "viewing logs"
      ],
      "questions": [
        {
          "question_id": "qst_docker-and-kubernetes-docker-cli-commands-1",
          "version_id": "qvr_docker-and-kubernetes-docker-cli-commands-1-1",
          "prompt": "Which command lists all running containers?",
          "expected_answer": "docker ps",
          "rubric": [
            "identify command",
            "list containers"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_docker-and-kubernetes-docker-cli-commands-2",
          "version_id": "qvr_docker-and-kubernetes-docker-cli-commands-2-1",
          "prompt": "How do you stop a running container named myapp?",
          "expected_answer": "docker stop myapp",
          "rubric": [
            "command for stopping",
            "include container name"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_docker-and-kubernetes-docker-cli-commands-3",
          "version_id": "qvr_docker-and-kubernetes-docker-cli-commands-3-1",
          "prompt": "Which command removes an image from the local Docker store?",
          "expected_answer": "docker rmi myimage",
          "rubric": [
            "identify removal command",
            "distinguish image vs container"
          ],
          "difficulty": 0.3,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "docker rm mycontainer",
            "docker pull myimage",
            "docker rmi myimage",
            "docker run myimage"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_docker-and-kubernetes-dockerfiles-and-images",
      "label": "Dockerfile Basics",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Creating a Docker image with a Dockerfile lets you package an application and all its dependencies into a single, portable unit. You start by choosing a base image with FROM, then copy your source code and configuration files using COPY. After copying, you run installation or build commands with RUN to add libraries or compile code. Finally, you set the container’s default behavior with CMD or ENTRYPOINT. This process ensures the image is reproducible, lightweight, and consistent across different environments.",
      "worked_example": "FROM python:3.9-slim\\nWORKDIR /app\\nCOPY requirements.txt .\\nRUN pip install --no-cache-dir -r requirements.txt\\nCOPY . .\\nCMD [\"python\", \"app.py\"]",
      "misconception_hint": "A common mistake is forgetting to combine related RUN statements, which can increase the number of layers and make the image larger.",
      "key_points": [
        "FROM sets base image",
        "COPY adds source files",
        "RUN installs dependencies",
        "CMD defines default command"
      ],
      "questions": [
        {
          "question_id": "qst_docker-and-kubernetes-dockerfiles-and-images-2",
          "version_id": "qvr_docker-and-kubernetes-dockerfiles-and-images-2-1",
          "prompt": "Which instruction sets the base image for the Dockerfile?",
          "expected_answer": "FROM ubuntu",
          "rubric": [
            "Names FROM instruction",
            "Specifies base image"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_docker-and-kubernetes-dockerfiles-and-images-3",
          "version_id": "qvr_docker-and-kubernetes-dockerfiles-and-images-3-1",
          "prompt": "Which of the following commands is used to run a command inside the container during build?",
          "expected_answer": "RUN",
          "rubric": [
            "Identifies RUN instruction",
            "Distinguishes from CMD"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "CMD",
            "ARG",
            "ENV",
            "RUN"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_docker-and-kubernetes-kubernetes-fundamentals",
      "label": "K8s Core Concepts",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Kubernetes organizes workloads into a master‑worker architecture. The master controls scheduling and replication while worker machines called nodes run the actual containers. The smallest unit, a Pod, holds one or more containers sharing network and storage. Pods are scheduled onto Nodes based on resources and constraints. Services provide a stable IP and DNS name, load‑balancing traffic across groups of Pods, enabling reliable communication inside and outside the cluster.",
      "worked_example": "apiVersion: v1\nkind: Pod\nmetadata:\n  name: nginx-demo\nspec:\n  containers:\n  - name: nginx\n    image: nginx\n    ports:\n    - containerPort: 80\n---\napiVersion: v1\nkind: Service\nmetadata:\n  name: nginx-service\nspec:\n  selector:\n    app: nginx-demo\n  ports:\n  - protocol: TCP\n    port: 80\n    targetPort: 80\n  type: ClusterIP",
      "misconception_hint": "A node is not the same as a master server; it is a worker machine that runs containers.",
      "key_points": [
        "Master/Worker architecture",
        "Pod as smallest deploy unit",
        "Node runs containers",
        "Service provides stable network"
      ],
      "questions": [
        {
          "question_id": "qst_docker-and-kubernetes-kubernetes-fundamentals-1",
          "version_id": "qvr_docker-and-kubernetes-kubernetes-fundamentals-1-1",
          "prompt": "What is the smallest deployable unit in Kubernetes?",
          "expected_answer": "Pod",
          "rubric": [
            "Identify core component",
            "Correct term for unit"
          ],
          "difficulty": 0.2,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_docker-and-kubernetes-kubernetes-fundamentals-2",
          "version_id": "qvr_docker-and-kubernetes-kubernetes-fundamentals-2-1",
          "prompt": "Which component manages the cluster's worker nodes?",
          "expected_answer": "Kubelet",
          "rubric": [
            "Identify node agent",
            "Correct component"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_docker-and-kubernetes-kubernetes-fundamentals-3",
          "version_id": "qvr_docker-and-kubernetes-kubernetes-fundamentals-3-1",
          "prompt": "Which Kubernetes object provides a stable IP and DNS name for a set of pods?",
          "expected_answer": "Service",
          "rubric": [
            "Identify networking abstraction",
            "Select correct object"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "Service",
            "Pod",
            "Node",
            "Deployment"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_docker-and-kubernetes-k8s-deployment-management",
      "label": "Deploy & Manage with K8s",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Deploying and managing applications with Kubernetes means describing your multi‑container setup using YAML manifests and letting Kubernetes control the pods, services, and scaling. You create a Deployment to define how your containers run, a Service to give them a stable network address, and optionally an Ingress for external access. Using kubectl commands you apply these files, check their status, and update them when code changes. Kubernetes handles health checks, restarts failed containers, and scales replicas automatically, so you focus on building features rather than infrastructure.",
      "worked_example": "# deployment.yaml\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: nginx-deploy\nspec:\n  replicas: 2\n  selector:\n    matchLabels:\n      app: nginx\n  template:\n    metadata:\n      labels:\n        app: nginx\n    spec:\n      containers:\n      - name: nginx\n        image: nginx:latest\n        ports:\n        - containerPort: 80\n\n# service.yaml\napiVersion: v1\nkind: Service\nmetadata:\n  name: nginx-svc\nspec:\n  selector:\n    app: nginx\n  ports:\n  - protocol: TCP\n    port: 80\n    targetPort: 80\n  type: NodePort\n\nkubectl apply -f deployment.yaml -f service.yaml",
      "misconception_hint": "Remember that a Deployment manages the pod lifecycle, not the Service.",
      "key_points": [
        "Create Deployment manifest",
        "Expose app with Service",
        "Scale and rollout updates",
        "Inspect resources with kubectl"
      ],
      "questions": [
        {
          "question_id": "qst_docker-and-kubernetes-k8s-deployment-management-1",
          "version_id": "qvr_docker-and-kubernetes-k8s-deployment-management-1-1",
          "prompt": "What command creates a Deployment from a YAML file?",
          "expected_answer": "kubectl apply -f deployment.yaml",
          "rubric": [
            "Identify correct kubectl command",
            "Recall syntax"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "memorization"
        },
        {
          "question_id": "qst_docker-and-kubernetes-k8s-deployment-management-2",
          "version_id": "qvr_docker-and-kubernetes-k8s-deployment-management-2-1",
          "prompt": "Which field in a Service specifies the port that pods are listening on?",
          "expected_answer": "targetPort",
          "rubric": [
            "Identify targetPort usage",
            "Explain port mapping"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_docker-and-kubernetes-k8s-deployment-management-3",
          "version_id": "qvr_docker-and-kubernetes-k8s-deployment-management-3-1",
          "prompt": "Which resource is used to automatically roll out updates to your pods?",
          "expected_answer": "Deployment",
          "rubric": [
            "Select correct resource",
            "Explain rollout behavior"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "ConfigMap",
            "Deployment",
            "Node",
            "Ingress"
          ]
        }
      ]
    }
  ]
};
