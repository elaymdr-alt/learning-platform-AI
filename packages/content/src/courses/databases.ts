import { defineCourse, mc, sa } from '../authoring.js';

/** Databases: storing data reliably and asking questions with SQL. */
export const databasesCourse = defineCourse({
  domain: 'databases',
  title: 'Databases: relational design and SQL',
  units: [
    {
      slug: 'why-databases',
      title: 'Why databases',
      objective: 'Explain what a database offers that a plain file does not.',
      exit: 'Names the guarantees of a database and the difference between SQL and NoSQL.',
      minutes: 20,
      label: 'Why databases',
      explanation:
        'A database stores data so that many users and programs can read and change it safely and quickly. Compared with a plain file it offers fast lookup through indexes, rules that keep data valid, protection when two people write at once, and recovery after a crash. Relational databases organise data into tables of rows and columns and are queried with SQL. NoSQL is a broad name for other models, such as documents or key and value stores, often chosen for flexible shape or very large scale. Start with a relational database unless you have a clear reason not to.',
      example:
        'A shop keeps customers and orders. In a spreadsheet two people editing at once can overwrite each other. In a database both changes are applied safely and a rule can forbid an order without a customer.',
      hint: 'Databases add speed, rules and safety to stored data.',
      points: ['fast lookup, rules, concurrency, recovery', 'relational means tables', 'SQL is the query language', 'NoSQL is other models'],
      questions: [
        sa('What is the standard language for querying relational databases? (one word)', 'SQL', 'SQL'),
        sa('In a relational database, data is organised in what? (one word)', 'tables', 'tables of rows and columns'),
        mc('Which is something a database offers that a plain file does not?', 'safe concurrent writes', ['lower electricity use', 'automatic typing', 'free hardware'], 'concurrency control protects data', 'understanding'),
        mc('What does NoSQL refer to?', 'database models other than tables', ['databases without any data', 'a type of SQL query', 'a backup tool'], 'it is a family of non-relational models', 'understanding'),
        mc('Which is the sensible default for a new business application?', 'a relational database', ['a text file', 'memory only', 'no storage'], 'relational databases suit most needs', 'application'),
      ],
    },
    {
      slug: 'tables-keys',
      title: 'Tables, keys and relationships',
      objective: 'Design tables linked by primary and foreign keys.',
      exit: 'Models a one-to-many relationship using a foreign key.',
      minutes: 30,
      label: 'Tables and keys',
      explanation:
        'A table holds one kind of thing, with a column for each attribute and a row for each item. A primary key is a column, or set of columns, whose value uniquely identifies each row. A foreign key is a column that stores the primary key of a row in another table, which creates a relationship and lets the database refuse values that point to nothing. In a one-to-many relationship, such as one customer and many orders, the foreign key sits on the many side. A many-to-many relationship needs a third table that links the two.',
      example:
        'The customers table has id as its primary key. The orders table has its own id and a customer_id column that is a foreign key to customers.id, so every order belongs to one existing customer.',
      hint: 'The foreign key lives on the many side.',
      points: ['primary key uniquely identifies a row', 'foreign key references another table', 'one-to-many puts the key on the many side', 'many-to-many needs a link table'],
      questions: [
        sa('Which kind of key uniquely identifies each row of a table? (one word)', 'primary', 'the primary key'),
        sa('Which kind of key points to a row in another table? (one word)', 'foreign', 'a foreign key'),
        mc('One customer has many orders. Where does the foreign key go?', 'in the orders table', ['in the customers table', 'nowhere', 'in a separate file'], 'the many side holds the reference', 'application'),
        mc('What does a foreign key constraint prevent?', 'a value that points to no row', ['all updates', 'duplicate tables', 'indexing'], 'it keeps references valid', 'understanding'),
        mc('How is a many-to-many relationship modelled?', 'with a link table between the two', ['by duplicating rows', 'with one column of text', 'it cannot be modelled'], 'the link table holds pairs of keys', 'application'),
      ],
    },
    {
      slug: 'sql-select',
      title: 'Reading data with SELECT',
      objective: 'Write queries that filter, sort and limit rows.',
      exit: 'Writes a SELECT with WHERE, ORDER BY and LIMIT.',
      minutes: 30,
      label: 'SELECT queries',
      explanation:
        'The SELECT statement reads data. SELECT names the columns you want, FROM names the table, WHERE keeps only rows that match a condition, ORDER BY sorts the result and LIMIT caps the number of rows. Text values go in single quotes. Conditions combine with AND and OR, and a missing value, called NULL, must be tested with IS NULL because it is never equal to anything. Ask only for the columns you need rather than every column, and always include a WHERE when you do not want every row.',
      example:
        'SELECT name, total FROM orders WHERE total > 100 ORDER BY total DESC LIMIT 5 returns the five largest orders over 100, with their customer names and totals.',
      hint: 'SELECT what, FROM where, WHERE which rows.',
      points: ['SELECT, FROM, WHERE, ORDER BY, LIMIT', 'text uses single quotes', 'NULL is tested with IS NULL', 'select only needed columns'],
      questions: [
        sa('Which clause keeps only the rows that match a condition? (one word)', 'WHERE', 'the WHERE clause'),
        sa('Which clause sorts the result? (two words)', 'ORDER BY', 'ORDER BY'),
        mc('How do you test for a missing value?', 'with the IS NULL test', ['with the equals sign', 'with two equals signs', 'with an EMPTY function'], 'NULL is never equal to anything', 'application'),
        mc('Which statement returns at most five rows?', 'SELECT * FROM orders LIMIT 5', ['SELECT 5 FROM orders', 'LIMIT orders 5', 'SELECT FIVE'], 'LIMIT caps the rows', 'application'),
        mc('Why select only the columns you need?', 'it moves less data and is clearer', ['it is required by SQL', 'it deletes other columns', 'it makes NULL disappear'], 'less data is faster', 'understanding'),
      ],
    },
    {
      slug: 'joins-aggregation',
      title: 'Joins and aggregation',
      objective: 'Combine tables and summarise rows.',
      exit: 'Writes a JOIN with GROUP BY to answer a business question.',
      minutes: 35,
      label: 'Joins and aggregation',
      explanation:
        'A JOIN combines rows from two tables where a condition matches, usually a foreign key equal to a primary key. An INNER JOIN keeps only matching rows; a LEFT JOIN keeps every row from the left table and fills missing matches with NULL. Aggregate functions such as COUNT, SUM, AVG, MIN and MAX turn many rows into one value. GROUP BY computes an aggregate for each group, and HAVING filters groups after they are formed, whereas WHERE filters rows before grouping. Every selected column must be either grouped or aggregated.',
      example:
        'SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.name lists every customer with their order count, including zero for customers with no orders.',
      hint: 'WHERE filters rows, HAVING filters groups.',
      points: ['JOIN matches rows on a condition', 'LEFT JOIN keeps unmatched left rows', 'COUNT, SUM, AVG summarise', 'WHERE before grouping, HAVING after'],
      questions: [
        sa('Which function counts rows in a group? (one word)', 'COUNT', 'COUNT'),
        sa('Which clause filters groups after aggregation? (one word)', 'HAVING', 'HAVING'),
        mc('Which join keeps all rows from the left table even without a match?', 'LEFT JOIN', ['INNER JOIN', 'CROSS FILTER', 'ONLY JOIN'], 'unmatched rows get NULL on the right', 'understanding'),
        mc('What does GROUP BY do?', 'computes an aggregate for each group', ['sorts the table on disk', 'deletes duplicates forever', 'creates an index'], 'one result per group', 'understanding'),
        mc('You need customers with more than three orders. Which clause filters on COUNT?', 'HAVING COUNT(*) > 3', ['WHERE COUNT(*) > 3', 'ORDER COUNT 3', 'LIMIT 3'], 'aggregates are filtered after grouping', 'application'),
      ],
    },
    {
      slug: 'modifying-data',
      title: 'Changing data safely',
      objective: 'Insert, update and delete rows without losing data.',
      exit: 'Writes INSERT, UPDATE and DELETE statements with a safe WHERE clause.',
      minutes: 25,
      label: 'Changing data',
      explanation:
        'INSERT adds new rows, UPDATE changes existing rows and DELETE removes them. UPDATE and DELETE without a WHERE clause affect every row in the table, which is a classic disaster. A good habit is to write the SELECT with the same WHERE first, check which rows it returns, and only then change it into an UPDATE or DELETE. Run risky changes inside a transaction so you can roll back if the result is wrong. Constraints such as NOT NULL, UNIQUE and CHECK stop bad data from entering at all.',
      example:
        'To give one customer a new email, run UPDATE customers SET email = \'new@example.com\' WHERE id = 42. Without WHERE id = 42, every customer would get the same email.',
      hint: 'SELECT first with the same WHERE, then change it.',
      points: ['INSERT, UPDATE, DELETE', 'no WHERE means every row', 'preview with SELECT', 'constraints keep data valid'],
      questions: [
        sa('Which statement adds new rows to a table? (one word)', 'INSERT', 'INSERT'),
        sa('Which statement removes rows from a table? (one word)', 'DELETE', 'DELETE'),
        mc('What happens to an UPDATE with no WHERE clause?', 'it changes every row', ['it changes nothing', 'it fails always', 'it changes one row'], 'WHERE limits the rows affected', 'application'),
        mc('What is a safe habit before running a DELETE?', 'run a SELECT with the same WHERE first', ['run it on production directly', 'remove the WHERE', 'turn off backups'], 'preview what will be affected', 'application'),
        mc('What does a UNIQUE constraint do?', 'refuses duplicate values in a column', ['sorts the column', 'adds an index only', 'hides the column'], 'constraints reject bad data', 'understanding'),
      ],
    },
    {
      slug: 'indexes-performance',
      title: 'Indexes and query performance',
      objective: 'Use indexes to speed up queries and know their cost.',
      exit: 'Decides which column to index and checks the plan with EXPLAIN.',
      minutes: 30,
      label: 'Indexes',
      explanation:
        'Without help a database may scan every row to answer a query. An index is a separate sorted structure on one or more columns, usually a B-tree, that lets the database jump to matching rows quickly, like the index of a book. Index columns that appear often in WHERE, JOIN and ORDER BY clauses. Indexes are not free: they take space and make every insert and update slower because they must be maintained. EXPLAIN shows the plan the database chose so you can see whether it uses an index or scans the whole table. Measure before and after.',
      example:
        'Searching orders by customer_id on a table of ten million rows is slow without an index. After CREATE INDEX on customer_id, EXPLAIN shows an index lookup and the query takes milliseconds.',
      hint: 'Index what you search, join and sort by; check with EXPLAIN.',
      points: ['an index avoids scanning every row', 'index columns used in WHERE and JOIN', 'indexes slow writes and use space', 'EXPLAIN shows the plan'],
      questions: [
        sa('Which command shows the plan the database uses for a query? (one word)', 'EXPLAIN', 'EXPLAIN'),
        sa('What structure lets a database find rows quickly without scanning the whole table? (one word)', 'index', 'an index'),
        mc('What is a cost of adding an index?', 'inserts and updates become slower', ['reads become slower', 'the table disappears', 'SQL stops working'], 'indexes must be maintained on write', 'understanding'),
        mc('Which column is a good index candidate?', 'one used often in WHERE and JOIN', ['one never queried', 'one holding random notes', 'every column always'], 'index what you search by', 'application'),
        mc('How do you confirm an index helped?', 'compare the plan and the timing before and after', ['assume it did', 'count the columns', 'restart the server'], 'measure the change', 'application'),
      ],
    },
    {
      slug: 'transactions',
      title: 'Transactions and integrity',
      objective: 'Keep related changes consistent with transactions and ACID.',
      exit: 'Wraps a transfer in a transaction and explains what ACID guarantees.',
      minutes: 30,
      label: 'Transactions',
      explanation:
        'A transaction groups several changes into one unit that either happens completely or not at all. ACID names its guarantees. Atomicity means all or nothing. Consistency means the data satisfies all its rules before and after. Isolation means concurrent transactions do not see each other half-finished work. Durability means a committed change survives a crash. You start with BEGIN, finish with COMMIT, or undo everything with ROLLBACK. Transferring money is the classic case: subtracting from one account and adding to another must happen together, or money vanishes.',
      example:
        'BEGIN; UPDATE accounts SET balance = balance - 50 WHERE id = 1; UPDATE accounts SET balance = balance + 50 WHERE id = 2; COMMIT. If the second update fails, ROLLBACK restores both accounts.',
      hint: 'Related changes belong in one transaction.',
      points: ['a transaction is all or nothing', 'ACID: atomic, consistent, isolated, durable', 'BEGIN, COMMIT, ROLLBACK', 'transfers need a transaction'],
      questions: [
        sa('Which command makes the changes of a transaction permanent? (one word)', 'COMMIT', 'COMMIT'),
        sa('Which command undoes all changes of a transaction? (one word)', 'ROLLBACK', 'ROLLBACK'),
        mc('What does atomicity mean?', 'all changes happen or none do', ['changes happen slowly', 'only one user at a time', 'data is encrypted'], 'transactions are indivisible', 'understanding'),
        mc('What does durability guarantee?', 'committed changes survive a crash', ['queries are fast', 'tables never grow', 'no one can read data'], 'committed data is persisted', 'understanding'),
        mc('Why wrap a money transfer in a transaction?', 'so both updates succeed or neither does', ['to hide the amounts', 'to make it faster', 'to avoid SQL'], 'otherwise money could vanish', 'application'),
      ],
    },
  ],
});
