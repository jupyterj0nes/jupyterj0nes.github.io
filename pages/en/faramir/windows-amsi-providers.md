---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-amsi-providers"
permalink: "/en/artifacts/faramir/windows-amsi-providers/"
title: "AMSI providers"
description: "A provider registration gives a class identifier. Resolve it before attributing the entry to a security product."
system: "Windows"
source_path: "Software\\Microsoft\\AMSI\\Providers · CLSID"
technique: "amsi_provider"
action: "get-amsi-providers"
artifacts: ["windows:persistence:amsi_provider"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L209"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "LSA packages", "slug": "windows-lsa-packages"}, {"name": "Security providers", "slug": "windows-security-providers"}, {"name": "Network provider order", "slug": "windows-network-providers"}, {"name": "Credential providers", "slug": "windows-credential-providers"}]
image: "/assets/images/social/faramir.png"
---

A provider registration gives a class identifier. Resolve it before attributing the entry to a security product.

## What to check next

Compare the path with the installed version and product health at collection time. Registration cannot measure scanning effectiveness.
