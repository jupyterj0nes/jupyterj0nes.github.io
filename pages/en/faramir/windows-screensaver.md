---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-screensaver"
permalink: "/en/artifacts/faramir/windows-screensaver/"
title: "User screen saver"
description: "The path belongs to a specific profile. Establish the applied policy and screen saver state during the session under review."
system: "Windows"
source_path: "NTUSER.DAT · Control Panel\\Desktop · SCRNSAVE.EXE"
technique: "screensaver"
action: "get-screensaver"
artifacts: ["windows:persistence:screensaver"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1793"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Winlogon shell", "slug": "windows-winlogon-shell"}]
image: "/assets/images/social/faramir.png"
---

The path belongs to a specific profile. Establish the applied policy and screen saver state during the session under review.

## What to check next

Compare the binary with the corporate distribution and look for a process start after a period of inactivity.
