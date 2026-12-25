---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-git-hook"
permalink: "/en/artifacts/faramir/linux-git-hook/"
title: "Git repository hooks"
description: "Preserve the repository and hook name. Two working trees may share a hook directory."
system: "Linux"
source_path: ".git/hooks/ · core.hooksPath"
technique: "linux:git:hook"
action: "get-linux-persistence"
artifacts: ["linux:git:hook"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L213"
external: "https://git-scm.com/docs/githooks"
reference: "Git · hooks"
related: [{"name": "Command references in Git configuration", "slug": "linux-git-config-command"}, {"name": "Python .pth files", "slug": "linux-python-pth-import"}]
image: "/assets/images/social/faramir.png"
---

Preserve the repository and hook name. Two working trees may share a hook directory.

## What to check next

Review permissions and effective configuration. Seek evidence of the corresponding Git operation without running recovered content.
