import { defineCourse, mc, sa } from '../authoring.js';

/** Machine learning: problem types, data discipline, core models, metrics and operations. */
export const machineLearningCourse = defineCourse({
  domain: 'machine-learning',
  title: 'Machine learning: from problem framing to production',
  units: [
    {
      slug: 'problem-types',
      title: 'Framing a machine learning problem',
      objective: 'Turn a business question into a learning task.',
      exit: 'Names the task type, inputs, target and success measure for a described problem.',
      minutes: 30,
      label: 'Problem framing',
      explanation:
        'Machine learning starts with framing. Decide what you predict, the target, and from what, the features. If the target is a category, such as spam or not spam, the task is classification. If it is a number, such as a house price, it is regression. If there is no target and you want to discover groups, it is clustering. Then define success in business terms and choose a metric to match, and check that the prediction would change a real decision. Always ask whether machine learning is needed: if a simple rule or a lookup does the job, use that. A well-framed problem is half solved.',
      example:
        'A shop wants to know which customers will cancel. Target: cancelled within 30 days, yes or no, so classification. Features: usage, tickets, plan, age of account. Success: catch at least 70 percent of cancellers while contacting no more customers than the team can call.',
      hint: 'If you cannot say what the target is and what decision the prediction changes, you are not ready to train anything.',
      points: [
        'the target is what you predict; features are the inputs',
        'category target is classification, numeric target is regression',
        'no target and finding groups is clustering',
        'define success in business terms; check a simple rule first',
      ],
      questions: [
        sa('Predicting a category such as spam or not spam is which task?', 'classification', 'the target is a category'),
        sa('Predicting a number such as a house price is which task?', 'regression', 'the target is numeric'),
        mc('Finding groups of similar customers with no target is which task?', 'clustering', ['regression', 'classification', 'forecasting only'], 'unsupervised grouping', 'application'),
        mc('What should you check before building a model?', 'whether a simple rule would do', ['the GPU price', 'the logo colour', 'the font'], 'avoid unneeded complexity', 'understanding'),
        mc('What are the inputs a model uses to predict called?', 'features', ['targets', 'labels', 'epochs'], 'features are inputs', 'memorization', 0.3),
      ],
    },
    {
      slug: 'data-splits-leakage',
      title: 'Features, data splits and leakage',
      objective: 'Prepare data so evaluation is honest.',
      exit: 'Splits data into train, validation and test sets and spots leakage.',
      minutes: 35,
      label: 'Data splits and leakage',
      explanation:
        'Split your data into three parts: a training set to fit the model, a validation set to compare models and settings, and a test set used once at the end for an honest estimate. For time-ordered data, split by time so the model is never tested on the past. Data leakage is information in the features that would not be available at prediction time, or that leaks from the test set into training. It makes results look excellent and then collapse in production. Typical causes are a feature computed after the outcome, scaling using the whole dataset before splitting, and the same customer appearing in both train and test. Fit every preprocessing step on training data only.',
      example:
        'Predicting cancellation, a feature "support tickets in the 30 days after cancelling" is leakage: it exists only because the customer left. Dropping it lowers the test score from 99 to 82 percent, which is the honest figure.',
      hint: 'When a score looks too good to be true, hunt for leakage before celebrating.',
      points: [
        'train fits, validation tunes, test is used once at the end',
        'split time-ordered data by time',
        'leakage uses information unavailable at prediction time',
        'fit preprocessing on training data only',
      ],
      questions: [
        sa('Which data set should be used only once, at the very end, for an honest score?', 'test set', 'it estimates real-world performance'),
        sa('What name is given to information in features that would not exist at prediction time? (one word)', 'leakage', 'it inflates evaluation'),
        mc('How should time-ordered data be split?', 'by time, past before future', ['randomly', 'alphabetically', 'by file size'], 'never test on the past', 'application'),
        mc('A score is suspiciously perfect. What should you suspect first?', 'data leakage', ['a faster computer', 'a good prompt', 'a bigger screen'], 'results too good to be true', 'application'),
        mc('Where should scaling statistics be computed?', 'on the training data only', ['on all data', 'on the test data only', 'on nothing'], 'avoid leaking test information', 'understanding'),
      ],
    },
    {
      slug: 'linear-logistic',
      title: 'Linear and logistic regression',
      objective: 'Use the simplest useful models and read what they say.',
      exit: 'Explains coefficients and when linear or logistic regression fits.',
      minutes: 35,
      label: 'Linear and logistic regression',
      explanation:
        'Linear regression predicts a number as a weighted sum of the features plus a constant: price equals a base amount plus a weight times area plus a weight times rooms. Training finds the weights that make the predictions closest to the true values. Each weight, or coefficient, tells you how much the prediction moves when that feature rises by one unit with the others held fixed. Logistic regression is the classification sibling: it passes a weighted sum through a curve that squeezes it into a probability between zero and one, and you choose a threshold to turn it into a yes or no. Both are fast, need little data and are easy to explain, so they make strong baselines.',
      example:
        'House price = 20,000 + 1,500 x area + 8,000 x bedrooms. A flat of 70 square metres with 2 bedrooms is predicted at 20,000 + 105,000 + 16,000 = 141,000. Another bedroom adds about 8,000, all else equal.',
      hint: 'Start with a simple, explainable model. A complex one must beat it to earn its place.',
      points: [
        'linear regression predicts a number from a weighted sum',
        'a coefficient is the effect of one unit change in a feature',
        'logistic regression outputs a probability for classification',
        'simple models make strong baselines',
      ],
      questions: [
        sa('What name is given to the weight that shows how much a feature moves the prediction?', 'coefficient', 'the weight of a feature'),
        sa('Which model outputs a probability between zero and one for a yes or no task? (two words)', 'logistic regression', 'a curve squeezes the sum'),
        mc('Which model predicts a house price from area and rooms?', 'linear regression', ['clustering', 'logistic regression', 'a random guess'], 'numeric target', 'application'),
        mc('Why use a simple model first?', 'it makes a strong, explainable baseline', ['it always wins', 'it needs a GPU', 'it avoids data'], 'complex models must beat it', 'understanding'),
        mc('What does a threshold do in logistic regression?', 'turns a probability into a yes or no', ['trains the model', 'removes features', 'splits data'], 'decision rule on the probability', 'understanding'),
      ],
    },
    {
      slug: 'trees-ensembles',
      title: 'Decision trees and ensembles',
      objective: 'Explain tree models and why combining them helps.',
      exit: 'Describes trees, random forests and boosting and their trade-offs.',
      minutes: 35,
      label: 'Trees and ensembles',
      explanation:
        'A decision tree predicts by asking a series of yes or no questions about the features, such as "is the account older than a year?", and following branches to a leaf holding the answer. Trees handle mixed data and non-linear patterns and are easy to read, but a deep tree memorises its training data and overfits. Ensembles combine many trees. A random forest trains many trees on random samples of rows and features and averages their votes, which reduces overfitting. Gradient boosting builds trees one after another, each correcting the errors of the previous ones, and often wins on tables of data. The price is less interpretability and more tuning.',
      example:
        'A single deep tree scores 99 percent on training data but 78 percent on test data. A forest of 300 trees scores 90 percent on training and 85 percent on test: less perfect on what it saw, better on what it did not.',
      hint: 'One tree overfits; many different trees averaged together overfit much less.',
      points: [
        'a tree asks yes or no questions down to a leaf',
        'deep trees overfit',
        'a random forest averages many diverse trees',
        'boosting adds trees that fix earlier errors',
      ],
      questions: [
        sa('Which ensemble averages the votes of many trees trained on random samples? (two words)', 'random forest', 'bagging with random features'),
        sa('Which technique builds trees one after another, each fixing the errors of the last?', 'boosting', 'gradient boosting'),
        mc('Why does a very deep single tree perform badly on new data?', 'it overfits', ['it is too shallow', 'it has no features', 'it ignores training data'], 'it memorised the training set', 'understanding'),
        mc('What is a cost of ensembles?', 'less interpretability', ['no accuracy gain', 'cannot use tables', 'no tuning needed'], 'harder to read', 'understanding'),
        mc('What does a leaf of a decision tree hold?', 'the prediction', ['the training data', 'the features', 'the question'], 'the answer reached by the branches', 'memorization', 0.35),
      ],
    },
    {
      slug: 'loss-gradient-descent',
      title: 'Loss functions and gradient descent',
      objective: 'Explain how models are fitted by minimising error.',
      exit: 'Describes a loss, a gradient step and the role of the learning rate.',
      minutes: 35,
      label: 'Loss and gradient descent',
      explanation:
        'To fit a model you need a number that says how wrong it is: the loss. For regression a common loss is the mean squared error, the average of squared differences between prediction and truth; for classification it is cross-entropy, which punishes confident wrong probabilities heavily. Gradient descent finds weights that lower the loss. At the current weights it computes the gradient, the direction in which the loss rises fastest, and takes a small step the opposite way, then repeats. The learning rate sets the step size: too large and training bounces or diverges, too small and it crawls. Stochastic versions use small batches of data for each step, which is faster and works at scale.',
      example:
        'A single weight w has loss (w - 3) squared, minimised at w = 3. Starting at w = 0 with learning rate 0.1, the gradient is 2(w - 3) = -6, so the step is +0.6 and w becomes 0.6. Repeating moves w closer to 3 each time.',
      hint: 'If the loss jumps around or grows, lower the learning rate. If it barely moves, raise it a little.',
      points: [
        'loss measures how wrong the model is',
        'mean squared error for numbers, cross-entropy for classes',
        'gradient descent steps against the gradient',
        'the learning rate sets step size; batches make it scale',
      ],
      questions: [
        sa('What single number measuring how wrong a model is do we try to minimise?', 'loss', 'the objective function'),
        sa('Which setting controls the size of each gradient descent step? (two words)', 'learning rate', 'step size'),
        mc('Training loss keeps increasing and oscillating. What is a likely cause?', 'the learning rate is too high', ['the data is too clean', 'the model is too small', 'the test set is missing'], 'steps overshoot', 'application'),
        mc('Which loss is typical for regression?', 'mean squared error', ['cross-entropy', 'accuracy', 'recall'], 'squared differences from the truth', 'memorization'),
        mc('In which direction does gradient descent move the weights?', 'against the gradient', ['along the gradient', 'randomly', 'not at all'], 'the loss decreases that way', 'understanding'),
      ],
    },
    {
      slug: 'overfitting-validation',
      title: 'Overfitting, regularisation and cross-validation',
      objective: 'Detect overfitting and control model complexity.',
      exit: 'Diagnoses over- and underfitting from training and validation scores and applies a remedy.',
      minutes: 35,
      label: 'Overfitting and validation',
      explanation:
        'Compare the training score with the validation score. If both are poor the model underfits: it is too simple or the features are weak. If training is excellent but validation is much worse the model overfits: it has memorised noise. Remedies for overfitting include more data, fewer or simpler features, a simpler model, early stopping, and regularisation, which adds a penalty on large weights so the model prefers simple explanations. To use limited data well, cross-validation splits it into several folds, trains on all but one and validates on the held-out fold, rotating through them, then averages the scores for a more stable estimate. Tune settings on validation, never on the test set.',
      example:
        'Training accuracy 98 percent, validation 71 percent: overfitting. Adding an L2 penalty and removing 30 noisy features gives training 90 and validation 86. Five-fold cross-validation reports 85.4 percent on average.',
      hint: 'The gap between training and validation scores is your overfitting meter.',
      points: [
        'both scores low means underfitting',
        'high training and low validation means overfitting',
        'regularisation penalises large weights',
        'cross-validation averages scores over several folds',
      ],
      questions: [
        sa('What is it called when a model scores well on training data but poorly on validation data?', 'overfitting', 'it memorised noise'),
        sa('What technique adds a penalty on large weights to prefer simpler models?', 'regularisation', 'a complexity penalty'),
        mc('Training and validation scores are both low. What is the problem?', 'underfitting', ['overfitting', 'leakage only', 'a perfect model'], 'the model is too simple or features are weak', 'application'),
        mc('What does cross-validation do?', 'averages scores over several held-out folds', ['trains only once', 'removes the test set', 'adds features'], 'a more stable estimate', 'understanding'),
        mc('Where should you tune model settings?', 'on the validation data', ['on the test set', 'on the training labels only', 'nowhere'], 'the test set stays untouched', 'understanding'),
      ],
    },
    {
      slug: 'metrics-operations',
      title: 'Metrics, deployment and monitoring',
      objective: 'Pick metrics that match the cost of errors and keep models healthy in production.',
      exit: 'Chooses a metric from a confusion matrix and plans monitoring for drift.',
      minutes: 40,
      label: 'Metrics and operations',
      explanation:
        'A confusion matrix counts true and false positives and negatives. From it come precision, the share of flagged items that were truly positive, and recall, the share of true positives found. F1 combines them in one number. Choose by the cost of mistakes: for cancer screening missing a case is far worse than a false alarm, so favour recall; for a spam filter that deletes mail, false positives hurt, so favour precision. For regression use error measures such as mean absolute error in the units of the target. After deployment, data and behaviour change: monitor input distributions, prediction distributions and real outcomes. When they drift, retrain. Version the data, code and model so any result can be reproduced.',
      example:
        'Fraud model on 1,000 cases, 20 fraudulent: it flags 25, of which 16 are fraud. Precision = 16/25 = 0.64; recall = 16/20 = 0.8. If investigators have limited time, the team may raise the threshold to improve precision at some cost in recall.',
      hint: 'Ask which mistake costs more: a missed case or a false alarm. That decides precision versus recall.',
      points: [
        'precision and recall come from the confusion matrix',
        'choose the metric by the cost of each type of error',
        'monitor inputs, predictions and outcomes for drift',
        'version data, code and model for reproducibility',
      ],
      questions: [
        sa('Which metric is the share of flagged items that were truly positive?', 'precision', 'correct among those flagged'),
        sa('What name is given to a change in real-world data that makes a deployed model less accurate?', 'drift', 'data or concept drift'),
        mc('For cancer screening, which is usually favoured?', 'recall', ['precision', 'speed only', 'colour'], 'missing a case is worse', 'application'),
        mc('A model flags 25 cases and 16 are truly fraud. What is the precision?', 'sixty-four percent', ['eighty percent', 'sixteen percent', 'one hundred percent'], '16 of 25 flagged were correct', 'application', 0.55),
        mc('Why version data, code and model together?', 'so any result can be reproduced', ['to increase accuracy', 'to avoid monitoring', 'to hide changes'], 'reproducibility', 'understanding'),
      ],
    },
  ],
});
