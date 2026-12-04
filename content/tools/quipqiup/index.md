---
name: quipqiup
category: crypto
summary: A free website that solves simple substitution ciphers (cryptograms) automatically, using word patterns and letter statistics.
platforms: [web]
officialUrl: https://quipqiup.com/
tags: [substitution, cryptogram, frequency-analysis]
---

## What It Is

quipqiup is an automated cryptogram solver. You paste a message where each letter has been swapped for another letter (a simple substitution cipher, like the newspaper "cryptoquip" puzzles), and it searches for the key that turns the message into English. It also takes clues, such as letters you already know.

A substitution key has about 4 × 10^26 possibilities, far too many to try one by one, so solving one by hand means frequency analysis. quipqiup does that work for you in a few seconds.

## When To Use It

- A ciphertext of English-looking words where the letters are scrambled, and the same plaintext letter always becomes the same ciphertext letter.
- Caesar and Atbash ciphers too, since both are special cases of substitution.
- When the [dCode](/tools/dcode) Cipher Identifier ranks "Monoalphabetic Substitution" near the top.

It does not solve Vigenère or other ciphers where the same letter can encrypt differently each time. Use dCode for those.

## Installation

### Web

Open https://quipqiup.com/ in a browser. There is nothing to install.

## Basic Usage

1. Paste the ciphertext into the **Puzzle** box. Keep the spaces between words: word lengths and repeated-letter patterns are what the solver uses.
2. Add any letters you know in **Clues**, written as `ciphertext=plaintext`. For example, if you think the common three-letter word `QVW` is `THE`, write `QVW=THE`. One letter at a time works too, such as `G=R`.
3. Click **Solve**. Results appear as a list, best first. Scan for the one that reads as English.

If the first run gives nonsense, add a clue from the best partial answer and solve again. The dropdown next to the button switches solving modes, which can help on unusual text.

## Common Pitfalls

- **Too little text.** A single short word has many possible answers. The solver needs a sentence or more.
- **Spaces removed.** If the ciphertext has no spaces, the solver loses its best hints. Try the [dCode](/tools/dcode) monoalphabetic substitution page, or count letters on its frequency analysis page and work it out by hand.
- **Names and flag text.** Usernames, made-up words, and `flag_text_like_this` are not in its dictionary. Solve the normal sentences first, then apply the same letter mapping to the flag by hand.
- **Numbers and symbols.** Substitution ciphers usually leave them unchanged. Leave them in place.

## References

- [quipqiup](https://quipqiup.com/)
- [dCode monoalphabetic substitution](https://www.dcode.fr/monoalphabetic-substitution)
