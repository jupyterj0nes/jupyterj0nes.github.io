---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-security-providers"
permalink: "/en/artifacts/faramir/windows-security-providers/"
title: "Security providers"
description: "Preserve the original list before normalizing names. An additional provider may belong to an enterprise authentication client."
system: "Windows"
source_path: "SYSTEM · Control\\SecurityProviders · SecurityProviders"
technique: "security_support_provider"
action: "get-security-providers"
artifacts: ["windows:persistence:security_support_provider"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L113"
external: "https://learn.microsoft.com/en-us/windows/win32/secauthn/lsa-authentication"
reference: "Microsoft · LSA"
related: [{"name": "LSA packages", "slug": "windows-lsa-packages"}, {"name": "Network provider order", "slug": "windows-network-providers"}, {"name": "Credential providers", "slug": "windows-credential-providers"}, {"name": "AMSI providers", "slug": "windows-amsi-providers"}]
image: "/assets/images/social/faramir.png"
---

Preserve the original list before normalizing names. An additional provider may belong to an enterprise authentication client.

## What to check next

Compare client versions and registered providers on hosts serving the same role.
