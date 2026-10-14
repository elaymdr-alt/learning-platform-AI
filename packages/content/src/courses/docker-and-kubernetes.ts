import { defineCourse, mc, sa } from '../authoring.js';

/** Containers and orchestration: packaging applications and running them at scale. */
export const dockerAndKubernetesCourse = defineCourse({
  domain: 'docker-and-kubernetes',
  title: 'Docker and Kubernetes: containers and orchestration',
  units: [
    {
      slug: 'containers-concepts',
      title: 'What containers are',
      objective: 'Explain how containers differ from virtual machines.',
      exit: 'Describes images, containers and why they make deployment repeatable.',
      minutes: 25,
      label: 'Container concepts',
      explanation:
        'A container is an isolated process that carries its own files, libraries and settings but shares the kernel of the host. This makes it much lighter and faster to start than a virtual machine, which runs a whole separate operating system. An image is the read-only template, built in layers, and a container is a running instance of an image. The same image runs the same way on a laptop, a test server and production, which ends the problem of it working on my machine. Isolation comes from kernel features: namespaces limit what a process can see, and control groups limit how much processor and memory it can use. Containers are meant to be disposable and replaceable, not repaired in place.',
      example:
        'You build an image containing your app and its exact runtime. Ten containers started from it behave identically, and replacing one is just stopping it and starting another from the same image.',
      hint: 'Image is the template; container is the running copy.',
      points: ['containers share the host kernel', 'image is a layered template, container a running instance', 'namespaces isolate, cgroups limit', 'disposable and repeatable'],
      questions: [
        sa('What is the read-only template from which containers are started called? (one word)', 'image', 'an image'),
        sa('What does a container share with its host that a virtual machine does not? (one word)', 'kernel', 'the kernel'),
        mc('Why are containers faster to start than virtual machines?', 'they do not boot a separate operating system', ['they use bigger disks', 'they run without code', 'they skip the network'], 'shared kernel, light weight', 'understanding'),
        mc('What problem do containers help solve?', 'it works on my machine but not in production', ['slow typing', 'small screens', 'weak passwords'], 'identical environments', 'understanding'),
        mc('How should a faulty container normally be fixed?', 'replace it with a fresh one from the image', ['log in and edit files by hand', 'ignore the fault', 'restart the monitor'], 'containers are disposable', 'application'),
      ],
    },
    {
      slug: 'docker-basics',
      title: 'Running containers with Docker',
      objective: 'Pull images and run, inspect and stop containers.',
      exit: 'Runs a container with ports and environment variables and reads its logs.',
      minutes: 30,
      label: 'Docker basics',
      explanation:
        'Docker is the most common tool for building and running containers. docker pull downloads an image from a registry, and docker run starts a container from it. Useful flags publish a container port on the host, set environment variables and run in the background. docker ps lists running containers, docker logs shows their output, docker exec runs a command inside one, and docker stop and docker rm stop and remove it. Anything written inside a container disappears when it is removed, so keep important data in volumes or bind mounts. Containers talk to each other over networks, and a container refers to another by its name on a shared network.',
      example:
        'docker run -d -p 8080:80 -e MODE=prod nginx starts a web server in the background, maps host port 8080 to container port 80 and sets an environment variable. docker logs prints what it wrote.',
      hint: 'Host port first, container port second.',
      points: ['pull from a registry, run to start', 'publish ports, set environment variables', 'ps, logs, exec, stop, rm', 'data in containers is lost without volumes'],
      questions: [
        sa('Which Docker command starts a container from an image? (two words)', 'docker run', 'docker run'),
        sa('Which Docker command shows the output a container has written? (two words)', 'docker logs', 'docker logs'),
        mc('In the mapping 8080:80 what is 80?', 'the port inside the container', ['the host port', 'the image size', 'the number of copies'], 'host first, container second', 'application'),
        mc('What happens to files written inside a container when it is removed?', 'they are lost unless stored in a volume', ['they are always kept', 'they move to the registry', 'they are emailed'], 'containers are ephemeral', 'understanding'),
        mc('Which command runs a shell command inside a running container?', 'docker exec', ['docker pull', 'docker tag', 'docker login'], 'exec runs in place', 'application'),
      ],
    },
    {
      slug: 'dockerfile-images',
      title: 'Building images with a Dockerfile',
      objective: 'Write small, cacheable, secure images.',
      exit: 'Writes a Dockerfile that uses layer caching, a small base and a non-root user.',
      minutes: 35,
      label: 'Dockerfiles',
      explanation:
        'A Dockerfile is a recipe of instructions that builds an image: FROM chooses a base image, COPY adds files, RUN executes a command at build time, ENV sets variables, EXPOSE documents a port and CMD sets the command that runs when a container starts. Each instruction creates a layer, and Docker reuses unchanged layers, so put things that change rarely, such as installing dependencies, before things that change often, such as copying source code. Choose a small base image to reduce size and attack surface, use multi-stage builds to keep build tools out of the final image, add a dockerignore file to leave out junk, run as a non-root user, and never bake secrets into an image because layers can be read.',
      example:
        'A Node app copies package files first and installs dependencies, then copies the source. Editing the source reuses the cached dependency layer, so the next build takes seconds instead of minutes.',
      hint: 'Rarely changing steps first; no secrets in layers.',
      points: ['FROM, COPY, RUN, ENV, CMD', 'order layers from stable to changing', 'small base image and multi-stage builds', 'non-root user, no secrets in the image'],
      questions: [
        sa('Which Dockerfile instruction chooses the base image? (one word)', 'FROM', 'FROM'),
        sa('Which file lists what to leave out of the build context? (one word)', 'dockerignore', 'the dockerignore file'),
        mc('Why copy dependency files before the source code?', 'unchanged dependency layers can be cached', ['the order is random', 'sources must come last by law', 'it deletes caches'], 'faster rebuilds', 'application'),
        mc('What is the benefit of a multi-stage build?', 'build tools stay out of the final image', ['images get larger', 'builds run slower', 'secrets become public'], 'smaller and safer', 'understanding'),
        mc('Where should a password never be placed?', 'inside an image layer', ['in an environment at runtime', 'in a secret store', 'in the orchestrator secrets'], 'layers can be inspected', 'application'),
      ],
    },
    {
      slug: 'compose-volumes-networks',
      title: 'Compose, volumes and networks',
      objective: 'Run several connected containers with persistent data.',
      exit: 'Describes an app, database and volume in a Compose file.',
      minutes: 30,
      label: 'Compose',
      explanation:
        'Real applications have several parts, such as a web service and a database. Docker Compose describes them in one file: each service names an image or a build, its ports, environment variables and dependencies, and one command starts the whole set. Compose creates a network where services reach each other by service name, so the app connects to the host called db. Volumes keep data outside the container lifecycle, so a database survives being replaced. A named volume is managed by Docker, while a bind mount maps a folder from the host, handy for development. Declare health checks, order startup with dependencies, and keep configuration in environment files rather than in the images.',
      example:
        'A compose file defines web and db. The web service uses the address db:5432 to reach the database, and a named volume holds the database files, so stopping and restarting keeps the data.',
      hint: 'Services find each other by name; volumes keep data.',
      points: ['one file describes all services', 'services reach each other by name', 'volumes persist data', 'bind mounts map host folders'],
      questions: [
        sa('Which tool describes several containers in one file and starts them together? (two words)', 'docker compose', 'Docker Compose'),
        sa('What keeps data outside the container lifecycle? (one word)', 'volume', 'a volume'),
        mc('How does a web container reach a database service in Compose?', 'by using the service name as the host', ['by the container random id only', 'it cannot', 'by editing the kernel'], 'the project network resolves names', 'application'),
        mc('What is a bind mount?', 'a host folder mapped into the container', ['an image layer', 'a registry', 'a network cable'], 'useful in development', 'understanding'),
        mc('Why keep configuration in environment files?', 'the same image runs in different environments', ['to enlarge images', 'to avoid volumes', 'to hide logs'], 'config stays outside the image', 'understanding'),
      ],
    },
    {
      slug: 'kubernetes-architecture',
      title: 'Kubernetes architecture',
      objective: 'Describe what Kubernetes does and its main parts.',
      exit: 'Explains the control plane, nodes, pods and the desired state model.',
      minutes: 30,
      label: 'Kubernetes architecture',
      explanation:
        'Kubernetes is a system that runs containers across many machines and keeps them in the state you ask for. A cluster has a control plane, which stores the desired state and makes decisions, and worker nodes, which run the workloads. The smallest deployable unit is a pod, one or more tightly coupled containers sharing a network address and storage. You declare what you want, such as three copies of a service, and controllers continuously compare the actual state with the desired state and correct any difference, restarting failed pods or moving them to healthy nodes. This reconciliation loop is the heart of Kubernetes. You interact through the API, usually with the kubectl command and with YAML manifests.',
      example:
        'You declare three replicas. A node fails and one pod disappears. The controller notices that only two exist and creates a third pod on another node without anyone being paged.',
      hint: 'Declare the desired state; controllers make it true.',
      points: ['control plane and worker nodes', 'pod is the smallest unit', 'desired state versus actual state', 'reconciliation loop; kubectl and YAML'],
      questions: [
        sa('What is the smallest deployable unit in Kubernetes called? (one word)', 'pod', 'a pod'),
        sa('Which command line tool talks to a Kubernetes cluster? (one word)', 'kubectl', 'kubectl'),
        mc('What do controllers do continuously?', 'compare actual state with desired state and correct differences', ['delete all pods', 'print the manifest', 'change the cluster name'], 'reconciliation', 'understanding'),
        mc('Which part of a cluster stores the desired state and makes scheduling decisions?', 'the control plane', ['a single pod', 'a container image', 'a volume'], 'the brain of the cluster', 'understanding'),
        mc('A node fails and a pod is lost. What happens when replicas are declared?', 'a replacement pod is created elsewhere', ['nothing, forever', 'the cluster is deleted', 'the manifest is erased'], 'self healing', 'application'),
      ],
    },
    {
      slug: 'kubernetes-workloads',
      title: 'Deployments, services and configuration',
      objective: 'Run, expose and configure an application on Kubernetes.',
      exit: 'Writes a Deployment, a Service and uses ConfigMaps and Secrets.',
      minutes: 35,
      label: 'Kubernetes workloads',
      explanation:
        'A Deployment declares how many replicas of a pod to run and handles rolling updates and rollbacks when the image changes. Pods are short lived and their addresses change, so a Service gives a group of pods one stable name and address and balances traffic across them; types include ClusterIP for internal use, NodePort and LoadBalancer for outside access, and an Ingress routes web traffic by host and path. Configuration is kept out of images: a ConfigMap holds ordinary settings and a Secret holds sensitive values, both injected as environment variables or files. Set resource requests and limits so the scheduler places pods well, and add readiness and liveness probes so traffic only reaches healthy pods and stuck ones are restarted.',
      example:
        'A Deployment runs three pods of the api image. A Service named api gives them one address. A readiness probe keeps a starting pod out of rotation until it can answer, so a rolling update causes no failed requests.',
      hint: 'Deployment runs it, Service finds it, probes keep it healthy.',
      points: ['Deployment: replicas and rolling updates', 'Service: stable address and balancing', 'ConfigMap and Secret keep config out of images', 'requests, limits and probes'],
      questions: [
        sa('Which object gives a group of pods one stable address? (one word)', 'service', 'a Service'),
        sa('Which object holds sensitive values such as passwords for pods? (one word)', 'secret', 'a Secret'),
        mc('What does a readiness probe decide?', 'whether a pod should receive traffic yet', ['the colour of the logs', 'the image size', 'the cluster owner'], 'unready pods are kept out of rotation', 'understanding'),
        mc('Why do pods need a Service in front of them?', 'pod addresses change as pods are replaced', ['pods cannot run alone', 'services store images', 'pods have no ports'], 'a stable name hides the churn', 'understanding'),
        mc('What does a Deployment make possible during an image change?', 'a rolling update with rollback', ['deleting the cluster', 'skipping all checks', 'changing the node hardware'], 'gradual replacement', 'application'),
      ],
    },
    {
      slug: 'operations-troubleshooting',
      title: 'Operating and troubleshooting clusters',
      objective: 'Find out why a workload is unhealthy and keep clusters safe.',
      exit: 'Uses describe, logs and events to diagnose and applies basic security and scaling.',
      minutes: 30,
      label: 'Operations',
      explanation:
        'When a workload misbehaves, work from the outside in. kubectl get pods shows status; describe shows events such as image pull errors or failed scheduling; logs show what the application printed, including from the previous crashed container. Common states point to causes: ImagePullBackOff means the image cannot be fetched, CrashLoopBackOff means the container starts and keeps failing, Pending usually means no node has enough resources, and OOMKilled means it exceeded its memory limit. Scale with more replicas or use an autoscaler that reacts to load. For safety, use namespaces to separate teams, role based access control to limit who can do what, network policies to restrict traffic, and never run containers as root with unnecessary privileges.',
      example:
        'A pod is in CrashLoopBackOff. describe shows restarts, logs show a missing environment variable, a fix to the ConfigMap is applied and the pod becomes ready on the next restart.',
      hint: 'get, describe, logs: status, events, application output.',
      points: ['get, describe and logs', 'ImagePullBackOff, CrashLoopBackOff, Pending, OOMKilled', 'autoscaling by load', 'namespaces, RBAC, network policies'],
      questions: [
        sa('Which kubectl command shows the events for a pod such as failed scheduling? (one word)', 'describe', 'kubectl describe'),
        sa('Which state means a container starts and keeps failing? (one word)', 'CrashLoopBackOff', 'CrashLoopBackOff'),
        mc('A pod stays Pending. What is a likely cause?', 'no node has enough free resources', ['the logs are green', 'the image is too fast', 'the YAML has comments'], 'scheduling failed', 'application'),
        mc('Which setting controls who may do what in a cluster?', 'role based access control', ['image tags', 'volume names', 'pod labels only'], 'RBAC limits permissions', 'understanding'),
        mc('Why use namespaces?', 'to separate teams and workloads in one cluster', ['to rename nodes', 'to speed up the kernel', 'to avoid images'], 'logical isolation', 'understanding'),
      ],
    },
  ],
});
