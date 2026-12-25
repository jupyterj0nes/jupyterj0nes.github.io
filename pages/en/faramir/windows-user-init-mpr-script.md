---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-user-init-mpr-script"
permalink: "/en/artifacts/faramir/windows-user-init-mpr-script/"
title: "User logon script"
description: "Resolve environment variables using the profile in the evidence. A network path may now serve different content."
system: "Windows"
source_path: "HKCU\\Environment · UserInitMprLogonScript"
technique: "user_init_mpr_logon_script"
action: "get-user-init-mpr-script"
artifacts: ["windows:persistence:user_init_mpr_logon_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1617"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Legacy Explorer logon values", "slug": "windows-explorer-load"}, {"name": "Winlogon Userinit", "slug": "windows-winlogon-userinit"}, {"name": "Winlogon shell", "slug": "windows-winlogon-shell"}, {"name": "Winlogon MPNotify", "slug": "windows-winlogon-mp-notify"}]
image: "/assets/images/social/faramir.png"
---

Resolve environment variables using the profile in the evidence. A network path may now serve different content.

## What to check next

Recover the script version available at sign-in and compare it with file-server access records.
