import { defineCourse, mc, sa } from '../authoring.js';

/** Programming and algorithms: the language-independent ideas behind every program. */
export const programmingAndAlgorithmsCourse = defineCourse({
  domain: 'programming-and-algorithms',
  title: 'Programming and algorithms: thinking in steps',
  units: [
    {
      slug: 'computational-thinking',
      title: 'Computational thinking',
      objective: 'Break a problem into steps a computer could follow.',
      exit: 'Decomposes a problem and writes the steps as an algorithm.',
      minutes: 20,
      label: 'Computational thinking',
      explanation:
        'A computer does exactly what it is told, so a problem must be turned into precise steps first. Computational thinking has four habits. Decomposition splits a big problem into smaller ones. Pattern recognition notices what repeats. Abstraction ignores detail that does not matter. Algorithm design writes the steps in order. An algorithm is a finite list of unambiguous steps that solves a problem and ends. Writing the steps in plain language or pseudocode before coding helps you find mistakes while they are cheap to fix.',
      example:
        'To find the tallest student in a list: take the first height as the best so far, look at each other height, replace the best when you see a taller one, and report the best at the end.',
      hint: 'Write the steps in plain words before any code.',
      points: ['decomposition, patterns, abstraction, algorithms', 'an algorithm is finite and unambiguous', 'pseudocode before code', 'precise steps beat clever tricks'],
      questions: [
        sa('What is a finite list of unambiguous steps that solves a problem? (one word)', 'algorithm', 'an algorithm'),
        sa('What do you call splitting a big problem into smaller ones? (one word)', 'decomposition', 'decomposition'),
        mc('What does abstraction mean in problem solving?', 'ignoring detail that does not matter', ['adding every detail', 'copying code', 'making the problem harder'], 'abstraction keeps what is essential', 'understanding'),
        mc('Why write pseudocode first?', 'to find mistakes before coding', ['because computers read it', 'to make programs faster', 'it replaces testing'], 'planning is cheaper than debugging', 'understanding'),
        mc('Which is a valid algorithm property?', 'it ends after a finite number of steps', ['it may loop forever by design', 'its steps can be vague', 'it needs no input or output ever'], 'algorithms must terminate', 'application'),
      ],
    },
    {
      slug: 'variables-types',
      title: 'Variables, types and expressions',
      objective: 'Store and combine values using variables and data types.',
      exit: 'Chooses a suitable type for a value and predicts the result of an expression.',
      minutes: 25,
      label: 'Variables and types',
      explanation:
        'A variable is a named place that holds a value. Every value has a type, which decides what you can do with it. Common types are integers for whole numbers, floating-point numbers for decimals, strings for text, and booleans for true or false. An expression combines values and operators to produce a new value. Types matter: adding two numbers adds them, but adding two strings joins them. Floating-point numbers are stored approximately, so comparing decimals for exact equality can surprise you. Choose clear variable names that say what the value means.',
      example:
        'age = 30 holds an integer, name = "Sara" holds a string, and is_member = true holds a boolean. The expression age + 1 gives 31, while name + "!" gives "Sara!".',
      hint: 'The type decides what operations mean.',
      points: ['a variable names a stored value', 'integer, float, string, boolean', 'expressions produce values', 'floats are approximate'],
      questions: [
        sa('Which data type holds only true or false? (one word)', 'boolean', 'a boolean'),
        sa('Which data type holds text? (one word)', 'string', 'a string'),
        mc('What does a variable do?', 'names a stored value', ['runs a loop', 'prints a page', 'ends a program'], 'variables hold values', 'understanding'),
        mc('What is the result of joining the strings "ab" and "cd" with the plus operator in most languages?', 'abcd', ['ab cd', '6', 'an error always'], 'plus joins strings', 'application'),
        mc('Why is comparing decimal numbers for exact equality risky?', 'they are stored approximately', ['they are always integers', 'they cannot be compared', 'they are strings'], 'floating-point rounding', 'understanding'),
      ],
    },
    {
      slug: 'control-flow',
      title: 'Decisions and loops',
      objective: 'Control which steps run and how many times.',
      exit: 'Writes conditions and loops that handle the normal case and the edge cases.',
      minutes: 30,
      label: 'Control flow',
      explanation:
        'Programs are more than a straight list of steps. A conditional runs a block only when a condition is true, with else for the other case. A loop repeats a block. A for loop is used when you know how many times or you walk through a collection. A while loop repeats as long as a condition stays true, and it must change something so the condition eventually becomes false, or it never stops. Off-by-one mistakes are common: check the first item, the last item and an empty collection every time you write a loop.',
      example:
        'To sum the numbers in a list: set total to 0, then for each number add it to total. For an empty list the loop does not run and total stays 0, which is the correct answer.',
      hint: 'Test the empty case, the first item and the last item.',
      points: ['if and else choose between blocks', 'for walks a collection', 'while needs a condition that can become false', 'watch off-by-one errors'],
      questions: [
        sa('Which kind of loop repeats while a condition stays true? (one word)', 'while', 'a while loop'),
        sa('Which keyword runs a block only when a condition is true? (one word)', 'if', 'an if statement'),
        mc('What happens to a while loop whose condition never becomes false?', 'it runs forever', ['it runs once', 'it is skipped', 'it ends with a bonus'], 'infinite loop', 'understanding'),
        mc('Which cases should you test for any loop?', 'empty, first item and last item', ['only the middle', 'only large inputs', 'no test is needed'], 'boundaries hide off-by-one errors', 'application'),
        mc('You know you must visit every item of a list. Which loop fits best?', 'a for loop over the list', ['a loop with no end', 'a recursive print', 'no loop'], 'for walks a collection', 'application'),
      ],
    },
    {
      slug: 'functions',
      title: 'Functions and decomposition',
      objective: 'Package behaviour into reusable, well-named functions.',
      exit: 'Splits a script into small functions with clear inputs and outputs.',
      minutes: 30,
      label: 'Functions',
      explanation:
        'A function is a named block of code that takes inputs called parameters and may return a result. Functions remove repetition, give names to ideas and let you test one piece at a time. A good function does one thing, has a name that says what it does, and depends only on its parameters rather than hidden global values. A pure function always returns the same output for the same input and changes nothing else, which makes it easy to test. Variables created inside a function are local and disappear when it ends.',
      example:
        'Instead of repeating the tax calculation in five places, write calculate_tax(amount, rate) once and call it everywhere. If the rule changes you fix one function.',
      hint: 'One function, one job, one clear name.',
      points: ['parameters in, return value out', 'one job per function', 'pure functions are easy to test', 'local variables stay inside'],
      questions: [
        sa('What are the inputs of a function called? (one word)', 'parameters', 'parameters'),
        sa('Which keyword sends a result back from a function in most languages? (one word)', 'return', 'return'),
        mc('What is a pure function?', 'same input always gives the same output with no side effects', ['a function with no name', 'a function that prints', 'a function that uses global state'], 'purity makes testing simple', 'understanding'),
        mc('Why split a long script into functions?', 'to reuse and test small pieces', ['to make it longer', 'to hide bugs', 'to avoid naming things'], 'small units are easier to understand', 'understanding'),
        mc('A variable is created inside a function. Where can you use it?', 'only inside that function', ['everywhere in the program', 'in every file', 'after the program ends'], 'local scope', 'application'),
      ],
    },
    {
      slug: 'data-structures',
      title: 'Core data structures',
      objective: 'Pick the right structure for storing and finding data.',
      exit: 'Chooses between a list, a dictionary and a set for a given need.',
      minutes: 35,
      label: 'Data structures',
      explanation:
        'A data structure organises values so that certain operations are fast. An array or list keeps items in order and reads any position by index. A dictionary, also called a hash map, stores key and value pairs and finds a value by its key in roughly constant time. A set stores unique items and answers membership questions quickly. A stack is last in, first out, like a pile of plates; a queue is first in, first out, like a line of people. Choosing the structure that matches how you will read the data often matters more than any clever code.',
      example:
        'To count how many times each word appears, use a dictionary from word to count. To remove duplicate emails, put them in a set. To process tasks in arrival order, use a queue.',
      hint: 'Ask first: how will I look the data up?',
      points: ['list: ordered, by index', 'dictionary: lookup by key', 'set: unique items', 'stack is last in first out, queue is first in first out'],
      questions: [
        sa('Which structure stores key and value pairs? (one word)', 'dictionary', 'a dictionary or hash map'),
        sa('Which structure holds only unique items? (one word)', 'set', 'a set'),
        mc('A queue removes items in which order?', 'the oldest item leaves first', ['the newest item leaves first', 'a random item leaves', 'the largest item leaves'], 'queues are fair lines', 'understanding'),
        mc('You need to count word frequencies. Which structure fits best?', 'a dictionary from word to count', ['a single number', 'a stack', 'a queue only'], 'lookup by key', 'application'),
        mc('You need to remove duplicates from a list of emails. What helps most?', 'putting them in a set', ['sorting by length', 'using a queue', 'adding more loops'], 'sets keep unique items', 'application'),
      ],
    },
    {
      slug: 'searching-sorting',
      title: 'Searching and sorting',
      objective: 'Compare linear and binary search and understand why sorting helps.',
      exit: 'Explains when binary search applies and how many steps it saves.',
      minutes: 30,
      label: 'Searching and sorting',
      explanation:
        'Linear search checks items one by one until it finds the target, so in the worst case it looks at all n items. Binary search works only on sorted data: it compares the target with the middle item and discards half the remaining items each time, so it needs about log2 of n steps; a million items need about twenty. Sorting costs time up front, but a sorted collection makes repeated searches, merging and duplicate detection much faster. Built-in sort functions are well tested and fast, so use them rather than writing your own.',
      example:
        'Finding a name in a sorted phone book of one million entries takes about twenty comparisons with binary search, versus up to one million with a linear scan.',
      hint: 'Binary search needs sorted data.',
      points: ['linear search checks every item', 'binary search halves the range each step', 'binary search needs sorted data', 'use the built-in sort'],
      questions: [
        sa('Which search requires the data to be sorted? (one word)', 'binary', 'binary search'),
        sa('How many items does binary search discard at each step? (one word)', 'half', 'half of them'),
        mc('How many steps does linear search need in the worst case for n items?', 'n', ['one', 'log n', 'zero'], 'it may check every item', 'understanding'),
        mc('Roughly how many comparisons does binary search need for one million sorted items?', 'about twenty', ['about one million', 'exactly one', 'about one thousand'], 'log base two of a million is near twenty', 'application'),
        mc('When is sorting first worth its cost?', 'when you will search the data many times', ['when you search once', 'when the data is empty', 'never'], 'the cost is paid once and saved repeatedly', 'application'),
      ],
    },
    {
      slug: 'complexity',
      title: 'Complexity and Big O',
      objective: 'Describe how an algorithm slows down as its input grows.',
      exit: 'Classifies simple code as constant, linear, logarithmic or quadratic.',
      minutes: 35,
      label: 'Complexity',
      explanation:
        'Big O notation describes how running time grows with the input size n, ignoring constants. O(1) is constant: the time does not depend on n, such as reading a list item by index. O(log n) grows very slowly, as in binary search. O(n) grows in step with n, as in one loop over the data. O(n squared) appears with a loop inside a loop and becomes painful for large inputs. Big O describes the trend, not the exact seconds. Use it to compare designs before building them, and measure real programs before optimising because most code is not the bottleneck.',
      example:
        'Checking every pair of students for the same birthday uses two nested loops, which is O(n squared). Putting birthdays in a set and checking each one makes it O(n).',
      hint: 'Nested loops over the same data usually mean n squared.',
      points: ['Big O describes growth, not seconds', 'O(1), O(log n), O(n), O(n squared)', 'nested loops multiply', 'measure before optimising'],
      questions: [
        sa('What is the Big O of reading a list item by its index? (use O notation)', 'O(1)', 'constant time'),
        sa('What is the Big O of a single loop over n items? (use O notation)', 'O(n)', 'linear time'),
        mc('What does Big O describe?', 'how running time grows with input size', ['the exact seconds a program takes', 'the number of lines of code', 'memory brand'], 'it is about growth', 'understanding'),
        mc('A loop inside another loop over the same data is usually', 'O(n squared)', ['O(1)', 'O(log n)', 'O(n) always'], 'nesting multiplies work', 'application'),
        mc('Before optimising a program you should first', 'measure where the time goes', ['rewrite everything', 'delete the tests', 'guess at the slow part'], 'most code is not the bottleneck', 'application'),
      ],
    },
  ],
});
