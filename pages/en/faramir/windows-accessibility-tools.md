---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-accessibility-tools"
permalink: "/en/artifacts/faramir/windows-accessibility-tools/"
title: "Assistive technology registrations"
description: "The name under ATs identifies the registered assistive technology. Keep the program path and product identity."
system: "Windows"
source_path: "Accessibility\\ATs · StartExe"
technique: "accessibility_tool"
action: "get-accessibility-tools"
artifacts: ["windows:persistence:accessibility_tool"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L332"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "BootExecute and SetupExecute", "slug": "windows-boot-execute"}, {"name": "Boot verification", "slug": "windows-boot-verification-program"}, {"name": "Safe mode alternate shell", "slug": "windows-safe-boot-alternate-shell"}]
image: "/assets/images/social/faramir.png"
---

The name under ATs identifies the registered assistive technology. Keep the program path and product identity.

## What to check next

Validate the installation against the assistive software inventory and associate any execution with a specific session.
