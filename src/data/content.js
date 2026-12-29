import { BrainCircuit, Code2, Globe2, MessageCircle } from 'lucide-react';

export const courses = [
  {
    id: 1,
    category: 'Technology',
    level: 'Beginner',
    title: 'Python for Real-World Problem Solving',
    desc: 'Learn core Python by building tools you can actually use.',
    duration: '6 weeks',
    color: 'blue',
    icon: Code2,
    tag: 'Most popular',
    skills: ['Python basics', 'Logic', 'Data handling', 'Automation'],
    xpPerLesson: 25,
    lessons: [
      {
        id: 'py-1',
        title: 'Thinking like a problem solver',
        duration: '15 min',
        summary: 'Break messy everyday problems into clear inputs, steps, and outputs before writing a single line of code.',
        takeaways: [
          'Define the input data you already have and the exact output you need.',
          'Write steps in plain language first (pseudocode) to catch gaps early.',
          'Start with the smallest working version, then improve one piece at a time.'
        ],
        quiz: {
          question: 'What is the best first step before writing Python code for a task?',
          options: [
            'Memorize advanced libraries',
            'Break the problem into inputs, steps, and outputs',
            'Copy a large script from the internet'
          ],
          answer: 1
        }
      },
      {
        id: 'py-2',
        title: 'Variables, types, and clean input',
        duration: '20 min',
        summary: 'Store numbers, text, and yes/no flags accurately so calculations never surprise you.',
        takeaways: [
          'Use descriptive variable names like monthly_budget instead of x.',
          'Convert text from input() into int or float before doing math.',
          'Format results cleanly using f-strings like f"Total: ₹{total:.2f}".'
        ],
        quiz: {
          question: 'Which Python type should you use to calculate prices with decimals?',
          options: ['str', 'float', 'bool'],
          answer: 1
        }
      },
      {
        id: 'py-3',
        title: 'Decisions and repeating tasks',
        duration: '25 min',
        summary: 'Use if/elif/else and loops to automate choices and process lists of items.',
        takeaways: [
          'Guard edge cases like empty lists or negative values with if checks.',
          'Use for loops when iterating over known items, while loops when waiting on a condition.',
          'Keep loop bodies short by moving tricky logic into helper functions.'
        ],
        quiz: {
          question: 'When is a for loop usually the clearest choice?',
          options: [
            'When walking through every item in a list',
            'When storing a single number',
            'When defining a static string'
          ],
          answer: 0
        }
      },
      {
        id: 'py-4',
        title: 'Lists, dictionaries, and mini-reports',
        duration: '25 min',
        summary: 'Organize structured data such as expenses or study logs and summarize totals in seconds.',
        takeaways: [
          'Lists keep ordered sequences; dictionaries map keys like "food" to totals.',
          'Use dict.get(key, 0) to safely accumulate running sums.',
          'Combine loops with dictionaries to build instant category summaries.'
        ],
        quiz: {
          question: 'Which data structure maps a category name directly to its total spend?',
          options: ['Dictionary (dict)', 'Integer (int)', 'Boolean (bool)'],
          answer: 0
        }
      },
      {
        id: 'py-5',
        title: 'Mini-project: Personal expense summary',
        duration: '35 min',
        summary: 'Assemble everything into a working script that categorizes spending and flags budget alerts.',
        takeaways: [
          'Read entries in a loop until the user types "done".',
          'Calculate total spent, highest category, and remaining budget.',
          'Print a friendly summary report anyone can understand at a glance.'
        ],
        quiz: {
          question: 'What makes a mini-project portfolio-ready?',
          options: [
            'Having the longest possible file',
            'Solving a clear need with readable code and sample output',
            'Skipping input checks completely'
          ],
          answer: 1
        }
      }
    ]
  },
  {
    id: 2,
    category: 'Technology',
    level: 'Beginner',
    title: 'AI Foundations: From Ideas to Impact',
    desc: 'Understand AI concepts and build your first intelligent solution.',
    duration: '4 weeks',
    color: 'violet',
    icon: BrainCircuit,
    tag: 'New path',
    skills: ['AI literacy', 'Prompting', 'Data quality', 'Responsible AI'],
    xpPerLesson: 25,
    lessons: [
      {
        id: 'ai-1',
        title: 'How modern AI actually learns',
        duration: '15 min',
        summary: 'Demystify models, training data, and predictions using clear everyday analogies.',
        takeaways: [
          'AI finds statistical patterns in examples rather than following hand-written rules.',
          'Better, more representative data usually beats a slightly bigger model.',
          'Models predict likely outputs—always verify critical facts.'
        ],
        quiz: {
          question: 'Why can an AI model occasionally give a confident wrong answer?',
          options: [
            'It predicts plausible patterns, not guaranteed truth',
            'It runs out of battery mid-sentence',
            'Computers always add random errors'
          ],
          answer: 0
        }
      },
      {
        id: 'ai-2',
        title: 'Asking better questions (prompt craft)',
        duration: '20 min',
        summary: 'Turn vague prompts into structured instructions with role, context, constraints, and format.',
        takeaways: [
          'Include the goal, audience, and desired output format.',
          'Provide one or two short examples when tone or structure matters.',
          'Iterate in short follow-up steps instead of rewriting everything.'
        ],
        quiz: {
          question: 'Which prompt usually produces the most useful output?',
          options: [
            'Help me study',
            'Explain Newton’s second law to a class 9 student with 2 everyday examples in bullets',
            'Physics please'
          ],
          answer: 1
        }
      },
      {
        id: 'ai-3',
        title: 'Evaluating bias, safety, and limits',
        duration: '20 min',
        summary: 'Learn practical checks to spot bias, protect privacy, and use AI responsibly.',
        takeaways: [
          'Never paste passwords, private IDs, or sensitive personal data into public tools.',
          'Test outputs across diverse examples to detect unfair assumptions.',
          'Keep humans in the loop for decisions that affect grades, health, or finances.'
        ],
        quiz: {
          question: 'What information should you keep out of public AI prompts?',
          options: ['Public textbook topics', 'Passwords and private personal details', 'Practice quiz ideas'],
          answer: 1
        }
      },
      {
        id: 'ai-4',
        title: 'Design your first AI-assisted workflow',
        duration: '30 min',
        summary: 'Pick a real bottleneck—studying, summarizing notes, or planning—and build a repeatable AI workflow.',
        takeaways: [
          'Map which step needs human judgment vs. quick drafting or organization.',
          'Document your prompt template so you can reuse and refine it.',
          'Measure time saved and accuracy across three real tries.'
        ],
        quiz: {
          question: 'What is a key sign of an effective AI workflow?',
          options: [
            'Zero human review',
            'Repeatable steps with clear quality checks',
            'Using AI for tasks that do not need it'
          ],
          answer: 1
        }
      }
    ]
  },
  {
    id: 3,
    category: 'Career skills',
    level: 'All levels',
    title: 'Communication for the Modern Workplace',
    desc: 'Practice clear writing, presentations, and confident collaboration.',
    duration: '3 weeks',
    color: 'amber',
    icon: MessageCircle,
    tag: 'Career ready',
    skills: ['Clear writing', 'Presenting', 'Feedback', 'Collaboration'],
    xpPerLesson: 20,
    lessons: [
      {
        id: 'cm-1',
        title: 'Lead with the main point',
        duration: '15 min',
        summary: 'Structure emails, messages, and updates so readers grasp the key takeaway in 10 seconds.',
        takeaways: [
          'Put your ask or conclusion in the very first line.',
          'Use short paragraphs and bullet points for details and dates.',
          'End with one clear next step and owner.'
        ],
        quiz: {
          question: 'Where should the main request go in a workplace message?',
          options: ['Hidden at the very end', 'Clear and early near the top', 'In a separate riddle'],
          answer: 1
        }
      },
      {
        id: 'cm-2',
        title: 'Structuring a 3-minute story',
        duration: '20 min',
        summary: 'Present ideas calmly using Problem → Approach → Result.',
        takeaways: [
          'Open with why the topic matters to your audience right now.',
          'Limit each slide or section to one memorable idea.',
          'Practice out loud once with a timer to cut filler words.'
        ],
        quiz: {
          question: 'Which framework keeps a short project presentation focused?',
          options: ['Problem → Approach → Result', 'Random facts → Long apology → End', 'Reading every slide word-for-word'],
          answer: 0
        }
      },
      {
        id: 'cm-3',
        title: 'Giving and receiving useful feedback',
        duration: '20 min',
        summary: 'Share critique that improves work without sounding harsh—and turn feedback into growth.',
        takeaways: [
          'Focus on the specific work and outcome, not the person.',
          'Pair an observation with one concrete suggestion.',
          'When receiving feedback, thank the person and clarify the top priority.'
        ],
        quiz: {
          question: 'Which piece of feedback is most actionable?',
          options: [
            'This slide feels bad.',
            'Trimming the bullet list from 10 lines to 3 will make the key metric stand out.',
            'Just redo everything.'
          ],
          answer: 1
        }
      },
      {
        id: 'cm-4',
        title: 'Collaborating across teams',
        duration: '20 min',
        summary: 'Align expectations, share progress early, and unblock teammates constructively.',
        takeaways: [
          'Share brief weekly check-ins: Done, Next, Blocked.',
          'Ask clarifying questions early rather than guessing requirements.',
          'Document decisions in one shared note so nothing gets lost.'
        ],
        quiz: {
          question: 'What is the best time to mention a blocker on a shared project?',
          options: ['After the deadline passes', 'As soon as you spot it', 'Never'],
          answer: 1
        }
      }
    ]
  },
  {
    id: 4,
    category: 'Technology',
    level: 'Intermediate',
    title: 'Web Development: Build and Launch',
    desc: 'Turn an idea into a responsive website and publish it online.',
    duration: '8 weeks',
    color: 'teal',
    icon: Globe2,
    tag: 'Project based',
    skills: ['HTML/CSS', 'JavaScript', 'React', 'Responsive UI'],
    xpPerLesson: 30,
    lessons: [
      {
        id: 'web-1',
        title: 'Semantic HTML that works for everyone',
        duration: '20 min',
        summary: 'Structure pages with meaningful landmarks so browsers, screen readers, and search engines understand your content.',
        takeaways: [
          'Use header, nav, main, section, and footer instead of endless nested divs.',
          'Give every button a clear label and use real buttons for actions.',
          'Keep heading hierarchy logical (one main h1, then h2, h3).'
        ],
        quiz: {
          question: 'Why should interactive clicks use a <button> instead of a plain <div>?',
          options: [
            'Buttons include built-in keyboard and screen-reader support',
            'Divs cannot have text',
            'Buttons never need CSS'
          ],
          answer: 0
        }
      },
      {
        id: 'web-2',
        title: 'Modern layouts with Flex & Grid',
        duration: '25 min',
        summary: 'Design crisp, mobile-friendly cards and dashboards without fragile positioning hacks.',
        takeaways: [
          'Use Flexbox for 1D rows/toolbars and Grid for 2D card layouts.',
          'Apply gap for consistent spacing between sibling items.',
          'Test your UI at 360px, 768px, and 1280px widths.'
        ],
        quiz: {
          question: 'Which CSS layout tool is usually best for a 3-column card grid?',
          options: ['CSS Grid', 'float: left', 'table tags'],
          answer: 0
        }
      },
      {
        id: 'web-3',
        title: 'State & interactivity in React',
        duration: '30 min',
        summary: 'Keep data in one source of truth and derive filters, progress, and UI states cleanly.',
        takeaways: [
          'Store minimal state and compute derived values like filtered lists on the fly.',
          'Update arrays and objects immutably so React re-renders reliably.',
          'Persist lightweight preferences in localStorage or a backend.'
        ],
        quiz: {
          question: 'How should you add an item to a React state array?',
          options: [
            'Mutate with state.push(item)',
            'Create a new array with setState(prev => [...prev, item])',
            'Reload the entire page'
          ],
          answer: 1
        }
      },
      {
        id: 'web-4',
        title: 'Shipping and polishing your app',
        duration: '25 min',
        summary: 'Verify builds, check mobile spacing, clean debug artifacts, and deploy with confidence.',
        takeaways: [
          'Run npm run build before sharing to catch missing imports or syntax errors.',
          'Remove leftover test buttons, console noise, and hardcoded placeholder text.',
          'Double-check loading, empty, and error states for a trustworthy feel.'
        ],
        quiz: {
          question: 'What command checks that your Vite app bundles cleanly for production?',
          options: ['npm run build', 'npm cache clean', 'git status'],
          answer: 0
        }
      }
    ]
  }
];

export const challenges = [
  {
    id: 'ch-expense',
    title: 'Build a personal expense tracker',
    skill: 'Python · Logic · Data handling',
    time: '2–3 hours',
    difficulty: 'Beginner',
    reward: '120 XP',
    xp: 120,
    icon: '₹',
    color: 'mint',
    brief: 'Create a simple tool that lets someone log daily expenses by category (food, transport, books, fun), calculates totals, and flags when they cross a weekly budget.',
    steps: [
      'Define at least 3 expense categories and a weekly budget limit.',
      'Store entries with item name, amount, and category.',
      'Calculate the grand total and spend per category.',
      'Display a warning if spending passes 80% of the budget.'
    ],
    hint: 'Start with a Python dictionary like totals = {"food": 0, "travel": 0} and add each amount using totals[cat] = totals.get(cat, 0) + amount.'
  },
  {
    id: 'ch-misinfo',
    title: 'Spot misleading information online',
    skill: 'Digital literacy · Critical thinking',
    time: '30 minutes',
    difficulty: 'All levels',
    reward: '60 XP',
    xp: 60,
    icon: '◎',
    color: 'peach',
    brief: 'Pick one viral headline or forwarded message and evaluate whether it is credible using a structured fact-checking checklist.',
    steps: [
      'Identify the original source and publication date.',
      'Check if 2 independent, reputable sources report the same claim.',
      'Inspect emotionally charged wording or missing evidence.',
      'Write a 3-sentence verdict explaining why it is reliable or misleading.'
    ],
    hint: 'Try reading laterally: open a new tab and search the claim plus the word "fact check" or the organization name before trusting the article itself.'
  },
  {
    id: 'ch-planner',
    title: 'Design a simple study planner',
    skill: 'Problem solving · Product thinking',
    time: '1–2 hours',
    difficulty: 'Beginner',
    reward: '90 XP',
    xp: 90,
    icon: '✳',
    color: 'lavender',
    brief: 'Design a realistic one-week study plan on paper, in a spreadsheet, or as a simple webpage that balances learning, active practice, and rest.',
    steps: [
      'List your top 3 subjects or skills and a specific goal for each.',
      'Assign short 45-minute focus blocks across 5 days.',
      'Include at least 2 self-testing/practice sessions (not just reading).',
      'Add one buffer slot for catching up or resting.'
    ],
    hint: 'Keep total daily study realistic—consistency over 5 days beats one exhausting marathon day.'
  }
];

export const initialCommunityPosts = [
  {
    id: 'post-1',
    author: 'Riya Sharma',
    initials: 'RS',
    tag: 'Projects',
    time: '2 hours ago',
    title: 'Finished my first Python expense tracker!',
    body: 'I kept it super simple—just a loop and a dictionary for categories. Seeing where my tea and snack money actually goes was eye-opening.',
    likes: 14,
    likedByMe: false,
    replies: [
      {
        id: 'rep-1',
        author: 'Manav Patel',
        time: '1 hour ago',
        text: 'Awesome work! Adding a weekly budget warning made mine way more useful too.'
      }
    ]
  },
  {
    id: 'post-2',
    author: 'Sneha Verma',
    initials: 'SV',
    tag: 'Questions',
    time: '5 hours ago',
    title: 'How do you stay consistent when college gets busy?',
    body: 'I usually miss days during exam weeks. Looking for lightweight habits to keep my learning momentum alive in 20 minutes a day.',
    likes: 9,
    likedByMe: false,
    replies: [
      {
        id: 'rep-2',
        author: 'Arjun Nair',
        time: '3 hours ago',
        text: 'Pick just one tiny lesson or review quiz right after dinner. Small wins protect the habit.'
      }
    ]
  },
  {
    id: 'post-3',
    author: 'Kabir Mehta',
    initials: 'KM',
    tag: 'Wins',
    time: '1 day ago',
    title: 'Applied the Problem → Approach → Result format in a presentation',
    body: 'Cut my slide deck in half and got much clearer questions from our professor and team. Definitely keeping that structure!',
    likes: 21,
    likedByMe: false,
    replies: []
  }
];

export function recommendPaths(answers) {
  const scores = { 1: 0, 2: 0, 3: 0, 4: 0 };

  if (answers.goal === 'Build practical skills') {
    scores[1] += 3;
    scores[4] += 2;
  } else if (answers.goal === 'Prepare for a career') {
    scores[3] += 3;
    scores[4] += 2;
    scores[1] += 1;
  } else if (answers.goal === 'Explore a new subject') {
    scores[2] += 3;
    scores[1] += 1;
  } else if (answers.goal === 'Improve academic performance') {
    scores[1] += 2;
    scores[2] += 2;
    scores[3] += 1;
  }

  if (answers.level === 'Beginner') {
    scores[1] += 2;
    scores[2] += 2;
    scores[3] += 1;
  } else if (answers.level === 'Some experience') {
    scores[1] += 1;
    scores[4] += 2;
    scores[2] += 1;
  } else if (answers.level === 'Confident') {
    scores[4] += 3;
    scores[2] += 1;
    scores[3] += 1;
  }

  if (answers.interest === 'Coding & Python') scores[1] += 4;
  if (answers.interest === 'AI & Data') scores[2] += 4;
  if (answers.interest === 'Web & Projects') scores[4] += 4;
  if (answers.interest === 'Career & Communication') scores[3] += 4;

  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => Number(id))
    .slice(0, 2);
}

export function getLevelInfo(xp) {
  const thresholds = [
    { level: 1, title: 'Curious Starter', min: 0, max: 100 },
    { level: 2, title: 'Active Builder', min: 100, max: 250 },
    { level: 3, title: 'Practical Solver', min: 250, max: 450 },
    { level: 4, title: 'Skill Explorer', min: 450, max: 700 },
    { level: 5, title: 'Capable Creator', min: 700, max: 1000 }
  ];

  const current =
    [...thresholds].reverse().find(t => xp >= t.min) || thresholds[0];
  const progress = Math.min(
    100,
    Math.round(((xp - current.min) / (current.max - current.min)) * 100)
  );
  return { ...current, progress, toNext: Math.max(0, current.max - xp) };
}

export function calculateStreak(activeDates = []) {
  if (!activeDates.length) return 0;
  const set = new Set(activeDates);
  const today = new Date();
  const fmt = (d) => d.toISOString().slice(0, 10);

  let streak = 0;
  const cursor = new Date(today);
  if (!set.has(fmt(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (set.has(fmt(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
