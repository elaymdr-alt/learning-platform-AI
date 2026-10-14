import { defineCourse, mc, sa } from '../authoring.js';

/** Business and entrepreneurship: how organisations create value and how ventures start. */
export const businessAndEntrepreneurshipCourse = defineCourse({
  domain: 'business-and-entrepreneurship',
  title: 'Business and entrepreneurship: creating and capturing value',
  units: [
    {
      slug: 'value-and-problems',
      title: 'Problems, customers and value',
      objective: 'Start from a real customer problem rather than from an idea.',
      exit: 'Describes a customer segment, their problem and the value of solving it.',
      minutes: 25,
      label: 'Problems and value',
      explanation:
        'Businesses exist to create value for customers in a way that also works for the business. The best starting point is a real problem that a specific group of people has and cares about, not a clever product. Define the customer segment narrowly: not everyone but, say, freelance designers who invoice clients. Describe the job they are trying to do, how they do it today and what is painful about it. A problem is worth solving when it is frequent, costly or frustrating and when people already try to fix it. Talk to potential customers early and listen for facts about their behaviour, not compliments about your idea. Your value proposition states in a sentence who it is for, the problem, and why your solution is better than the alternatives, including doing nothing.',
      example:
        'Instead of building an invoicing app because it seems useful, a founder interviews ten freelancers. Nine say chasing late payments is their biggest stress, so the value proposition targets getting paid on time.',
      hint: 'Find a painful problem for a specific group first.',
      points: ['start with a customer problem', 'define a narrow segment', 'understand current alternatives', 'value proposition in one sentence'],
      questions: [
        sa('What should a business start from: a real customer problem or a clever product? (two words)', 'customer problem', 'a real customer problem'),
        sa('What states who a product is for, the problem and why it is better than alternatives? (two words)', 'value proposition', 'a value proposition'),
        mc('Why define the customer segment narrowly?', 'you can understand and serve them well', ['to have fewer customers forever', 'to avoid research', 'to hide the product'], 'specific groups have specific problems', 'understanding'),
        mc('What should you listen for in a customer interview?', 'facts about their behaviour and pain', ['compliments about your idea', 'agreement only', 'silence'], 'avoid polite praise', 'application'),
        mc('What is always one of the alternatives to your solution?', 'doing nothing', ['a blank page', 'a closed office', 'a larger logo'], 'inertia is a competitor', 'understanding'),
      ],
    },
    {
      slug: 'business-model',
      title: 'Business models',
      objective: 'Explain how a venture earns money and delivers value.',
      exit: 'Fills in a business model canvas with revenue, costs, channels and partners.',
      minutes: 30,
      label: 'Business models',
      explanation:
        'A business model describes how an organisation creates, delivers and captures value. The business model canvas lays it out in nine blocks: customer segments, value propositions, channels, customer relationships, revenue streams, key resources, key activities, key partners and cost structure. Revenue can come from selling products, subscriptions, advertising, commissions, licensing or usage fees. Each model has different economics. Check that the model can work: customers must be willing to pay more than it costs you to serve them. Costs are fixed, which do not change with volume, or variable, which grow with each customer. The difference between price and variable cost is the contribution that pays for fixed costs. Test the riskiest assumptions in the model first, since a model is a set of hypotheses until customers confirm it.',
      example:
        'A language app charges a monthly subscription. Each user costs little to serve, so the contribution per user is high. The founders list their riskiest assumption: that users keep paying beyond the first month.',
      hint: 'Can revenue per customer exceed the cost to serve and win them?',
      points: ['nine blocks of the canvas', 'revenue stream types', 'fixed versus variable costs', 'test the riskiest assumption first'],
      questions: [
        sa('Which tool lays out a business on nine blocks including customer segments and revenue streams? (three words)', 'business model canvas', 'the business model canvas'),
        sa('What name is given to costs that do not change with volume, such as rent? (one word)', 'fixed', 'fixed costs'),
        mc('What is a subscription?', 'a regular payment for continued access', ['a one time purchase only', 'a free sample', 'a tax'], 'recurring revenue', 'understanding'),
        mc('What must be true for a model to work?', 'customers pay more than it costs to serve them', ['the logo is blue', 'the office is large', 'there are many slides'], 'positive unit economics', 'understanding'),
        mc('What should you test first in a model?', 'the riskiest assumption', ['the colours', 'the easiest assumption', 'nothing'], 'learn the most cheaply', 'application'),
      ],
    },
    {
      slug: 'validation-mvp',
      title: 'Validation and the minimum viable product',
      objective: 'Test an idea cheaply before investing heavily.',
      exit: 'Designs an experiment with a clear hypothesis, a minimum viable product and a success measure.',
      minutes: 30,
      label: 'Validation and MVP',
      explanation:
        'Most new ideas fail because nobody wants them enough, so learn this before building. Turn a belief into a testable hypothesis with a measurable success criterion, such as at least 20 of 100 visitors will join the waiting list. A minimum viable product is the smallest thing that lets you learn whether customers value the idea. It can be a landing page, a manual service done by hand or a prototype, and it is not a poor quality product. Run the experiment, measure behaviour, because what people do is more reliable than what they say, and then decide to persevere, change direction (pivot) or stop. Build, measure, learn in short cycles. Be careful to avoid vanity metrics, such as page views, that look good but do not show real demand. Paying customers are the strongest evidence.',
      example:
        'Before writing any software, a founder makes a one page site describing the service with a pre-order button. Thirty visitors pre-order, which meets the target, so she builds the first version.',
      hint: 'Cheapest test that shows real behaviour.',
      points: ['testable hypothesis with a measure', 'MVP is the smallest way to learn', 'behaviour beats opinions', 'persevere, pivot or stop'],
      questions: [
        sa('What is the smallest thing that lets you learn whether customers value an idea called? (three words)', 'minimum viable product', 'a minimum viable product'),
        sa('What is changing direction based on what you learned called? (one word)', 'pivot', 'a pivot'),
        mc('Which is stronger evidence of demand?', 'customers paying or pre-ordering', ['friends saying nice idea', 'page views', 'a long survey'], 'behaviour over words', 'application'),
        mc('What is a vanity metric?', 'a number that looks good but does not show real demand', ['revenue from sales', 'paying customers', 'retention'], 'be careful with them', 'understanding'),
        mc('Which statement is a testable hypothesis?', 'at least 20 of 100 visitors will join the waiting list', ['people will love it', 'it will be big', 'we feel good'], 'measurable and specific', 'application'),
      ],
    },
    {
      slug: 'marketing-sales',
      title: 'Marketing and sales',
      objective: 'Reach customers and persuade them honestly.',
      exit: 'Chooses channels, explains positioning and computes customer acquisition cost.',
      minutes: 30,
      label: 'Marketing and sales',
      explanation:
        'Marketing helps the right people learn that your product exists and why it matters; sales helps them decide. Positioning states clearly where you stand compared with alternatives and why you are the best choice for a specific group. Use channels where your customers already are, such as search, social media, content, communities, partnerships or direct outreach, and test a few cheaply before scaling the best one. Tell the story in the language of the customer problem, not in features. A customer funnel moves from awareness to interest, decision and purchase, and measuring each step shows where people drop off. Customer acquisition cost is the total spent to win a customer; it should be well below the lifetime value, the profit a customer brings over time. Honesty builds trust and repeat business.',
      example:
        'A small shop spends 300 in a month on ads and wins 30 customers, so acquisition cost is 10. Each customer brings 40 in profit over a year, so the channel is clearly worth continuing.',
      hint: 'Acquisition cost must be well below lifetime value.',
      points: ['positioning against alternatives', 'test channels cheaply', 'funnel steps and drop-off', 'customer acquisition cost versus lifetime value'],
      questions: [
        sa('What word names the total spent to win one customer? (three words)', 'customer acquisition cost', 'customer acquisition cost'),
        sa('What do you call the profit a customer brings over the whole relationship? (three words)', 'lifetime value', 'customer lifetime value'),
        mc('A business spends 300 and wins 30 customers. What is the acquisition cost per customer?', '10', ['30', '100', '300'], '300 divided by 30', 'application'),
        mc('Why measure each step of the funnel?', 'it shows where people drop off', ['to make charts', 'to avoid selling', 'to hide results'], 'find the leak', 'understanding'),
        mc('How should you choose marketing channels?', 'test a few cheaply and scale the best one', ['use every channel at full cost', 'guess', 'copy a competitor blindly'], 'evidence before scale', 'application'),
      ],
    },
    {
      slug: 'operations-team',
      title: 'Operations, teams and legal basics',
      objective: 'Run the day-to-day work of a venture and understand its basic obligations.',
      exit: 'Describes processes, hiring priorities and the main legal and ethical basics.',
      minutes: 25,
      label: 'Operations and teams',
      explanation:
        'Operations is how the promise to customers is delivered consistently. Describe key processes simply, measure quality, speed and cost, and improve them step by step. Early on, founders do most things by hand; automate only what is repeated and understood. A small team needs complementary skills and shared values, clear roles and honest communication. Hire for the biggest gaps and be clear about expectations. Know the legal basics of where you operate: choose a legal structure, register the business, keep records, pay taxes, protect customer data, respect contracts and intellectual property, and follow consumer and employment rules. Get professional advice for contracts and tax. Ethics matter too: treat customers, staff and suppliers fairly, since reputation is a lasting asset.',
      example:
        'A two person bakery writes down its daily process, tracks waste and delivery time, hires an assistant for early mornings, registers as a company and keeps all invoices for tax time.',
      hint: 'Write the process, measure it, improve it, stay compliant.',
      points: ['consistent delivery through processes', 'automate only what is understood', 'complementary skills and clear roles', 'legal basics and ethics'],
      questions: [
        sa('What word names the day-to-day work of delivering the promise to customers? (one word)', 'operations', 'operations'),
        sa('What should be protected by a business under privacy rules? (two words)', 'customer data', 'customer data'),
        mc('When should a small venture automate a process?', 'when it is repeated and well understood', ['before it exists', 'never', 'only when it is new'], 'do it by hand first', 'application'),
        mc('What makes a founding team stronger?', 'complementary skills and clear roles', ['identical skills only', 'no agreements', 'secret goals'], 'cover the gaps', 'understanding'),
        mc('Why get professional advice on contracts and tax?', 'mistakes there can be costly and hard to reverse', ['advice is a ritual', 'to avoid records', 'it is optional for everything'], 'specialist knowledge', 'application'),
      ],
    },
    {
      slug: 'finance-growth',
      title: 'Business finance and growth',
      objective: 'Track money in a business and decide how to grow.',
      exit: 'Reads a simple profit and cash flow view and compares funding options.',
      minutes: 30,
      label: 'Finance and growth',
      explanation:
        'Revenue is money coming in from sales; profit is what remains after costs. Cash flow is the actual movement of money, and a profitable business can still fail if cash runs out before customers pay. Track monthly revenue, costs, profit and cash in hand, and estimate runway, the number of months you can operate with the cash you have at the current spending. Unit economics look at the profit on one customer or order. Break-even is the volume at which revenue equals total costs. Funding options include your own savings, revenue from customers, loans, which must be repaid, and selling a share of the company to investors, which gives up ownership. Grow when unit economics are healthy and customers keep returning, because growth multiplies whatever is already true, good or bad.',
      example:
        'A shop has 12,000 in the bank and spends 3,000 more than it earns each month, so its runway is four months. The owner raises prices and cuts one cost to extend it before looking for outside funding.',
      hint: 'Cash keeps the business alive; runway tells you how long.',
      points: ['revenue, profit, cash flow', 'runway and break-even', 'unit economics', 'funding: savings, customers, loans, investors'],
      questions: [
        sa('What word names the number of months a business can operate with its current cash? (one word)', 'runway', 'runway'),
        sa('What is the volume at which revenue equals total costs called? (two words)', 'break-even', 'the break-even point'),
        mc('Why can a profitable business still fail?', 'cash may run out before customers pay', ['profit is illegal', 'cash is the same as profit always', 'sales stop by law'], 'timing of cash', 'understanding'),
        mc('A shop has 12,000 and loses 3,000 a month. What is its runway?', 'four months', ['one month', 'twelve months', 'unlimited'], '12,000 divided by 3,000', 'application'),
        mc('What does selling shares of the company to investors cost the founders?', 'part of their ownership', ['nothing at all', 'their customers', 'their products'], 'equity is given up', 'understanding'),
      ],
    },
  ],
});
