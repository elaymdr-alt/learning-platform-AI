import { defineCourse, mc, sa } from '../authoring.js';

/** Software architecture: structuring systems so they can change safely. */
export const softwareArchitectureCourse = defineCourse({
  domain: 'software-architecture',
  title: 'Software architecture: structure, trade-offs and change',
  units: [
    {
      slug: 'architecture-basics',
      title: 'What architecture is for',
      objective: 'Explain architecture as decisions that are costly to change.',
      exit: 'Identifies quality attributes and records a decision with its trade-offs.',
      minutes: 25,
      label: 'Architecture basics',
      explanation:
        'Software architecture is the set of significant decisions about how a system is structured: its parts, how they relate and the rules that guide change. What makes a decision architectural is that it is expensive to reverse. Architecture serves quality attributes, such as performance, security, reliability, scalability and maintainability, and these usually conflict, so every choice is a trade-off. There is no best architecture, only one that fits the context and priorities. Write down important decisions in short architecture decision records stating the context, the choice, the alternatives and the consequences, so later readers understand why. Prefer the simplest structure that meets today needs and leave room to evolve.',
      example:
        'A team chooses a single deployable application over many services because the team is small. The decision record notes that scaling parts independently will be harder, and says when to revisit.',
      hint: 'Architecture is about costly-to-change decisions and trade-offs.',
      points: ['significant, hard to reverse decisions', 'quality attributes conflict', 'no best architecture, only a fitting one', 'record decisions and consequences'],
      questions: [
        sa('What short document records a decision, its context, alternatives and consequences? (three words)', 'architecture decision record', 'an architecture decision record'),
        sa('What word describes a choice between competing qualities such as speed and simplicity? (one word)', 'trade-off', 'a trade-off'),
        mc('What makes a decision architectural?', 'it is expensive to reverse', ['it is made by a manager', 'it is about colours', 'it is quick to change'], 'cost of change', 'understanding'),
        mc('Which is a quality attribute?', 'maintainability', ['font size', 'office location', 'team name'], 'qualities guide structure', 'understanding'),
        mc('Which architecture is best?', 'the one that fits the context and priorities', ['always microservices', 'always one big file', 'the newest fashion'], 'context decides', 'application'),
      ],
    },
    {
      slug: 'design-principles',
      title: 'Design principles: cohesion, coupling and SOLID',
      objective: 'Apply principles that keep code easy to change.',
      exit: 'Spots high coupling and low cohesion and refactors toward clear responsibilities.',
      minutes: 30,
      label: 'Design principles',
      explanation:
        'Good structure keeps related things together and unrelated things apart. Cohesion measures how closely the contents of a module belong together; aim for high cohesion. Coupling measures how much modules depend on each other; aim for low coupling so a change in one does not ripple through many. The SOLID principles help. Single responsibility says a module should have one reason to change. Open for extension, closed for modification says to add behaviour without editing tested code. Liskov substitution says subtypes must be usable wherever their base type is expected. Interface segregation prefers small focused interfaces. Dependency inversion says high level code should depend on abstractions, not on details, which makes parts replaceable and testable.',
      example:
        'An order class that calculates tax, sends email and saves to the database has three reasons to change. Splitting those into separate collaborators behind interfaces makes each small and testable.',
      hint: 'High cohesion inside, low coupling between.',
      points: ['high cohesion, low coupling', 'single responsibility', 'depend on abstractions', 'small focused interfaces'],
      questions: [
        sa('Which word describes how much modules depend on each other? (one word)', 'coupling', 'coupling'),
        sa('What does the S in SOLID stand for? (three words)', 'single responsibility', 'single responsibility'),
        mc('Which is desirable?', 'high cohesion and low coupling', ['tangled unrelated parts that depend on each other', 'no modules', 'one huge class'], 'related inside, independent outside', 'understanding'),
        mc('What does dependency inversion suggest?', 'depend on abstractions rather than concrete details', ['depend on the database directly', 'avoid interfaces', 'hide all code'], 'enables replacement and testing', 'understanding'),
        mc('A class has three unrelated reasons to change. Which principle is broken?', 'single responsibility', ['liskov substitution', 'open closed', 'none'], 'one reason to change per module', 'application'),
      ],
    },
    {
      slug: 'layers-boundaries',
      title: 'Layers, boundaries and clean structure',
      objective: 'Organise code in layers whose dependencies point inward.',
      exit: 'Separates domain logic from frameworks, databases and delivery mechanisms.',
      minutes: 30,
      label: 'Layers and boundaries',
      explanation:
        'A common structure separates presentation, application logic, domain rules and data access. The key rule is the direction of dependencies: the domain, which holds the business rules, should not depend on the web framework or the database. Instead the outer layers depend on the domain, and the domain defines interfaces that the outer layers implement. This idea appears as clean, hexagonal or onion architecture. The benefit is that business rules can be tested without a server or a database and that technology can change without rewriting the rules. Draw clear boundaries between modules and let them talk through small public interfaces. Avoid shortcuts where the interface layer reaches straight into data tables.',
      example:
        'The domain has a repository interface for saving orders. The database layer implements it. Tests use an in-memory version, and switching databases touches only the implementation.',
      hint: 'Dependencies point toward the business rules.',
      points: ['presentation, application, domain, data', 'domain does not depend on frameworks', 'interfaces defined inward, implemented outward', 'testable without infrastructure'],
      questions: [
        sa('Which layer holds the business rules that should not depend on frameworks? (one word)', 'domain', 'the domain layer'),
        sa('What do outer layers implement so the domain can stay independent? (one word)', 'interfaces', 'interfaces defined by the domain'),
        mc('What is the main benefit of keeping the domain independent of the database?', 'rules can be tested without infrastructure', ['queries become slower', 'tests become impossible', 'the code gets longer on purpose'], 'faster, safer tests', 'understanding'),
        mc('Which dependency direction is healthy?', 'outer layers depend on the domain', ['the domain depends on the web framework', 'all layers depend on each other', 'the domain depends on tables'], 'inward', 'application'),
        mc('What is the problem with the interface layer reading database tables directly?', 'it bypasses boundaries and spreads coupling', ['it saves a layer', 'it is always faster and safe', 'it adds tests'], 'shortcuts erode structure', 'application'),
      ],
    },
    {
      slug: 'monolith-microservices',
      title: 'Monoliths, modules and microservices',
      objective: 'Choose between a single deployable and distributed services.',
      exit: 'Weighs the costs and benefits of microservices against a modular monolith.',
      minutes: 30,
      label: 'Monolith or microservices',
      explanation:
        'A monolith is deployed as one unit. It is simple to build, test, run and debug, and calls between parts are fast function calls. Its risk is that, without discipline, the code becomes tangled. A modular monolith keeps one deployment but enforces clear module boundaries. Microservices split the system into small services that are deployed independently and each own their data. They allow teams to work and scale independently, but they bring the costs of distributed systems: network failures, latency, versioned interfaces, distributed data consistency, monitoring and deployment complexity. A sound approach for most teams is to start with a modular monolith and extract a service only when a clear need, such as independent scaling or team ownership, justifies the cost.',
      example:
        'A start-up with five engineers builds a modular monolith. Years later the image processing module needs to scale on its own, so only that module is extracted as a service.',
      hint: 'Microservices solve organisation and scale problems at the cost of complexity.',
      points: ['monolith: one deployable, simple', 'modular monolith: clear internal boundaries', 'microservices: independent deployment, distributed costs', 'extract when a clear need exists'],
      questions: [
        sa('What do we call an application deployed as a single unit? (one word)', 'monolith', 'a monolith'),
        sa('What does each microservice usually own and manage by itself? (one word)', 'data', 'its own data'),
        mc('Which is a cost of microservices?', 'network failures and distributed complexity', ['faster function calls', 'no need for monitoring', 'a single database transaction everywhere'], 'distributed systems are hard', 'understanding'),
        mc('A five person team is starting a product. Which is usually wiser?', 'a modular monolith', ['fifty microservices', 'no structure', 'a service per function'], 'keep it simple first', 'application'),
        mc('When is extracting a service justified?', 'a clear need such as independent scaling', ['because it sounds modern', 'to add more files', 'to avoid testing'], 'justify the cost', 'application'),
      ],
    },
    {
      slug: 'communication-patterns',
      title: 'Communication: APIs, events and messages',
      objective: 'Choose how components talk to each other.',
      exit: 'Contrasts synchronous calls with asynchronous messaging and handles failure.',
      minutes: 30,
      label: 'Communication',
      explanation:
        'Components communicate synchronously or asynchronously. In a synchronous call the caller waits for the answer, as with an HTTP request; it is simple but couples availability, because if the callee is down the caller fails too. In asynchronous messaging the sender puts a message on a queue or publishes an event and carries on; consumers process it later. This decouples components in time, smooths load spikes and lets many consumers react to one event, but results are eventually consistent and failures are harder to trace. Messages may be delivered more than once, so consumers must be idempotent. Use timeouts, retries with backoff and dead letter queues for messages that keep failing, and version your contracts so changes do not break consumers.',
      example:
        'When an order is placed, the shop publishes an OrderPlaced event. The email service, the stock service and the analytics service each react on their own, and a slow email service does not delay the checkout.',
      hint: 'Sync is simple but coupled; async decouples but needs idempotence.',
      points: ['synchronous waits, asynchronous continues', 'queues and events decouple in time', 'consumers must be idempotent', 'dead letter queues, versioned contracts'],
      questions: [
        sa('What do you call a message announcing that something happened, which many consumers may react to? (one word)', 'event', 'an event'),
        sa('Where do messages that keep failing end up for later inspection? (four words)', 'dead letter queue', 'a dead letter queue'),
        mc('Why must message consumers be idempotent?', 'a message may be delivered more than once', ['messages are always lost', 'queues forbid retries', 'events are secret'], 'duplicates happen', 'understanding'),
        mc('What is a benefit of asynchronous messaging?', 'a slow consumer does not delay the sender', ['answers are instant always', 'no failures ever', 'no monitoring needed'], 'decoupling in time', 'understanding'),
        mc('What is a drawback of synchronous calls between services?', 'the caller fails when the callee is down', ['they are impossible', 'they use no network', 'they cannot return data'], 'availability is coupled', 'application'),
      ],
    },
    {
      slug: 'data-consistency',
      title: 'Data ownership and consistency',
      objective: 'Reason about transactions, consistency and the CAP trade-off.',
      exit: 'Explains strong versus eventual consistency and the saga pattern.',
      minutes: 35,
      label: 'Data and consistency',
      explanation:
        'In one database a transaction keeps related changes consistent. Across several services or databases that guarantee is lost, so you must design for it. Strong consistency means every reader sees the latest write; eventual consistency means copies converge after a short time and readers may briefly see old data. The CAP theorem states that when a network partition happens, a distributed system must choose between consistency and availability. Many systems accept eventual consistency for speed and availability where the business allows it, and insist on strong consistency for money or stock. A saga handles a business process across services as a series of local steps, each with a compensating action that undoes it if a later step fails. Each service should own its data and expose it only through its interface.',
      example:
        'Booking a trip reserves a flight, then a hotel. If the hotel fails, the saga runs the compensating action that cancels the flight reservation, leaving the system consistent without a distributed transaction.',
      hint: 'Decide per use case: how stale may the data be?',
      points: ['strong versus eventual consistency', 'CAP: partition forces a choice', 'saga with compensating actions', 'each service owns its data'],
      questions: [
        sa('What kind of consistency lets copies converge after a short time? (one word)', 'eventual', 'eventual consistency'),
        sa('What pattern uses compensating actions to undo earlier steps of a process across services? (one word)', 'saga', 'the saga pattern'),
        mc('When a network partition occurs, CAP says a system must choose between', 'consistency and availability', ['colour and size', 'speed and cost only', 'tests and docs'], 'you cannot keep both during a partition', 'understanding'),
        mc('Which data most needs strong consistency?', 'account balances', ['a like counter', 'a view count', 'a profile picture cache'], 'money must be exact', 'application'),
        mc('What does a compensating action do?', 'undoes the effect of an earlier completed step', ['deletes the whole database', 'speeds up the network', 'hides the error'], 'rolls back business effect', 'understanding'),
      ],
    },
    {
      slug: 'evolving-architecture',
      title: 'Evolving and evaluating architecture',
      objective: 'Keep an architecture healthy as requirements change.',
      exit: 'Uses fitness functions, refactoring and technical debt management.',
      minutes: 25,
      label: 'Evolving architecture',
      explanation:
        'Requirements change, so architecture must evolve. Technical debt is the cost of shortcuts that make future change slower; like financial debt it can be taken deliberately but must be repaid or it compounds. Refactor continuously in small safe steps backed by tests, rather than waiting for a risky rewrite. Fitness functions are automated checks that protect important qualities, for example a test that fails if the domain imports a database library or if response time exceeds a limit. Review the architecture against real data: load tests, incident reports and how hard changes have been. Use strangler fig migration to replace a legacy part gradually by routing more traffic to the new one. Keep documentation short, current and close to the code, such as diagrams and decision records.',
      example:
        'A rule test fails the build whenever domain code imports the web framework. Over a year, a legacy billing module is replaced piece by piece while the old one keeps serving the remaining traffic.',
      hint: 'Protect qualities with automated checks; change in small steps.',
      points: ['technical debt must be managed', 'continuous refactoring with tests', 'fitness functions protect qualities', 'strangler fig replaces legacy gradually'],
      questions: [
        sa('What do we call the accumulated cost of shortcuts that slow future change? (two words)', 'technical debt', 'technical debt'),
        sa('Which migration approach replaces a legacy system gradually by routing traffic to new parts? (two words)', 'strangler fig', 'the strangler fig pattern'),
        mc('What is a fitness function?', 'an automated check that protects an architectural quality', ['a gym schedule', 'a type of database', 'a colour theme'], 'guards against erosion', 'understanding'),
        mc('Why refactor in small steps with tests?', 'it reduces risk compared with a big rewrite', ['it removes all bugs at once', 'it avoids tests', 'it stops requirements changing'], 'continuous safe change', 'application'),
        mc('How should documentation be kept?', 'short, current and close to the code', ['very long and rarely read', 'in a secret file', 'only in one head'], 'stale docs mislead', 'understanding'),
      ],
    },
  ],
});
