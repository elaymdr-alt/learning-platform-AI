import { defineCourse, mc, sa } from '../authoring.js';

/** System design: planning large systems from requirements to trade-offs. */
export const systemDesignCourse = defineCourse({
  domain: 'system-design',
  title: 'System design: from requirements to scalable systems',
  units: [
    {
      slug: 'design-approach',
      title: 'A method for system design',
      objective: 'Turn a vague product idea into requirements and an estimate.',
      exit: 'Lists functional and non-functional requirements and does a back-of-envelope estimate.',
      minutes: 25,
      label: 'Design approach',
      explanation:
        'A design starts with questions, not boxes. Clarify the functional requirements, what the system must do, and the non-functional requirements, how well it must do it: users, latency, availability, consistency and data volume. State what is out of scope. Then estimate the load with simple arithmetic: daily users times actions per user divided by 86,400 seconds gives average requests per second, and peak is often two to ten times higher. Estimate storage as items per day times size times retention. The numbers show whether one machine is enough or whether you must scale out. Sketch a simple high level design first, then deepen the parts that carry the most risk, and say aloud the trade-offs of each choice.',
      example:
        'A photo app has ten million daily users who each upload two photos of 2 MB. That is twenty million photos a day, about 40 TB of new storage per day, which clearly needs distributed object storage and not one disk.',
      hint: 'Requirements, numbers, simple design, then dig into risks.',
      points: ['functional and non-functional requirements', 'state scope explicitly', 'estimate requests per second and storage', 'start simple, then deepen'],
      questions: [
        sa('Which kind of requirement describes how well a system must perform, such as latency? (three words)', 'non-functional requirement', 'non-functional'),
        sa('How many seconds are there in a day, used to turn daily counts into per-second rates? (number)', '86400', '86,400'),
        mc('Why estimate load before designing?', 'the numbers show whether you must scale out', ['it is a tradition only', 'it replaces requirements', 'it hides trade-offs'], 'sizing drives the design', 'understanding'),
        mc('What should you do first when given a vague problem?', 'clarify requirements and scope', ['draw a database', 'pick a cloud', 'write code'], 'ask before you design', 'application'),
        mc('Peak traffic compared with average is usually', 'several times higher', ['exactly equal', 'always lower', 'zero'], 'design for peak', 'application'),
      ],
    },
    {
      slug: 'scalability',
      title: 'Scaling: load balancing and stateless services',
      objective: 'Scale a service horizontally and remove single points of failure.',
      exit: 'Designs a stateless tier behind a load balancer and explains scaling out versus up.',
      minutes: 30,
      label: 'Scalability',
      explanation:
        'Vertical scaling makes one machine bigger; it is simple but has a ceiling and a single point of failure. Horizontal scaling adds more machines, which has no hard ceiling but needs a load balancer to spread requests, using strategies such as round robin or least connections. To scale out, services should be stateless: they keep no user data between requests and store sessions and files in shared systems such as a cache or a database, so any instance can serve any request and instances can be added or killed freely. Health checks remove failed instances from rotation. Run the load balancer itself redundantly. Keep long or heavy work off the request path by queueing it for workers.',
      example:
        'A web tier of six identical stateless servers sits behind two load balancers. Session data lives in a shared cache. When traffic doubles, four more servers are added without any change to the code.',
      hint: 'Stateless servers behind redundant load balancers.',
      points: ['vertical versus horizontal scaling', 'load balancing strategies', 'stateless services scale freely', 'redundant balancers and health checks'],
      questions: [
        sa('What kind of scaling adds more machines? (one word)', 'horizontal', 'horizontal scaling'),
        sa('What kind of service keeps no user data between requests, so any instance can serve any request? (one word)', 'stateless', 'stateless'),
        mc('Why is vertical scaling limited?', 'one machine has a ceiling and is a single point of failure', ['machines cannot grow', 'it is always cheaper', 'it needs no restart ever'], 'there is a maximum size', 'understanding'),
        mc('Where should user sessions live in a scaled out web tier?', 'in a shared cache or database', ['inside each server memory only', 'on the load balancer disk', 'nowhere'], 'any instance can serve the user', 'application'),
        mc('What does a health check allow a load balancer to do?', 'stop sending traffic to failed instances', ['rename instances', 'encrypt traffic', 'reduce prices'], 'self healing rotation', 'understanding'),
      ],
    },
    {
      slug: 'caching',
      title: 'Caching and CDNs',
      objective: 'Use caches to reduce latency and load, and handle staleness.',
      exit: 'Chooses a cache placement, a write strategy and an eviction and expiry policy.',
      minutes: 30,
      label: 'Caching',
      explanation:
        'A cache keeps copies of frequently used data in fast storage so repeated requests are cheap. Caches exist at many levels: the browser, a content delivery network that serves static files from locations near users, an in-memory store such as Redis in front of the database, and inside the application. In cache aside, the application checks the cache first, reads the database on a miss and fills the cache. Write through updates both on every write; write back updates the cache first and the store later, faster but riskier. Memory is limited, so an eviction policy such as least recently used removes old entries, and a time to live bounds staleness. The hard problem is invalidation: when the source changes, stale copies must expire or be removed.',
      example:
        'A product page is read thousands of times a minute but changes daily. It is cached for five minutes in memory and its images are served by a CDN, so the database sees one request in a thousand.',
      hint: 'Read-heavy and slow-changing data caches well.',
      points: ['browser, CDN, in-memory and application caches', 'cache aside, write through, write back', 'LRU eviction and TTL expiry', 'invalidation is the hard part'],
      questions: [
        sa('Which network serves static files from locations near the user? (three letters)', 'CDN', 'a content delivery network'),
        sa('Which eviction policy removes the entry that has not been used for the longest time? (three letters)', 'LRU', 'least recently used'),
        mc('In cache aside, what happens on a cache miss?', 'the application reads the database and fills the cache', ['the request fails', 'the cache is deleted', 'the user is logged out'], 'lazy loading', 'application'),
        mc('Which data caches well?', 'read-heavy data that changes rarely', ['data that changes every millisecond', 'data nobody reads', 'secret keys only'], 'high hit rate', 'understanding'),
        mc('What does a time to live bound?', 'how stale a cached value can become', ['the cache size in bytes', 'the number of users', 'the server colour'], 'expiry limits staleness', 'understanding'),
      ],
    },
    {
      slug: 'databases-scaling',
      title: 'Scaling data: replication and sharding',
      objective: 'Scale a database for reads and for size.',
      exit: 'Explains read replicas, sharding keys and the trade-offs of each.',
      minutes: 35,
      label: 'Scaling data',
      explanation:
        'A single database eventually hits limits on reads, writes or size. Replication copies data to replicas. A primary accepts writes and replicas serve reads, which scales read-heavy workloads and gives failover, but replication lag means a replica can briefly return old data. Partitioning, also called sharding, splits data across machines by a key, so each holds a part, which scales writes and storage. The shard key matters: a poor key creates hot spots, such as sharding by country when one country dominates, while a good key spreads load evenly, such as a hash of the user id. Sharding makes queries across shards and transactions across shards hard, so delay it until needed. Choose the database type to fit access patterns: relational for joins and transactions, key value for simple fast lookups, document and wide column for flexible scale.',
      example:
        'A social app keeps user posts in a database sharded by a hash of the user id. Each user posts and reads from one shard, and read replicas serve the popular feeds.',
      hint: 'Replicate for reads and safety; shard for size and writes.',
      points: ['replication: primary and replicas', 'replication lag means stale reads', 'sharding splits data by a shard key', 'choose a key that spreads load'],
      questions: [
        sa('What do we call splitting data across machines by a key? (one word)', 'sharding', 'sharding or partitioning'),
        sa('What name is given to the delay before a replica reflects a write? (two words)', 'replication lag', 'replication lag'),
        mc('What do read replicas mainly scale?', 'read-heavy workloads', ['writes only', 'colours', 'passwords'], 'reads are spread across copies', 'understanding'),
        mc('Which shard key is likely to create a hot spot?', 'country when one country has most users', ['a hash of the user id', 'a random identifier', 'an evenly spread key'], 'uneven distribution', 'application'),
        mc('Why delay sharding until needed?', 'cross-shard queries and transactions are hard', ['it is free and easy', 'it removes replicas', 'it speeds every query'], 'complexity cost', 'application'),
      ],
    },
    {
      slug: 'queues-async',
      title: 'Queues, streams and asynchronous work',
      objective: 'Decouple producers from consumers to absorb load and failures.',
      exit: 'Uses queues and workers with retries, idempotence and back pressure.',
      minutes: 30,
      label: 'Queues and async',
      explanation:
        'A message queue lets a producer hand off work and move on while workers process it at their own pace. This absorbs traffic spikes, since the queue grows while workers catch up, and isolates failures, since a down consumer does not break the producer. Workers acknowledge a message only after finishing it, so unfinished work is redelivered, which means duplicates are possible and handlers must be idempotent. Messages that fail repeatedly go to a dead letter queue for inspection. When producers outrun consumers, back pressure slows or rejects new work instead of exhausting memory. A log based stream, such as Kafka, keeps an ordered history that many consumers can read independently and replay. Use queues for emails, image processing, notifications and any work that need not finish within the request.',
      example:
        'Uploading a video returns immediately with a processing status. A message goes to a queue, workers transcode the video, and the page updates when the status changes to ready.',
      hint: 'Do the slow work later, and design for duplicates.',
      points: ['queues absorb spikes and isolate failures', 'acknowledge after finishing; expect duplicates', 'dead letter queue and back pressure', 'logs allow replay by many consumers'],
      questions: [
        sa('What kind of queue holds messages that keep failing for later inspection? (four words)', 'dead letter queue', 'a dead letter queue'),
        sa('What is the mechanism that slows or rejects new work when consumers cannot keep up? (two words)', 'back pressure', 'back pressure'),
        mc('Why acknowledge a message only after the work is done?', 'unfinished work can be redelivered', ['it deletes the queue', 'it speeds up the producer', 'it hides errors'], 'at least once delivery', 'understanding'),
        mc('Which task fits a queue?', 'sending a welcome email', ['checking a password before login', 'rendering a menu', 'reading a cookie'], 'it need not finish within the request', 'application'),
        mc('What does a log based stream allow?', 'many consumers to read and replay history independently', ['only one consumer ever', 'no ordering', 'no storage'], 'durable ordered log', 'understanding'),
      ],
    },
    {
      slug: 'reliability-tradeoffs',
      title: 'Reliability, rate limiting and trade-offs',
      objective: 'Make a design survive failure and explain its trade-offs.',
      exit: 'Applies redundancy, rate limiting, graceful degradation and states its trade-offs.',
      minutes: 30,
      label: 'Reliability and trade-offs',
      explanation:
        'Assume that every component fails. Remove single points of failure with redundancy across machines and zones, replicate data, and plan failover. Protect the system with rate limiting, using algorithms such as the token bucket, so a burst or a bad client cannot take it down, returning a clear 429. Use timeouts, retries with backoff and circuit breakers that stop calling a failing dependency for a while. Degrade gracefully: if recommendations are down, show the page without them rather than an error. Know the consistency and latency promises you make. Finally, explain the trade-offs of your choices: caching is faster but stale, queues smooth load but add delay, sharding scales but complicates queries. A design is judged by the quality of its trade-off reasoning as much as by its boxes.',
      example:
        'The recommendations service is slow. A circuit breaker opens after repeated timeouts, the page shows popular items instead, and the breaker tests the service again after thirty seconds.',
      hint: 'Fail small, degrade gracefully, always say what you trade.',
      points: ['redundancy and failover', 'rate limiting with token bucket', 'timeouts, retries, circuit breakers', 'graceful degradation and explicit trade-offs'],
      questions: [
        sa('Which pattern stops calling a failing dependency for a while? (two words)', 'circuit breaker', 'a circuit breaker'),
        sa('Which algorithm refills allowance over time to rate limit requests? (two words)', 'token bucket', 'the token bucket'),
        mc('What is graceful degradation?', 'keeping the core working when a part fails', ['shutting down everything', 'hiding the error code', 'adding more features'], 'reduced but useful', 'understanding'),
        mc('Which statement describes a trade-off?', 'caching is faster but data may be stale', ['caching has no downsides', 'queues are free', 'sharding is trivial'], 'every choice costs something', 'application'),
        mc('Why use rate limiting?', 'a burst or bad client cannot take the system down', ['to make responses slower', 'to remove monitoring', 'to hide traffic'], 'protects capacity', 'understanding'),
      ],
    },
  ],
});
