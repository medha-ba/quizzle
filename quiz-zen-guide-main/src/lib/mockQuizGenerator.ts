interface QuizQuestion {
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
}

interface MockQuizData {
  questions: QuizQuestion[];
}

// Topic-specific question banks with real, relevant questions
const topicQuestionBanks: Record<string, QuizQuestion[]> = {
  // Python Programming
  python: [
    {
      question: "What is the correct way to create a function in Python?",
      options: ["def myFunction():", "function myFunction():", "create myFunction():", "func myFunction():"],
      correct_answer: "def myFunction():",
      explanation: "In Python, functions are defined using the 'def' keyword followed by the function name and parentheses."
    },
    {
      question: "Which of the following is a mutable data type in Python?",
      options: ["List", "Tuple", "String", "Integer"],
      correct_answer: "List",
      explanation: "Lists are mutable in Python, meaning their elements can be changed after creation. Tuples and strings are immutable."
    },
    {
      question: "What does the 'self' parameter represent in Python classes?",
      options: ["The instance of the class", "The class itself", "A static variable", "A global variable"],
      correct_answer: "The instance of the class",
      explanation: "The 'self' parameter refers to the instance of the class and is used to access instance variables and methods."
    },
    {
      question: "Which Python library is commonly used for data manipulation and analysis?",
      options: ["Pandas", "Flask", "Django", "Pygame"],
      correct_answer: "Pandas",
      explanation: "Pandas is a powerful library for data manipulation and analysis, providing data structures like DataFrames."
    },
    {
      question: "What is the output of: print(type([]))?",
      options: ["<class 'list'>", "<class 'dict'>", "<class 'tuple'>", "<class 'set'>"],
      correct_answer: "<class 'list'>",
      explanation: "Square brackets [] create an empty list in Python, so type([]) returns <class 'list'>."
    },
    {
      question: "Which keyword is used to handle exceptions in Python?",
      options: ["try-except", "catch-throw", "error-handle", "raise-handle"],
      correct_answer: "try-except",
      explanation: "Python uses try-except blocks for exception handling. Code that might raise an exception goes in try, and handling goes in except."
    },
    {
      question: "What is a lambda function in Python?",
      options: ["An anonymous function", "A built-in function", "A class method", "A decorator"],
      correct_answer: "An anonymous function",
      explanation: "Lambda functions are small anonymous functions defined with the lambda keyword, useful for short, simple operations."
    },
    {
      question: "Which method is used to add an element to the end of a list?",
      options: ["append()", "add()", "insert()", "push()"],
      correct_answer: "append()",
      explanation: "The append() method adds a single element to the end of a list in Python."
    },
    {
      question: "What is the difference between '==' and 'is' in Python?",
      options: ["'==' compares values, 'is' compares identity", "'==' compares identity, 'is' compares values", "They are the same", "'==' is for numbers, 'is' is for strings"],
      correct_answer: "'==' compares values, 'is' compares identity",
      explanation: "The '==' operator checks if values are equal, while 'is' checks if two variables point to the same object in memory."
    },
    {
      question: "Which of these is NOT a valid Python data type?",
      options: ["array", "list", "dict", "set"],
      correct_answer: "array",
      explanation: "Python doesn't have a built-in 'array' type (though there's an array module). The built-in types are list, dict, set, and tuple."
    }
  ],

  // JavaScript
  javascript: [
    {
      question: "What is the correct way to declare a constant in JavaScript?",
      options: ["const myVar = 5;", "constant myVar = 5;", "let myVar = 5;", "var myVar = 5;"],
      correct_answer: "const myVar = 5;",
      explanation: "The 'const' keyword is used to declare constants in JavaScript that cannot be reassigned."
    },
    {
      question: "Which method is used to add elements to the end of an array?",
      options: ["push()", "append()", "add()", "insert()"],
      correct_answer: "push()",
      explanation: "The push() method adds one or more elements to the end of an array and returns the new length."
    },
    {
      question: "What does '===' check in JavaScript?",
      options: ["Value and type equality", "Only value equality", "Only type equality", "Reference equality"],
      correct_answer: "Value and type equality",
      explanation: "The '===' operator checks for strict equality, comparing both value and type without type coercion."
    },
    {
      question: "Which keyword is used to define a function in JavaScript?",
      options: ["function", "def", "func", "method"],
      correct_answer: "function",
      explanation: "JavaScript uses the 'function' keyword to define functions, or arrow function syntax (=>) in modern JS."
    },
    {
      question: "What is the purpose of 'async/await' in JavaScript?",
      options: ["Handle asynchronous operations", "Create classes", "Define variables", "Loop through arrays"],
      correct_answer: "Handle asynchronous operations",
      explanation: "async/await provides a cleaner syntax for working with Promises and handling asynchronous operations in JavaScript."
    },
    {
      question: "Which method converts a JSON string to a JavaScript object?",
      options: ["JSON.parse()", "JSON.stringify()", "JSON.convert()", "JSON.toObject()"],
      correct_answer: "JSON.parse()",
      explanation: "JSON.parse() parses a JSON string and returns the corresponding JavaScript object."
    },
    {
      question: "What is the output of: typeof null?",
      options: ["object", "null", "undefined", "number"],
      correct_answer: "object",
      explanation: "Due to a legacy bug in JavaScript, typeof null returns 'object', even though null is a primitive value."
    },
    {
      question: "Which array method creates a new array with all elements that pass a test?",
      options: ["filter()", "map()", "reduce()", "find()"],
      correct_answer: "filter()",
      explanation: "The filter() method creates a new array containing only elements that satisfy the provided testing function."
    },
    {
      question: "What is a closure in JavaScript?",
      options: ["A function with access to its outer scope", "A way to close files", "A loop structure", "A data type"],
      correct_answer: "A function with access to its outer scope",
      explanation: "A closure is a function that has access to variables in its outer (enclosing) scope, even after the outer function has returned."
    },
    {
      question: "Which of the following is NOT a primitive data type in JavaScript?",
      options: ["Object", "String", "Number", "Boolean"],
      correct_answer: "Object",
      explanation: "Object is a complex data type. Primitive types in JavaScript are: string, number, boolean, null, undefined, symbol, and bigint."
    }
  ],

  // General Science
  science: [
    {
      question: "What is the chemical symbol for water?",
      options: ["H2O", "O2", "CO2", "H2"],
      correct_answer: "H2O",
      explanation: "Water molecules consist of two hydrogen atoms bonded to one oxygen atom, hence H2O."
    },
    {
      question: "Which planet is known as the Red Planet?",
      options: ["Mars", "Venus", "Jupiter", "Mercury"],
      correct_answer: "Mars",
      explanation: "Mars appears reddish due to iron oxide (rust) on its surface, earning it the nickname 'Red Planet'."
    },
    {
      question: "What is the powerhouse of the cell?",
      options: ["Mitochondria", "Nucleus", "Ribosome", "Golgi apparatus"],
      correct_answer: "Mitochondria",
      explanation: "Mitochondria generate most of the cell's energy (ATP) through cellular respiration, making them the cell's powerhouses."
    },
    {
      question: "What is the speed of light in a vacuum?",
      options: ["299,792,458 m/s", "150,000,000 m/s", "500,000,000 m/s", "100,000,000 m/s"],
      correct_answer: "299,792,458 m/s",
      explanation: "Light travels at approximately 299,792,458 meters per second in a vacuum, a fundamental constant in physics."
    },
    {
      question: "Which gas do plants absorb from the atmosphere during photosynthesis?",
      options: ["Carbon dioxide", "Oxygen", "Nitrogen", "Hydrogen"],
      correct_answer: "Carbon dioxide",
      explanation: "Plants absorb CO2 from the atmosphere and convert it to glucose and oxygen through photosynthesis."
    },
    {
      question: "What is the atomic number of carbon?",
      options: ["6", "12", "8", "14"],
      correct_answer: "6",
      explanation: "Carbon has an atomic number of 6, meaning it has 6 protons in its nucleus."
    },
    {
      question: "Which force keeps planets in orbit around the Sun?",
      options: ["Gravity", "Magnetism", "Friction", "Nuclear force"],
      correct_answer: "Gravity",
      explanation: "Gravitational attraction between the Sun and planets keeps them in orbital motion."
    },
    {
      question: "What is the most abundant gas in Earth's atmosphere?",
      options: ["Nitrogen", "Oxygen", "Carbon dioxide", "Argon"],
      correct_answer: "Nitrogen",
      explanation: "Nitrogen makes up about 78% of Earth's atmosphere, while oxygen comprises about 21%."
    },
    {
      question: "What is the pH of pure water?",
      options: ["7", "0", "14", "10"],
      correct_answer: "7",
      explanation: "Pure water has a neutral pH of 7 on the scale of 0-14, where 7 is neutral, below 7 is acidic, and above 7 is basic."
    },
    {
      question: "Which organ in the human body filters blood?",
      options: ["Kidneys", "Liver", "Heart", "Lungs"],
      correct_answer: "Kidneys",
      explanation: "The kidneys filter waste products and excess substances from the blood, producing urine."
    }
  ],

  // World History
  history: [
    {
      question: "In which year did World War II end?",
      options: ["1945", "1944", "1946", "1943"],
      correct_answer: "1945",
      explanation: "World War II ended in 1945 with Germany's surrender in May and Japan's surrender in September."
    },
    {
      question: "Who was the first President of the United States?",
      options: ["George Washington", "Thomas Jefferson", "Abraham Lincoln", "John Adams"],
      correct_answer: "George Washington",
      explanation: "George Washington served as the first President of the United States from 1789 to 1797."
    },
    {
      question: "Which ancient civilization built the pyramids?",
      options: ["Egyptian", "Roman", "Greek", "Mesopotamian"],
      correct_answer: "Egyptian",
      explanation: "The ancient Egyptians built the pyramids as tombs for their pharaohs, with the Great Pyramid of Giza being the most famous."
    },
    {
      question: "When did the French Revolution begin?",
      options: ["1789", "1776", "1804", "1815"],
      correct_answer: "1789",
      explanation: "The French Revolution began in 1789 with the storming of the Bastille on July 14th."
    },
    {
      question: "Who wrote the Declaration of Independence?",
      options: ["Thomas Jefferson", "Benjamin Franklin", "John Adams", "George Washington"],
      correct_answer: "Thomas Jefferson",
      explanation: "Thomas Jefferson was the principal author of the Declaration of Independence, adopted on July 4, 1776."
    }
  ],

  // Mathematics
  math: [
    {
      question: "What is the value of π (pi) to two decimal places?",
      options: ["3.14", "3.12", "3.16", "3.18"],
      correct_answer: "3.14",
      explanation: "Pi (π) is approximately 3.14159..., which rounds to 3.14 at two decimal places."
    },
    {
      question: "What is the sum of angles in a triangle?",
      options: ["180 degrees", "360 degrees", "90 degrees", "270 degrees"],
      correct_answer: "180 degrees",
      explanation: "The interior angles of any triangle always sum to 180 degrees, a fundamental property of Euclidean geometry."
    },
    {
      question: "What is the square root of 144?",
      options: ["12", "14", "10", "16"],
      correct_answer: "12",
      explanation: "The square root of 144 is 12 because 12 × 12 = 144."
    },
    {
      question: "What is the derivative of x²?",
      options: ["2x", "x", "x²", "2x²"],
      correct_answer: "2x",
      explanation: "Using the power rule of differentiation, the derivative of x² is 2x."
    },
    {
      question: "What is the Pythagorean theorem?",
      options: ["a² + b² = c²", "a + b = c", "a² = b² + c²", "abc = 180"],
      correct_answer: "a² + b² = c²",
      explanation: "The Pythagorean theorem states that in a right triangle, the square of the hypotenuse equals the sum of squares of the other two sides."
    }
  ]
};

// Fallback generic questions for topics not in the bank
const generateGenericQuestion = (topic: string, index: number, difficulty: string): QuizQuestion => {
  const genericQuestions = [
    {
      q: `What is a fundamental concept related to ${topic}?`,
      opts: ["Understanding core principles", "Applying practical techniques", "Analyzing theoretical frameworks", "Evaluating best practices"]
    },
    {
      q: `Which approach is most effective when working with ${topic}?`,
      opts: ["Following established methodologies", "Experimenting with new techniques", "Combining multiple strategies", "Adapting to specific contexts"]
    },
    {
      q: `What is an important consideration when learning ${topic}?`,
      opts: ["Building a strong foundation", "Practicing regularly", "Seeking expert guidance", "Staying updated with latest developments"]
    },
    {
      q: `How can ${topic} be best applied in practice?`,
      opts: ["Through hands-on experience", "By studying real-world examples", "With systematic problem-solving", "Using iterative improvement"]
    },
    {
      q: `What skill is essential for mastering ${topic}?`,
      opts: ["Critical thinking and analysis", "Attention to detail", "Creative problem-solving", "Continuous learning"]
    }
  ];

  const template = genericQuestions[index % genericQuestions.length];
  const shuffled = [...template.opts].sort(() => Math.random() - 0.5);
  const correct_answer = shuffled[0];

  let explanation = "";
  switch (difficulty) {
    case "easy":
      explanation = `The correct answer is "${correct_answer}". This represents a key aspect of ${topic}.`;
      break;
    case "medium":
      explanation = `"${correct_answer}" is correct because it highlights an important principle in ${topic} that helps build understanding.`;
      break;
    case "hard":
      explanation = `The answer is "${correct_answer}". This concept is crucial for advanced proficiency in ${topic}.`;
      break;
    default:
      explanation = `The correct answer is "${correct_answer}".`;
  }

  return {
    question: template.q,
    options: shuffled,
    correct_answer,
    explanation
  };
};

const matchTopic = (topic: string): string | null => {
  const normalizedTopic = topic.toLowerCase().trim();

  // Check for exact or partial matches
  if (normalizedTopic.includes('python') || normalizedTopic.includes('py')) return 'python';
  if (normalizedTopic.includes('javascript') || normalizedTopic.includes('js')) return 'javascript';
  if (normalizedTopic.includes('science') || normalizedTopic.includes('biology') ||
    normalizedTopic.includes('chemistry') || normalizedTopic.includes('physics')) return 'science';
  if (normalizedTopic.includes('history') || normalizedTopic.includes('historical')) return 'history';
  if (normalizedTopic.includes('math') || normalizedTopic.includes('algebra') ||
    normalizedTopic.includes('calculus')) return 'math';

  return null;
};

const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export const generateMockQuiz = (topic: string, numQuestions: number, difficulty: string): MockQuizData => {
  const matchedTopic = matchTopic(topic);
  let questions: QuizQuestion[] = [];

  if (matchedTopic && topicQuestionBanks[matchedTopic]) {
    // Use topic-specific questions
    const availableQuestions = [...topicQuestionBanks[matchedTopic]];
    const shuffledQuestions = shuffleArray(availableQuestions);

    // Take requested number of questions, or all available if fewer
    questions = shuffledQuestions.slice(0, Math.min(numQuestions, shuffledQuestions.length));

    // If we need more questions, generate generic ones to fill the gap
    const remaining = numQuestions - questions.length;
    for (let i = 0; i < remaining; i++) {
      questions.push(generateGenericQuestion(topic, i, difficulty));
    }
  } else {
    // Use generic questions for unknown topics
    for (let i = 0; i < numQuestions; i++) {
      questions.push(generateGenericQuestion(topic, i, difficulty));
    }
  }

  return { questions };
};
