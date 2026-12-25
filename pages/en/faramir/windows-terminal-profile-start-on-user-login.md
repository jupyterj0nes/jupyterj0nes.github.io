---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-terminal-profile-start-on-user-login"
permalink: "/en/artifacts/faramir/windows-terminal-profile-start-on-user-login/"
title: "Windows Terminal at sign-in"
description: "The startup preference belongs to one user’s Terminal settings. The file may also list several available profiles."
system: "Windows"
source_path: "Windows Terminal · settings.json · startOnUserLogin"
technique: "windows_terminal_startonuserlogin"
action: "get-terminal-profile-start-on-user-login"
artifacts: ["windows:persistence:windows_terminal_startonuserlogin"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1986"
external: "https://learn.microsoft.com/en-us/windows/terminal/customize-settings/startup"
reference: "Microsoft · Windows Terminal"
related: [{"name": "Command Processor AutoRun", "slug": "windows-cmd-autorun"}, {"name": "PowerShell profiles", "slug": "windows-power-shell-profiles"}]
image: "/assets/images/social/faramir.png"
---

The startup preference belongs to one user’s Terminal settings. The file may also list several available profiles.

## What to check next

Resolve the default profile for that version and check the session’s process tree before attributing activity to any one profile.
