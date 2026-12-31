-- =========================================================================
-- EduSphere — Seed Modules, Lessons, Diagnostics & Protected Answer Keys
-- Safe & Idempotent: uses fixed UUIDs/IDs with ON CONFLICT DO UPDATE.
-- Run in Supabase Dashboard → SQL Editor AFTER 005 and 006.
-- =========================================================================

-- 1. Update courses with skills and published flag
UPDATE public.courses SET
  skills = '["Python basics", "Logic", "Data handling", "Automation"]'::jsonb,
  published = TRUE
WHERE id = 1;

UPDATE public.courses SET
  skills = '["AI literacy", "Prompting", "Data quality", "Responsible AI"]'::jsonb,
  published = TRUE
WHERE id = 2;

UPDATE public.courses SET
  skills = '["Clear writing", "Presenting", "Feedback", "Collaboration"]'::jsonb,
  published = TRUE
WHERE id = 3;

UPDATE public.courses SET
  skills = '["HTML/CSS", "JavaScript", "React", "Responsive UI"]'::jsonb,
  published = TRUE
WHERE id = 4;

-- 2. Seed Modules
INSERT INTO public.modules (id, course_id, title, position)
VALUES
  ('mod-py-1', 1, 'Core Python Thinking & Data', 1),
  ('mod-ai-1', 2, 'Practical AI Foundations', 1),
  ('mod-cm-1', 3, 'Workplace Communication', 1),
  ('mod-web-1', 4, 'Modern Frontend & React', 1)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  position = EXCLUDED.position;

-- 3. Seed Lessons (with inline quick-check quiz data)
INSERT INTO public.lessons (id, course_id, module_id, title, duration, summary, takeaways, quiz, position)
VALUES
  ('py-1', 1, 'mod-py-1', 'Thinking like a problem solver', '15 min',
   'Break messy everyday problems into clear inputs, steps, and outputs before writing a single line of code.',
   '["Define the input data you already have and the exact output you need.","Write steps in plain language first (pseudocode) to catch gaps early.","Start with the smallest working version, then improve one piece at a time."]'::jsonb,
   '{"question":"What is the best first step before writing Python code for a task?","options":["Memorize advanced libraries","Break the problem into inputs, steps, and outputs","Copy a large script from the internet"],"answer":1}'::jsonb,
   1),
  ('py-2', 1, 'mod-py-1', 'Variables, types, and clean input', '20 min',
   'Store numbers, text, and yes/no flags accurately so calculations never surprise you.',
   '["Use descriptive variable names like monthly_budget instead of x.","Convert text from input() into int or float before doing math.","Format results cleanly using f-strings like f\"Total: ₹{total:.2f}\"."]'::jsonb,
   '{"question":"Which Python type should you use to calculate prices with decimals?","options":["str","float","bool"],"answer":1}'::jsonb,
   2),
  ('py-3', 1, 'mod-py-1', 'Decisions and repeating tasks', '25 min',
   'Use if/elif/else and loops to automate choices and process lists of items.',
   '["Guard edge cases like empty lists or negative values with if checks.","Use for loops when iterating over known items, while loops when waiting on a condition.","Keep loop bodies short by moving tricky logic into helper functions."]'::jsonb,
   '{"question":"When is a for loop usually the clearest choice?","options":["When walking through every item in a list","When storing a single number","When defining a static string"],"answer":0}'::jsonb,
   3),
  ('py-4', 1, 'mod-py-1', 'Lists, dictionaries, and mini-reports', '25 min',
   'Organize structured data such as expenses or study logs and summarize totals in seconds.',
   '["Lists keep ordered sequences; dictionaries map keys like \"food\" to totals.","Use dict.get(key, 0) to safely accumulate running sums.","Combine loops with dictionaries to build instant category summaries."]'::jsonb,
   '{"question":"Which data structure maps a category name directly to its total spend?","options":["Dictionary (dict)","Integer (int)","Boolean (bool)"],"answer":0}'::jsonb,
   4),
  ('py-5', 1, 'mod-py-1', 'Mini-project: Personal expense summary', '35 min',
   'Assemble everything into a working script that categorizes spending and flags budget alerts.',
   '["Read entries in a loop until the user types \"done\".","Calculate total spent, highest category, and remaining budget.","Print a friendly summary report anyone can understand at a glance."]'::jsonb,
   '{"question":"What makes a mini-project portfolio-ready?","options":["Having the longest possible file","Solving a clear need with readable code and sample output","Skipping input checks completely"],"answer":1}'::jsonb,
   5),
  ('ai-1', 2, 'mod-ai-1', 'How modern AI actually learns', '15 min',
   'Demystify models, training data, and predictions using clear everyday analogies.',
   '["AI finds statistical patterns in examples rather than following hand-written rules.","Better, more representative data usually beats a slightly bigger model.","Models predict likely outputs—always verify critical facts."]'::jsonb,
   '{"question":"Why can an AI model occasionally give a confident wrong answer?","options":["It predicts plausible patterns, not guaranteed truth","It runs out of battery mid-sentence","Computers always add random errors"],"answer":0}'::jsonb,
   1),
  ('ai-2', 2, 'mod-ai-1', 'Asking better questions (prompt craft)', '20 min',
   'Turn vague prompts into structured instructions with role, context, constraints, and format.',
   '["Include the goal, audience, and desired output format.","Provide one or two short examples when tone or structure matters.","Iterate in short follow-up steps instead of rewriting everything."]'::jsonb,
   '{"question":"Which prompt usually produces the most useful output?","options":["Help me study","Explain Newton''s second law to a class 9 student with 2 everyday examples in bullets","Physics please"],"answer":1}'::jsonb,
   2),
  ('ai-3', 2, 'mod-ai-1', 'Evaluating bias, safety, and limits', '20 min',
   'Learn practical checks to spot bias, protect privacy, and use AI responsibly.',
   '["Never paste passwords, private IDs, or sensitive personal data into public tools.","Test outputs across diverse examples to detect unfair assumptions.","Keep humans in the loop for decisions that affect grades, health, or finances."]'::jsonb,
   '{"question":"What information should you keep out of public AI prompts?","options":["Public textbook topics","Passwords and private personal details","Practice quiz ideas"],"answer":1}'::jsonb,
   3),
  ('ai-4', 2, 'mod-ai-1', 'Design your first AI-assisted workflow', '30 min',
   'Pick a real bottleneck—studying, summarizing notes, or planning—and build a repeatable AI workflow.',
   '["Map which step needs human judgment vs. quick drafting or organization.","Document your prompt template so you can reuse and refine it.","Measure time saved and accuracy across three real tries."]'::jsonb,
   '{"question":"What is a key sign of an effective AI workflow?","options":["Zero human review","Repeatable steps with clear quality checks","Using AI for tasks that do not need it"],"answer":1}'::jsonb,
   4),
  ('cm-1', 3, 'mod-cm-1', 'Lead with the main point', '15 min',
   'Structure emails, messages, and updates so readers grasp the key takeaway in 10 seconds.',
   '["Put your ask or conclusion in the very first line.","Use short paragraphs and bullet points for details and dates.","End with one clear next step and owner."]'::jsonb,
   '{"question":"Where should the main request go in a workplace message?","options":["Hidden at the very end","Clear and early near the top","In a separate riddle"],"answer":1}'::jsonb,
   1),
  ('cm-2', 3, 'mod-cm-1', 'Structuring a 3-minute story', '20 min',
   'Present ideas calmly using Problem → Approach → Result.',
   '["Open with why the topic matters to your audience right now.","Limit each slide or section to one memorable idea.","Practice out loud once with a timer to cut filler words."]'::jsonb,
   '{"question":"Which framework keeps a short project presentation focused?","options":["Problem → Approach → Result","Random facts → Long apology → End","Reading every slide word-for-word"],"answer":0}'::jsonb,
   2),
  ('cm-3', 3, 'mod-cm-1', 'Giving and receiving useful feedback', '20 min',
   'Share critique that improves work without sounding harsh—and turn feedback into growth.',
   '["Focus on the specific work and outcome, not the person.","Pair an observation with one concrete suggestion.","When receiving feedback, thank the person and clarify the top priority."]'::jsonb,
   '{"question":"Which piece of feedback is most actionable?","options":["This slide feels bad.","Trimming the bullet list from 10 lines to 3 will make the key metric stand out.","Just redo everything."],"answer":1}'::jsonb,
   3),
  ('cm-4', 3, 'mod-cm-1', 'Collaborating across teams', '20 min',
   'Align expectations, share progress early, and unblock teammates constructively.',
   '["Share brief weekly check-ins: Done, Next, Blocked.","Ask clarifying questions early rather than guessing requirements.","Document decisions in one shared note so nothing gets lost."]'::jsonb,
   '{"question":"What is the best time to mention a blocker on a shared project?","options":["After the deadline passes","As soon as you spot it","Never"],"answer":1}'::jsonb,
   4),
  ('web-1', 4, 'mod-web-1', 'Semantic HTML that works for everyone', '20 min',
   'Structure pages with meaningful landmarks so browsers, screen readers, and search engines understand your content.',
   '["Use header, nav, main, section, and footer instead of endless nested divs.","Give every button a clear label and use real buttons for actions.","Keep heading hierarchy logical (one main h1, then h2, h3)."]'::jsonb,
   '{"question":"Why should interactive clicks use a <button> instead of a plain <div>?","options":["Buttons include built-in keyboard and screen-reader support","Divs cannot have text","Buttons never need CSS"],"answer":0}'::jsonb,
   1),
  ('web-2', 4, 'mod-web-1', 'Modern layouts with Flex & Grid', '25 min',
   'Design crisp, mobile-friendly cards and dashboards without fragile positioning hacks.',
   '["Use Flexbox for 1D rows/toolbars and Grid for 2D card layouts.","Apply gap for consistent spacing between sibling items.","Test your UI at 360px, 768px, and 1280px widths."]'::jsonb,
   '{"question":"Which CSS layout tool is usually best for a 3-column card grid?","options":["CSS Grid","float: left","table tags"],"answer":0}'::jsonb,
   2),
  ('web-3', 4, 'mod-web-1', 'State & interactivity in React', '30 min',
   'Keep data in one source of truth and derive filters, progress, and UI states cleanly.',
   '["Store minimal state and compute derived values like filtered lists on the fly.","Update arrays and objects immutably so React re-renders reliably.","Persist lightweight preferences in localStorage or a backend."]'::jsonb,
   '{"question":"How should you add an item to a React state array?","options":["Mutate with state.push(item)","Create a new array with setState(prev => [...prev, item])","Reload the entire page"],"answer":1}'::jsonb,
   3),
  ('web-4', 4, 'mod-web-1', 'Shipping and polishing your app', '25 min',
   'Verify builds, check mobile spacing, clean debug artifacts, and deploy with confidence.',
   '["Run npm run build before sharing to catch missing imports or syntax errors.","Remove leftover test buttons, console noise, and hardcoded placeholder text.","Double-check loading, empty, and error states for a trustworthy feel."]'::jsonb,
   '{"question":"What command checks that your Vite app bundles cleanly for production?","options":["npm run build","npm cache clean","git status"],"answer":0}'::jsonb,
   4)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  duration = EXCLUDED.duration,
  summary = EXCLUDED.summary,
  takeaways = EXCLUDED.takeaways,
  quiz = EXCLUDED.quiz,
  position = EXCLUDED.position;

-- 4. Seed Projects with steps and instructions
UPDATE public.projects SET
  steps = '["Define at least 3 expense categories and a weekly budget limit.","Store entries with item name, amount, and category.","Calculate the grand total and spend per category.","Display a warning if spending passes 80% of the budget."]'::jsonb,
  published = TRUE
WHERE id = 'ch-expense';

UPDATE public.projects SET
  steps = '["Identify the original source and publication date.","Check if 2 independent, reputable sources report the same claim.","Inspect emotionally charged wording or missing evidence.","Write a 3-sentence verdict explaining why it is reliable or misleading."]'::jsonb,
  published = TRUE
WHERE id = 'ch-misinfo';

UPDATE public.projects SET
  steps = '["List your top 3 subjects or skills and a specific goal for each.","Assign short 45-minute focus blocks across 5 days.","Include at least 2 self-testing/practice sessions (not just reading).","Add one buffer slot for catching up or resting."]'::jsonb,
  published = TRUE
WHERE id = 'ch-planner';

-- 5. Seed Diagnostic Assessments + Questions + Protected Answer Keys
INSERT INTO public.assessments (id, title, description, course_id, topic, difficulty, duration_minutes, published)
VALUES
  ('11111111-1111-4111-8111-111111111101',
   'EduSphere Core Skills Diagnostic',
   'Test your foundation across Python logic, AI literacy, web fundamentals, and communication. Graded securely on the server.',
   NULL,
   'Core Technology & Career Skills',
   'Beginner',
   5,
   TRUE),
  ('11111111-1111-4111-8111-111111111102',
   'Python Fundamentals Diagnostic',
   'Focused diagnostic covering variables, types, loops, and dictionaries.',
   1,
   'Python Programming',
   'Beginner',
   5,
   TRUE)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  topic = EXCLUDED.topic,
  published = TRUE;

INSERT INTO public.questions (id, assessment_id, question_text, question_type, topic, options, explanation, points, position)
VALUES
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101',
   'Which Python data structure maps category names like "food" directly to spending totals?',
   'mcq', 'Python Data Structures',
   '["Dictionary (dict)", "Boolean (bool)", "Integer (int)", "Float (float)"]'::jsonb,
   'Dictionaries store key-value pairs, making category-to-total lookups instant.', 1, 1),

  ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101',
   'Why should critical facts generated by an AI model always be verified?',
   'mcq', 'AI Literacy',
   '["AI predicts statistically plausible text rather than guaranteed truth", "AI models only read headlines", "Computers randomly invert numbers"]'::jsonb,
   'Language models generate likely continuations from patterns, so human verification is essential.', 1, 2),

  ('22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111101',
   'True or False: You should use a <button> element instead of a plain <div> for interactive actions so keyboard and screen-reader users can operate it.',
   'true_false', 'Web Accessibility',
   '["True", "False"]'::jsonb,
   'Native <button> elements automatically support Tab focus, Enter/Space activation, and assistive roles.', 1, 3),

  ('22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111101',
   'Which structure keeps a short 3-minute project presentation clear and engaging?',
   'mcq', 'Workplace Communication',
   '["Problem → Approach → Result", "Reading every line of code aloud", "Listing random facts without a goal"]'::jsonb,
   'Problem → Approach → Result immediately explains why the work matters and what you built.', 1, 4),

  ('22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111101',
   'Where should sensitive credentials like GEMINI_API_KEY be stored in a full-stack web app?',
   'mcq', 'Application Security',
   '["Inside server-side Edge Function secrets", "Inside frontend React JSX files", "Committed to README.md on GitHub"]'::jsonb,
   'Frontend files are bundled to the user browser; private API keys must stay strictly on the server.', 1, 5),

  ('22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111102',
   'In Python, what function converts text like "45.5" from input() into a decimal number for arithmetic?',
   'mcq', 'Python Types',
   '["float()", "str()", "len()"]'::jsonb,
   'float() converts numeric strings containing decimals into floating-point numbers.', 1, 1),

  ('22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111102',
   'Which dictionary method safely reads a count with a default of 0 if the key is missing?',
   'mcq', 'Python Dictionaries',
   '["totals.get(key, 0)", "totals.delete(key)", "totals.sort()"]'::jsonb,
   'dict.get(key, default) returns the fallback value without raising a KeyError.', 1, 2),

  ('22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111102',
   'True or False: Writing plain-language steps (pseudocode) before coding helps catch edge cases early.',
   'true_false', 'Problem Solving',
   '["True", "False"]'::jsonb,
   'Mapping inputs, steps, and edge cases first prevents wasted debugging time.', 1, 3),

  ('22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111102',
   'When should you choose a for loop over manually repeating lines?',
   'mcq', 'Control Flow',
   '["When processing every item in a list of expenses", "When storing a single constant number", "Never"]'::jsonb,
   'A for loop cleanly iterates across any list length without duplicating code.', 1, 4)
ON CONFLICT (id) DO UPDATE SET
  question_text = EXCLUDED.question_text,
  topic = EXCLUDED.topic,
  options = EXCLUDED.options,
  explanation = EXCLUDED.explanation,
  position = EXCLUDED.position;

INSERT INTO public.question_answer_keys (question_id, correct_answer)
VALUES
  ('22222222-2222-4222-8222-222222222201', 'Dictionary (dict)'),
  ('22222222-2222-4222-8222-222222222202', 'AI predicts statistically plausible text rather than guaranteed truth'),
  ('22222222-2222-4222-8222-222222222203', 'True'),
  ('22222222-2222-4222-8222-222222222204', 'Problem → Approach → Result'),
  ('22222222-2222-4222-8222-222222222205', 'Inside server-side Edge Function secrets'),
  ('22222222-2222-4222-8222-222222222206', 'float()'),
  ('22222222-2222-4222-8222-222222222207', 'totals.get(key, 0)'),
  ('22222222-2222-4222-8222-222222222208', 'True'),
  ('22222222-2222-4222-8222-222222222209', 'When processing every item in a list of expenses')
ON CONFLICT (question_id) DO UPDATE SET
  correct_answer = EXCLUDED.correct_answer;
