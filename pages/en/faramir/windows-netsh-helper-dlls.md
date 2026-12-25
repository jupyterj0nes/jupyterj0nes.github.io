---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-netsh-helper-dlls"
permalink: "/en/artifacts/faramir/windows-netsh-helper-dlls/"
title: "Netsh helper libraries"
description: "One entry names a helper library. A single DLL can account for hundreds of rows across a domain."
system: "Windows"
source_path: "HKLM\\Software\\Microsoft\\Netsh"
technique: "netsh_helper_dll"
action: "get-netsh-helper-dlls"
artifacts: ["windows:persistence:netsh_helper_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1939"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Winsock autodial library", "slug": "windows-autodial-dll"}, {"name": "Winsock catalogs", "slug": "windows-winsock-providers"}]
image: "/assets/images/social/faramir.png"
---

One entry names a helper library. A single DLL can account for hundreds of rows across a domain.

## What to check next

Compare the path and publisher across equivalent machines. Look separately for evidence that the utility was used.
