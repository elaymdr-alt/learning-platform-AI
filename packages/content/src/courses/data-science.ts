import { defineCourse, mc, sa } from '../authoring.js';

/** Data science: from a question to a defensible answer using data. */
export const dataScienceCourse = defineCourse({
  domain: 'data-science',
  title: 'Data science: from question to evidence',
  units: [
    {
      slug: 'data-science-process',
      title: 'The data science process',
      objective: 'Describe the steps from a business question to a decision.',
      exit: 'Turns a vague request into a clear question, data needs and a success measure.',
      minutes: 20,
      label: 'The process',
      explanation:
        'Data science turns data into decisions. The work starts with a question, not with data: what do we want to know, and what will we do differently depending on the answer? Next come collecting data, cleaning it, exploring it, building a model or analysis, checking the result, and communicating it. Most of the time goes into getting and cleaning data. A good question names a measurable outcome, such as reducing customer churn by five percent, and says what decision the result will inform. If no decision would change, the analysis is probably not worth doing.',
      example:
        'Vague: "Look at our customers." Better: "Which customers are likely to cancel in the next month, so the support team can contact the top one hundred?"',
      hint: 'Start with the decision the answer will change.',
      points: ['question first, then data', 'collect, clean, explore, model, check, communicate', 'cleaning takes most of the time', 'tie the work to a decision'],
      questions: [
        sa('What should a data project start with, before looking at data? (one word)', 'question', 'a clear question'),
        sa('Which step usually takes the most time in a data project? (one word)', 'cleaning', 'cleaning the data'),
        mc('What makes a question good?', 'it names a measurable outcome and a decision', ['it is as broad as possible', 'it avoids numbers', 'it has no deadline'], 'measurable and actionable', 'understanding'),
        mc('When is an analysis probably not worth doing?', 'when no decision would change', ['when the data is large', 'when it uses charts', 'when it is difficult'], 'analysis exists to inform decisions', 'understanding'),
        mc('Which request is best framed?', 'which customers will likely cancel next month', ['look at the data', 'do some AI', 'make a dashboard of everything'], 'specific and actionable', 'application'),
      ],
    },
    {
      slug: 'data-cleaning',
      title: 'Loading and cleaning data',
      objective: 'Find and fix the problems that make raw data unreliable.',
      exit: 'Handles missing values, duplicates and wrong types with a documented rule.',
      minutes: 30,
      label: 'Cleaning data',
      explanation:
        'Real data is messy. Typical problems are missing values, duplicate rows, wrong types such as numbers stored as text, inconsistent spelling like "NY" and "New York", impossible values like an age of 250, and outliers that may be errors or real. First look at the data: its shape, types, summary statistics and counts of missing values. Then decide on a rule for each problem and write it down. Dropping missing rows is simple but may bias the result; filling with the median keeps the rows but hides uncertainty. Keep the raw file untouched and do all cleaning in code so it can be repeated.',
      example:
        'A column of incomes has blanks and the text "n/a". You convert it to numbers, treat "n/a" as missing, fill blanks with the median income, and record that 4 percent of values were filled.',
      hint: 'Never edit the raw data by hand; clean in repeatable code.',
      points: ['inspect shape, types and missing counts', 'duplicates, wrong types, impossible values', 'write down every cleaning rule', 'keep the raw data untouched'],
      questions: [
        sa('What word describes values that are absent from a dataset? (one word)', 'missing', 'missing values'),
        sa('Which kind of extreme value may be an error or a real rare event? (one word)', 'outlier', 'an outlier'),
        mc('Why keep the raw data file untouched?', 'so cleaning can be repeated and checked', ['to save disk space', 'because it is always clean', 'so no one can read it'], 'reproducibility', 'understanding'),
        mc('What is a risk of simply dropping every row with a missing value?', 'it may bias the result', ['it makes the file larger', 'it adds duplicates', 'it fixes outliers'], 'missingness may not be random', 'understanding'),
        mc('A column of ages contains the value 250. What should you do first?', 'treat it as suspicious and investigate', ['average it in', 'delete the column', 'ignore it silently'], 'impossible values need a documented rule', 'application'),
      ],
    },
    {
      slug: 'exploration',
      title: 'Exploratory analysis and statistics',
      objective: 'Summarise data with statistics and look at its distribution.',
      exit: 'Chooses mean or median appropriately and describes spread.',
      minutes: 30,
      label: 'Exploration',
      explanation:
        'Exploratory analysis builds understanding before any model. The mean is the average; the median is the middle value and is not pulled by extreme values, so it describes skewed data such as incomes better. Spread is described by the range, the interquartile range and the standard deviation, which measures typical distance from the mean. Always look at the distribution with a histogram, because two datasets can share a mean and look completely different. Correlation measures how two variables move together from minus one to one, but it does not show that one causes the other.',
      example:
        'Five salaries are 30, 32, 35, 38 and 400 thousand. The mean is 107 thousand, which describes nobody. The median is 35 thousand and is a fairer picture of a typical salary.',
      hint: 'Plot first; use the median for skewed data.',
      points: ['mean versus median', 'standard deviation measures spread', 'always plot the distribution', 'correlation is not causation'],
      questions: [
        sa('Which measure is the middle value and resists extreme values? (one word)', 'median', 'the median'),
        sa('Which chart shows the distribution of one numeric variable? (one word)', 'histogram', 'a histogram'),
        mc('Which measure best describes typical income in skewed data?', 'the median', ['the maximum', 'the sum', 'the count'], 'extreme values distort the mean', 'application'),
        mc('A correlation of 0.9 between ice cream sales and sunburn shows that', 'they move together but may share a cause', ['ice cream causes sunburn', 'sunburn causes sales', 'the data is wrong'], 'correlation is not causation', 'understanding'),
        mc('What does the standard deviation tell you?', 'how far values typically are from the mean', ['how many rows exist', 'the largest value', 'the data type'], 'it measures spread', 'understanding'),
      ],
    },
    {
      slug: 'visualisation',
      title: 'Visualising data honestly',
      objective: 'Choose a chart that answers the question without misleading.',
      exit: 'Picks the right chart type and labels it so a reader can act on it.',
      minutes: 25,
      label: 'Visualisation',
      explanation:
        'A chart exists to answer a question. Use a line chart for change over time, a bar chart to compare categories, a scatter plot for the relationship between two numbers and a histogram for a distribution. Pie charts only work for a few parts of a whole. Bar charts must start at zero because bar length encodes value; a cut axis exaggerates differences. Label axes and units, give the chart a title that states the finding, and use colour sparingly to direct attention. Remove decoration that adds no information. If the reader cannot see the point in five seconds, simplify.',
      example:
        'Monthly sales over two years is a line chart titled "Sales rose 18 percent after the March launch", with labelled axes. Comparing sales of five products is a bar chart starting at zero.',
      hint: 'Title the finding, start bars at zero, cut the decoration.',
      points: ['line for time, bar for categories', 'scatter for relationships', 'bars start at zero', 'title states the finding'],
      questions: [
        sa('Which chart type best shows change over time? (two words)', 'line chart', 'a line chart'),
        sa('Which chart type shows the relationship between two numeric variables? (two words)', 'scatter plot', 'a scatter plot'),
        mc('Why must a bar chart start at zero?', 'bar length encodes the value', ['to save ink', 'because axes need a number', 'it looks tidier only'], 'a cut axis exaggerates differences', 'understanding'),
        mc('Which title is best?', 'Sales rose 18 percent after the launch', ['Chart 1', 'Sales', 'Data'], 'it states the finding', 'application'),
        mc('How should colour be used?', 'sparingly, to direct attention', ['everywhere for decoration', 'randomly', 'never labelled'], 'colour should carry meaning', 'understanding'),
      ],
    },
    {
      slug: 'modelling',
      title: 'Modelling and prediction',
      objective: 'Build a simple predictive model and judge it on unseen data.',
      exit: 'Splits data into train and test sets and compares a model with a baseline.',
      minutes: 35,
      label: 'Modelling',
      explanation:
        'A predictive model learns a pattern from examples to predict something for new cases. Regression predicts a number, such as a price; classification predicts a category, such as spam or not spam. The key rule is to judge a model on data it has not seen. Split the data into a training set, used to fit the model, and a test set, used once at the end. A model that does well on training data but badly on test data has overfit: it memorised noise. Always compare with a simple baseline, such as predicting the average, because a complex model that barely beats it is not worth its cost.',
      example:
        'Predicting house prices, you train a linear model on 80 percent of houses and measure error on the other 20 percent. It beats the baseline of always predicting the average price by a wide margin, so it is useful.',
      hint: 'Judge on unseen data and beat a baseline.',
      points: ['regression predicts numbers, classification categories', 'train and test split', 'overfitting means memorising noise', 'compare with a baseline'],
      questions: [
        sa('What do we call a model that memorises noise and fails on new data? (one word)', 'overfit', 'overfitting'),
        sa('Which kind of model predicts a category such as spam or not spam? (one word)', 'classification', 'classification'),
        mc('Why keep a separate test set?', 'to judge the model on unseen data', ['to train faster', 'to store the raw file', 'to reduce the columns'], 'training data flatters the model', 'understanding'),
        mc('What is a baseline?', 'a simple method the model must beat', ['the largest model', 'the training data', 'a chart type'], 'it shows whether the model adds value', 'understanding'),
        mc('A model scores 99 percent on training data but 60 percent on test data. This suggests', 'overfitting', ['underfitting', 'perfect generalisation', 'a bad chart'], 'big train-test gap', 'application'),
      ],
    },
    {
      slug: 'evaluation-metrics',
      title: 'Evaluating models properly',
      objective: 'Pick a metric that fits the cost of different mistakes.',
      exit: 'Computes precision and recall and explains why accuracy can mislead.',
      minutes: 30,
      label: 'Evaluation',
      explanation:
        'Accuracy, the share of correct predictions, misleads when classes are unbalanced: if 1 percent of transactions are fraud, a model that always says "not fraud" is 99 percent accurate and useless. Precision is the share of predicted positives that are truly positive. Recall is the share of real positives that the model finds. A confusion matrix counts true and false positives and negatives. Choose by the cost of mistakes: for cancer screening a missed case is costly so recall matters; for a spam filter that blocks real email, precision matters. For numbers, mean absolute error is the average size of the mistake.',
      example:
        'A fraud model flags 50 transactions and 40 are fraud, so precision is 80 percent. There were 100 frauds in total, so recall is 40 percent: most fraud is still missed.',
      hint: 'Ask which mistake costs more, then pick the metric.',
      points: ['accuracy misleads on unbalanced classes', 'precision: how many flagged are right', 'recall: how many real cases are found', 'choose by the cost of mistakes'],
      questions: [
        sa('Which metric is the share of real positives that the model finds? (one word)', 'recall', 'recall'),
        sa('Which metric is the share of predicted positives that are truly positive? (one word)', 'precision', 'precision'),
        mc('Why can accuracy mislead for rare events like fraud?', 'always saying no is almost always right', ['it cannot be computed', 'it ignores errors', 'it needs a test set'], 'class imbalance', 'understanding'),
        mc('A cancer screening test should prioritise', 'recall', ['precision only', 'colour', 'speed of the chart'], 'missing a case is costly', 'application'),
        mc('A model flags 50 items, 40 are correct. What is its precision?', '80 percent', ['40 percent', '50 percent', '90 percent'], '40 out of 50', 'application'),
      ],
    },
    {
      slug: 'communicating-results',
      title: 'Communicating results and ethics',
      objective: 'Present findings with their uncertainty and handle data responsibly.',
      exit: 'Writes a summary with the finding, the evidence, the limits and a recommendation.',
      minutes: 25,
      label: 'Communication and ethics',
      explanation:
        'Results only matter if people understand and trust them. Lead with the answer and the recommended action, then give the evidence, then the limits. Say how sure you are: report ranges or confidence rather than a single falsely exact number, and state what the data cannot tell you. Use plain words for a non-technical audience. Responsible practice also means protecting privacy by collecting only what you need, checking that a model does not treat groups unfairly because of biased training data, and being able to explain how a decision was reached. Biased data produces biased models even when the code is correct.',
      example:
        'Summary: "Contacting the top 100 at-risk customers should save about 12 to 18 cancellations a month. This is based on six months of history and may not hold during a sale. Recommend a two-month trial."',
      hint: 'Answer first, evidence second, limits always.',
      points: ['lead with the answer and action', 'report uncertainty and limits', 'collect only the data you need', 'biased data gives biased models'],
      questions: [
        sa('What should a summary lead with, before the detail? (one word)', 'answer', 'the answer or recommendation'),
        sa('What kind of data can make a model treat groups unfairly? (one word)', 'biased', 'biased data'),
        mc('How should you report an estimate?', 'with a range and its limits', ['as a single exact number only', 'without any context', 'only in code comments'], 'honest uncertainty builds trust', 'understanding'),
        mc('Why collect only the data you need?', 'to protect privacy and reduce risk', ['to slow the project', 'to hide results', 'it is never useful'], 'less data means less exposure', 'understanding'),
        mc('A hiring model trained on past decisions rejects one group more often. What is the likely cause?', 'bias in the training data', ['a syntax error', 'too few charts', 'a slow computer'], 'models learn the patterns they are shown', 'application'),
      ],
    },
  ],
});
