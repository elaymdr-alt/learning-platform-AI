import { defineCourse, mc, sa } from '../authoring.js';

/** Financial literacy: managing money, risk and long-term wealth. General education, not advice. */
export const financialLiteracyCourse = defineCourse({
  domain: 'financial-literacy',
  title: 'Financial literacy: budgeting, saving, debt and investing',
  units: [
    {
      slug: 'budgeting',
      title: 'Budgeting and cash flow',
      objective: 'Know where your money goes and direct it on purpose.',
      exit: 'Builds a monthly budget that separates needs, wants and saving.',
      minutes: 25,
      label: 'Budgeting',
      explanation:
        'A budget is a plan for your money, made before you spend it. Start by tracking income after tax and all spending for a month so you see what really happens. Group spending into needs such as housing, food and transport, wants such as entertainment, and saving and debt repayment. A common guide is 50 percent needs, 30 percent wants and 20 percent saving, adjusted to your situation. Pay yourself first by moving savings out automatically on payday rather than saving what is left. Keep fixed costs such as rent low, since they are hardest to change. Review the budget monthly and adjust. A budget is not a punishment; it gives you control and lets you spend on what you value without guilt.',
      example:
        'A person earning 2,000 a month tracks spending, sees that 300 goes to small daily purchases she barely notices, and sets up an automatic transfer of 400 to savings on payday.',
      hint: 'Pay yourself first; track before you cut.',
      points: ['track income and spending', 'needs, wants and saving', 'pay yourself first', 'review monthly'],
      questions: [
        sa('What is the plan for your money, made before you spend it, called? (one word)', 'budget', 'a budget'),
        sa('Which expenses are essentials such as housing, food and transport called? (one word)', 'needs', 'needs'),
        mc('What does pay yourself first mean?', 'move savings out automatically on payday', ['spend first and save leftovers', 'pay for wants first', 'avoid saving'], 'saving becomes automatic', 'application'),
        mc('In a 50/30/20 guide, what does the 20 represent?', 'saving and debt repayment', ['entertainment', 'rent only', 'taxes'], 'the share for the future', 'understanding'),
        mc('Why track your spending before cutting it?', 'you can only improve what you can see', ['it is required by law', 'it makes you spend more', 'it removes income'], 'awareness comes first', 'understanding'),
      ],
    },
    {
      slug: 'saving-emergency',
      title: 'Saving and the emergency fund',
      objective: 'Build a safety buffer and save for goals.',
      exit: 'Sets a savings target and picks a safe place to keep it.',
      minutes: 25,
      label: 'Saving',
      explanation:
        'An emergency fund is money kept for unexpected costs such as medical bills, car repairs or loss of income. A common target is three to six months of essential expenses, built step by step starting with a small first goal. Keep it in a safe, easy to access account, not in risky investments, because its job is to be there when needed. Beyond that, save for specific goals with amounts and dates, such as a deposit in two years, and match the place to the time horizon: money needed soon should stay safe, while money for decades can accept more risk. Automate transfers to make saving a habit. Inflation slowly reduces what money can buy, so large idle cash loses value over time; this is why long term savings are invested.',
      example:
        'A person spends 1,200 a month on essentials. A three month fund is 3,600. She saves 200 a month into a separate easy access account and reaches the goal in 18 months.',
      hint: 'Three to six months of essentials, kept safe and reachable.',
      points: ['emergency fund of 3-6 months of essentials', 'safe and accessible account', 'goals with amounts and dates', 'inflation erodes idle cash'],
      questions: [
        sa('What do you call money set aside for unexpected costs? (two words)', 'emergency fund', 'an emergency fund'),
        sa('What name is given to the general rise in prices that reduces what money can buy? (one word)', 'inflation', 'inflation'),
        mc('Where should an emergency fund be kept?', 'in a safe, easy to access account', ['in risky shares', 'in a locked long term product', 'in a friend business'], 'it must be there when needed', 'application'),
        mc('A person spends 1,200 a month on essentials. What is a three month emergency fund?', 'three thousand six hundred', ['one thousand two hundred', 'twelve thousand', 'four hundred'], '3 times 1,200', 'application'),
        mc('How should the place to keep savings match the goal?', 'safe for money needed soon, more risk allowed for decades', ['always the riskiest', 'always under the mattress', 'it does not matter'], 'time horizon decides', 'understanding'),
      ],
    },
    {
      slug: 'credit-debt',
      title: 'Credit and debt',
      objective: 'Use borrowing carefully and understand its true cost.',
      exit: 'Compares loans by interest rate and total cost and prioritises repayment.',
      minutes: 30,
      label: 'Credit and debt',
      explanation:
        'Debt is money borrowed that must be repaid with interest, the price of borrowing. The interest rate, usually quoted per year, matters most; a high rate makes debt grow quickly, especially when interest is charged on unpaid interest, which is compound interest. Compare loans by the total amount repaid, not only the monthly payment, because a longer loan lowers payments but increases total cost. Some debt can build value, such as education or a home, while borrowing for consumption at high rates is costly. Credit cards are convenient but expensive if you carry a balance, so pay in full each month. To repay several debts, the avalanche method pays the highest interest rate first and saves the most money, while the snowball method pays the smallest balance first for motivation. Always pay at least the minimum on time, since late payments harm your credit record.',
      example:
        'A card balance of 1,000 at 24 percent a year costs about 240 in interest over a year if unpaid. Paying it off before a 5 percent loan saves money.',
      hint: 'Pay the highest interest rate first; compare total cost.',
      points: ['interest is the price of borrowing', 'compound interest grows debt quickly', 'compare total repayment', 'avalanche pays highest rate first'],
      questions: [
        sa('What is the price of borrowing money called? (one word)', 'interest', 'interest'),
        sa('Which method pays off the debt with the highest interest rate first? (one word)', 'avalanche', 'the avalanche method'),
        mc('Why compare the total repaid and not only the monthly payment?', 'a longer loan has lower payments but costs more overall', ['monthly payments never matter', 'total cost is always equal', 'interest is free'], 'time adds interest', 'understanding'),
        mc('What is compound interest?', 'interest charged on previously added interest', ['interest paid by the bank only', 'a fee for opening an account', 'a tax'], 'it snowballs', 'understanding'),
        mc('How should a credit card be used to avoid interest?', 'pay the full balance every month', ['pay the minimum only', 'ignore the bill', 'borrow to pay it'], 'avoid carrying a balance', 'application'),
      ],
    },
    {
      slug: 'investing-basics',
      title: 'Investing basics',
      objective: 'Understand how investments grow and carry risk.',
      exit: 'Explains risk and return, diversification, compounding and the cost of fees.',
      minutes: 35,
      label: 'Investing basics',
      explanation:
        'Investing means putting money into assets such as shares, bonds or property in the hope that they grow. Higher expected returns come with higher risk, the chance that value falls or is lost. Compounding means earning returns on earlier returns, so time is powerful: starting early matters more than starting big. Diversification spreads money across many assets so that one failure does little harm, and low cost index funds give broad diversification cheaply. Fees reduce returns every year and compound too, so a one percent difference over decades is large. Invest only money you will not need for several years, after building an emergency fund and clearing expensive debt. Avoid trying to time the market or chasing hot tips; a steady plan of regular investing and patience tends to beat emotional reactions. This is general education, not personal advice.',
      example:
        'Investing 200 a month at an average of 6 percent a year grows to about 100,000 in 30 years, while only 72,000 of that was deposited. The rest came from compounding.',
      hint: 'Start early, diversify, keep costs low, stay patient.',
      points: ['risk and return rise together', 'compounding rewards time', 'diversify; index funds are cheap', 'fees compound against you'],
      questions: [
        sa('What word names earning returns on earlier returns? (one word)', 'compounding', 'compounding'),
        sa('What is spreading money across many assets to reduce the harm of one failure called? (one word)', 'diversification', 'diversification'),
        mc('What usually comes with a higher expected return?', 'higher risk', ['no risk', 'guaranteed profit', 'lower costs always'], 'risk and return are linked', 'understanding'),
        mc('Which money is suitable for investing?', 'money you will not need for several years', ['next month rent', 'the emergency fund', 'borrowed money for fun'], 'time absorbs ups and downs', 'application'),
        mc('Why do fees matter so much?', 'they reduce returns every year and compound', ['they are tiny forever', 'they are taxes only', 'they increase returns'], 'small percentages add up', 'understanding'),
      ],
    },
    {
      slug: 'risk-insurance-fraud',
      title: 'Risk, insurance and avoiding scams',
      objective: 'Protect your finances from large losses and fraud.',
      exit: 'Chooses sensible insurance and recognises common scams.',
      minutes: 25,
      label: 'Risk and fraud',
      explanation:
        'Some losses are too large to carry alone: illness, a car accident, a house fire, or losing income. Insurance transfers that risk for a regular premium. Insure against big, unlikely, costly events and not against small predictable ones you can afford yourself. Understand the deductible, the amount you pay first, and the exclusions. Avoid putting all your money in one asset or relying on one income without a buffer. Fraud is common. Warning signs are pressure to act quickly, promises of high guaranteed returns, requests for unusual payment methods such as gift cards or transfers to strangers, and unsolicited contact asking for passwords or codes. Banks never ask for your full password or one time code. If an offer sounds too good to be true, it usually is; stop, verify through an official channel and talk to someone you trust.',
      example:
        'A caller claiming to be from the bank asks for the code just sent to your phone. You hang up and phone the number on your card, because banks never ask for that code.',
      hint: 'Urgency plus secrecy plus easy money equals scam.',
      points: ['insurance transfers large risks', 'insure big unlikely losses', 'deductibles and exclusions', 'scam signs: urgency, guarantees, unusual payments'],
      questions: [
        sa('What is the regular payment you make for insurance cover called? (one word)', 'premium', 'the premium'),
        sa('What is the amount you pay first before insurance pays called? (one word)', 'deductible', 'the deductible'),
        mc('What should you insure against?', 'large, unlikely and costly events', ['every small expense', 'nothing ever', 'predictable tiny costs'], 'transfer big risks', 'application'),
        mc('A caller asks for the one time code sent to your phone. What should you do?', 'hang up and call your bank on its official number', ['read the code out', 'send money', 'give your password'], 'banks never ask for codes', 'application'),
        mc('Which is a warning sign of a scam?', 'pressure to act now with a guaranteed high return', ['a slow written offer', 'no pressure and clear terms', 'an official letter you verified'], 'too good to be true', 'understanding'),
      ],
    },
  ],
});
