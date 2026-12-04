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
