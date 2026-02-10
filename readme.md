// File: /Users/lamba/Projects/readme.md

<span style="color: blue;">Puneet Lamba. February 10, 2026.</span>

# TOC

<!-- TOC -->
<!-- Note: TOC limited to heading levels 1-3 (from global config) -->
<ul>
<li>1. <a href="#one-giant-monorepo-for-all-of-projects-works-but-you-must-be-strict">One giant “monorepo” for all of ~/Projects (works, but you must be strict)</a></li>
<ul>
<li>1.1. <a href="#step-1-create-the-repo">Step 1: Create the repo</a></li>
<li>1.2. <a href="#step-2-put-a-strong-gitignore-at-projects-gitignore">Step 2: Put a strong `.gitignore` at `~/Projects/.gitignore`</a></li>
<ul>
<li>1.2.1. <a href="#step-3-add-commit-carefully">Step 3: Add + commit carefully</a></li>
<li>1.2.2. <a href="#step-4-put-guardrails-in-place">Step 4: Put guardrails in place</a></li>
</ul>
</ul>
</ul>
<!-- /TOC -->

---
---

# One giant “monorepo” for all of ~/Projects (works, but you must be strict)

If you really want **one repo**, the key is: **aggressive ignore rules** + **secret scanning** + **don't commit runtimes**.

## Step 1: Create the repo

```bash
cd ~/Projects
git init
git branch -M main
```

## Step 2: Put a strong `.gitignore` at `~/Projects/.gitignore`

Here's a good starting point for your mix (Node/JS, Python, Java/Maven, AEM, OS cruft, logs, builds, containers, etc.):

```gitignore
# OS / editor
.DS_Store
Thumbs.db
.idea/
.vscode/
*.swp

# Secrets / env
.env
.env.*
*.pem
*.key
*.p12
*.jks
*.keystore
*credentials*
*secret*
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Node / web
node_modules/
bower_components/
dist/
build/
.next/
out/
.cache/
coverage/

# Python
.venv/
venv/
__pycache__/
*.pyc
.pytest_cache/
.mypy_cache/

# Java / Maven / Gradle
target/
*.class
*.jar
*.war
*.ear
.gradle/
build/

# AEM / CQ runtime (DON'T version these)
crx-quickstart/
crx-quickstart/**
repository/
repository/**
launchpad/
launchpad/**
logs/
logs/**
*.log
*.h2.db
*.data
*.lock

# AEM instances (typically huge / runtime)
aem-instances/
aem-instances/**
AEM-*/crx-quickstart/
AEM-*/crx-quickstart/**

# Docker / local volumes
**/data/
**/volumes/
**/*.sqlite
**/*.db

# Large binaries (keep out unless you truly need them)
*.zip
*.tar
*.tar.gz
*.tgz
*.7z
*.dmg
*.iso
```

### Step 3: Add + commit carefully

Before committing, do a quick “what would be added?” check:

```bash
git status
git add -n .
```

Then:

```bash
git add .
git commit -m "Initial import of Projects (source + configs only)"
```

### Step 4: Put guardrails in place

* Turn on **GitHub secret scanning** + push protection (in repo settings).
* Consider adding `pre-commit` hooks later (optional but great).
