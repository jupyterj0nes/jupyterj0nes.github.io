---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-policies-run"
permalink: "/en/artifacts/faramir/windows-policies-run/"
title: "Explorer policy Run entries"
description: "Identically named values can come from policy and ordinary Run entries. Use the complete branch to separate the sources."
system: "Windows"
source_path: "Windows\\CurrentVersion\\Policies\\Explorer\\Run"
technique: "policies_explorer_run_key"
action: "get-policies-run"
artifacts: ["windows:persistence:policies_explorer_run_key"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L60"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Registry Run keys", "slug": "windows-run"}, {"name": "RunOnce and installers", "slug": "windows-run-once"}, {"name": "Direct values in RunEx", "slug": "windows-run-ex"}, {"name": "RunOnceEx sections", "slug": "windows-run-once-ex"}]
image: "/assets/images/social/faramir.png"
---

Identically named values can come from policy and ordinary Run entries. Use the complete branch to separate the sources.

## What to check next

Compare the list with applied policies and the computer’s organizational unit.
