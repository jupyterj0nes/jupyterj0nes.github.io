---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-winlogon-notify"
permalink: "/en/artifacts/faramir/windows-winlogon-notify/"
title: "Winlogon notification packages"
description: "A system upgraded from an older release can retain legacy notification packages. Interpret them against the Windows build."
system: "Windows"
source_path: "Winlogon\\Notify · DllName"
technique: "winlogon_notify_dll"
action: "get-winlogon-notify"
artifacts: ["windows:persistence:winlogon_notify_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L132"
external: "https://learn.microsoft.com/en-us/windows/win32/secauthn/winlogon-notification-packages"
reference: "Microsoft · Winlogon notifications"
related: [{"name": "Legacy Explorer logon values", "slug": "windows-explorer-load"}, {"name": "Winlogon Userinit", "slug": "windows-winlogon-userinit"}, {"name": "Winlogon shell", "slug": "windows-winlogon-shell"}, {"name": "Winlogon MPNotify", "slug": "windows-winlogon-mp-notify"}]
image: "/assets/images/social/faramir.png"
---

A system upgraded from an older release can retain legacy notification packages. Interpret them against the Windows build.

## What to check next

Date the migration if possible and seek independent evidence of a library load.
