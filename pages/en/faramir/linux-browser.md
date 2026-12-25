---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-browser"
permalink: "/en/artifacts/faramir/linux-browser/"
title: "Browser extensions on Linux"
description: "A managed installation policy and an extension present in a profile provide distinct evidence. Retain the ID, version and home directory."
system: "Linux"
source_path: "~/.config/chromium · ~/.mozilla/firefox · managed policies"
technique: "linux:browser"
action: "get-linux-persistence"
artifacts: ["linux:browser:extension", "linux:browser:extension_forced"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/browser.rs#L38"
external: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/docs/techniques.md#linux"
reference: "Faramir · Linux"
related: [{"name": "Browser extensions on Windows", "slug": "windows-browser-extensions"}]
image: "/assets/images/social/faramir.png"
---

A managed installation policy and an extension present in a profile provide distinct evidence. Retain the ID, version and home directory.

## What to check next

Check which profiles were in use and whether the policy still applied. Shared hosts can hold multiple copies.
