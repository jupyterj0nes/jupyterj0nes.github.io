---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-boot-verification-program"
permalink: "/en/artifacts/faramir/windows-boot-verification-program/"
title: "Boot verification"
description: "Check which value produced the row. This category covers a verification program and a separate service manager reference."
system: "Windows"
source_path: "SYSTEM · Control\\BootVerificationProgram / ServiceControlManagerExtension"
technique: "boot_verification_program"
action: "get-boot-verification-program"
artifacts: ["windows:persistence:boot_verification_program"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L296"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "BootExecute and SetupExecute", "slug": "windows-boot-execute"}, {"name": "Safe mode alternate shell", "slug": "windows-safe-boot-alternate-shell"}, {"name": "Assistive technology registrations", "slug": "windows-accessibility-tools"}]
image: "/assets/images/social/faramir.png"
---

Check which value produced the row. This category covers a verification program and a separate service manager reference.

## What to check next

Identify the active ControlSet and compare the component with maintenance records and logs from that boot.
