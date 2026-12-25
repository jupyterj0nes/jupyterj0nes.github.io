---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-run"
permalink: "/en/artifacts/faramir/windows-run/"
title: "Registry Run keys"
description: "Two hosts list “Updater”. One points into an installation directory, the other into a profile. Record the value name, full path and profile SID before comparing the hosts."
system: "Windows"
source_path: "HKCU / HKLM · Software\\Microsoft\\Windows\\CurrentVersion\\Run"
technique: "registry_run_key"
action: "get-run"
artifacts: ["windows:persistence:registry_run_key"]
search_ids: "Sysmon 13"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1179"
external: "https://learn.microsoft.com/en-us/windows/win32/setupapi/run-and-runonce-registry-keys"
reference: "Microsoft · Run / RunOnce"
related: [{"name": "RunOnce and installers", "slug": "windows-run-once"}, {"name": "Direct values in RunEx", "slug": "windows-run-ex"}, {"name": "RunOnceEx sections", "slug": "windows-run-once-ex"}, {"name": "Explorer policy Run entries", "slug": "windows-policies-run"}]
image: "/assets/images/social/faramir.png"
clip: "s405-run-key"
execution: "windows-4688-process-creation"
example: "faramir-public-evidence"
---

Two hosts list “Updater”. One points into an installation directory, the other into a profile. Record the value name, full path and profile SID before comparing the hosts.

## What to check next

LastWrite belongs to the key. Check the first subsequent sign-in and match the executable against a 4688 for that account.
