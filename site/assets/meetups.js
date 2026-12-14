// Newest first. Optional short, byline and blurb fields are for the home page.
window.PAST_MEETUPS = [
  {
    "label": "Meeting #20",
    "date": "2026-12-09",
    "title": "Attention May Be All You Need — But How Does It Actually Work? [Part 1]",
    "short": "How Does Attention Work?",
    "speakers": "Joel Fernandes",
    "blurb": "A step-by-step look at how language models weigh words in a prompt.",
    "summary": "In a joint session with Charlottesville Data Science at Vault Virginia, Joel used small examples to explain how attention scores work. He connected them to the cache that helps language models generate one token at a time.",
    "url": "https://www.meetup.com/cville-tech/events/317565319/"
  },
  {
    "label": "Meeting #19",
    "date": "2026-11-18",
    "title": "Show & Share",
    "speakers": "Owen Zanzal, Travis Eden, Nish Tahir, Joe Holmes, Mike Powers, Eugene Geis, Coco Hunter and Connor T",
    "byline": "Owen Zanzal, Nish Tahir and six more",
    "blurb": "Eight short talks, from a tiny language model to an offline AI rotary phone.",
    "summary": "The community lineup included a language model running on a $35 chip, tools for interactive storytelling, image classification, EcoDome and a rotary phone that can hold a conversation offline.",
    "url": "https://www.meetup.com/cville-tech/events/317209160/"
  },
  {
    "label": "Meeting #18",
    "date": "2026-10-28",
    "title": "Ain’t Misbehavin’ — Keeping AI Agents Out of Trouble",
    "short": "Keeping AI Agents Out of Trouble",
    "speakers": "Ben Cutter and Carson Sweet",
    "blurb": "A misbehaving agent put guardrails and sandboxes to the test.",
    "summary": "Ben and Carson compared training an agent to follow instructions with limiting what it can actually do. A deliberately troublesome agent put guardrails and sandboxes to the test.",
    "url": "https://www.meetup.com/cville-tech/events/316885023/"
  },
  {
    "label": "Meeting #17",
    "date": "2026-09-29",
    "title": "AI Design Bake-Off: Hands-On with AI Design Tools",
    "speakers": "Volunteer team leads",
    "summary": "Small teams tried different AI design tools to redesign this website in 45 minutes. They shared their designs and compared what worked.",
    "url": "https://www.meetup.com/cville-tech/events/316395613/"
  },
  {
    "label": "Meeting #16",
    "date": "2026-08-27",
    "title": "Breaking Into Data Science & AI Engineering",
    "speakers": "Kerry Guerrero, Hunter Moore, Cory Everington, Patrick Harrison",
    "summary": "A joint event with Charlottesville Data Science, in which experienced data scientists, AI engineers, and team leaders shared advice on landing a first or next job in the field. The monthly AI Explorers Book Club met beforehand, and the evening brought the two local communities together for networking.",
    "url": "https://www.meetup.com/cville-tech/events/316018645/"
  },
  {
    "label": "Meeting #15",
    "date": "2026-07-28",
    "title": "Building a Second Brain / Domain-Specific Agents: Why the Future of AI Is Smaller, Sharper, and Composed",
    "speakers": "Kyle Carmitchel, Justin Schroeder",
    "summary": "Kyle presented Bosun, a personal agent built with the Claude Agent SDK. It manages his \"second brain\", connects to email, calendars, and finances, and takes part in family group chats over iMessage. Justin argued for replacing monolithic \"Swiss Army knife\" agents with small, composable, domain-specific agents that have narrow permissions and clean handoffs, for lower cost, better reliability, and safer deployment.",
    "url": "https://www.meetup.com/cville-tech/events/315584929/"
  },
  {
    "label": "Meeting #14",
    "date": "2026-06-30",
    "title": "OpenClaw and Other Continuous AI Agents",
    "speakers": "John Athayde, Owen Zanzal, Stephen Levin",
    "summary": "This meeting focused on persistent AI agents that run continuously and need ongoing operational care. John covered six months of building on OpenClaw, including architecture, refactoring, and operational lessons. Owen walked through installing and evaluating Hermes Agent, and Stephen described using OpenClaw from his phone for social media content and quick code and website updates.",
    "url": "https://www.meetup.com/cville-tech/events/315069497/"
  },
  {
    "label": "Meeting #13",
    "date": "2026-05-19",
    "title": "Show Us Your Skills",
    "speakers": "Mike Powers, plus community lightning talks",
    "summary": "Mike opened with a 30-minute overview of Agent Skills, an open standard for packaging procedural knowledge and workflows into portable folders. He covered the format, how to build a skill, and the surrounding plugin and marketplace ecosystem. Community members then gave roughly 10-minute lightning talks on skills they had built, adapted, or found useful.",
    "url": "https://www.meetup.com/cville-tech/events/314635275/"
  },
  {
    "label": "Meeting #12",
    "date": "2026-04-28",
    "title": "Security in the Age of AI",
    "speakers": "Panel of security, cloud, and AI practitioners",
    "summary": "The group's one-year anniversary meetup, with pizza sponsored by S&P Global, featured a panel on how AI introduces new security risks and amplifies old ones, including prompt injection, data poisoning, and supply-chain vulnerabilities. After a walkthrough of recent real-world incidents, the panel discussed where systems are breaking, what teams get wrong, and whether AI red teams are needed.",
    "url": "https://www.meetup.com/cville-tech/events/314080035/"
  },
  {
    "label": "Meeting #11",
    "date": "2026-03-24",
    "title": "Demo Day",
    "speakers": "Eugene Geis, Macon Pegram, Nish Tahir, Paul Otto, Jill Heinze",
    "summary": "Five community builders demoed AI projects. Eugene presented PraediVibe, a trust-focused AI analyst that writes clinically accurate SQL over VA healthcare data, and Macon presented a fully local, multimodal photo search engine. Nish showed a model trained to build Magic: The Gathering decks, Paul showed an LLM pipeline for analyzing Bluetooth and Wi-Fi protocol captures, and Jill showed a thinking companion for evaluating risk in AI use cases.",
    "url": "https://www.meetup.com/cville-tech/events/313423846/"
  },
  {
    "label": "Meeting #10",
    "date": "2026-02-10",
    "title": "Transformers Explained",
    "speakers": "Nish Tahir",
    "summary": "Nish explained the transformer architecture behind ChatGPT, Claude, Ollama, and Stable Diffusion. His deep dive aimed to build intuition for how these models work without relying on math or jargon.",
    "url": "https://www.meetup.com/cville-tech/events/312664370/"
  },
  {
    "label": "Meeting #9",
    "date": "2025-12-09",
    "title": "Tuning the Tuners: Building a Multi-Agent System for Search Relevance Optimization",
    "speakers": "Eric Pugh",
    "summary": "Eric walked through a multi-agent system he built with the Strands SDK using the \"Agents as Tools\" pattern, in which an orchestrator agent directs specialized agents to tune search relevance. He demoed the system live and shared lessons on model sensitivity, asynchronous user expectations, and making OpenSearch APIs agent-ready.",
    "url": "https://www.meetup.com/cville-tech/events/311953873/"
  },
  {
    "label": "Meeting #8",
    "date": "2025-10-28",
    "title": "From Reactive Tools to Proactive Teammates: The Next Shift in AI",
    "speakers": "Michael J. Prichard",
    "summary": "A fireside Q&A with one of Charlottesville's serial tech founders on AI moving from command-driven tools to proactive systems that anticipate human intent. Topics included building and funding AI startups in 2025, AI as an amplifier of human creativity, and lessons from scaling multiple companies.",
    "url": "https://www.meetup.com/cville-tech/events/311437722/"
  },
  {
    "label": "Meeting #7",
    "date": "2025-09-23",
    "title": "What AI Teams Get Wrong about Vector Search",
    "speakers": "Doug Turnbull",
    "summary": "Doug addressed common misconceptions about vector search in RAG and recommendation systems, such as leaning too heavily on embeddings and ignoring established information-retrieval principles. He showed how to combine classical search techniques with modern AI to build vector-driven systems that are practical and reliable.",
    "url": "https://www.meetup.com/cville-tech/events/310918482/"
  },
  {
    "label": "Lunch & Learn #1",
    "date": "2025-09-16",
    "title": "Your README Has a Voice: Turning Repos Into Narrated Onboarding Tools",
    "speakers": "Owen Zanzal",
    "summary": "A practice run of Owen's DevOps Days DC talk about RepoRad.io, an open-source CLI tool that reads a GitHub repo and turns it into narrated audio onboarding episodes using GPT-4 and OpenAI voice synthesis. He covered the architecture, keeping episodes current with GitHub Actions, and the tradeoffs of LLM narration in accuracy, privacy, and tone.",
    "url": "https://www.meetup.com/cville-tech/events/310875883/"
  },
  {
    "label": "Meeting #6",
    "date": "2025-08-26",
    "title": "Transparent AI — Tools and Techniques for Taking the BS out of AI Adoption",
    "speakers": "Dan Funk",
    "summary": "Dan showed how SpiffWorks combines BPMN flowcharts and Python into agentic workflows that business leaders and cross-functional teams can read and discuss. The session was a laptop-based lab that took apart how LLMs work, explained them without jargon, and gave attendees ways to teach AI concepts to others.",
    "url": "https://www.meetup.com/cville-tech/events/310284299/"
  },
  {
    "label": "Meeting #5",
    "date": "2025-07-22",
    "title": "Demo Day",
    "speakers": "Emily Smith, Michael Pfaffenberger, James Kovalenko",
    "summary": "Three community builders gave 20-minute demos. Emily showed Side Nerd, a text-message interface for volunteer tracking built on GPT models and AWS serverless. Michael showed Code Puppy, an AI coding agent that largely wrote itself, and James showed Perseus.tube, an AI-powered tool for searching and analyzing Attic Greek words.",
    "url": "https://www.meetup.com/cville-tech/events/308845984/"
  },
  {
    "label": "Meeting #4",
    "date": "2025-06-24",
    "title": "Building Ladders: Extending Human Agency with AI",
    "speakers": "Dylan Isaac",
    "summary": "Dylan described his move from accessibility coaching into AI engineering, and how he builds tools that automate drudgery so people can focus on meaningful work. His examples ranged from simple job-simplifying prompts to autonomous agents used in accessibility, development, and personal life.",
    "url": "https://www.meetup.com/cville-tech/events/308180495/"
  },
  {
    "label": "Meeting #3",
    "date": "2025-05-13",
    "title": "From Fuzz to Function: AI for Next-Gen Apps",
    "speakers": "Justin Schroeder",
    "summary": "Justin presented AI as a way to build deterministic, reliable applications from messy human input, not just as a coding assistant. He covered AI routers, prompt chaining, multiplexing, and tool use as techniques for keeping AI systems controllable and predictable.",
    "url": "https://www.meetup.com/cville-tech/events/307524157/"
  },
  {
    "label": "Meeting #2",
    "date": "2025-04-22",
    "title": "What is Prompt Engineering?",
    "speakers": "John Berryman",
    "summary": "John explained how user input gets translated into LLM logic, covering data sourcing, prompt assembly, and techniques from zero-shot and few-shot prompting to more advanced methods. The evening also introduced \"breakout tracks\", member-led side series such as a book club on Chip Huyen's AI Engineering, followed by an open forum.",
    "url": "https://www.meetup.com/cville-tech/events/306883862/"
  },
  {
    "label": "Meeting #1",
    "date": "2025-03-12",
    "title": "Practical AI in Practice",
    "speakers": "Owen Zanzal",
    "summary": "The kickoff meeting of Cville AI Explorers, a community for building AI skills through hands-on projects, technical sharing, and collaborative learning. Owen gave a short talk on applying AI in practice, followed by an open discussion to shape the group's direction.",
    "url": "https://www.meetup.com/cville-tech/events/306249129/"
  }
];
