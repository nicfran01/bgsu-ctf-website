// Allowed values for content frontmatter and the required heading structure.
// The site, the build-time validator, the writing linter, and the scaffold
// scripts all read from this file. To add a category, add it to the list.

export const CHALLENGE_CATEGORIES = [
  'web',
  'crypto',
  'forensics',
  'network',
  'pwn',
  'reverse',
  'osint',
  'misc',
] as const;

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

export const TOOL_CATEGORIES = [
  'recon',
  'web',
  'crypto',
  'forensics',
  'network',
  'reverse',
  'pwn',
  'password',
  'wireless',
  'active-directory',
  'general',
] as const;

export const PLATFORMS = ['linux', 'macos', 'windows', 'web'] as const;

// Practice and learning sites in content/platforms.json.
export const PLATFORM_CATEGORIES = ['learning', 'practice', 'events'] as const;
export const PLATFORM_FOCUS = [
  'web',
  'crypto',
  'pwn',
  'reverse',
  'forensics',
  'osint',
  'network',
  'active-directory',
  'general',
] as const;
export const PLATFORM_COSTS = ['free', 'freemium', 'paid'] as const;

// Suggestions in the event popup on the Home page. When a flyer's title or text
// has one of the words, challenges and tools whose category or tags include one
// of the matching values are suggested. Words match at the start of a word, so
// "decompil" matches "decompiler". Add a row here for a new meeting topic.
export const EVENT_TOPICS: { words: string[]; match: string[] }[] = [
  { words: ['osint', 'open source intelligence', 'geolocat', 'public information'], match: ['osint', 'recon'] },
  { words: ['web', 'xss', 'sql injection', 'owasp', 'juice shop', 'cookie', 'session', 'https'], match: ['web'] },
  { words: ['crypto', 'cipher', 'encrypt', 'xor', 'rsa'], match: ['crypto'] },
  { words: ['steganography', 'stego', 'hide secrets', 'spectrogram', 'lsb'], match: ['steganography'] },
  { words: ['forensic', 'hard drive', 'deleted files', 'metadata'], match: ['forensics', 'metadata'] },
  { words: ['network', 'wireshark', 'nmap', 'packet', 'traffic', 'pcap', 'firewall'], match: ['network', 'pcap'] },
  { words: ['reverse engineering', 'binary ninja', 'ghidra', 'decompil', 'disassembl'], match: ['reverse'] },
  { words: ['password', 'authentication', 'hashes', 'hashing'], match: ['password', 'hashes'] },
  { words: ['binary exploitation', 'buffer overflow', 'pwn'], match: ['pwn'] },
  { words: ['hex'], match: ['hex'] },
  { words: ['tailscale', 'zero trust', 'vpn', 'self-host', 'host your own'], match: ['vpn', 'zero-trust', 'self-hosting'] },
];

// The "Find your category" quiz on the Home page. Each answer adds points to
// one or more challenge categories; the three with the most points are shown
// with starter challenges, tool guides, and practice sites. Everything runs in
// the browser and no answers are sent anywhere.
export type QuizCategory = Exclude<(typeof CHALLENGE_CATEGORIES)[number], 'misc'>;

export interface QuizQuestion {
  id: string;
  question: string;
  answers: { text: string; points: Partial<Record<QuizCategory, number>> }[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'fun',
    question: 'Which of these sounds the most fun?',
    answers: [
      { text: 'Figuring out how a website works, then making it do something it should not', points: { web: 3 } },
      { text: 'Cracking a secret code or puzzle', points: { crypto: 3 } },
      { text: 'Finding something hidden inside a photo or a song', points: { forensics: 3 } },
      { text: 'Tracking down where a photo was taken or who posted it', points: { osint: 3 } },
      { text: 'Crashing a program on purpose, then making it run your code', points: { pwn: 3 } },
    ],
  },
  {
    id: 'weekend',
    question: 'Pick a way to spend a free afternoon.',
    answers: [
      { text: 'Building or tweaking a website or app', points: { web: 2, pwn: 1 } },
      { text: 'An escape room or a puzzle hunt', points: { crypto: 2, forensics: 1 } },
      { text: 'A few rounds of GeoGuessr', points: { osint: 3 } },
      { text: 'Taking apart an old gadget to see how it works', points: { reverse: 3, pwn: 1 } },
      { text: 'Setting up a home network, a game server, or a Raspberry Pi', points: { network: 3 } },
    ],
  },
  {
    id: 'code',
    question: 'How much programming have you done?',
    answers: [
      { text: 'None yet, and I would rather start without it', points: { osint: 2, forensics: 2, crypto: 1 } },
      { text: 'Some Python or JavaScript', points: { web: 2, crypto: 2, network: 1 } },
      { text: 'I like low-level stuff such as C, memory, or assembly', points: { reverse: 3, pwn: 3 } },
    ],
  },
  {
    id: 'mystery',
    question: 'Which mystery would you want to solve?',
    answers: [
      { text: 'An online store lets you see other people\'s orders. How?', points: { web: 3 } },
      { text: 'A song sounds normal, but its spectrogram spells out a message', points: { forensics: 3 } },
      { text: 'Someone smuggled a file out of a network. Find it in the traffic', points: { network: 3 } },
      { text: 'A program asks for a license key you do not have', points: { reverse: 3 } },
      { text: 'A server crashes when you send it a really long name. Can you take it over?', points: { pwn: 3, reverse: 1 } },
      { text: 'A message uses a cipher nobody has broken yet', points: { crypto: 3 } },
    ],
  },
  {
    id: 'math',
    question: 'How do you feel about math?',
    answers: [
      { text: 'I like number patterns and proofs', points: { crypto: 3 } },
      { text: 'I like step-by-step logic more than numbers', points: { reverse: 2, pwn: 1, web: 1 } },
      { text: 'I would rather avoid it', points: { osint: 2, forensics: 1, web: 1 } },
    ],
  },
  {
    id: 'career',
    question: 'Which job sounds the most interesting?',
    answers: [
      { text: 'Penetration tester: hired to break in before attackers do', points: { web: 2, pwn: 2, network: 1 } },
      { text: 'SOC analyst or incident responder: catching attacks as they happen', points: { network: 3, forensics: 2 } },
      { text: 'Investigator or threat intel analyst', points: { osint: 3, forensics: 1 } },
      { text: 'Malware analyst', points: { reverse: 3, forensics: 1 } },
      { text: 'Not sure yet', points: {} },
    ],
  },
];

/** What each quiz result says, and which tool categories and tags go with it. */
export const QUIZ_RESULTS: Record<QuizCategory, { blurb: string; toolCategories: string[]; toolTags: string[] }> = {
  web: {
    blurb: 'Find bugs in websites: logins you can skip, cookies you can edit, and pages that show other people\'s data.',
    toolCategories: ['web'],
    toolTags: [],
  },
  crypto: {
    blurb: 'Break codes and ciphers, from Caesar shifts and XOR to RSA used the wrong way.',
    toolCategories: ['crypto', 'password'],
    toolTags: [],
  },
  forensics: {
    blurb: 'Dig through files, images, and audio for hidden data. Steganography challenges live here.',
    toolCategories: ['forensics'],
    toolTags: ['steganography'],
  },
  network: {
    blurb: 'Read captured network traffic to find passwords, files, and data someone tried to sneak out.',
    toolCategories: ['network', 'wireless'],
    toolTags: ['pcap'],
  },
  reverse: {
    blurb: 'Take compiled programs apart to see what they really do, and find the check you need to pass.',
    toolCategories: ['reverse'],
    toolTags: [],
  },
  pwn: {
    blurb: 'Make programs misbehave in useful ways, then take control of them. Pairs well with reverse engineering.',
    toolCategories: ['pwn', 'reverse'],
    toolTags: [],
  },
  osint: {
    blurb: 'Track down people, places, and accounts using only public information. No coding needed to start.',
    toolCategories: ['recon'],
    toolTags: ['osint'],
  },
};

// Display labels. Anything missing here falls back to the raw value.
export const LABELS: Record<string, string> = {
  web: 'Web',
  crypto: 'Crypto',
  forensics: 'Forensics',
  network: 'Network Security',
  pwn: 'Pwn',
  reverse: 'Reverse',
  osint: 'OSINT',
  misc: 'Misc',
  recon: 'Recon',
  general: 'General',
  password: 'Password Cracking',
  wireless: 'Wireless',
  'active-directory': 'Active Directory',
  learning: 'Learning',
  practice: 'Practice',
  events: 'Events',
  free: 'Free',
  freemium: 'Free with paid tier',
  paid: 'Paid',
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  linux: 'Linux',
  macos: 'macOS',
  windows: 'Windows',
};

export function label(value: string): string {
  return LABELS[value] ?? value;
}

// Every challenge write-up has these level-2 headings, in this order.
// Headings marked optional may be left out, but if present they must be in place.
export const WRITEUP_HEADINGS = [
  { text: 'Overview', optional: false },
  { text: 'Challenge Description', optional: false },
  { text: 'Recon', optional: false },
  { text: 'Walkthrough', optional: false },
  { text: 'Solution', optional: false },
  { text: 'Flag', optional: false },
  { text: 'Takeaways', optional: false },
  { text: 'References', optional: true },
] as const;

// Tool guides use these level-2 headings. The linter warns (it does not fail)
// when a guide is missing one or has them out of order.
export const TOOL_HEADINGS = [
  { text: 'What It Is', optional: false },
  { text: 'When To Use It', optional: false },
  { text: 'Installation', optional: false },
  { text: 'Basic Usage', optional: false },
  { text: 'Common Pitfalls', optional: false },
  { text: 'References', optional: false },
] as const;

// The section of a write-up whose blockquotes are the original challenge prompt.
// The writing linter skips quoted lines inside it.
export const QUOTED_PROMPT_SECTION = 'Challenge Description';
