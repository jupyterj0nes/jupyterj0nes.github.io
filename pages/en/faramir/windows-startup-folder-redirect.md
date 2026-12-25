---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-startup-folder-redirect"
permalink: "/en/artifacts/faramir/windows-startup-folder-redirect/"
title: "Startup folder redirection"
description: "An empty default Startup directory may simply be the wrong directory. Find the destination assigned to that profile."
system: "Windows"
source_path: "Explorer\\User Shell Folders / Shell Folders · Startup"
technique: "startup_folder_redirect"
action: "get-startup-folder-redirect"
artifacts: ["windows:persistence:startup_folder_redirect"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L73"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Name resolution in App Paths", "slug": "windows-app-paths"}, {"name": "File associations", "slug": "windows-file-associations"}, {"name": "Startup folder files", "slug": "windows-startup-programs"}]
image: "/assets/images/social/faramir.png"
---

An empty default Startup directory may simply be the wrong directory. Find the destination assigned to that profile.

## What to check next

Expand variables in that user’s context and check whether collection included the redirected location. Record any gap.
