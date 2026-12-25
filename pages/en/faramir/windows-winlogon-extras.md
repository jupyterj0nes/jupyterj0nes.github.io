---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-winlogon-extras"
permalink: "/en/artifacts/faramir/windows-winlogon-extras/"
title: "Additional Winlogon programs"
description: "One CSV label covers values from different Windows generations with different functions. The value name preserves that distinction."
system: "Windows"
source_path: "Winlogon · Taskman / AppSetup / GinaDLL / UIHost / System / VMApplet"
technique: "winlogon_helper_program"
action: "get-winlogon-extras"
artifacts: ["windows:persistence:winlogon_helper_program"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L131"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Legacy Explorer logon values", "slug": "windows-explorer-load"}, {"name": "Winlogon Userinit", "slug": "windows-winlogon-userinit"}, {"name": "Winlogon shell", "slug": "windows-winlogon-shell"}, {"name": "Winlogon MPNotify", "slug": "windows-winlogon-mp-notify"}]
image: "/assets/images/social/faramir.png"
---

One CSV label covers values from different Windows generations with different functions. The value name preserves that distinction.

## What to check next

Check the OS version and whether that component still applies before including it in a logon sequence.
