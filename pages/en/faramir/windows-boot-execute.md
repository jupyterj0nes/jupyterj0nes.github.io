---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-boot-execute"
permalink: "/en/artifacts/faramir/windows-boot-execute/"
title: "BootExecute and SetupExecute"
description: "Preserve order and complete strings in the multi-string value. Disk checks can account for some entries."
system: "Windows"
source_path: "SYSTEM · Control\\Session Manager · BootExecute / SetupExecute"
technique: "boot_execute"
action: "get-boot-execute"
artifacts: ["windows:persistence:boot_execute"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1737"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Boot verification", "slug": "windows-boot-verification-program"}, {"name": "Safe mode alternate shell", "slug": "windows-safe-boot-alternate-shell"}, {"name": "Assistive technology registrations", "slug": "windows-accessibility-tools"}]
image: "/assets/images/social/faramir.png"
---

Preserve order and complete strings in the multi-string value. Disk checks can account for some entries.

## What to check next

Review maintenance and boot records. A later change under Session Manager can move the key timestamp.
