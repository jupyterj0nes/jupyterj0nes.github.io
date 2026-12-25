---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-winlogon-userinit"
permalink: "/en/artifacts/faramir/windows-winlogon-userinit/"
title: "Winlogon Userinit"
description: "A trailing comma can be part of the normal Userinit value. Count actual program names before reporting a second entry."
system: "Windows"
source_path: "Winlogon · Userinit"
technique: "winlogon_userinit_property"
action: "get-winlogon-userinit"
artifacts: ["windows:persistence:winlogon_userinit_property"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1334"
external: "https://learn.microsoft.com/en-us/troubleshoot/windows-server/user-profiles-and-logon/cannot-log-on-windows"
reference: "Microsoft · Winlogon"
related: [{"name": "Legacy Explorer logon values", "slug": "windows-explorer-load"}, {"name": "Winlogon shell", "slug": "windows-winlogon-shell"}, {"name": "Winlogon MPNotify", "slug": "windows-winlogon-mp-notify"}, {"name": "User logon script", "slug": "windows-user-init-mpr-script"}]
image: "/assets/images/social/faramir.png"
---

A trailing comma can be part of the normal Userinit value. Count actual program names before reporting a second entry.

## What to check next

Resolve each path against the volume’s Windows installation and compare it with process starts at sign-in.
