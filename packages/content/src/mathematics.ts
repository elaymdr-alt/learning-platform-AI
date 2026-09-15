import type { MasteryCriteria } from '@lpa/contracts';

import type { ContentPack } from './types.js';

/**
 * Mathematics foundations — an authored pack with a branching prerequisite
 * graph (probability depends on fractions, not on quadratics), so path
 * generation and prerequisite gating are exercised on more than a single chain.
 *
 * Numeric answers are authored as multiple choice on purpose: the deterministic
 * scorer compares token overlap, and a bare single digit carries no comparable
 * token. Options are authored presentation metadata, and `expected_answer` is
 * the exact text of the correct option, so selecting an option scores 1.
 */

// Same calibration as the python pack: four consistent evidence records reach
// ≈ 0.44 confidence under the default estimation parameters, so 0.5 would make
// the gate unreachable (see packages/content/src/python.ts).
const MASTERY: MasteryCriteria = {
  required_aspects: ['knowledge', 'application'],
  mastery_threshold: 0.7,
  min_evidence_count: 4,
  min_confidence: 0.4,
  allow_assessment_gate: true,
};

export const mathematicsPack: ContentPack = {
  pack_id: 'mathematics-foundations',
  domain_slug: 'mathematics-and-statistics',
  title: 'Mathematics foundations',
  language: 'en',
  source: {
    source_id: 'src_mathematics-foundations',
    title: 'Mathematics foundations (authored course)',
    uri: 'internal://content/mathematics-foundations',
    version_label: '1.0.0',
    license: 'internal',
  },
  units: [
    {
      unit_id: 'unt_math-fractions',
      title: 'Fractions and ratios',
      objective: 'Simplify and compare fractions, and convert between fraction and decimal form.',
      skill_ids: ['skl_math-fractions'],
      prerequisite_unit_ids: [],
      difficulty: 'introductory',
      target_capability: 0.8,
      estimated_minutes: 25,
      exit_criteria: 'Simplifies and compares fractions correctly at mastery 0.7.',
      mastery_criteria: MASTERY,
      expected_evidence: ['activity_completion'],
      suggested_activity_types: ['explain', 'guided_practice', 'independent_practice'],
    },
    {
      unit_id: 'unt_math-linear-equations',
      title: 'Linear equations',
      objective: 'Solve a linear equation in one unknown by inverse operations.',
      skill_ids: ['skl_math-linear-equations'],
      prerequisite_unit_ids: ['unt_math-fractions'],
      difficulty: 'intermediate',
      target_capability: 0.85,
      estimated_minutes: 35,
      exit_criteria: 'Isolates the unknown correctly, including with brackets.',
      mastery_criteria: MASTERY,
      expected_evidence: ['activity_completion', 'problem_solving'],
      suggested_activity_types: ['worked_example', 'guided_practice', 'problem_solving'],
    },
    {
      unit_id: 'unt_math-systems',
      title: 'Systems of two equations',
      objective: 'Solve two linear equations in two unknowns by elimination.',
      skill_ids: ['skl_math-systems'],
      prerequisite_unit_ids: ['unt_math-linear-equations'],
      difficulty: 'intermediate',
      target_capability: 0.85,
      estimated_minutes: 40,
      exit_criteria: 'Eliminates one unknown and verifies the pair against both equations.',
      mastery_criteria: MASTERY,
      expected_evidence: ['activity_completion'],
      suggested_activity_types: ['worked_example', 'independent_practice', 'problem_solving'],
    },
    {
      unit_id: 'unt_math-quadratics',
      title: 'Quadratics and factoring',
      objective: 'Factor a simple quadratic and decide how many real solutions it has.',
      skill_ids: ['skl_math-quadratics'],
      prerequisite_unit_ids: ['unt_math-systems'],
      difficulty: 'advanced',
      target_capability: 0.85,
      estimated_minutes: 45,
      exit_criteria: 'Factors correctly and reasons about the number of real solutions.',
      mastery_criteria: MASTERY,
      expected_evidence: ['activity_completion', 'repeated_mistake'],
      suggested_activity_types: ['explain', 'worked_example', 'independent_practice'],
    },
    {
      unit_id: 'unt_math-probability',
      title: 'Basic probability',
      objective: 'Compute the probability of a simple event from equally likely outcomes.',
      skill_ids: ['skl_math-probability'],
      prerequisite_unit_ids: ['unt_math-fractions'],
      difficulty: 'intermediate',
      target_capability: 0.8,
      estimated_minutes: 30,
      exit_criteria: 'Counts favourable and total outcomes and writes the ratio in lowest terms.',
      mastery_criteria: MASTERY,
      expected_evidence: ['activity_completion'],
      suggested_activity_types: ['explain', 'guided_practice', 'review'],
    },
  ],
  skills: [
    {
      skill_id: 'skl_math-fractions',
      label: 'Fractions and ratios',
      capability_aspects: ['knowledge', 'conceptual_understanding'],
      explanation:
        'A fraction a/b means a copies of 1/b. Two fractions are equal when the same number multiplies the numerator and the denominator, so dividing both by their greatest common factor simplifies without changing the value. To compare fractions, give them a common denominator, or convert both to decimals.',
      worked_example:
        'Simplify 6/8:\n' +
        '  greatest common factor of 6 and 8 is 2\n' +
        '  6 / 2 over 8 / 2  ->  3/4\n' +
        '\n' +
        'Convert 3/5 to a decimal:\n' +
        '  3 divided by 5  ->  0.6',
      misconception_hint:
        'Simplify by dividing the numerator and the denominator by the same factor; subtracting from both changes the value.',
      key_points: [
        'a/b means a copies of 1/b',
        'dividing top and bottom by the same factor keeps the value',
        'compare fractions with a common denominator',
      ],
      questions: [
        {
          question_id: 'qst_math-fractions-simplify',
          version_id: 'qvr_math-fractions-simplify-1',
          prompt: 'Simplify 6/8.',
          expected_answer: '3/4',
          rubric: ['divide numerator and denominator by their greatest common factor'],
          difficulty: 0.2,
          format: 'multiple_choice',
          capability_level: 'memorization',
          options: ['3/4', '2/3', '4/6', '6/8'],
        },
        {
          question_id: 'qst_math-fractions-decimal-match',
          version_id: 'qvr_math-fractions-decimal-match-1',
          prompt: 'Which fraction has the value 0.6?',
          expected_answer: '3/5',
          rubric: ['3 divided by 5 equals 0.6'],
          difficulty: 0.3,
          format: 'multiple_choice',
          capability_level: 'understanding',
          options: ['3/5', '2/3', '5/8', '7/12'],
        },
        {
          question_id: 'qst_math-fractions-compare',
          version_id: 'qvr_math-fractions-compare-1',
          prompt: 'Which fraction is larger, 3/5 or 2/5, and why?',
          expected_answer: '3/5 larger',
          rubric: ['the denominators are equal', 'the larger numerator is the larger fraction'],
          difficulty: 0.35,
          format: 'free_response',
          capability_level: 'understanding',
        },
      ],
    },
    {
      skill_id: 'skl_math-linear-equations',
      label: 'Linear equations',
      capability_aspects: ['application', 'problem_solving'],
      explanation:
        'Solving an equation means undoing the operations around the unknown, applying the same operation to both sides. Undo addition with subtraction, multiplication with division, and remove brackets first by distributing the factor. The solution is correct exactly when substituting it back makes both sides equal.',
      worked_example:
        'Solve 2x + 6 = 14:\n' +
        '  2x = 14 - 6   ->  2x = 8\n' +
        '  x = 8 / 2     ->  x = 4\n' +
        '  check: 2(4) + 6 = 14  (true)\n' +
        '\n' +
        'Solve 3(x - 2) = 9:\n' +
        '  3x - 6 = 9    ->  3x = 15\n' +
        '  x = 5',
      misconception_hint:
        'Undo the operation that is furthest from the unknown first, then divide by its factor; always check by substitution.',
      key_points: [
        'the same operation applies to both sides',
        'distribute before isolating',
        'substitute back to check',
      ],
      questions: [
        {
          question_id: 'qst_math-linear-equations-two-step',
          version_id: 'qvr_math-linear-equations-two-step-1',
          prompt: 'Solve 2x + 6 = 14 for x.',
          expected_answer: '4',
          rubric: ['subtract 6 from both sides', 'divide both sides by 2'],
          difficulty: 0.3,
          format: 'multiple_choice',
          capability_level: 'application',
          options: ['4', '6', '8', '10'],
        },
        {
          question_id: 'qst_math-linear-equations-brackets',
          version_id: 'qvr_math-linear-equations-brackets-1',
          prompt: 'Solve 3(x - 2) = 9 for x.',
          expected_answer: '5',
          rubric: ['distribute the 3 before isolating x', 'the resulting equation is 3x = 15'],
          difficulty: 0.45,
          format: 'multiple_choice',
          capability_level: 'problem_solving',
          options: ['5', '7', '3', '9'],
        },
        {
          question_id: 'qst_math-linear-equations-negative',
          version_id: 'qvr_math-linear-equations-negative-1',
          prompt: 'Solve 5 - 2x = 1 for x.',
          expected_answer: '2',
          rubric: ['move the term with x keeping the sign', 'divide by the negative coefficient'],
          difficulty: 0.5,
          format: 'multiple_choice',
          capability_level: 'problem_solving',
          options: ['2', '3', '1', '0'],
        },
      ],
    },
    {
      skill_id: 'skl_math-systems',
      label: 'Systems of two equations',
      capability_aspects: ['problem_solving', 'application'],
      explanation:
        'A system of two linear equations describes two conditions that must hold at once. Adding or subtracting the equations eliminates whichever unknown has opposite coefficients, leaving one equation in one unknown. Substituting that value into either original equation gives the other unknown, and the pair must satisfy both equations.',
      worked_example:
        'x + y = 10\n' +
        'x - y = 2\n' +
        '\n' +
        'Add them:  2x = 12   ->  x = 6\n' +
        'Then:      6 + y = 10 -> y = 4\n' +
        'Check both: 6 + 4 = 10 and 6 - 4 = 2  (true)',
      misconception_hint:
        'Eliminate by combining the whole equations: adding them cancels the unknown whose coefficients are opposite.',
      key_points: ['combining equations cancels an unknown', 'substitute back', 'verify against both equations'],
      questions: [
        {
          question_id: 'qst_math-systems-eliminate',
          version_id: 'qvr_math-systems-eliminate-1',
          prompt: 'For `x + y = 10` and `x - y = 2`, solve the system.',
          expected_answer: 'x 6 y 4',
          rubric: ['adding the equations gives 2x = 12', 'the pair satisfies both equations'],
          difficulty: 0.5,
          format: 'multiple_choice',
          capability_level: 'application',
          options: ['x 6 y 4', 'x 4 y 6', 'x 8 y 2', 'x 5 y 5'],
        },
        {
          question_id: 'qst_math-systems-sum-step',
          version_id: 'qvr_math-systems-sum-step-1',
          prompt: 'Adding `x + y = 10` and `x - y = 2` eliminates y. What is the result for 2x?',
          expected_answer: '12',
          rubric: ['the y terms cancel', '10 plus 2 equals 12'],
          difficulty: 0.4,
          format: 'multiple_choice',
          capability_level: 'understanding',
          options: ['12', '8', '10', '6'],
        },
        {
          question_id: 'qst_math-systems-no-solution',
          version_id: 'qvr_math-systems-no-solution-1',
          prompt: 'Two lines with the same slope and different intercepts meet how many times?',
          expected_answer: 'never',
          rubric: ['parallel lines do not intersect', 'the system has no solution'],
          difficulty: 0.55,
          format: 'multiple_choice',
          capability_level: 'understanding',
          options: ['never', 'once', 'twice', 'always'],
        },
      ],
    },
    {
      skill_id: 'skl_math-quadratics',
      label: 'Quadratics and factoring',
      capability_aspects: ['problem_solving', 'conceptual_understanding'],
      explanation:
        'A quadratic has the form ax^2 + bx + c. In factored form (x + p)(x + q) the two numbers multiply to c and add to b, which is why factoring starts by listing factor pairs of c. The number of real solutions follows from the sign of the discriminant b^2 - 4ac: positive gives two, zero gives one and negative gives none.',
      worked_example:
        'Factor x^2 - 7x + 12:\n' +
        '  pairs multiplying to 12: (1,12) (2,6) (3,4)\n' +
        '  pair adding to -7: -3 and -4\n' +
        '  -> (x - 3)(x - 4)\n' +
        '\n' +
        'x^2 + 1 = 0:\n' +
        '  discriminant = 0 - 4 = -4 < 0  ->  no real solutions',
      misconception_hint:
        'Look for two numbers that multiply to the constant term and add to the coefficient of x; check the signs against the middle term.',
      key_points: [
        'find p and q with product c and sum b',
        'the discriminant sign gives the number of real roots',
        'always expand back to check',
      ],
      questions: [
        {
          question_id: 'qst_math-quadratics-factor',
          version_id: 'qvr_math-quadratics-factor-1',
          prompt: 'Factor x^2 - 7x + 12.',
          expected_answer: '(x - 3)(x - 4)',
          rubric: ['the constants multiply to 12', 'the constants add to 7'],
          difficulty: 0.55,
          format: 'multiple_choice',
          capability_level: 'application',
          options: ['(x - 3)(x - 4)', '(x - 2)(x - 6)', '(x - 1)(x - 12)', '(x - 5)(x - 2)'],
        },
        {
          question_id: 'qst_math-quadratics-real-solutions',
          version_id: 'qvr_math-quadratics-real-solutions-1',
          prompt: 'How many real solutions does x^2 + 1 = 0 have?',
          expected_answer: 'none',
          rubric: ['the discriminant is negative', 'no real number squares to a negative value'],
          difficulty: 0.6,
          format: 'multiple_choice',
          capability_level: 'problem_solving',
          options: ['none', 'one', 'two', 'infinitely many'],
        },
        {
          question_id: 'qst_math-quadratics-discriminant',
          version_id: 'qvr_math-quadratics-discriminant-1',
          prompt: 'x^2 - 6x + 9 = 0. How many real solutions does it have, and why?',
          expected_answer: 'one repeated root',
          rubric: ['the discriminant is zero', 'the quadratic is a perfect square'],
          difficulty: 0.65,
          format: 'free_response',
          capability_level: 'problem_solving',
        },
      ],
    },
    {
      skill_id: 'skl_math-probability',
      label: 'Basic probability',
      capability_aspects: ['knowledge', 'application'],
      explanation:
        'When every outcome is equally likely, the probability of an event is the number of favourable outcomes divided by the total number of outcomes. A probability always lies between 0 and 1, the probabilities of all outcomes sum to 1, and the ratio should be written in lowest terms.',
      worked_example:
        'A fair six-sided die is rolled once.\n' +
        '  favourable outcomes for a 4: one\n' +
        '  total outcomes: six\n' +
        '  probability = 1/6\n' +
        '\n' +
        'Two fair coins are tossed.\n' +
        '  exactly one head: HT and TH  ->  2 of 4\n' +
        '  probability = 2/4 = 1/2',
      misconception_hint:
        'Count the outcomes you want and all the outcomes that are possible, then reduce the fraction.',
      key_points: [
        'probability = favourable over total',
        'values lie between 0 and 1',
        'reduce the fraction',
      ],
      questions: [
        {
          question_id: 'qst_math-probability-single-die',
          version_id: 'qvr_math-probability-single-die-1',
          prompt: 'A fair six-sided die is rolled once. What is the probability of rolling a 4?',
          expected_answer: '1/6',
          rubric: ['one favourable outcome', 'six equally likely outcomes'],
          difficulty: 0.3,
          format: 'multiple_choice',
          capability_level: 'application',
          options: ['1/6', '1/4', '1/3', '4/6'],
        },
        {
          question_id: 'qst_math-probability-two-coins',
          version_id: 'qvr_math-probability-two-coins-1',
          prompt: 'Two fair coins are tossed. What is the probability of exactly one head?',
          expected_answer: '1/2',
          rubric: ['two of the four outcomes have exactly one head', 'two out of four reduces to one half'],
          difficulty: 0.5,
          format: 'multiple_choice',
          capability_level: 'problem_solving',
          options: ['1/2', '1/4', '3/4', '2/3'],
        },
        {
          question_id: 'qst_math-probability-complement',
          version_id: 'qvr_math-probability-complement-1',
          prompt: 'The probability of rain tomorrow is 0.3. What is the probability that it does not rain?',
          expected_answer: '0.7',
          rubric: ['the two probabilities sum to 1', '1 minus 0.3 equals 0.7'],
          difficulty: 0.35,
          format: 'short_answer',
          capability_level: 'understanding',
        },
      ],
    },
  ],
};
