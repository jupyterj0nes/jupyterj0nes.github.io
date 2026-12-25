---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-safe-boot-alternate-shell"
permalink: "/en/artifacts/faramir/windows-safe-boot-alternate-shell/"
title: "Safe mode alternate shell"
description: "The configuration describes a particular boot mode. Keep it separate from the shell used for ordinary sessions."
system: "Windows"
source_path: "SYSTEM · Control\\SafeBoot · AlternateShell"
technique: "safeboot_alternateshell"
action: "get-safe-boot-alternate-shell"
artifacts: ["windows:persistence:safeboot_alternateshell"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L619"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "BootExecute and SetupExecute", "slug": "windows-boot-execute"}, {"name": "Boot verification", "slug": "windows-boot-verification-program"}, {"name": "Assistive technology registrations", "slug": "windows-accessibility-tools"}]
image: "/assets/images/social/faramir.png"
---

The configuration describes a particular boot mode. Keep it separate from the shell used for ordinary sessions.

## What to check next

Check the relevant boot records for use of that mode and identify the process that opened the session.
