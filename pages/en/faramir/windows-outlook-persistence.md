---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-outlook-persistence"
permalink: "/en/artifacts/faramir/windows-outlook-persistence/"
title: "Outlook pages and settings"
description: "A row may describe a web address or a security preference. Separate folders, versions and profiles before grouping findings."
system: "Windows"
source_path: "Office\\Outlook · WebView / Today / Security"
technique: "outlook_home_page_or_macro"
action: "get-outlook-persistence"
artifacts: ["windows:persistence:outlook_home_page_or_macro"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L278"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Office add-ins", "slug": "windows-office-addins"}, {"name": "Office test entry", "slug": "windows-office-test"}]
image: "/assets/images/social/faramir.png"
---

A row may describe a web address or a security preference. Separate folders, versions and profiles before grouping findings.

## What to check next

For a URL, consult preserved access logs. Avoid opening the destination during examination.
