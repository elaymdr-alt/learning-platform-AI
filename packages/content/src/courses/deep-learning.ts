import { defineCourse, mc, sa } from '../authoring.js';

/** Deep learning: networks, backpropagation, regularisation, CNNs, sequence models and practice. */
export const deepLearningCourse = defineCourse({
  domain: 'deep-learning',
  title: 'Deep learning: neural networks from neurons to transformers',
  units: [
    {
      slug: 'neurons-layers',
      title: 'Neurons and layers',
      objective: 'Describe a neural network as layers of simple units.',
      exit: 'Explains weights, bias, layers and what makes a network deep.',
      minutes: 30,
      label: 'Neurons and layers',
      explanation:
        'An artificial neuron computes a weighted sum of its inputs, adds a bias, and passes the result through an activation function. The weights are the numbers the network learns. Neurons are arranged in layers: an input layer takes the raw features, hidden layers transform them, and an output layer produces the prediction. A network is called deep when it has many hidden layers. Each layer builds on the previous one, so early layers can detect simple patterns and later ones combine them into complex concepts, such as edges, then shapes, then faces. The total count of learnable weights and biases is the number of parameters, which for modern models runs into billions.',
      example:
        'One neuron: inputs 2 and 3, weights 0.5 and -1, bias 1. Weighted sum = 2 x 0.5 + 3 x (-1) + 1 = -1. After a ReLU activation the output is 0. A layer is many such neurons side by side, all reading the same inputs.',
      hint: 'A neuron is just a weighted sum, a bias and a bend. The power comes from stacking and training many.',
      points: [
        'a neuron: weighted sum plus bias, then an activation',
        'weights and biases are what the network learns',
        'input, hidden and output layers; deep means many hidden layers',
        'parameters are all the learnable numbers',
      ],
      questions: [
        sa('What are the learnable numbers that multiply the inputs of a neuron called?', 'weights', 'weights are learned'),
        sa('What do we call a network with many hidden layers? (one word)', 'deep', 'depth gives hierarchical features'),
        mc('Which layer produces the prediction?', 'the output layer', ['the input layer', 'a hidden layer only', 'the loss'], 'the final layer', 'memorization', 0.3),
        mc('What does a neuron compute before the activation?', 'a weighted sum plus bias', ['a random number', 'the loss', 'a gradient'], 'inputs times weights, plus bias', 'understanding'),
        mc('Why stack many layers?', 'later layers combine simple patterns into complex ones', ['to reduce parameters', 'to avoid training', 'to remove the data'], 'hierarchical features', 'understanding'),
      ],
    },
    {
      slug: 'activation-functions',
      title: 'Activation functions and non-linearity',
      objective: 'Explain why networks need non-linear activations and when to use each.',
      exit: 'Chooses ReLU, sigmoid, tanh or softmax for a layer.',
      minutes: 30,
      label: 'Activation functions',
      explanation:
        'Without activations a network of any depth collapses into a single linear function, because a linear function of a linear function is still linear. Activations add the bends that let a network model complex shapes. ReLU outputs zero for negative inputs and the input itself otherwise; it is simple, fast and the usual choice for hidden layers. Sigmoid squeezes a number into the range zero to one and suits a single yes or no probability; tanh squeezes into minus one to one. Softmax turns a list of scores into probabilities that sum to one, used at the output of multi-class classifiers. Older sigmoid and tanh hidden layers can make gradients vanish in deep networks.',
      example:
        'Scores for three classes [2.0, 1.0, 0.1] pass through softmax to about [0.66, 0.24, 0.10]: they add up to one, and the largest score gets the largest probability. ReLU on [-3, 0, 4] gives [0, 0, 4].',
      hint: 'Hidden layers: ReLU by default. Output layer: sigmoid for one yes or no, softmax for many classes.',
      points: [
        'without non-linear activations, depth adds nothing',
        'ReLU is the default for hidden layers',
        'sigmoid gives a yes or no probability',
        'softmax gives probabilities over several classes that sum to one',
      ],
      questions: [
        sa('Which activation outputs zero for negative inputs and the input itself otherwise?', 'relu', 'rectified linear unit'),
        sa('Which function turns a list of scores into probabilities that add up to one?', 'softmax', 'multi-class output'),
        mc('Why must activations be non-linear?', 'otherwise stacked layers collapse into one linear function', ['to reduce data', 'to speed up the disk', 'to remove weights'], 'linear of linear is linear', 'understanding'),
        mc('Which output activation suits a single yes or no probability?', 'sigmoid', ['softmax', 'relu', 'none of these'], 'squeezes into zero to one', 'application'),
        mc('Which activation is the usual default for hidden layers?', 'relu', ['softmax', 'sigmoid at every layer', 'a constant'], 'simple and fast', 'memorization', 0.35),
      ],
    },
    {
      slug: 'forward-loss',
      title: 'The forward pass and the loss',
      objective: 'Trace data through a network and measure its error.',
      exit: 'Computes a forward pass and names the loss for regression and classification.',
      minutes: 30,
      label: 'Forward pass and loss',
      explanation:
        'Running the network on an input, from the input layer through each hidden layer to the output, is the forward pass. Each layer applies its weights, bias and activation to the previous layer\'s output. The result is a prediction. The loss function then compares the prediction with the true target and returns one number: how wrong the network was. For regression, mean squared error is typical; for classification, cross-entropy, which gives a large loss when the network is confidently wrong. Inference uses only the forward pass. Training repeats forward pass, loss, and weight update many times over the data, in batches, for several full passes called epochs.',
      example:
        'Predicting a house price of 150 when the truth is 170 gives a squared error of 400. For a classifier that gives the correct class a probability of 0.9, cross-entropy is small; if it gave 0.05, the loss would be large.',
      hint: 'Forward pass: input to prediction. Loss: how wrong it was. Training repeats both and then updates weights.',
      points: [
        'the forward pass computes a prediction layer by layer',
        'the loss compares prediction and truth in one number',
        'cross-entropy for classes, mean squared error for numbers',
        'an epoch is one full pass over the training data',
      ],
      questions: [
        sa('What is running an input through the network to get a prediction called? (two words)', 'forward pass', 'input to output'),
        sa('What name is given to one full pass over the entire training data?', 'epoch', 'a full cycle of training data'),
        mc('Which loss is typical for classification?', 'cross-entropy', ['mean squared error', 'accuracy', 'epoch'], 'it punishes confident mistakes', 'memorization'),
        mc('What does inference use?', 'only the forward pass', ['the loss and updates', 'backpropagation', 'all of training again'], 'no weight updates', 'understanding'),
        mc('The network is confidently wrong. What does cross-entropy give?', 'a large loss', ['a small loss', 'zero', 'no value'], 'confident errors are punished', 'application'),
      ],
    },
    {
      slug: 'backprop-optimizers',
      title: 'Backpropagation and optimizers',
      objective: 'Explain how all weights are updated efficiently.',
      exit: 'Describes backpropagation, mini-batches and optimizers such as Adam.',
      minutes: 40,
      label: 'Backpropagation and optimizers',
      explanation:
        'After the forward pass and the loss, the network must decide how to change millions of weights. Backpropagation does this efficiently with the chain rule from calculus: it works backwards from the loss through each layer, computing how much each weight contributed to the error, the gradient. An optimizer then updates each weight using its gradient. Plain stochastic gradient descent steps against the gradient on a mini-batch of examples. Variants such as momentum smooth the steps, and Adam adapts a separate step size for each weight, which usually trains faster with less tuning. The learning rate remains the most important setting, often reduced over time with a schedule.',
      example:
        'One mini-batch of 32 images runs forward, giving a loss of 0.8. Backpropagation computes a gradient for each of 11 million weights. The Adam optimizer nudges each weight, and the next batch starts from the slightly better network.',
      hint: 'Backpropagation computes gradients; the optimizer decides what to do with them.',
      points: [
        'backpropagation applies the chain rule backwards to find each weight\'s gradient',
        'the optimizer uses gradients to update weights',
        'training uses mini-batches',
        'Adam adapts step sizes per weight; the learning rate matters most',
      ],
      questions: [
        sa('Which algorithm computes the gradient of the loss for every weight by working backwards through the network?', 'backpropagation', 'chain rule through layers'),
        sa('Which popular optimizer adapts a separate step size for each weight?', 'adam', 'adaptive moment estimation'),
        mc('What does the optimizer do with the gradients?', 'updates the weights', ['deletes the data', 'computes the loss', 'adds layers'], 'it applies the step', 'understanding'),
        mc('What is a mini-batch?', 'a small subset of the training data per step', ['a tiny model', 'a loss value', 'a test set'], 'steps are taken on batches', 'understanding'),
        mc('Which setting is usually the most important to tune?', 'the learning rate', ['the font size', 'the file name', 'the screen size'], 'it controls step size', 'application'),
      ],
    },
    {
      slug: 'regularisation-training',
      title: 'Regularisation and stable training',
      objective: 'Control overfitting and keep training stable.',
      exit: 'Applies dropout, weight decay, early stopping and normalisation appropriately.',
      minutes: 35,
      label: 'Regularisation',
      explanation:
        'Large networks can memorise their training data, so deep learning relies on several defences. Dropout randomly switches off a fraction of neurons during training so no neuron can be relied on too much. Weight decay penalises large weights. Early stopping watches the validation loss and stops training when it stops improving, keeping the best weights. Data augmentation creates varied copies of training examples, such as flipped or cropped images, so the model sees more variety. Normalisation layers, such as batch normalisation or layer normalisation, rescale activations inside the network, which stabilises and speeds up training. Watch both training and validation curves: a widening gap signals overfitting.',
      example:
        'Validation loss falls for 12 epochs, then rises while training loss keeps falling. Early stopping restores the weights from epoch 12. Adding dropout of 0.3 and flip-and-crop augmentation lets validation improve for 25 epochs.',
      hint: 'If training loss falls but validation loss rises, you are overfitting: regularise or stop sooner.',
      points: [
        'dropout randomly switches off neurons during training',
        'early stopping halts when validation loss stops improving',
        'augmentation adds variety to the training data',
        'normalisation layers stabilise training',
      ],
      questions: [
        sa('Which technique randomly switches off a fraction of neurons during training?', 'dropout', 'prevents co-dependence'),
        sa('Which technique stops training when validation loss stops improving? (two words)', 'early stopping', 'keep the best weights'),
        mc('Training loss falls but validation loss rises. What does this signal?', 'overfitting', ['underfitting', 'a perfect fit', 'a bug in the test'], 'the gap is widening', 'application'),
        mc('What does data augmentation do?', 'creates varied copies of examples', ['removes labels', 'shrinks the network', 'deletes outliers'], 'more variety, less memorising', 'understanding'),
        mc('What do normalisation layers mainly help with?', 'stable, faster training', ['storing data', 'printing results', 'drawing charts'], 'rescaled activations', 'understanding'),
      ],
    },
    {
      slug: 'convolutional-networks',
      title: 'Convolutional neural networks',
      objective: 'Explain why convolutions suit images.',
      exit: 'Describes filters, pooling and why weight sharing helps.',
      minutes: 35,
      label: 'Convolutional networks',
      explanation:
        'Images have a lot of structure: nearby pixels relate and a pattern, like an edge, means the same wherever it appears. A convolutional layer exploits this by sliding small filters, such as a three-by-three grid of weights, across the image and recording how strongly each patch matches. The same filter weights are reused at every position, called weight sharing, so far fewer parameters are needed than if every pixel connected to every neuron. Early layers learn edges and textures, deeper ones learn parts and objects. Pooling shrinks the maps, keeping the strongest responses and making the network tolerant to small shifts. A final classifier on top turns the features into labels.',
      example:
        'A 224 by 224 colour image has about 150,000 values. A fully connected layer of 1,000 neurons would need 150 million weights. A convolutional layer with 64 filters of three by three by three needs only 1,728 weights, reused across the image.',
      hint: 'The same small filter looks at every place in the image: that is why convolutions need so few weights.',
      points: [
        'filters slide across the image detecting patterns',
        'weight sharing cuts parameters dramatically',
        'early layers see edges, deeper layers see objects',
        'pooling shrinks maps and adds tolerance to small shifts',
      ],
      questions: [
        sa('What small grid of weights slides across an image in a convolutional layer?', 'filter', 'also called a kernel'),
        sa('What is reusing the same weights at every position called? (two words)', 'weight sharing', 'fewer parameters'),
        mc('What do early convolutional layers usually detect?', 'edges and textures', ['whole faces', 'sentences', 'prices'], 'simple patterns first', 'understanding'),
        mc('What does pooling do?', 'shrinks the feature maps', ['adds labels', 'removes filters', 'enlarges the image'], 'keeps the strongest responses', 'understanding'),
        mc('Why do convolutional layers need far fewer weights than fully connected ones?', 'the same filter is reused everywhere', ['they ignore pixels', 'they use no data', 'they skip training'], 'weight sharing', 'application'),
      ],
    },
    {
      slug: 'sequences-transformers-practice',
      title: 'Sequence models, transformers and training practice',
      objective: 'Connect recurrent networks, attention and transfer learning.',
      exit: 'Explains why transformers replaced RNNs and how fine-tuning reuses a pretrained model.',
      minutes: 45,
      label: 'Sequences, transformers and practice',
      explanation:
        'Text, audio and time series are sequences. Recurrent networks read them step by step, carrying a hidden state forward, but they are slow to train, since each step waits for the last, and they struggle with long-range dependencies. Transformers replace the recurrence with attention, letting every position look at all others at once, which parallelises well on GPUs and scales to huge models. In practice most projects do not train from scratch: transfer learning starts from a pretrained model and fine-tunes it on a small task-specific dataset, which needs far less data and compute. Practical habits: use a GPU, choose the batch size to fit memory, track experiments, fix random seeds, and always compare against a simple baseline.',
      example:
        'A team needs a classifier for support tickets with only 2,000 labelled examples. Training from scratch would fail, so they fine-tune a pretrained transformer for a few epochs with a small learning rate and reach 92 percent accuracy in under an hour.',
      hint: 'Before training anything big from scratch, check whether a pretrained model can be fine-tuned instead.',
      points: [
        'recurrent networks process sequences step by step with a hidden state',
        'transformers use attention and process positions in parallel',
        'transfer learning fine-tunes a pretrained model on a small dataset',
        'track experiments, fix seeds and compare against a baseline',
      ],
      questions: [
        sa('Which mechanism replaced recurrence in transformers?', 'attention', 'every position sees all others'),
        sa('What technique starts from a pretrained model and adapts it to a new task? (two words)', 'transfer learning', 'fine-tuning'),
        mc('Why are recurrent networks slow to train?', 'each step waits for the previous one', ['they have no weights', 'they use no data', 'they cannot learn'], 'sequential processing', 'understanding'),
        mc('You have only 2,000 labelled examples. What is a sound approach?', 'fine-tune a pretrained model', ['train a huge model from scratch', 'skip evaluation', 'delete the labels'], 'transfer learning needs less data', 'application'),
        mc('Why track experiments and fix random seeds?', 'so results can be reproduced and compared', ['to increase the loss', 'to shorten the data', 'to avoid GPUs'], 'reproducibility', 'understanding'),
      ],
    },
  ],
});
