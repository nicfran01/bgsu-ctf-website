---
name: CrackStation
category: password
summary: A free website that looks up unsalted hashes such as MD5 and SHA-1 in a huge precomputed table and returns the password in seconds.
platforms: [web]
officialUrl: https://crackstation.net/
tags: [hashes, md5, sha1, lookup, wordlist]
---

## What It Is

CrackStation is a hash lookup site. Its owners hashed more than a billion known passwords and words ahead of time and stored the results, so cracking a hash is a single lookup instead of a brute-force run. For MD5 and SHA-1 the table has about 15 billion entries. It supports LM, NTLM, MD4, MD5, SHA-1, the SHA-2 family, RIPEMD-160, Whirlpool, and MySQL 4.1+ hashes, among others.

## When To Use It

- First try on any unsalted hash in a challenge, before you set up [John the Ripper](/tools/john-the-ripper) or [hashcat](/tools/hashcat).
- Checking whether a password is a common one.
- Several hashes at once: it takes up to 20 per lookup.

Identify the hash type by its length first:

| Length (hex characters) | Likely type |
| --- | --- |
| 32 | MD5 (or NTLM) |
| 40 | SHA-1 |
| 64 | SHA-256 |
| 128 | SHA-512 |

## Installation

### Web

Open https://crackstation.net/ in a browser. There is nothing to install.

## Basic Usage

1. Paste one hash per line into the box (up to 20).
2. Solve the captcha and click **Crack Hashes**.
3. Read the results table. Green rows were found and show the password. Red rows were not in the table.

Try it with the MD5 of `hello`:

```text
5d41402abc4b2a76b9719d911017c592
```

To make a hash to test with, run `echo -n "hello" | md5sum` on Linux, or `md5 -s hello` on macOS.

## Common Pitfalls

- **Salted hashes.** A salt makes every hash unique, so a lookup table cannot match it. Hashes such as `$2b$...` (bcrypt), `$6$...` (sha512crypt), or ones that come with a separate salt need John or hashcat.
- **"Not found" does not mean uncrackable.** It only means the password is not in the table. Try a wordlist like `rockyou.txt` with John or hashcat, plus rules.
- **Extra characters.** A trailing newline or space when you made the hash gives a different hash. Use `echo -n` so no newline is added.
- **Real people's hashes.** Only paste hashes from challenges or systems you are allowed to test. A lookup sends the hash to someone else's server.

## References

- [CrackStation](https://crackstation.net/)
- [Salted password hashing, from CrackStation](https://crackstation.net/hashing-security.htm)
