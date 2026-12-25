---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-run-once"
permalink: "/en/artifacts/faramir/windows-run-once/"
title: "RunOnce and installers"
description: "An entry survives in Monday’s snapshot and is absent on Tuesday. That brackets the change. It leaves the reason for removal open."
system: "Windows"
source_path: "HKCU / HKLM · Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce"
technique: "registry_runonce_key"
action: "get-run-once"
artifacts: ["windows:persistence:registry_runonce_key"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1184"
external: "https://learn.microsoft.com/en-us/windows/win32/setupapi/run-and-runonce-registry-keys"
reference: "Microsoft · Run / RunOnce"
related: [{"name": "Registry Run keys", "slug": "windows-run"}, {"name": "Direct values in RunEx", "slug": "windows-run-ex"}, {"name": "RunOnceEx sections", "slug": "windows-run-once-ex"}, {"name": "Explorer policy Run entries", "slug": "windows-policies-run"}]
image: "/assets/images/social/faramir.png"
---

An entry survives in Monday’s snapshot and is absent on Tuesday. That brackets the change. It leaves the reason for removal open.

## What to check next

Check installer records and the next eligible logon. An entry can disappear before its target finishes.
