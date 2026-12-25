---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-power-shell-profiles"
permalink: "/en/artifacts/faramir/windows-power-shell-profiles/"
title: "PowerShell profiles"
description: "A user can have separate profiles for different editions and hosts. Preserve the full filename and the effective documents folder."
system: "Windows"
source_path: "WindowsPowerShell / PowerShell · *profile.ps1"
technique: "powershell_profile_script"
action: "get-power-shell-profiles"
artifacts: ["windows:persistence:powershell_profile_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1960"
external: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_profiles"
reference: "Microsoft · PowerShell"
related: [{"name": "Command Processor AutoRun", "slug": "windows-cmd-autorun"}, {"name": "Windows Terminal at sign-in", "slug": "windows-terminal-profile-start-on-user-login"}]
image: "/assets/images/social/faramir.png"
execution: "windows-powershell-execution-logs"
---

A user can have separate profiles for different editions and hosts. Preserve the full filename and the effective documents folder.

## What to check next

Compare contents with available script block logs. The file date describes a change. It cannot date a session.
