import { defineCourse, mc, sa } from '../authoring.js';

/** Cloud computing: renting infrastructure and services instead of owning them. */
export const cloudComputingCourse = defineCourse({
  domain: 'cloud-computing',
  title: 'Cloud computing: services, scale and cost',
  units: [
    {
      slug: 'cloud-models',
      title: 'What the cloud is',
      objective: 'Explain cloud characteristics and service models.',
      exit: 'Distinguishes IaaS, PaaS and SaaS and the deployment models.',
      minutes: 25,
      label: 'Cloud models',
      explanation:
        'Cloud computing means using computing resources over the internet on demand, paying for what you use instead of buying hardware. Its defining traits are on-demand self-service, broad network access, resource pooling, rapid elasticity and measured service. There are three service models according to how much the provider manages. Infrastructure as a service gives you virtual machines, storage and networks to manage yourself. Platform as a service also manages the operating system and runtime so you only deploy code. Software as a service delivers a finished application such as email. Public clouds are shared, private clouds serve one organisation, and hybrid combines them. Responsibility is shared: the provider secures the cloud itself, and you secure what you put in it.',
      example:
        'Renting a virtual machine and installing your own database is IaaS. Deploying code to a managed platform that runs it for you is PaaS. Using a hosted email service is SaaS.',
      hint: 'The higher the model, the less you manage.',
      points: ['on demand, elastic, measured', 'IaaS, PaaS, SaaS', 'public, private, hybrid', 'shared responsibility'],
      questions: [
        sa('Which service model delivers a finished application such as hosted email? (four letters)', 'SaaS', 'software as a service'),
        sa('Which service model gives you virtual machines to manage yourself? (four letters)', 'IaaS', 'infrastructure as a service'),
        mc('What does rapid elasticity mean?', 'resources can grow and shrink quickly with demand', ['hardware is free', 'the network is private', 'software never changes'], 'scale up and down on demand', 'understanding'),
        mc('In the shared responsibility model who secures your data and settings?', 'you do', ['the provider alone', 'nobody', 'the internet'], 'the provider secures the underlying cloud', 'application'),
        mc('Deploying only your code to a platform that runs it for you is which model?', 'PaaS', ['IaaS', 'SaaS', 'on premises'], 'the platform manages the runtime', 'application'),
      ],
    },
    {
      slug: 'compute',
      title: 'Compute: machines, containers and functions',
      objective: 'Choose the right way to run code in the cloud.',
      exit: 'Compares virtual machines, containers and serverless functions.',
      minutes: 30,
      label: 'Compute',
      explanation:
        'The cloud offers several ways to run code. A virtual machine gives you a full server with control over the operating system, at the price of managing it. Containers package an application and run on a managed cluster or container service, giving good density and portability. Serverless functions run a piece of code in response to an event and bill only while it runs, with the provider handling servers and scaling; they suit spiky or event driven work but have limits on duration and cold start delay. Pick the least management that meets your needs. Auto scaling groups add or remove instances with load, and a load balancer spreads traffic across them so no single machine is a bottleneck or a single point of failure.',
      example:
        'A nightly image resize job is a function that runs only when a file is uploaded. A steady web API runs in containers behind a load balancer, and a legacy app needing a special setup runs on virtual machines.',
      hint: 'Choose the least you must manage.',
      points: ['VMs: full control, more work', 'containers: portable and dense', 'functions: event driven, pay per run', 'auto scaling with a load balancer'],
      questions: [
        sa('Which compute option runs code only in response to an event and bills while it runs? (one word)', 'serverless', 'serverless functions'),
        sa('Which component spreads traffic across several instances? (two words)', 'load balancer', 'a load balancer'),
        mc('Which workload suits serverless functions?', 'short event driven tasks with uneven demand', ['a database needing constant disk access', 'a game server with long sessions', 'nothing'], 'pay only when it runs', 'application'),
        mc('What is a cold start?', 'the delay when a function runs after being idle', ['a cooling fan', 'a deleted image', 'a failed bill'], 'a startup delay', 'understanding'),
        mc('What does auto scaling do?', 'adds or removes instances as load changes', ['encrypts disks', 'renames servers', 'removes monitoring'], 'matches capacity to demand', 'understanding'),
      ],
    },
    {
      slug: 'storage-databases',
      title: 'Storage and managed databases',
      objective: 'Pick the right storage type and understand durability.',
      exit: 'Chooses between object, block and file storage and managed databases.',
      minutes: 30,
      label: 'Storage and databases',
      explanation:
        'Cloud storage comes in types for different jobs. Object storage keeps files as objects in buckets with huge scale and high durability, accessed over HTTP; it suits images, backups and static sites. Block storage is like a disk attached to a machine, used for databases and operating systems. File storage offers a shared network folder. Storage classes trade cost against access speed, with cold archive tiers being cheap but slow to retrieve. Managed databases take over patching, backups and failover, so you run a database without administering servers. Replicating data across zones protects against failure of one data centre, while backups protect against mistakes and attacks. Encrypt data at rest and control access with least privilege.',
      example:
        'User photos go to object storage with a lifecycle rule that moves old ones to a cheaper tier. The application database is a managed service replicated across two zones with automatic daily backups.',
      hint: 'Object for files, block for disks, managed for databases.',
      points: ['object, block and file storage', 'storage classes trade cost and speed', 'managed databases automate operations', 'replication versus backup'],
      questions: [
        sa('Which storage type keeps files as objects in buckets? (one word)', 'object', 'object storage'),
        sa('What protects against a mistaken deletion or an attack: replication or backup? (one word)', 'backup', 'backups'),
        mc('Which storage suits the disk of a database server?', 'block storage', ['an archive tier', 'a static website bucket', 'email'], 'low latency disk', 'application'),
        mc('What does a managed database service take over?', 'patching, backups and failover', ['writing your queries', 'choosing your business', 'your data model'], 'less operations work', 'understanding'),
        mc('Why use a cold archive storage class?', 'it is cheap for data rarely read', ['it is the fastest', 'it needs no storage', 'it replaces backups'], 'cost against access speed', 'understanding'),
      ],
    },
    {
      slug: 'cloud-networking',
      title: 'Cloud networking and identity',
      objective: 'Isolate resources in private networks and control who can do what.',
      exit: 'Designs a virtual network with public and private subnets and least-privilege roles.',
      minutes: 30,
      label: 'Networking and identity',
      explanation:
        'A virtual private cloud is your own isolated network inside the provider. Divide it into subnets: public subnets hold resources that must be reachable from the internet, such as load balancers, and private subnets hold databases and internal services that should not be. Security groups act as firewalls that allow only specific ports and sources. A NAT gateway lets private resources reach out without being reachable in. Identity and access management decides who or what may perform which actions on which resources. Grant the minimum permissions, prefer roles that give temporary credentials to long lived keys, turn on multi-factor authentication for people, and never use the root account for daily work. Log all actions so activity can be audited.',
      example:
        'The load balancer sits in a public subnet. The application and database run in private subnets, and the database security group accepts connections only from the application group on its database port.',
      hint: 'Public only what must be public; least privilege roles.',
      points: ['VPC with public and private subnets', 'security groups allow specific ports and sources', 'IAM roles with least privilege', 'audit logs; never use root daily'],
      questions: [
        sa('Which kind of subnet should hold a database that must not be reachable from the internet? (one word)', 'private', 'a private subnet'),
        sa('What does IAM stand for? (three words)', 'identity and access management', 'identity and access management'),
        mc('Why prefer roles with temporary credentials over long lived access keys?', 'a leaked temporary credential expires', ['keys are illegal', 'roles are slower', 'keys cannot be created'], 'limits damage', 'understanding'),
        mc('What does a security group do?', 'allows only specific ports and sources', ['stores backups', 'renames users', 'compresses data'], 'virtual firewall', 'understanding'),
        mc('Why avoid the root account for daily work?', 'it has unlimited power so a mistake or theft is severe', ['it is slower', 'it cannot log in', 'it deletes logs'], 'least privilege', 'application'),
      ],
    },
    {
      slug: 'cloud-reliability',
      title: 'Reliability, regions and resilience',
      objective: 'Design for failure with zones, regions and redundancy.',
      exit: 'Explains availability zones, recovery objectives and multi-zone design.',
      minutes: 30,
      label: 'Reliability',
      explanation:
        'Cloud providers divide the world into regions, each made of several availability zones, which are separate data centres with independent power and networking. Spreading your application across zones lets it survive the loss of one. Availability is often stated as nines: 99.9 percent allows about nine hours of downtime a year, while 99.99 percent allows under one hour. Two objectives guide disaster recovery. The recovery time objective is how long you can be down, and the recovery point objective is how much recent data you can afford to lose. Stricter objectives cost more, so match them to the business need. Avoid single points of failure, health check instances, test failover, and remember that data location may be bound by law.',
      example:
        'A shop runs web servers in three zones behind a load balancer and a database with a standby in another zone. One data centre loses power, traffic shifts automatically, and customers notice nothing.',
      hint: 'Two zones at least; set RTO and RPO from business needs.',
      points: ['regions contain availability zones', 'spread across zones', 'RTO is downtime, RPO is data loss', 'avoid single points of failure'],
      questions: [
        sa('What do we call separate data centres inside a region with independent power? (two words)', 'availability zones', 'availability zones'),
        sa('Which objective states how much recent data you can afford to lose? (three letters)', 'RPO', 'recovery point objective'),
        mc('What does the recovery time objective describe?', 'how long you can be down', ['how much data you lose', 'the bill', 'the number of users'], 'target time to recover', 'understanding'),
        mc('Why spread an application across zones?', 'it survives the loss of one data centre', ['to use more electricity', 'to hide the code', 'to avoid a load balancer'], 'redundancy', 'application'),
        mc('Why not always choose the strictest recovery objectives?', 'stricter objectives cost much more', ['they are forbidden', 'they make systems slower to read', 'they remove backups'], 'match to the business need', 'understanding'),
      ],
    },
    {
      slug: 'cost-management',
      title: 'Cost management and FinOps',
      objective: 'Keep cloud spending visible and under control.',
      exit: 'Uses budgets, tagging, right-sizing and commitments to control cost.',
      minutes: 25,
      label: 'Cost management',
      explanation:
        'The cloud turns costs from a fixed purchase into a bill that follows usage, so unmanaged use can become expensive quickly. FinOps is the practice of making cost a shared concern of engineers and finance. Tag every resource with owner, project and environment so spending can be attributed. Set budgets and alerts so surprises are caught early. Right-size resources by matching machine sizes to real use, switch off development environments outside working hours and delete unused disks, snapshots and idle load balancers. Pricing options trade commitment for discount: on demand is flexible, reserved or committed use is cheaper for steady load, and spot capacity is cheapest but can be taken away. Data leaving the provider often costs money, so watch transfer.',
      example:
        'A report shows a test environment costing as much as production. After tagging reveals the owner, it is scheduled to stop at night, and monthly cost falls by two thirds.',
      hint: 'Tag, budget, right-size, switch off what is idle.',
      points: ['pay for use, so watch use', 'tags attribute cost to owners', 'budgets and alerts', 'right-size, schedule, commit for steady load'],
      questions: [
        sa('What do you attach to resources so their cost can be attributed to an owner or project? (one word)', 'tags', 'tags'),
        sa('Which pricing option is cheapest but can be reclaimed by the provider? (one word)', 'spot', 'spot capacity'),
        mc('What does right-sizing mean?', 'matching resource size to actual use', ['buying the biggest machine', 'deleting all backups', 'moving to another country'], 'avoid paying for idle capacity', 'understanding'),
        mc('Why set budgets and alerts?', 'to catch unexpected spending early', ['to raise prices', 'to hide the bill', 'to skip tagging'], 'early warning', 'application'),
        mc('Which saves money for a steady predictable load?', 'committing to reserved capacity', ['paying on demand forever', 'running idle machines', 'ignoring the bill'], 'commitment earns a discount', 'application'),
      ],
    },
    {
      slug: 'cloud-security-migration',
      title: 'Cloud security and moving to the cloud',
      objective: 'Secure cloud workloads and plan a migration.',
      exit: 'Applies encryption, logging and configuration checks and compares migration strategies.',
      minutes: 30,
      label: 'Security and migration',
      explanation:
        'Most cloud breaches come from misconfiguration rather than from the provider being hacked: a public storage bucket, an open port or an overly powerful key. Defend with secure defaults, automated configuration checks, encryption of data at rest and in transit with managed keys, central logging and alerting on unusual activity, and secrets stored in a secrets manager. Backups should be isolated from the main account. When moving existing systems, the common strategies are rehost, which moves as is; replatform, which makes small changes to use managed services; refactor, which redesigns for the cloud; and retire or retain. Start with low risk workloads, measure, and migrate in stages with a way back.',
      example:
        'A scan finds a storage bucket open to the public. A policy is added that blocks public access for the whole account, and the team moves its first low risk application using rehost before refactoring later.',
      hint: 'Fix misconfiguration first; migrate in small safe steps.',
      points: ['misconfiguration is the main cause of breaches', 'encrypt, log, keep secrets in a manager', 'rehost, replatform, refactor', 'migrate low risk first, in stages'],
      questions: [
        sa('What is the leading cause of cloud breaches: a hacked provider or misconfiguration? (one word)', 'misconfiguration', 'misconfiguration'),
        sa('Which migration strategy moves an application as it is without redesign? (one word)', 'rehost', 'rehost or lift and shift'),
        mc('Where should passwords and keys for applications be stored?', 'in a secrets manager', ['in the source code', 'in a public bucket', 'in a chat'], 'managed and audited', 'application'),
        mc('Which migration approach redesigns an application to use cloud features fully?', 'refactor', ['rehost', 'retain', 'retire'], 'deepest change', 'understanding'),
        mc('Why migrate low risk workloads first?', 'you learn with little at stake', ['to avoid testing', 'to skip security', 'because it is cheaper to lose them'], 'staged learning', 'understanding'),
      ],
    },
  ],
});
