import { defineCourse, mc, sa } from '../authoring.js';

/** DevOps: delivering software quickly and reliably with automation. */
export const devopsCourse = defineCourse({
  domain: 'devops',
  title: 'DevOps: delivering software reliably',
  units: [
    {
      slug: 'devops-culture',
      title: 'What DevOps is',
      objective: 'Explain the goals of DevOps and the metrics that measure it.',
      exit: 'Names the four delivery metrics and how automation improves them.',
      minutes: 20,
      label: 'DevOps culture',
      explanation:
        'DevOps joins development and operations so the same team builds, ships and runs software. The aim is to deliver changes in small, frequent, low risk steps and to learn quickly from running them. It rests on shared ownership, automation of repetitive work, fast feedback and continuous improvement. Delivery performance is often measured with four metrics. Deployment frequency says how often you release. Lead time for changes says how long a commit takes to reach users. Change failure rate says how many releases cause a problem. Time to restore says how fast you recover. Teams that release often in small pieces tend to fail less and recover faster, because each change is easier to understand and undo.',
      example:
        'A team that deploys once a quarter bundles hundreds of changes and every release is risky. A team that deploys daily ships a few changes at a time and can find and revert a faulty one within minutes.',
      hint: 'Small and frequent beats large and rare.',
      points: ['shared ownership of build and run', 'automate, measure, improve', 'deployment frequency and lead time', 'change failure rate and time to restore'],
      questions: [
        sa('Which metric says how often a team releases to production? (two words)', 'deployment frequency', 'deployment frequency'),
        sa('Which metric says how fast a team recovers from a failure? (four words)', 'time to restore', 'time to restore service'),
        mc('Why are small frequent releases safer?', 'each change is easier to understand and undo', ['they hide bugs', 'they need no tests', 'they remove monitoring'], 'less to go wrong at once', 'understanding'),
        mc('What does lead time for changes measure?', 'how long a commit takes to reach users', ['the length of a meeting', 'the size of the code', 'the number of staff'], 'speed of delivery', 'understanding'),
        mc('Which statement fits the DevOps idea?', 'the team that builds a service also helps run it', ['developers never see production', 'operations never talk to developers', 'releases are rare events'], 'shared ownership', 'application'),
      ],
    },
    {
      slug: 'version-control-branching',
      title: 'Version control and trunk-based work',
      objective: 'Use version control as the single source of truth for code and configuration.',
      exit: 'Describes short-lived branches, reviews and everything-as-code.',
      minutes: 25,
      label: 'Version control practice',
      explanation:
        'Everything that defines the system should live in version control: application code, tests, build scripts, infrastructure definitions and configuration, never secrets. This is called everything as code and makes changes reviewable, repeatable and reversible. Keep branches short lived and merge to the main branch often, which is the idea behind trunk-based development, so integration problems appear early while they are small. Review changes through pull requests, with automated checks running on each one. Use feature flags to hide unfinished work in production so code can be merged and deployed before it is switched on. Tag releases so you know exactly what is running.',
      example:
        'A developer opens a pull request for a small change. Automated checks run, a colleague reviews it, it merges the same day, and a feature flag keeps the new screen hidden until it is ready.',
      hint: 'Merge small and often; keep unfinished work behind a flag.',
      points: ['everything as code in version control', 'short-lived branches, merge often', 'pull request with automated checks', 'feature flags separate deploy from release'],
      questions: [
        sa('What lets you merge unfinished work to main but keep it hidden from users? (two words)', 'feature flag', 'a feature flag'),
        sa('What should never be stored in version control? (one word)', 'secrets', 'secrets such as passwords'),
        mc('Why keep branches short lived?', 'integration problems appear early while small', ['branches cost money', 'git forbids long ones', 'reviews become optional'], 'frequent merging reduces conflict', 'understanding'),
        mc('What does everything as code give you?', 'reviewable, repeatable and reversible changes', ['no need for tests', 'faster monitors', 'free hosting'], 'config is tracked like code', 'understanding'),
        mc('How do you know exactly what version is running?', 'by tagging releases', ['by guessing', 'by asking the user', 'by renaming the server'], 'tags identify a commit', 'application'),
      ],
    },
    {
      slug: 'ci',
      title: 'Continuous integration',
      objective: 'Automatically build and test every change.',
      exit: 'Designs a pipeline that builds, tests and reports on each commit.',
      minutes: 30,
      label: 'Continuous integration',
      explanation:
        'Continuous integration means that every change is built and tested automatically as soon as it is pushed. A pipeline is a series of stages, such as install, lint, build, test and package, run on a clean machine so that results do not depend on one laptop. Keep the pipeline fast, ideally minutes, because slow feedback gets ignored. Order cheap checks first so failures appear quickly. A failing build must be fixed immediately, and the main branch should always be releasable. Cache dependencies to save time, and run tests in parallel. Store the build output as an artifact, built once and promoted unchanged through environments rather than rebuilt for each.',
      example:
        'On every pull request the pipeline installs dependencies, runs the linter and the unit tests, builds the app and uploads the result. A red build blocks the merge until it is fixed.',
      hint: 'Fast feedback on a clean machine; build once.',
      points: ['automatic build and test on every push', 'clean machine, fast pipeline', 'cheap checks first', 'build once, promote the same artifact'],
      questions: [
        sa('What do we call the automated series of stages that builds and tests a change? (one word)', 'pipeline', 'a pipeline'),
        sa('What is the output of a build that is promoted unchanged through environments called? (one word)', 'artifact', 'an artifact'),
        mc('Why run the pipeline on a clean machine?', 'results must not depend on one laptop', ['to save electricity', 'to avoid tests', 'to hide logs'], 'reproducibility', 'understanding'),
        mc('Why keep the pipeline fast?', 'slow feedback gets ignored', ['speed is only cosmetic', 'it reduces tests', 'it avoids reviews'], 'developers need quick answers', 'understanding'),
        mc('A build on main fails. What should happen?', 'fix it immediately', ['ignore it until Friday', 'delete the tests', 'disable the pipeline'], 'main must stay releasable', 'application'),
      ],
    },
    {
      slug: 'cd-deployment',
      title: 'Continuous delivery and deployment strategies',
      objective: 'Release automatically and safely with ways to undo.',
      exit: 'Chooses between rolling, blue-green and canary releases and plans a rollback.',
      minutes: 30,
      label: 'Delivery and deployment',
      explanation:
        'Continuous delivery keeps every change in a state that could be released at any time, with the release itself one automated step. Continuous deployment goes further and releases every passing change automatically. Safe release strategies limit the damage of a bad change. A rolling update replaces instances a few at a time. Blue-green keeps two identical environments and switches traffic from the old to the new in one move, so rollback is switching back. A canary release sends a small share of users to the new version first and watches the metrics before widening. Always have a tested rollback plan and make database changes backward compatible so the old and new versions can both run during the switch.',
      example:
        'A new version goes to 5 percent of users. The error rate stays flat, so it grows to 25 and then 100 percent. If errors had risen, traffic would return to the old version at once.',
      hint: 'Release small, watch, and know how to go back.',
      points: ['delivery: always releasable; deployment: auto release', 'rolling, blue-green, canary', 'rollback plan', 'backward compatible database changes'],
      questions: [
        sa('Which release strategy sends a small share of users to the new version first? (one word)', 'canary', 'a canary release'),
        sa('What do you call undoing a bad release by returning to the previous version? (one word)', 'rollback', 'a rollback'),
        mc('How does blue-green deployment make rollback easy?', 'traffic simply switches back to the old environment', ['it deletes the old one at once', 'it needs no environment', 'it removes testing'], 'two environments run side by side', 'understanding'),
        mc('Why make database changes backward compatible?', 'old and new versions must both work during the switch', ['databases forbid change', 'it saves disk space', 'it is just style'], 'avoids breaking the old version', 'understanding'),
        mc('What is the difference between delivery and deployment?', 'deployment releases every passing change automatically', ['they are identical', 'delivery never tests', 'deployment needs no code'], 'delivery stops at releasable', 'application'),
      ],
    },
    {
      slug: 'infrastructure-as-code',
      title: 'Infrastructure as code and configuration',
      objective: 'Define servers and networks in files that can be reviewed and rebuilt.',
      exit: 'Explains declarative definitions, idempotence and immutable infrastructure.',
      minutes: 30,
      label: 'Infrastructure as code',
      explanation:
        'Infrastructure as code describes servers, networks and services in text files instead of clicking in a console. The files live in version control, are reviewed like application code and can recreate an environment from nothing. Tools such as Terraform use a declarative style: you describe the desired end state and the tool works out the steps, showing a plan of changes before applying them. Good tools are idempotent, so applying the same definition twice changes nothing the second time. Immutable infrastructure replaces a server with a new one built from an image rather than patching it by hand, which avoids drift, where servers slowly differ from each other. Keep state files safe and secrets out of the definitions.',
      example:
        'A staging environment is defined in files. A reviewer reads the plan, which says two resources will be added and none destroyed, and approves it. Destroying and recreating the environment later gives an identical result.',
      hint: 'Describe the end state; review the plan; rebuild at will.',
      points: ['infrastructure defined in files under version control', 'declarative: describe the desired state', 'idempotent apply, reviewable plan', 'immutable servers avoid drift'],
      questions: [
        sa('What word describes tools where you state the desired end state and the tool works out the steps? (one word)', 'declarative', 'declarative'),
        sa('What is it called when servers slowly become different from each other through manual changes? (one word)', 'drift', 'configuration drift'),
        mc('What does idempotent mean for applying a definition?', 'applying it twice changes nothing the second time', ['it can run once only', 'it always deletes servers', 'it needs a new file each time'], 'safe to repeat', 'understanding'),
        mc('Why review a plan before applying it?', 'to see what will be created, changed or destroyed', ['to make the apply slower', 'to hide changes', 'plans are decorative'], 'prevents surprises', 'application'),
        mc('What is immutable infrastructure?', 'replacing servers with new ones instead of patching in place', ['servers that never boot', 'servers without disks', 'servers with no network'], 'rebuild rather than modify', 'understanding'),
      ],
    },
    {
      slug: 'monitoring-observability',
      title: 'Monitoring and observability',
      objective: 'See how a system behaves in production and alert on what matters.',
      exit: 'Uses metrics, logs and traces and sets alerts tied to user impact.',
      minutes: 30,
      label: 'Monitoring',
      explanation:
        'You cannot run what you cannot see. Observability rests on three kinds of signal. Metrics are numbers over time, such as request rate, error rate and latency. Logs are records of events, best written as structured data. Traces follow one request through many services to show where time goes. Good dashboards show the four golden signals: latency, traffic, errors and saturation. Alerts should fire on symptoms users feel, such as a high error rate, and be actionable; an alert nobody can act on trains people to ignore alerts. Define service level objectives, such as 99.9 percent of requests succeed, and use the remaining error budget to balance new features against reliability.',
      example:
        'A dashboard shows latency rising after a release. A trace points to a slow database call in one service. The alert fired because the error rate crossed the objective, not because a CPU was busy.',
      hint: 'Alert on user pain, investigate with metrics, logs and traces.',
      points: ['metrics, logs, traces', 'latency, traffic, errors, saturation', 'alert on symptoms, keep alerts actionable', 'service level objectives and error budgets'],
      questions: [
        sa('Which kind of signal follows one request through many services? (one word)', 'trace', 'a trace'),
        sa('What name is given to a target such as 99.9 percent of requests succeeding? (three words)', 'service level objective', 'a service level objective'),
        mc('Which alert is better?', 'error rate above the objective', ['one CPU is slightly busy', 'a disk is 40 percent full', 'the clock changed'], 'symptoms users feel', 'application'),
        mc('Why must alerts be actionable?', 'alerts nobody can act on train people to ignore them', ['alerts must be silent', 'alerts reduce metrics', 'alerts replace dashboards'], 'noise hides real problems', 'understanding'),
        mc('Which is one of the golden signals?', 'latency', ['wallpaper', 'font size', 'colour depth'], 'how long requests take', 'understanding'),
      ],
    },
    {
      slug: 'incidents-reliability',
      title: 'Incidents and learning from failure',
      objective: 'Handle outages calmly and improve afterwards.',
      exit: 'Runs an incident with clear roles and writes a blameless postmortem.',
      minutes: 25,
      label: 'Incidents',
      explanation:
        'Every system fails eventually, so how a team responds matters. During an incident, restore service first and find the root cause later: roll back, switch off a feature or add capacity before debugging deeply. Assign an incident lead, keep one communication channel and tell stakeholders the status regularly. Keep a timeline of what was seen and done. Afterwards write a blameless postmortem: a factual account of what happened, why the system allowed it, how it was detected and what will change, with owners and dates for each action. Blame hides information, while curiosity finds the weak spots. Practice with game days and chaos experiments so failures are rehearsed before they are real.',
      example:
        'A release doubles the error rate. The lead orders a rollback within ten minutes, service recovers, and the postmortem finds that a test was missing. An action item adds the test and a canary stage.',
      hint: 'Restore first, understand second, fix the system not the person.',
      points: ['restore service before root cause', 'incident lead and clear communication', 'blameless postmortem with owned actions', 'rehearse failure with game days'],
      questions: [
        sa('During an incident, what comes first, restoring service or finding the root cause? (two words)', 'restoring service', 'restore service'),
        sa('What kind of review focuses on the system and not on blaming a person? (one word)', 'blameless', 'a blameless postmortem'),
        mc('Which action is a good first response to a bad release?', 'roll it back', ['write a long report first', 'blame the author', 'wait a week'], 'quick mitigation', 'application'),
        mc('What should every postmortem action have?', 'an owner and a date', ['a punishment', 'a secret', 'no deadline'], 'actions must be followed up', 'understanding'),
        mc('Why practise failures with game days?', 'responses are rehearsed before a real outage', ['to cause real outages', 'to avoid monitoring', 'to skip reviews'], 'practice builds readiness', 'understanding'),
      ],
    },
  ],
});
