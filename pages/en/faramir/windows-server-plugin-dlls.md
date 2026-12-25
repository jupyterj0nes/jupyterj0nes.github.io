---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-server-plugin-dlls"
permalink: "/en/artifacts/faramir/windows-server-plugin-dlls/"
title: "Server service plug-ins"
description: "Identify the service containing the reference first. A DNS plug-in and a directory service extension require different comparisons."
system: "Windows"
source_path: "SYSTEM · Services\\DNS / NTDS · ServerLevelPluginDll / LsaExtensionConfig"
technique: "server_plugin_dll"
action: "get-server-plugin-dlls"
artifacts: ["windows:persistence:server_plugin_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L165"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "LSA packages", "slug": "windows-lsa-packages"}]
image: "/assets/images/social/faramir.png"
---

Identify the service containing the reference first. A DNS plug-in and a directory service extension require different comparisons.

## What to check next

Use peers with the same server role. Check the version, signature and startup records for that specific service.
