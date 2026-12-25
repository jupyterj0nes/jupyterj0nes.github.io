---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-lsa-packages"
permalink: "/en/artifacts/faramir/windows-lsa-packages/"
title: "LSA packages"
description: "This is a package list. Faramir filters common entries, so the row count can be smaller than the original value’s element count."
system: "Windows"
source_path: "SYSTEM · Control\\Lsa · Authentication / Security / Notification Packages"
technique: "lsa_packages"
action: "get-lsa-packages"
artifacts: ["windows:persistence:lsa_packages"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1683"
external: "https://learn.microsoft.com/en-us/windows/win32/secauthn/lsa-authentication"
reference: "Microsoft · LSA"
related: [{"name": "Security providers", "slug": "windows-security-providers"}, {"name": "Network provider order", "slug": "windows-network-providers"}, {"name": "Credential providers", "slug": "windows-credential-providers"}, {"name": "AMSI providers", "slug": "windows-amsi-providers"}]
image: "/assets/images/social/faramir.png"
---

This is a package list. Faramir filters common entries, so the row count can be smaller than the original value’s element count.

## What to check next

Compare names with a reference image and the server’s identity provider inventory.
