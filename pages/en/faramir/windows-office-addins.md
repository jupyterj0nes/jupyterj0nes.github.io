---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-office-addins"
permalink: "/en/artifacts/faramir/windows-office-addins/"
title: "Office add-ins"
description: "Two add-ins with the same display name may belong to different Office applications. Record the application and add-in identifier."
system: "Windows"
source_path: "Microsoft\\Office · Addins · LoadBehavior"
technique: "office_add-in"
action: "get-office-addins"
artifacts: ["windows:persistence:office_add-in"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L490"
external: "https://learn.microsoft.com/en-us/visualstudio/vsto/registry-entries-for-vsto-add-ins"
reference: "Microsoft · VSTO add-ins"
related: [{"name": "Office test entry", "slug": "windows-office-test"}, {"name": "Outlook pages and settings", "slug": "windows-outlook-persistence"}]
image: "/assets/images/social/faramir.png"
---

Two add-ins with the same display name may belong to different Office applications. Record the application and add-in identifier.

## What to check next

Compare LoadBehavior with disabled items and module loads in the corresponding Office process.
