---
name: dCode
category: crypto
summary: A website with solvers for hundreds of classical ciphers and codes, plus a cipher identifier that guesses what an unknown ciphertext is.
platforms: [web]
officialUrl: https://www.dcode.fr/
tags: [classical-ciphers, vigenere, cipher-identifier, substitution]
---

## What It Is

dCode (dcode.fr) is a free site with a separate page for each of hundreds of ciphers, codes, and puzzles: Caesar, Vigenère, Atbash, Playfair, rail fence, Morse, Bacon, pigpen, and many more. Most pages can encrypt, decrypt, and try to break the cipher without a key. Its **Cipher Identifier** reads a ciphertext and ranks the ciphers it most likely uses.

## When To Use It

- You have a ciphertext and no idea what it is. Start with the Cipher Identifier.
- Classical ciphers that [CyberChef](/tools/cyberchef) does not have, such as Playfair, Bifid, or the many symbol alphabets.
- Breaking Vigenère without the key. dCode can find the key length (Kasiski test) and the key for you.
- Decoding a symbol or picture alphabet: dCode has pages where you click symbols to enter them.

For simple substitution ciphers, [quipqiup](/tools/quipqiup) is often quicker.

## Installation

### Web

Open https://www.dcode.fr/ in a browser. There is nothing to install.

## Basic Usage

Identify an unknown cipher:

1. Open https://www.dcode.fr/cipher-identifier.
2. Paste the ciphertext. If you know anything (the challenge title, a keyword), add it under **Clues/Keywords**.
3. Click **Analyze** and work down the ranked list, opening the page for each likely cipher.

Break a Vigenère cipher, the example from the crypto night slides (`HELLO` with key `LEMON` gives `SIXZB`):

1. Open https://www.dcode.fr/vigenere-cipher.
2. Paste the ciphertext in the decryption box.
3. Pick a method: **Knowing the Key** if you have it, **Knowing a plaintext word** if you know part of the message (such as the flag format), or **Vigenere Cryptanalysis (Kasiski's Test)** if you have nothing.
4. Click **Decrypt** and read the results, best guess first.

Useful pages:

| Page | Use |
| --- | --- |
| `cipher-identifier` | Guess the cipher |
| `caesar-cipher` | All 25 shifts at once |
| `vigenere-cipher` | Decrypt with or without the key |
| `frequency-analysis` | Letter counts for working out a substitution by hand |
| `morse-code` | Morse, including dots and dashes written as other symbols |

## Common Pitfalls

- **The identifier is a guess.** Its ranking is based on statistics. Short ciphertexts, or ones that are really an encoding like Base64, can send it in the wrong direction.
- **Short ciphertexts.** Breaking a cipher without the key needs enough text. A ten-letter message may have many readable answers.
- **Flag punctuation.** The braces and `_` characters in `flag{...}` are usually left alone by classical ciphers. Paste only the letters if a solver gets confused, then put the punctuation back.
- **Layers.** A CTF ciphertext is often encoded first, for example Base64 around a Caesar shift. Undo the encoding in CyberChef before trying dCode.

## References

- [dCode cipher identifier](https://www.dcode.fr/cipher-identifier)
- [dCode Vigenère cipher](https://www.dcode.fr/vigenere-cipher)
- [dCode list of tools](https://www.dcode.fr/en)
