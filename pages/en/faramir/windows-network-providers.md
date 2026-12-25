---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-network-providers"
permalink: "/en/artifacts/faramir/windows-network-providers/"
title: "Network provider order"
description: "ProviderOrder contains logical names. Map each name to its provider and library before comparing machines."
system: "Windows"
source_path: "Control\\NetworkProvider\\Order · ProviderOrder / NetworkProvider\\ProviderPath"
technique: "network_provider_dll"
action: "get-network-providers"
artifacts: ["windows:persistence:network_provider_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L154"
external: "https://learn.microsoft.com/en-us/windows/win32/secauthn/network-providers"
reference: "Microsoft · Network providers"
related: [{"name": "LSA packages", "slug": "windows-lsa-packages"}, {"name": "Security providers", "slug": "windows-security-providers"}, {"name": "Credential providers", "slug": "windows-credential-providers"}, {"name": "AMSI providers", "slug": "windows-amsi-providers"}]
image: "/assets/images/social/faramir.png"
---

ProviderOrder contains logical names. Map each name to its provider and library before comparing machines.

## What to check next

Review network and remote desktop clients installed around the change in order.
