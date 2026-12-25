---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-credential-providers"
permalink: "/en/artifacts/faramir/windows-credential-providers/"
title: "Credential providers"
description: "The GUID identifies a registered component. Retain associated filter references and the workstation’s authentication product inventory."
system: "Windows"
source_path: "Authentication\\Credential Providers · CLSID"
technique: "credential_provider"
action: "get-credential-providers"
artifacts: ["windows:persistence:credential_provider"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L191"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "LSA packages", "slug": "windows-lsa-packages"}, {"name": "Security providers", "slug": "windows-security-providers"}, {"name": "Network provider order", "slug": "windows-network-providers"}, {"name": "AMSI providers", "slug": "windows-amsi-providers"}]
image: "/assets/images/social/faramir.png"
---

The GUID identifies a registered component. Retain associated filter references and the workstation’s authentication product inventory.

## What to check next

Check whether the class resolves to a signed component of the expected product. The row alone cannot establish a logon.
