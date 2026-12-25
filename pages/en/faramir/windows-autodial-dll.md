---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-autodial-dll"
permalink: "/en/artifacts/faramir/windows-autodial-dll/"
title: "Winsock autodial library"
description: "The reader skips common forms of the Windows library name. Preserve the exact path of an exception."
system: "Windows"
source_path: "SYSTEM · Services\\WinSock2\\Parameters · AutodialDLL"
technique: "winsock_autodial_dll"
action: "get-autodial-dll"
artifacts: ["windows:persistence:winsock_autodial_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L189"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Netsh helper libraries", "slug": "windows-netsh-helper-dlls"}, {"name": "Winsock catalogs", "slug": "windows-winsock-providers"}]
image: "/assets/images/social/faramir.png"
---

The reader skips common forms of the Windows library name. Preserve the exact path of an exception.

## What to check next

Compare the file with the same system build and review installed remote access components.
