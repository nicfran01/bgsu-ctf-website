---
name: Git
category: forensics
summary: Version control that keeps every saved version of a project, so a secret deleted in a later commit can still be read from the history.
platforms: [linux, macos, windows]
officialUrl: https://git-scm.com/
tags: [git, version-control, history, secrets]
---

## What It Is

Git saves snapshots of a project, called **commits**, as it changes. The whole history lives in a hidden `.git` folder next to the files. Deleting a file in a new commit does not remove it from the older commits, so anything that was ever committed (a password, an API key, a flag) can still be pulled back out. Each commit is named by a hash of its contents, such as `a1b2c3d`.

## When To Use It

- A challenge gives you a project folder or a zip that contains a `.git` folder.
- The current files look clean, but the challenge hints that something "used to be there" or "was removed".
- A website accidentally serves its `.git` folder (try `/.git/HEAD` on the site).
- You want to see who changed what and when in a repository.

## Installation

Check with `git --version`. Many systems already have it.

### Linux

```bash
sudo apt install git       # Ubuntu, Debian
sudo dnf install git       # Fedora
```

### macOS

Run `git --version` in Terminal. If Git is missing, macOS offers to install the Command Line Tools. You can also run `xcode-select --install` or `brew install git`.

### Windows

Install Git for Windows from https://git-scm.com/download/win. It includes Git Bash, a terminal where the commands below work as written.

## Basic Usage

Run these inside the folder that contains `.git`.

See every commit, on every branch, newest first:

```bash
git log --oneline --all
```

Print a file as it was in an older commit, without changing anything:

```bash
git show a1b2c3d:flag.txt
```

Bring the old file back into the working folder:

```bash
git checkout a1b2c3d -- flag.txt
```

Search the whole history for a string that was ever added or removed:

```bash
git log -p --all -S "flag{"
```

Places a removed secret often hides:

| Command | What it shows |
| --- | --- |
| `git log -p` | Every commit with its full changes |
| `git branch -a` | Other branches, which may have their own history |
| `git stash list` | Work saved aside with `git stash` |
| `git reflog` | Commits that HEAD pointed at, including ones later reset away |
| `git fsck --lost-found` | Commits and files no branch points at any more |
| `git tag` | Tags, which can point at old commits |

If a site serves its `.git` folder, download it with a tool such as `git-dumper` (`pip install git-dumper`, then `git-dumper https://example.com/.git/ out`) and run the commands above on the result. Only do this on sites you are allowed to test, such as a CTF target.

## Common Pitfalls

- **Only looking at the current files.** The secret is usually in an earlier commit. Start with `git log --oneline --all`.
- **Missing other branches.** Plain `git log` shows only the current branch. Add `--all`.
- **"detached HEAD" after checking out a commit.** That is normal when you look at an old commit. Run `git switch -` or `git checkout main` to go back.
- **Thinking a delete fixes a leak.** In your own projects, a committed secret stays in the history and in every clone. Change (rotate) the password or key; deleting the file is not enough.

## References

- [Pro Git book](https://git-scm.com/book/en/v2)
- [git log documentation](https://git-scm.com/docs/git-log)
- [git-dumper on GitHub](https://github.com/arthaud/git-dumper)
