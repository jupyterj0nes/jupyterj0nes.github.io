---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-git-config-command"
permalink: "/en/artifacts/faramir/linux-git-config-command/"
title: "Command references in Git configuration"
description: "Global and local entries can assign different values to one setting. Preserve the section and source file."
system: "Linux"
source_path: "/etc/gitconfig · ~/.gitconfig · .git/config"
technique: "linux:git:config_command"
action: "get-linux-persistence"
artifacts: ["linux:git:config_command"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L275"
external: "https://git-scm.com/docs/git-config"
reference: "Git · config"
related: [{"name": "Git repository hooks", "slug": "linux-git-hook"}, {"name": "Python .pth files", "slug": "linux-python-pth-import"}]
image: "/assets/images/social/faramir.png"
---

Global and local entries can assign different values to one setting. Preserve the section and source file.

## What to check next

Reconstruct the configuration applicable to the user and repository. Distinguish managed tools from local changes.
