---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-winlogon-mp-notify"
permalink: "/en/artifacts/faramir/windows-winlogon-mp-notify/"
title: "Winlogon MPNotify"
description: "The entry name alone tells you little about the network provider. Keep the complete target and verify its location in the original image."
system: "Windows"
source_path: "Windows NT\\CurrentVersion\\Winlogon · mpnotify"
technique: "mpnotify"
action: "get-winlogon-mp-notify"
artifacts: ["windows:persistence:mpnotify"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1344"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Legacy Explorer logon values", "slug": "windows-explorer-load"}, {"name": "Winlogon Userinit", "slug": "windows-winlogon-userinit"}, {"name": "Winlogon shell", "slug": "windows-winlogon-shell"}, {"name": "User logon script", "slug": "windows-user-init-mpr-script"}]
image: "/assets/images/social/faramir.png"
---

The entry name alone tells you little about the network provider. Keep the complete target and verify its location in the original image.

## What to check next

Review provider order and the network access software installed on that Windows build.
