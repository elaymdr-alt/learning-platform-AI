import type { MasteryCriteria } from '@lpa/contracts';

import { pythonExtension } from './courses/python-extension.js';
import type { ContentPack } from './types.js';

/**
 * Python foundations — an authored, self-contained pack.
 *
 * Six units in a hard prerequisite chain. Each skill carries taught material
 * (`explain`, `worked_example`) and validated questions, so every activity type
 * the decision engine can select has something real behind it.
 *
 * Expected answers are written to survive the deterministic tokeniser: each one
 * contains at least one token of two or more characters, because single-character
 * tokens are dropped (see `@lpa/shared-kernel/text.ts`).
 */

// Calibrated against the default estimation parameters: with
// `confidenceHalfSaturation = 4`, confidence after four consistent evidence
// records is ≈ 0.44, so a 0.5 floor would be unreachable and the unit gate could
// never pass. Four items at a 0.4 confidence floor is reachable and still
// evidence-backed (phase 11 owns recalibration).
const MASTERY: MasteryCriteria = {
  required_aspects: ['knowledge', 'practical_skill'],
  mastery_threshold: 0.7,
  min_evidence_count: 4,
  min_confidence: 0.4,
  allow_assessment_gate: true,
};

const pythonCore: ContentPack = {
  pack_id: 'python-foundations',
  domain_slug: 'python',
  title: 'Python foundations',
  language: 'en',
  source: {
    source_id: 'src_python-foundations',
    title: 'Python foundations (authored course)',
    uri: 'internal://content/python-foundations',
    version_label: '1.0.0',
    license: 'internal',
  },
  units: [
    {
      unit_id: 'unt_py-values',
      title: 'Values, types and expressions',
      objective: 'Read a Python expression and predict its value and type.',
      skill_ids: ['skl_py-values'],
      prerequisite_unit_ids: [],
      difficulty: 'introductory',
      target_capability: 0.8,
      estimated_minutes: 20,
      exit_criteria: 'Predicts the value and type of arithmetic and string expressions at mastery 0.7.',
      mastery_criteria: MASTERY,
      expected_evidence: ['activity_completion', 'assessment_result'],
      suggested_activity_types: ['explain', 'guided_practice', 'assessment'],
    },
    {
      unit_id: 'unt_py-variables',
      title: 'Variables and assignment',
      objective: 'Store, read and update values in named variables.',
      skill_ids: ['skl_py-variables'],
      prerequisite_unit_ids: ['unt_py-values'],
      difficulty: 'introductory',
      target_capability: 0.8,
      estimated_minutes: 25,
      exit_criteria: 'Writes and updates assignments correctly without stray output.',
      mastery_criteria: MASTERY,
      expected_evidence: ['activity_completion'],
      suggested_activity_types: ['worked_example', 'guided_practice', 'independent_practice'],
    },
    {
      unit_id: 'unt_py-conditionals',
      title: 'Conditionals and comparison',
      objective: 'Choose between branches using comparison expressions.',
      skill_ids: ['skl_py-conditionals'],
      prerequisite_unit_ids: ['unt_py-variables'],
      difficulty: 'introductory',
      target_capability: 0.8,
      estimated_minutes: 30,
      exit_criteria: 'Selects if/elif/else correctly and distinguishes = from ==.',
      mastery_criteria: MASTERY,
      expected_evidence: ['activity_completion', 'problem_solving'],
      suggested_activity_types: ['explain', 'guided_practice', 'problem_solving'],
    },
    {
      unit_id: 'unt_py-loops',
      title: 'Loops and iteration',
      objective: 'Repeat work a known number of times and stop deliberately.',
      skill_ids: ['skl_py-loops'],
      prerequisite_unit_ids: ['unt_py-conditionals'],
      difficulty: 'intermediate',
      target_capability: 0.85,
      estimated_minutes: 35,
      exit_criteria: 'Counts iterations correctly and uses break to exit early.',
      mastery_criteria: MASTERY,
      expected_evidence: ['activity_completion', 'problem_solving'],
      suggested_activity_types: ['worked_example', 'independent_practice', 'problem_solving'],
    },
    {
      unit_id: 'unt_py-functions',
      title: 'Functions and parameters',
      objective: 'Package behaviour into a function that returns a value.',
      skill_ids: ['skl_py-functions'],
      prerequisite_unit_ids: ['unt_py-loops'],
      difficulty: 'intermediate',
      target_capability: 0.85,
      estimated_minutes: 40,
      exit_criteria: 'Defines functions whose return value matches their stated purpose.',
      mastery_criteria: MASTERY,
      expected_evidence: ['activity_completion'],
      suggested_activity_types: ['explain', 'guided_practice', 'independent_practice'],
    },
    {
      unit_id: 'unt_py-errors',
      title: 'Reading errors and debugging',
      objective: 'Turn a traceback into a specific correction.',
      skill_ids: ['skl_py-errors'],
      prerequisite_unit_ids: ['unt_py-functions'],
      difficulty: 'advanced',
      target_capability: 0.85,
      estimated_minutes: 35,
      exit_criteria: 'Names the defect behind a common traceback without guessing.',
      mastery_criteria: MASTERY,
      expected_evidence: ['repeated_mistake', 'practical_task'],
      suggested_activity_types: ['debugging', 'worked_example', 'review'],
    },
  ],
  skills: [
    {
      skill_id: 'skl_py-values',
      label: 'Values and types',
      capability_aspects: ['knowledge', 'conceptual_understanding'],
      explanation:
        'Every Python value has a type. Whole numbers are int, decimal numbers are float, text in quotes is str, and True/False are bool. An expression combines values with operators, and the types decide what the operator means: + adds numbers but joins text, and / always produces a float while // keeps only the whole-number part.',
      worked_example:
        "type(7)      -> <class 'int'>\n" +
        "type(7 / 2)  -> <class 'float'>    # 3.5\n" +
        'type(7 // 2) -> <class \'int\'>      # 3\n' +
        "3 + 4        -> 7                  # numbers add\n" +
        "'3' + '4'    -> '34'               # text joins\n" +
        "'3' * 3      -> '333'              # repeat",
      misconception_hint:
        'Check the operand types before the operator: a quoted number is text, so + joins it instead of adding it.',
      key_points: [
        'int, float, str and bool are the four types met first',
        'quoting turns a number into text',
        '/ returns a float, // returns the whole-number part',
        'type(value) reports the type',
      ],
      questions: [
        {
          question_id: 'qst_py-values-type-of-division',
          version_id: 'qvr_py-values-type-of-division-1',
          prompt: 'Which type does the expression `7 / 2` produce?',
          expected_answer: 'float',
          rubric: ['division with a single slash produces a float'],
          difficulty: 0.2,
          format: 'short_answer',
          capability_level: 'memorization',
        },
        {
          question_id: 'qst_py-values-name-type-function',
          version_id: 'qvr_py-values-name-type-function-1',
          prompt: 'Name the built-in function that reports the type of a value.',
          expected_answer: 'type',
          rubric: ['type(value) returns the type of the value'],
          difficulty: 0.25,
          format: 'short_answer',
          capability_level: 'memorization',
        },
        {
          question_id: 'qst_py-values-string-plus',
          version_id: 'qvr_py-values-string-plus-1',
          prompt: "What is the value of `'3' + '4'`?",
          expected_answer: '34',
          rubric: ['quoted values are text so the operator joins them'],
          difficulty: 0.3,
          format: 'short_answer',
          capability_level: 'understanding',
        },
      ],
    },
    {
      skill_id: 'skl_py-variables',
      label: 'Variables and assignment',
      capability_aspects: ['knowledge', 'practical_skill'],
      explanation:
        'A variable is a name bound to a value. Assignment evaluates the right side first and binds the result to the name on the left, so `x = x + 1` is not a contradiction: it reads the old value, adds one and rebinds. Names are case sensitive and must start with a letter or underscore.',
      worked_example:
        'score = 10\n' +
        'score += 5      # same as score = score + 5\n' +
        'print(score)    # 15\n' +
        '\n' +
        'count = 3\n' +
        'count = count + 1   # reads 3, rebinds 4',
      misconception_hint:
        'Assignment is not a statement of equality: the right side is evaluated first, then the name is rebound to that result.',
      key_points: [
        'the right side is evaluated before the name is rebound',
        'x += 1 is shorthand for x = x + 1',
        'names are case sensitive',
      ],
      questions: [
        {
          question_id: 'qst_py-variables-assign-total',
          version_id: 'qvr_py-variables-assign-total-1',
          prompt: 'Write the assignment that stores the value 5 in a variable named `total`.',
          expected_answer: 'total 5',
          rubric: ['the name total is on the left of the equals sign', 'the value 5 is on the right'],
          difficulty: 0.25,
          format: 'code',
          capability_level: 'practical_ability',
        },
        {
          question_id: 'qst_py-variables-augmented',
          version_id: 'qvr_py-variables-augmented-1',
          prompt: 'After `score = 10` and `score += 5`, what value does `score` hold?',
          expected_answer: '15',
          rubric: ['augmented assignment adds to the existing value'],
          difficulty: 0.3,
          format: 'short_answer',
          capability_level: 'understanding',
        },
        {
          question_id: 'qst_py-variables-rebinding',
          version_id: 'qvr_py-variables-rebinding-1',
          prompt: '`x = 3` then `x = x + 1`. Explain why the second line is not an error.',
          expected_answer: 'reads old value rebinds',
          rubric: ['the right side is evaluated first', 'the name is rebound to the new value'],
          difficulty: 0.4,
          format: 'free_response',
          capability_level: 'understanding',
        },
      ],
    },
    {
      skill_id: 'skl_py-conditionals',
      label: 'Conditionals and comparison',
      capability_aspects: ['knowledge', 'problem_solving'],
      explanation:
        'An if statement runs a block only when its condition is true. Conditions are built with comparison operators: == for equality, != for difference, and <, <=, >, >= for order. elif tests a further condition and else catches everything left. The body is defined by indentation, and each header line ends with a colon.',
      worked_example:
        'temperature = 31\n' +
        'if temperature >= 30:\n' +
        "    advice = 'stay hydrated'\n" +
        'elif temperature >= 20:\n' +
        "    advice = 'pleasant'\n" +
        'else:\n' +
        "    advice = 'take a jacket'\n" +
        "print(advice)   # stay hydrated",
      misconception_hint:
        'A single = assigns and returns nothing; == compares two values. The traceback usually names the assignment directly.',
      key_points: [
        '== compares, = assigns',
        'each header line ends with a colon',
        'indentation defines the block',
        'else runs when nothing above was true',
      ],
      questions: [
        {
          question_id: 'qst_py-conditionals-else-keyword',
          version_id: 'qvr_py-conditionals-else-keyword-1',
          prompt: 'Which keyword starts the block that runs when the condition was false?',
          expected_answer: 'else',
          rubric: ['else catches every remaining case'],
          difficulty: 0.2,
          format: 'short_answer',
          capability_level: 'memorization',
        },
        {
          question_id: 'qst_py-conditionals-equality-vs-assignment',
          version_id: 'qvr_py-conditionals-equality-vs-assignment-1',
          prompt: 'What does `==` do, and how does it differ from `=`?',
          expected_answer: 'compares equality',
          rubric: ['== compares equality', '= assigns a value', 'comparing and assigning are different operations'],
          difficulty: 0.35,
          format: 'free_response',
          capability_level: 'understanding',
        },
        {
          question_id: 'qst_py-conditionals-branch-choice',
          version_id: 'qvr_py-conditionals-branch-choice-1',
          prompt:
            '`score = 72` and the branches test `>= 90`, then `>= 60`. Which block runs and what is `score` treated as?',
          expected_answer: 'second block',
          rubric: ['the first condition is false', 'the second condition is true'],
          difficulty: 0.45,
          format: 'free_response',
          capability_level: 'problem_solving',
        },
      ],
    },
    {
      skill_id: 'skl_py-loops',
      label: 'Loops and iteration',
      capability_aspects: ['practical_skill', 'problem_solving'],
      explanation:
        'A for loop repeats a block once per item produced by the iterable. `range(3)` produces 0, 1 and 2, so the body runs three times. A while loop repeats while its condition holds, which makes an exit condition the author\u2019s responsibility. `break` leaves the loop immediately and `continue` skips to the next iteration.',
      worked_example:
        'total = 0\n' +
        'for n in range(3):     # runs for n = 0, 1, 2\n' +
        '    total += n\n' +
        'print(total)           # 3\n' +
        '\n' +
        'for n in range(100):\n' +
        '    if n == 3:\n' +
        '        break          # leaves the loop at n = 3',
      misconception_hint:
        'Count the values range() produces, not the number it is given: range(3) yields three values starting at zero.',
      key_points: [
        'range(3) yields 0, 1, 2',
        'break exits, continue skips',
        'while needs an explicit exit condition',
      ],
      questions: [
        {
          question_id: 'qst_py-loops-range-count',
          version_id: 'qvr_py-loops-range-count-1',
          prompt: 'How many times does the body of `for i in range(3):` run?',
          expected_answer: '3 times',
          rubric: ['range(3) yields three values starting from zero'],
          difficulty: 0.3,
          format: 'short_answer',
          capability_level: 'understanding',
        },
        {
          question_id: 'qst_py-loops-break-keyword',
          version_id: 'qvr_py-loops-break-keyword-1',
          prompt: 'Which keyword stops a loop immediately?',
          expected_answer: 'break',
          rubric: ['break leaves the loop without finishing the remaining iterations'],
          difficulty: 0.25,
          format: 'short_answer',
          capability_level: 'memorization',
        },
        {
          question_id: 'qst_py-loops-accumulator',
          version_id: 'qvr_py-loops-accumulator-1',
          prompt: 'What does `total = 0; for n in range(3): total += n` leave in `total`?',
          expected_answer: '3',
          rubric: ['the loop adds 0, then 1, then 2'],
          difficulty: 0.45,
          format: 'short_answer',
          capability_level: 'application',
        },
      ],
    },
    {
      skill_id: 'skl_py-functions',
      label: 'Functions and parameters',
      capability_aspects: ['practical_skill', 'application'],
      explanation:
        'A function packages behaviour behind a name. `def` starts the definition, parameters name the inputs, and `return` hands a value back to the caller. A function without a return statement returns None, and arguments are passed by binding them to the parameter names.',
      worked_example:
        'def double(n):\n' +
        '    return n * 2\n' +
        '\n' +
        'print(double(4))    # 8\n' +
        '\n' +
        'def double_broken(n):\n' +
        '    n * 2            # computed, then discarded\n' +
        '\n' +
        'print(double_broken(4))   # None',
      misconception_hint:
        'Computing a value does not send it back to the caller: only return does, and a missing return yields None.',
      key_points: ['def starts a definition', 'return sends the value back', 'no return means None'],
      questions: [
        {
          question_id: 'qst_py-functions-def-keyword',
          version_id: 'qvr_py-functions-def-keyword-1',
          prompt: 'Which keyword begins a function definition?',
          expected_answer: 'def',
          rubric: ['def introduces the name and parameter list'],
          difficulty: 0.2,
          format: 'short_answer',
          capability_level: 'memorization',
        },
        {
          question_id: 'qst_py-functions-missing-return',
          version_id: 'qvr_py-functions-missing-return-1',
          prompt: 'A function computes `n * 2` but has no return statement. What does calling it give?',
          expected_answer: 'returns None',
          rubric: ['a function without return produces None', 'the computed value is discarded'],
          difficulty: 0.4,
          format: 'free_response',
          capability_level: 'application',
        },
        {
          question_id: 'qst_py-functions-parameter-binding',
          version_id: 'qvr_py-functions-parameter-binding-1',
          prompt: 'For `def greet(name): return name.upper()`, what does `greet("ada")` produce?',
          expected_answer: 'ADA',
          rubric: ['the argument is bound to the parameter name', 'upper produces capitals'],
          difficulty: 0.45,
          format: 'short_answer',
          capability_level: 'application',
        },
      ],
    },
    {
      skill_id: 'skl_py-errors',
      label: 'Reading errors and debugging',
      capability_aspects: ['debugging', 'application'],
      explanation:
        'A traceback reads bottom-up: the last line names the error type and message, and the lines above point at where it happened. NameError means a name was never bound, SyntaxError means the code could not be parsed, TypeError means values of the wrong type were combined, and UnboundLocalError usually means a local was read before assignment.',
      worked_example:
        "NameError: name 'totle' is not defined\n" +
        "    -> the variable is misspelled, or was never assigned\n" +
        '\n' +
        'SyntaxError: expected \':\'\n' +
        '    -> an if/for/def header line is missing its colon\n' +
        '\n' +
        'TypeError: can only concatenate str (not "int") to str\n' +
        '    -> a number is being joined to text; convert it first',
      misconception_hint:
        'Read the last line of the traceback first: it names the error, and the error type usually identifies the correction.',
      key_points: [
        'the last traceback line names the error',
        'NameError means an unbound name',
        'SyntaxError is a missing or malformed token',
        'TypeError means mismatched types',
      ],
      questions: [
        {
          question_id: 'qst_py-errors-name-error',
          version_id: 'qvr_py-errors-name-error-1',
          prompt: "A run fails with `NameError: name 'totle' is not defined`. What is the mistake?",
          expected_answer: 'misspelled variable',
          rubric: ['the name does not exist', 'the name is a misspelling'],
          difficulty: 0.5,
          format: 'debugging_scenario',
          capability_level: 'practical_ability',
        },
        {
          question_id: 'qst_py-errors-syntax-colon',
          version_id: 'qvr_py-errors-syntax-colon-1',
          prompt: '`for i in range(3)` followed by an indented body raises SyntaxError. What is missing?',
          expected_answer: 'colon',
          rubric: ['a header line must end with a colon'],
          difficulty: 0.45,
          format: 'debugging_scenario',
          capability_level: 'practical_ability',
        },
        {
          question_id: 'qst_py-errors-missing-return-debug',
          version_id: 'qvr_py-errors-missing-return-debug-1',
          prompt: '`def double(n): n * 2` and `print(double(4))` prints None. What is missing?',
          expected_answer: 'missing return',
          rubric: ['no value is sent back to the caller', 'the function needs a return statement'],
          difficulty: 0.55,
          format: 'debugging_scenario',
          capability_level: 'problem_solving',
        },
      ],
    },
  ],
};

/**
 * The foundations above plus eleven further units (collections through testing) from
 * `courses/python-extension.ts`, chained after `unt_py-errors`. The pack is labelled `model`
 * because both halves were written by an AI assistant; neither has had expert review.
 */
export const pythonPack: ContentPack = {
  ...pythonCore,
  origin: 'model',
  title: 'Python: from first steps to testing',
  units: [...pythonCore.units, ...pythonExtension.units],
  skills: [...pythonCore.skills, ...pythonExtension.skills],
};
