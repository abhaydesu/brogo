import type { FieldId, Level } from "./taxonomy";

export type PathModule = {
  title: string;
  goal: string;
  /** Library ids, in reading order. */
  read: string[];
  /** Optional deeper reading for those who want more. */
  extra?: string[];
  project: { title: string; steps: string[] };
};

export type StarterPath = {
  slug: string;
  field: FieldId;
  title: string;
  tagline: string;
  forWho: string;
  outcome: string;
  level: Level;
  weeks: number;
  modules: PathModule[];
};

export const PATHS: StarterPath[] = [
  {
    slug: "distributed-systems",
    field: "distributed-systems",
    title: "Distributed Systems, from zero",
    tagline: "Learn why many computers are harder than one, then build the pieces yourself.",
    forWho: "You can write a web server and want to understand what happens when it needs more than one machine.",
    outcome: "You'll be able to reason about failure, replication and consensus, and you'll have built a working MapReduce and Raft.",
    level: "beginner",
    weeks: 6,
    modules: [
      {
        title: "Why this is hard",
        goal: "Build intuition for latency, partial failure and the lack of a shared clock.",
        read: ["young-bloods", "latency-numbers", "backoff-jitter"],
        project: {
          title: "Simulate an unreliable network",
          steps: [
            "Write two processes that talk over TCP or HTTP.",
            "Add a proxy between them that randomly drops, delays and duplicates messages.",
            "Make the client correct anyway with timeouts, retries with jitter, and idempotency keys.",
          ],
        },
      },
      {
        title: "Ordering and time",
        goal: "Understand causality and why logical clocks beat wall clocks.",
        read: ["lamport-clocks", "the-log"],
        extra: ["cap-12-years"],
        project: {
          title: "Lamport and vector clocks",
          steps: [
            "Simulate three nodes exchanging messages.",
            "Stamp every event with a Lamport clock and print a total order.",
            "Upgrade to vector clocks and detect which events were concurrent.",
          ],
        },
      },
      {
        title: "Processing data at scale",
        goal: "See how simple programming models hide huge distributed complexity.",
        read: ["mapreduce", "gfs"],
        extra: ["spark-rdd"],
        project: {
          title: "Build MapReduce",
          steps: [
            "A coordinator hands out map tasks, then reduce tasks, to worker processes.",
            "Workers write intermediate files partitioned by hash(key) mod R.",
            "Kill a worker mid-job. The coordinator should reassign its task after a timeout.",
          ],
        },
      },
      {
        title: "Agreement",
        goal: "Learn how a cluster agrees on a single history despite crashes.",
        read: ["raft"],
        extra: ["paxos-simple", "zookeeper"],
        project: {
          title: "Implement Raft",
          steps: [
            "Leader election with randomized timeouts. Test it by partitioning the leader.",
            "Log replication with the commit index. Use Figure 2 as your checklist.",
            "Build a tiny replicated key-value store on top of your log.",
          ],
        },
      },
      {
        title: "Real systems",
        goal: "See the theory under production pressure.",
        read: ["dynamo", "tail-at-scale", "discord-trillions"],
        extra: ["spanner", "bigtable", "figma-multiplayer"],
        project: {
          title: "Consistent hashing ring",
          steps: [
            "Implement a hash ring with virtual nodes.",
            "Measure key movement when nodes join or leave, with and without virtual nodes.",
            "Add N-way replication and read/write quorums (R + W > N).",
          ],
        },
      },
    ],
  },
  {
    slug: "databases",
    field: "databases",
    title: "How databases actually work",
    tagline: "From writing better queries to building a storage engine.",
    forWho: "You use SQL every day but the database is a black box.",
    outcome: "You'll understand indexes, transactions and storage engines, and you'll have built a working key-value store.",
    level: "beginner",
    weeks: 5,
    modules: [
      {
        title: "Using databases well",
        goal: "Learn the guarantees and the gotchas that matter for application code.",
        read: ["use-the-index", "db-things"],
        project: {
          title: "Explain your queries",
          steps: [
            "Load a million rows of realistic data into Postgres.",
            "Write five queries your app would run and look at their EXPLAIN ANALYZE output.",
            "Add indexes and record the before-and-after timings and plans.",
          ],
        },
      },
      {
        title: "The relational idea",
        goal: "Understand why the relational model won, and keeps winning.",
        read: ["codd", "what-goes-around"],
        project: {
          title: "Model a domain",
          steps: [
            "Pick an app you use (Spotify, Uber) and design its normalized schema.",
            "Write the five most important queries against it.",
            "Denormalize one table on purpose and write down what you gained and lost.",
          ],
        },
      },
      {
        title: "Inside the engine",
        goal: "Learn B-trees, logs and how a query actually executes.",
        read: ["db-tutorial", "arch-db"],
        extra: ["lsm-tree"],
        project: {
          title: "Build a key-value store",
          steps: [
            "Start with an append-only log file and an in-memory hash index (Bitcask style).",
            "Add compaction to reclaim space from overwritten keys.",
            "Stretch goal: replace it with sorted segments and a memtable, which gives you an LSM tree.",
          ],
        },
      },
      {
        title: "Scaling data",
        goal: "See how real companies outgrow a single database.",
        read: ["stripe-migrations", "notion-sharding", "figma-db-scale"],
        extra: ["aurora", "dremel", "memcache-fb"],
        project: {
          title: "A zero-downtime migration",
          steps: [
            "Rename a column in a running app using the dual-write pattern.",
            "Backfill the new column in batches while traffic continues.",
            "Switch reads, then remove the old column. Keep the app serving throughout.",
          ],
        },
      },
    ],
  },
  {
    slug: "machine-learning",
    field: "ml",
    title: "Machine Learning foundations",
    tagline: "Build neural networks from scratch and read the papers that started it all.",
    forWho: "You're comfortable in Python and remember a little calculus.",
    outcome: "You'll understand backpropagation, CNNs, optimization and training, and you'll have trained your own models.",
    level: "beginner",
    weeks: 8,
    modules: [
      {
        title: "Neural nets from scratch",
        goal: "Understand backpropagation by implementing it yourself.",
        read: ["zero-to-hero", "bitter-lesson"],
        project: {
          title: "Your own micrograd",
          steps: [
            "Implement a scalar Value class that supports +, *, tanh and backward().",
            "Build a small multilayer perceptron on top of it.",
            "Train it on a toy 2D classification dataset and plot the decision boundary.",
          ],
        },
      },
      {
        title: "Sequences and representations",
        goal: "Learn how networks model language and meaning.",
        read: ["karpathy-rnn", "colah-lstm", "word2vec"],
        project: {
          title: "Word vectors",
          steps: [
            "Train skip-gram with negative sampling on a small corpus.",
            "Find nearest neighbors for ten words of your choice.",
            "Try analogies and write up where they fail.",
          ],
        },
      },
      {
        title: "The deep learning breakthroughs",
        goal: "Read the papers that made deep networks work.",
        read: ["alexnet", "resnet", "adam"],
        extra: ["dropout", "batchnorm"],
        project: {
          title: "Plain network vs. ResNet",
          steps: [
            "Train a 20-layer plain CNN on CIFAR-10.",
            "Add residual connections and train again with the same budget.",
            "Plot both training curves and explain the difference.",
          ],
        },
      },
      {
        title: "Training like a practitioner",
        goal: "Learn to debug models and ship them.",
        read: ["karpathy-recipe", "ml-tech-debt"],
        extra: ["michelangelo", "gan", "dqn", "ddpm"],
        project: {
          title: "An end-to-end model",
          steps: [
            "Pick a real dataset you care about.",
            "Follow Karpathy's recipe step by step, starting by overfitting a single batch.",
            "Serve the model behind a small API and log its predictions.",
          ],
        },
      },
    ],
  },
  {
    slug: "llms",
    field: "llms",
    title: "LLMs & AI Engineering",
    tagline: "Understand transformers, then build real things with them.",
    forWho: "You can code and you've used ChatGPT or Claude. No ML background needed to start.",
    outcome: "You'll understand how LLMs are trained and aligned, and you'll have built a GPT, a RAG app and an agent.",
    level: "beginner",
    weeks: 6,
    modules: [
      {
        title: "How transformers work",
        goal: "Build an intuition for attention before reading the paper.",
        read: ["illustrated-transformer", "attention"],
        extra: ["karpathy-rnn"],
        project: {
          title: "Self-attention by hand",
          steps: [
            "Implement scaled dot-product attention in NumPy.",
            "Visualize the attention matrix for a short sentence.",
            "Add causal masking and multiple heads.",
          ],
        },
      },
      {
        title: "From language model to assistant",
        goal: "Learn how scale, pre-training and RLHF created ChatGPT.",
        read: ["gpt3", "instructgpt", "bitter-lesson"],
        extra: ["bert", "scaling-laws", "chinchilla", "constitutional-ai"],
        project: {
          title: "Train a tiny GPT",
          steps: [
            "Train nanoGPT on a character-level dataset.",
            "Change one hyperparameter and compare the loss curves.",
            "Sample text from checkpoints at different stages and watch it improve.",
          ],
        },
      },
      {
        title: "Building with LLMs",
        goal: "Learn the patterns used in production AI apps.",
        read: ["building-agents", "rag", "llm-patterns"],
        extra: ["cot", "lora"],
        project: {
          title: "RAG over your own notes",
          steps: [
            "Chunk and embed a folder of documents.",
            "Retrieve the top-k chunks and answer questions with citations.",
            "Write 20 test questions and measure accuracy before and after improving retrieval.",
          ],
        },
      },
      {
        title: "Agents",
        goal: "Understand tool use, planning and the agent loop.",
        read: ["react-agents", "weng-agents"],
        extra: ["deepseek-r1"],
        project: {
          title: "An agent without a framework",
          steps: [
            "Write a loop: the model thinks, picks a tool, you run it and feed back the result.",
            "Give it two tools, such as search and a code runner.",
            "Log every step, and add a step limit and graceful failure handling.",
          ],
        },
      },
      {
        title: "Under the hood (optional)",
        goal: "Explore how models are made fast, and how we look inside them.",
        read: ["flashattention", "paged-attention"],
        extra: ["superposition", "biology-llm", "gated-attention", "llama"],
        project: {
          title: "Measure inference",
          steps: [
            "Serve a small open model with vLLM or llama.cpp.",
            "Measure tokens per second at batch sizes 1, 8 and 32.",
            "Explain the results using what you learned about the KV cache.",
          ],
        },
      },
    ],
  },
  {
    slug: "systems",
    field: "systems",
    title: "Systems & Performance",
    tagline: "Learn how the machine works so your software can use it well.",
    forWho: "You've written code in at least one language and you're curious what happens underneath.",
    outcome: "You'll understand OS abstractions, memory and concurrency, and you'll know how to find performance problems methodically.",
    level: "beginner",
    weeks: 6,
    modules: [
      {
        title: "The classic abstractions",
        goal: "See where files, processes and the shell came from.",
        read: ["unix", "latency-numbers", "free-lunch"],
        project: {
          title: "Write a shell",
          steps: [
            "Read a line, then fork and exec the command.",
            "Add pipes (ls | grep foo) and output redirection.",
            "Add cd and exit as built-in commands.",
          ],
        },
      },
      {
        title: "Design principles",
        goal: "Learn the rules of thumb system builders use.",
        read: ["lampson-hints", "end-to-end"],
        extra: ["fork-road"],
        project: {
          title: "Critique a system",
          steps: [
            "Pick a tool you use (Git, Redis, SQLite).",
            "Find three of Lampson's hints at work in its design.",
            "Write a one-page review of what it does well and what it violates.",
          ],
        },
      },
      {
        title: "Performance, methodically",
        goal: "Stop guessing, start measuring.",
        read: ["use-method", "discord-rust", "lmax"],
        extra: ["drepper-memory", "floating-point"],
        project: {
          title: "Profile and fix",
          steps: [
            "Take a slow program (or write one that processes a big CSV).",
            "Profile it and generate a flame graph.",
            "Make it ten times faster and document each step with measurements.",
          ],
        },
      },
      {
        title: "Building a language",
        goal: "Understand parsers, interpreters and virtual machines.",
        read: ["crafting-interpreters"],
        extra: ["pingora", "figma-web-tool"],
        project: {
          title: "Tree-walking interpreter",
          steps: [
            "Write the scanner, then the parser, then the evaluator.",
            "Add variables, functions and closures.",
            "Benchmark it against Python on a recursive Fibonacci function.",
          ],
        },
      },
    ],
  },
  {
    slug: "frontend",
    field: "frontend",
    title: "Frontend & Interface Craft",
    tagline: "From how the browser works to interfaces that feel great.",
    forWho: "You've built a website or two and want to go from \"it works\" to \"it feels right.\"",
    outcome: "You'll understand the browser, rendering and React deeply, and you'll have a trained eye for interaction and motion.",
    level: "beginner",
    weeks: 5,
    modules: [
      {
        title: "The platform",
        goal: "Learn the mental models behind CSS and JavaScript.",
        read: ["flexbox-guide", "tasks-microtasks"],
        project: {
          title: "Rebuild a layout",
          steps: [
            "Pick a site you admire and rebuild one page with only HTML and CSS.",
            "Make it work from 320px to 1440px without a framework.",
            "Compare it with the original in DevTools and note what they did differently.",
          ],
        },
      },
      {
        title: "Rendering and performance",
        goal: "Understand how frameworks render and what that costs.",
        read: ["rendering-web", "cost-of-js"],
        extra: ["figma-web-tool"],
        project: {
          title: "Audit a site",
          steps: [
            "Run Lighthouse and the Performance panel on a site you use.",
            "Find the biggest contributor to load time and interactivity.",
            "Write up the fix you'd ship and the improvement you'd expect.",
          ],
        },
      },
      {
        title: "Thinking in React",
        goal: "Fix your mental model of renders and effects.",
        read: ["useeffect"],
        extra: ["react-fiber"],
        project: {
          title: "Remove every effect",
          steps: [
            "Take a React component with three or more useEffects.",
            "Rewrite it so that derived state is computed during render, not synced in effects.",
            "Keep only effects that synchronize with external systems.",
          ],
        },
      },
      {
        title: "Interaction and taste",
        goal: "Learn what makes interfaces feel good.",
        read: ["great-animations", "interaction-details"],
        extra: ["stripe-color", "learnable-programming", "figma-multiplayer"],
        project: {
          title: "Recreate, then dissect",
          steps: [
            "Pick three interactions you love (a toast, a drawer, a menu) and recreate them.",
            "Slow them down five times and compare your easing and timing with the originals.",
            "Write down why each one works. This is how taste gets trained.",
          ],
        },
      },
    ],
  },
  {
    slug: "security",
    field: "security",
    title: "Security fundamentals",
    tagline: "Learn how things break, so you can build them so they don't.",
    forWho: "You write software and want to stop shipping vulnerabilities.",
    outcome: "You'll know the core principles, the common attacks, and the basics of cryptography.",
    level: "beginner",
    weeks: 5,
    modules: [
      {
        title: "Thinking like an attacker",
        goal: "Learn the principles and the most common web risks.",
        read: ["trusting-trust", "owasp", "saltzer-schroeder"],
        project: {
          title: "Break a practice app",
          steps: [
            "Run OWASP Juice Shop locally.",
            "Find an injection, a broken access-control bug and an XSS.",
            "Fix each one in a small app of your own.",
          ],
        },
      },
      {
        title: "Memory and the machine",
        goal: "See why memory safety matters.",
        read: ["smashing-stack"],
        extra: ["spectre", "nso-zero-click"],
        project: {
          title: "Your first overflow",
          steps: [
            "Write a small vulnerable C program and compile it with protections off.",
            "Overwrite the return address to call a function that's never called normally.",
            "Turn the protections back on (stack canaries, ASLR) and see what stops you.",
          ],
        },
      },
      {
        title: "Cryptography in practice",
        goal: "Understand the ideas, and know which tools to use.",
        read: ["diffie-hellman", "crypto-right-answers"],
        project: {
          title: "Key exchange",
          steps: [
            "Implement Diffie–Hellman with small numbers by hand.",
            "Show how a man-in-the-middle can break it.",
            "Explain how TLS certificates prevent that attack.",
          ],
        },
      },
      {
        title: "Security at scale",
        goal: "See how organizations defend real systems.",
        read: ["beyondcorp", "cloudbleed", "nat-traversal"],
        project: {
          title: "Threat-model your project",
          steps: [
            "Draw your app's data flow diagram.",
            "List the threats at each boundary using STRIDE.",
            "Rank them and fix the top one.",
          ],
        },
      },
    ],
  },
  {
    slug: "reliability",
    field: "reliability",
    title: "Infrastructure & Reliability",
    tagline: "Learn how production systems fail, and how teams keep them running.",
    forWho: "You've deployed something, and you've been woken up by it at least once (or you will be).",
    outcome: "You'll understand SLOs, failure modes, retries and cluster management, and you'll write great postmortems.",
    level: "beginner",
    weeks: 5,
    modules: [
      {
        title: "How things fail",
        goal: "Change how you think about failure.",
        read: ["complex-systems-fail", "gitlab-postmortem", "postmortem-lessons"],
        project: {
          title: "Write a postmortem",
          steps: [
            "Pick a public outage, or one of your own.",
            "Write a blameless postmortem: timeline, contributing factors, action items.",
            "Keep the focus on systems, not people.",
          ],
        },
      },
      {
        title: "Reliability as a practice",
        goal: "Learn SLOs, error budgets and chaos engineering.",
        read: ["sre-risk", "simian-army", "twelve-factor"],
        project: {
          title: "Define SLOs",
          steps: [
            "Choose two user-facing SLIs for a service you run, such as latency and success rate.",
            "Set SLOs and calculate the error budget.",
            "Build a dashboard and an alert that fires on budget burn rate.",
          ],
        },
      },
      {
        title: "Retries, overload and cascading failure",
        goal: "Learn how good intentions take systems down.",
        read: ["backoff-jitter", "timeouts-retries", "metastable"],
        project: {
          title: "Cause a retry storm",
          steps: [
            "Put a load generator in front of a service with limited capacity.",
            "Briefly overload it and watch naive retries keep it down.",
            "Fix it with jitter, retry budgets and load shedding.",
          ],
        },
      },
      {
        title: "Running fleets",
        goal: "See where Kubernetes came from and how large fleets are run.",
        read: ["borg-omega-k8s", "borg"],
        extra: ["memcache-fb", "pingora", "ml-tech-debt"],
        project: {
          title: "Kubernetes the slow way",
          steps: [
            "Deploy a small app on a local cluster (kind or k3d).",
            "Add readiness probes and a PodDisruptionBudget.",
            "Kill nodes and pods, and see what users would notice.",
          ],
        },
      },
    ],
  },
  {
    slug: "software-craft",
    field: "craft",
    title: "Software Design & Judgment",
    tagline: "The ideas that separate senior engineers from everyone else.",
    forWho: "Any engineer, at any level. These get better each time you reread them.",
    outcome: "You'll have a vocabulary for complexity, modularity and tradeoffs, and better instincts for what to build.",
    level: "beginner",
    weeks: 4,
    modules: [
      {
        title: "Complexity",
        goal: "Learn to see complexity and where it comes from.",
        read: ["no-silver-bullet", "simple-made-easy", "goto-harmful"],
        extra: ["tar-pit"],
        project: {
          title: "Complexity audit",
          steps: [
            "Pick a module in a codebase you work on.",
            "List every place it's complected (intertwined) with something else.",
            "Untangle one of them and write down what changed.",
          ],
        },
      },
      {
        title: "Modularity and interfaces",
        goal: "Design boundaries that survive change.",
        read: ["parnas", "hyrums-law", "api-versioning"],
        extra: ["end-to-end"],
        project: {
          title: "Two decompositions",
          steps: [
            "Take Parnas's KWIC example, or a small app of your own.",
            "Decompose it two ways: by processing steps, and by hidden design decisions.",
            "Make one requirement change and count the files each version touches.",
          ],
        },
      },
      {
        title: "Choosing well",
        goal: "Make better decisions about technology and code.",
        read: ["boring-tech", "never-rewrite", "quality-worth"],
        extra: ["worse-is-better", "lampson-hints"],
        project: {
          title: "Write a decision record",
          steps: [
            "Pick a real technology decision you're facing.",
            "Write a one-page record: context, options, decision and consequences.",
            "Get someone to argue the other side, then revise it.",
          ],
        },
      },
      {
        title: "Growing as an engineer",
        goal: "Think about time, focus and the long game.",
        read: ["norvig-10-years", "makers-schedule"],
        extra: ["eng-strategy", "complex-systems-fail"],
        project: {
          title: "A reading habit",
          steps: [
            "Pick one paper or post from this site each week.",
            "Write five sentences about it: what it says, and where you'd apply it.",
            "After a month, reread your notes and see what stuck.",
          ],
        },
      },
    ],
  },
];

export const pathBySlug: Record<string, StarterPath> = Object.fromEntries(
  PATHS.map((p) => [p.slug, p]),
);

export function pathForField(field: FieldId) {
  return PATHS.find((p) => p.field === field);
}

/** All library ids a path covers, core first. */
export function pathItemIds(path: StarterPath, includeExtra = false) {
  const ids = path.modules.flatMap((m) => [...m.read, ...(includeExtra ? (m.extra ?? []) : [])]);
  return Array.from(new Set(ids));
}
