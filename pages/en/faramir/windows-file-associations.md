---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-file-associations"
permalink: "/en/artifacts/faramir/windows-file-associations/"
title: "File associations"
description: "Extension, registered type and open command are distinct pieces of evidence. Keep the type and verb with the recovered command."
system: "Windows"
source_path: "Software\\Classes · shell\\open\\command"
technique: "file_association_hijack"
action: "get-file-associations"
artifacts: ["windows:persistence:file_association_hijack"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L413"
external: "https://learn.microsoft.com/en-us/windows/win32/shell/app-registration"
reference: "Microsoft · Application registration"
related: [{"name": "Name resolution in App Paths", "slug": "windows-app-paths"}, {"name": "Startup folder redirection", "slug": "windows-startup-folder-redirect"}, {"name": "Startup folder files", "slug": "windows-startup-programs"}]
image: "/assets/images/social/faramir.png"
---

Extension, registered type and open command are distinct pieces of evidence. Keep the type and verb with the recovered command.

## What to check next

Identify the user’s default application and look for the document path in process events.
