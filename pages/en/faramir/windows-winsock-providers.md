---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-winsock-providers"
permalink: "/en/artifacts/faramir/windows-winsock-providers/"
title: "Winsock catalogs"
description: "Separate the protocol and namespace catalogs. Two registrations referencing one library can serve different functions."
system: "Windows"
source_path: "WinSock2\\Parameters · Protocol_Catalog9 / NameSpace_Catalog5"
technique: "winsock_provider_dll"
action: "get-winsock-providers"
artifacts: ["windows:persistence:winsock_provider_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/rest.rs#L72"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Netsh helper libraries", "slug": "windows-netsh-helper-dlls"}, {"name": "Winsock autodial library", "slug": "windows-autodial-dll"}]
image: "/assets/images/social/faramir.png"
---

Separate the protocol and namespace catalogs. Two registrations referencing one library can serve different functions.

## What to check next

Compare network configuration and VPN client version before deduplicating the entries.
