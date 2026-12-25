---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-winlogon-shell"
permalink: "/en/artifacts/faramir/windows-winlogon-shell/"
title: "Winlogon shell"
description: "A kiosk can legitimately have a custom shell. Compare its value with the policy assigned to that device and with peer kiosks."
system: "Windows"
source_path: "Winlogon · Shell"
technique: "winlogon_shell_property"
action: "get-winlogon-shell"
artifacts: ["windows:persistence:winlogon_shell_property"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1339"
external: "https://learn.microsoft.com/en-us/troubleshoot/windows-server/user-profiles-and-logon/cannot-log-on-windows"
reference: "Microsoft · Winlogon"
related: [{"name": "Legacy Explorer logon values", "slug": "windows-explorer-load"}, {"name": "Winlogon Userinit", "slug": "windows-winlogon-userinit"}, {"name": "Winlogon MPNotify", "slug": "windows-winlogon-mp-notify"}, {"name": "User logon script", "slug": "windows-user-init-mpr-script"}]
image: "/assets/images/social/faramir.png"
---

A kiosk can legitimately have a custom shell. Compare its value with the policy assigned to that device and with peer kiosks.

## What to check next

Use the process image recorded in the user session to establish which shell actually started.
