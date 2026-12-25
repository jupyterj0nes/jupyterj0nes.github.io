---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-nldp-dll-override-path"
permalink: "/en/artifacts/faramir/windows-nldp-dll-override-path/"
title: "Search index language libraries"
description: "The entry belongs to a particular indexing language. Hosts with different language packs can legitimately disagree."
system: "Windows"
source_path: "SYSTEM · Control\\ContentIndex\\Language · DLLPathOverride"
technique: "natural_language_development_platform_6_dll_override_path"
action: "get-nldp-dll-override-path"
artifacts: ["windows:persistence:natural_language_development_platform_6_dll_override_path"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1250"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Group Policy client extensions", "slug": "windows-gp-extension-dlls"}, {"name": "AppCertDlls", "slug": "windows-app-cert-dlls"}, {"name": "AppInit libraries", "slug": "windows-app-init-dlls"}]
image: "/assets/images/social/faramir.png"
---

The entry belongs to a particular indexing language. Hosts with different language packs can legitimately disagree.

## What to check next

Compare the library version and signer across systems with the same language pack and search role.
