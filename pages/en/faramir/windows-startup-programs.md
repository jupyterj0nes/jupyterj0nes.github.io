---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-startup-programs"
permalink: "/en/artifacts/faramir/windows-startup-programs/"
title: "Startup folder files"
description: "A shortcut and its target are separate files. Faramir identifies the Startup item. Record its path and examine the LNK target and arguments separately."
system: "Windows"
source_path: "Start Menu\\Programs\\Startup · %APPDATA% / %ProgramData%"
technique: "startup_folder"
action: "get-startup-programs"
artifacts: ["windows:persistence:startup_folder"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1434"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Name resolution in App Paths", "slug": "windows-app-paths"}, {"name": "File associations", "slug": "windows-file-associations"}, {"name": "Startup folder redirection", "slug": "windows-startup-folder-redirect"}]
image: "/assets/images/social/faramir.png"
---

A shortcut and its target are separate files. Faramir identifies the Startup item. Record its path and examine the LNK target and arguments separately.

## What to check next

Distinguish common Startup from a single profile. The analyst’s mount letter may differ from the original drive.
