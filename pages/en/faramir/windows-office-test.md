---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-office-test"
permalink: "/en/artifacts/faramir/windows-office-test/"
title: "Office test entry"
description: "This reference sits outside the normal add-in inventory. Preserve the user or machine scope and default value data."
system: "Windows"
source_path: "Microsoft\\Office test\\Special\\Perf"
technique: "office_test_dll"
action: "get-office-test"
artifacts: ["windows:persistence:office_test_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L233"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Office add-ins", "slug": "windows-office-addins"}, {"name": "Outlook pages and settings", "slug": "windows-outlook-persistence"}]
image: "/assets/images/social/faramir.png"
---

This reference sits outside the normal add-in inventory. Preserve the user or machine scope and default value data.

## What to check next

Check whether the machine belongs to a testing environment and whether the file matches the recorded software package.
