---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-terminal-server-programs"
permalink: "/en/artifacts/faramir/windows-terminal-server-programs/"
title: "Terminal Services startup programs"
description: "This configuration belongs to remote sessions. Distinguish console and RDP activity when examining a change here."
system: "Windows"
source_path: "Terminal Server\\Wds\\rdpwd · StartupPrograms"
technique: "terminal_server_startup_program"
action: "get-terminal-server-programs"
artifacts: ["windows:persistence:terminal_server_startup_program"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L215"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Winlogon shell", "slug": "windows-winlogon-shell"}]
image: "/assets/images/social/faramir.png"
---

This configuration belongs to remote sessions. Distinguish console and RDP activity when examining a change here.

## What to check next

Take the session identifier from TerminalServices logs and compare it with the observed processes.
