---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-python-pth-import"
permalink: "/en/artifacts/faramir/linux-python-pth-import/"
title: "Python .pth files"
description: "Faramir identifies import lines in these files. Some legitimate distributions include them during installation."
system: "Linux"
source_path: "site-packages/ · dist-packages/ · *.pth"
technique: "linux:python:pth_import"
action: "get-linux-persistence"
artifacts: ["linux:python:pth_import"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L308"
external: "https://docs.python.org/3/library/site.html"
reference: "Python · site"
related: [{"name": "Git repository hooks", "slug": "linux-git-hook"}, {"name": "Command references in Git configuration", "slug": "linux-git-config-command"}]
image: "/assets/images/social/faramir.png"
---

Faramir identifies import lines in these files. Some legitimate distributions include them during installation.

## What to check next

Determine which interpreter or virtual environment owns the directory and compare the file with that environment’s package inventory.
