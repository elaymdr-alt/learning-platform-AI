import { defineCourse, mc, sa } from '../authoring.js';

/** Backend and APIs: servers, HTTP interfaces, validation, auth and reliability. */
export const backendAndApiCourse = defineCourse({
  domain: 'backend-and-api',
  title: 'Backend and APIs: building the server side',
  units: [
    {
      slug: 'what-a-backend-does',
      title: 'What a backend does',
      objective: 'Explain the role of a server in a web application.',
      exit: 'Describes the request path from client through server logic to storage.',
      minutes: 20,
      label: 'The backend role',
      explanation:
        'The backend is the part of an application that runs on a server you control. It receives requests from clients such as browsers or mobile apps, applies business rules, reads or writes storage, and returns a response. It is the place for anything that must be trusted: checking who the user is, deciding what they may do, validating input and protecting secrets. The client can be modified by anyone, so rules enforced only in the client are not rules at all. A typical request path is client, then routing, then a handler, then a service layer with the rules, then the database, and back.',
      example:
        'A user places an order. The client sends the cart. The server checks the user is signed in, recomputes the price from its own product table, saves the order and returns a confirmation. It never trusts a price sent by the client.',
      hint: 'Anything that must be trusted belongs on the server.',
      points: ['server receives requests and returns responses', 'business rules and storage live here', 'never trust the client', 'routing, handler, service, database'],
      questions: [
        sa('Where must security checks and business rules be enforced, the client or the server? (one word)', 'server', 'on the server'),
        sa('What does a client send to a server to ask for work? (one word)', 'request', 'a request'),
        mc('Why not trust a price sent by the client?', 'the client can be modified by anyone', ['prices are always correct', 'servers cannot read prices', 'it saves database space'], 'the server must recompute it', 'understanding'),
        mc('Which task belongs on the backend?', 'checking what a user is allowed to do', ['choosing a button colour', 'animating a menu', 'resizing an icon'], 'authorisation is a trusted decision', 'application'),
        mc('What usually sits between the handler and the database?', 'a service layer holding the business rules', ['the browser', 'a printer', 'the stylesheet'], 'layers keep rules in one place', 'understanding'),
      ],
    },
    {
      slug: 'rest-design',
      title: 'Designing REST endpoints',
      objective: 'Model resources and use HTTP methods and status codes correctly.',
      exit: 'Designs a small REST API with consistent URLs, methods and status codes.',
      minutes: 30,
      label: 'REST design',
      explanation:
        'REST models an API around resources, the nouns of your system, each with a URL such as /courses or /courses/42. The HTTP method says what to do: GET reads, POST creates, PUT replaces, PATCH changes part, DELETE removes. GET must not change data, and PUT and DELETE are idempotent, meaning repeating them leaves the same result. Return the right status: 200 for success, 201 for created, 204 for no content, 400 for a bad request, 401 for not signed in, 403 for not allowed, 404 for not found, 409 for a conflict and 500 for a server fault. Use plural nouns, keep URLs free of verbs and return errors in one consistent shape.',
      example:
        'POST /courses creates a course and returns 201 with its URL. GET /courses/42 returns it. DELETE /courses/42 removes it and returns 204; calling DELETE again returns 404 or 204 but never deletes anything else.',
      hint: 'Nouns in the URL, verbs in the method.',
      points: ['resources are nouns with URLs', 'GET reads, POST creates, PUT/PATCH update, DELETE removes', 'GET never changes data', 'consistent status codes and error shape'],
      questions: [
        sa('Which HTTP method is used to create a new resource? (one word)', 'POST', 'POST'),
        sa('Which status code means a resource was created? (number)', '201', '201 Created'),
        mc('Which URL follows REST naming?', '/courses/42', ['/getCourse?id=42', '/doFetchCourseNow', '/course_get/42'], 'a noun with an identifier', 'application'),
        mc('What does idempotent mean for DELETE?', 'repeating it leaves the same result', ['it can be called only once', 'it returns data', 'it creates a copy'], 'safe to retry', 'understanding'),
        mc('A signed-in user requests something they may not access. Which status fits?', '403', ['200', '401', '500'], '403 means forbidden', 'application'),
      ],
    },
    {
      slug: 'validation-errors',
      title: 'Validation and error handling',
      objective: 'Reject bad input early and report errors in a consistent, safe way.',
      exit: 'Validates a request body against a schema and returns a clear error.',
      minutes: 30,
      label: 'Validation and errors',
      explanation:
        'Every value that crosses the boundary into your server is untrusted, so validate it before use: required fields present, correct types, sensible lengths and ranges. A schema library lets you describe the shape once and reuse it for validation and types. Reject bad input with status 400 and a message that says which field is wrong, but never reveal stack traces, SQL or file paths to the client. Log the details on the server instead. Use one error format everywhere, for example a code, a message and an optional list of field errors, so clients can handle failures in one place. Distinguish client mistakes from server faults.',
      example:
        'A signup request arrives with an email of "abc". The server replies 400 with a code VALIDATION_FAILED and a field error saying the email must be a valid address. An unexpected database error returns a generic 500 and logs the detail privately.',
      hint: 'Validate at the edge; leak nothing in errors.',
      points: ['all external input is untrusted', 'validate with a schema', '400 for bad input with field details', 'never expose internals; log them instead'],
      questions: [
        sa('Which status code is returned for invalid client input? (number)', '400', '400 Bad Request'),
        sa('What describes the expected shape of a request body so it can be validated? (one word)', 'schema', 'a schema'),
        mc('Why should an error response not contain a stack trace?', 'it reveals internals to attackers', ['it is too short', 'clients prefer silence', 'it speeds up the server'], 'keep detail in private logs', 'understanding'),
        mc('Why use one error format everywhere?', 'clients can handle failures in one place', ['it hides the status code', 'it removes validation', 'it avoids logging'], 'consistency simplifies clients', 'understanding'),
        mc('Where should input first be validated?', 'at the boundary where it enters the server', ['only in the database', 'only in the browser', 'after saving it'], 'reject early', 'application'),
      ],
    },
    {
      slug: 'authentication-authorisation',
      title: 'Authentication and authorisation',
      objective: 'Tell identity checks from permission checks and store credentials safely.',
      exit: 'Explains sessions and tokens and why passwords must be hashed.',
      minutes: 35,
      label: 'Auth',
      explanation:
        'Authentication asks who you are; authorisation asks what you may do. They are separate checks and both are needed on every protected request. Never store passwords in plain text: store a slow salted hash made with an algorithm such as bcrypt or argon2, so a stolen database does not reveal passwords. After login the server issues a session identifier or a signed token that the client sends with later requests, usually in a header or a secure cookie. Tokens should expire. Always check on the server that the signed-in user owns the resource they ask for; trusting an id in the URL leads to broken access control, one of the most common vulnerabilities.',
      example:
        'A user requests GET /orders/77. The server confirms the token is valid (authentication), then checks that order 77 belongs to that user (authorisation). Without the second check anyone could read any order by changing the number.',
      hint: 'Check the user and then check the resource.',
      points: ['authentication: who; authorisation: what', 'hash passwords with bcrypt or argon2', 'tokens expire', 'check ownership on every request'],
      questions: [
        sa('Which check asks who you are? (one word)', 'authentication', 'authentication'),
        sa('How should passwords be stored? (one word)', 'hashed', 'as salted hashes'),
        mc('A user changes the id in the URL and sees another person order. Which flaw is this?', 'broken access control', ['a slow query', 'a CSS bug', 'a DNS fault'], 'missing authorisation check', 'application'),
        mc('Why should tokens expire?', 'a stolen token stops working after a while', ['to save memory only', 'so users type more', 'tokens cannot be signed'], 'limits the damage of theft', 'understanding'),
        mc('Which is safest for storing a password?', 'a slow salted hash', ['plain text', 'a reversible encoding', 'the first letter only'], 'attackers cannot read the original', 'application'),
      ],
    },
    {
      slug: 'data-layer',
      title: 'The data layer and migrations',
      objective: 'Connect the API to a database safely and evolve the schema.',
      exit: 'Uses parameterised queries and explains why migrations are versioned files.',
      minutes: 30,
      label: 'Data layer',
      explanation:
        'The API reaches the database through a data layer, so handlers do not contain raw SQL scattered everywhere. Always pass user values as parameters, never by joining strings into a query, because string joining allows SQL injection, where an attacker changes the meaning of your query. Use a connection pool so each request reuses open connections. Change the schema with migrations: numbered files kept in version control that are applied in order and never edited after they have run. Keep related writes in a transaction. Avoid the N+1 problem, where a list of one hundred items triggers one hundred extra queries; fetch related rows in one query instead.',
      example:
        'Instead of building the query by adding the name text into the SQL string, you write the query with a placeholder for the name and pass the name separately, so hostile input is just text and cannot change the query.',
      hint: 'Parameters, pools, migrations, no N+1.',
      points: ['parameterised queries stop SQL injection', 'connection pools reuse connections', 'migrations are ordered files in git', 'avoid N+1 queries'],
      questions: [
        sa('What attack changes the meaning of a query by inserting SQL through input? (two words)', 'SQL injection', 'SQL injection'),
        sa('What do you call numbered files that change the database schema step by step? (one word)', 'migrations', 'migrations'),
        mc('How do you prevent SQL injection?', 'pass values as query parameters', ['join strings together', 'hide the table names', 'turn off the database'], 'parameters are treated as data', 'application'),
        mc('What is the N+1 problem?', 'one query for a list plus one extra query per item', ['a list with N+1 columns', 'a slow disk', 'a missing index only'], 'too many round trips', 'understanding'),
        mc('Why never edit a migration that has already run?', 'other environments have already applied it', ['migrations are read only text', 'it deletes the data', 'it changes the server clock'], 'add a new numbered file instead', 'understanding'),
      ],
    },
    {
      slug: 'reliability',
      title: 'Reliability, limits and caching',
      objective: 'Make an API behave well under failure and load.',
      exit: 'Applies timeouts, rate limits, retries with backoff and caching sensibly.',
      minutes: 30,
      label: 'Reliability',
      explanation:
        'Networks and dependencies fail, so a backend must expect it. Set a timeout on every outgoing call so one slow service cannot hang your server. Retry only operations that are safe to repeat and wait longer between attempts, called exponential backoff, ideally with a little random jitter. Apply rate limits to protect the server and users from abuse and runaway clients, returning 429. Make write endpoints idempotent, for example with an idempotency key, so a retried request does not charge or create twice. Caching stores a computed answer to serve it faster, but cached data can be stale, so decide how long it stays valid and how it is cleared.',
      example:
        'A payment call times out. The client retries with the same idempotency key, so the server recognises the repeat and returns the first result instead of charging again. After repeated failures it waits 1, 2 and 4 seconds between tries.',
      hint: 'Assume failure: timeouts, safe retries, limits.',
      points: ['timeouts on every outgoing call', 'retry with exponential backoff', 'rate limit with 429', 'idempotency keys and cache expiry'],
      questions: [
        sa('Which status code is returned when a client exceeds a rate limit? (number)', '429', '429 Too Many Requests'),
        sa('What do you call increasing the wait between retries, such as 1, 2 and 4 seconds? (two words)', 'exponential backoff', 'exponential backoff'),
        mc('Why set a timeout on outgoing calls?', 'a slow dependency cannot hang the server', ['it makes calls faster', 'it removes errors', 'it avoids logging'], 'bounded waiting', 'understanding'),
        mc('What does an idempotency key prevent?', 'a retried request being applied twice', ['slow queries', 'weak passwords', 'large images'], 'the repeat returns the first result', 'application'),
        mc('What is the main risk of caching?', 'serving stale data', ['faster pages', 'smaller bills', 'more security'], 'decide how long data stays valid', 'understanding'),
      ],
    },
    {
      slug: 'testing-observability',
      title: 'Testing, logging and deployment',
      objective: 'Prove the API works and see what it does in production.',
      exit: 'Plans unit, integration and contract tests plus structured logs and health checks.',
      minutes: 30,
      label: 'Testing and operations',
      explanation:
        'Test at several levels. Unit tests check small functions quickly. Integration tests call real routes against a real or in-memory database and catch wiring mistakes. Contract tests make sure the API keeps the shape its clients rely on. Tests must not need the network or secrets so they run anywhere. In operation, write structured logs as JSON with a request id so you can follow one request across components, and never log passwords or tokens. Expose a health endpoint for monitors and measure latency and error rate. Configuration comes from environment variables, not code, and the same build runs in every environment.',
      example:
        'A test starts the app, posts a signup with a bad email and expects 400 with the field error. In production each log line carries a request id, so one failing request can be traced end to end.',
      hint: 'Test the shape, log with an id, check health.',
      points: ['unit, integration and contract tests', 'tests run without network or secrets', 'structured logs with a request id', 'config from environment, never secrets in logs'],
      questions: [
        sa('Which kind of test calls real routes to catch wiring mistakes? (one word)', 'integration', 'an integration test'),
        sa('What endpoint lets monitors check that a service is alive? (one word)', 'health', 'a health endpoint'),
        mc('Why include a request id in every log line?', 'to follow one request across components', ['to make logs longer', 'to hide errors', 'to replace metrics'], 'correlation', 'understanding'),
        mc('What must never appear in logs?', 'passwords and tokens', ['status codes', 'request ids', 'timestamps'], 'logs are widely readable', 'application'),
        mc('Where should configuration such as a database address come from?', 'environment variables', ['hard coded in source', 'the page HTML', 'a comment'], 'the same build runs everywhere', 'application'),
      ],
    },
  ],
});
