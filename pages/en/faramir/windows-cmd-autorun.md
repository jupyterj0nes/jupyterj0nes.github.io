---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-cmd-autorun"
permalink: "/en/artifacts/faramir/windows-cmd-autorun/"
title: "Command Processor AutoRun"
description: "Machine and user entries can coexist. Establish which profile owned the session before linking either value to an observed console."
system: "Windows"
source_path: "HKLM / HKCU · Software\\Microsoft\\Command Processor · AutoRun"
technique: "command_processor_autorun_key"
action: "get-cmd-autorun"
artifacts: ["windows:persistence:command_processor_autorun_key"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1313"
external: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cmd"
reference: "Microsoft · cmd"
related: [{"name": "PowerShell profiles", "slug": "windows-power-shell-profiles"}, {"name": "Windows Terminal at sign-in", "slug": "windows-terminal-profile-start-on-user-login"}]
image: "/assets/images/social/faramir.png"
---

Machine and user entries can coexist. Establish which profile owned the session before linking either value to an observed console.

## What to check next

Check how that console started and whether the developer environment supplies its own shell customizations.
