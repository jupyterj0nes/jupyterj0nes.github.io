---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-explorer-load"
permalink: "/en/artifacts/faramir/windows-explorer-load/"
title: "Legacy Explorer logon values"
description: "The name Run occurs in multiple branches. Here the parent path ends in Windows. Preserve that path alongside the value name."
system: "Windows"
source_path: "NTUSER.DAT · Windows NT\\CurrentVersion\\Windows · Load / Run"
technique: "explorer_load_property"
action: "get-explorer-load"
artifacts: ["windows:persistence:explorer_load_property"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1329"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Winlogon Userinit", "slug": "windows-winlogon-userinit"}, {"name": "Winlogon shell", "slug": "windows-winlogon-shell"}, {"name": "Winlogon MPNotify", "slug": "windows-winlogon-mp-notify"}, {"name": "User logon script", "slug": "windows-user-init-mpr-script"}]
image: "/assets/images/social/faramir.png"
---

The name Run occurs in multiple branches. Here the parent path ends in Windows. Preserve that path alongside the value name.

## What to check next

Identify the hive owner and compare the paths with applications in the next interactive session.
