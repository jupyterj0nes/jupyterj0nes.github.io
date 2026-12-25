---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-gp-extension-dlls"
permalink: "/en/artifacts/faramir/windows-gp-extension-dlls/"
title: "Group Policy client extensions"
description: "The GUID identifies the extension that processes policy. The same extension may appear across most domain members."
system: "Windows"
source_path: "Winlogon\\GPExtensions · DllName"
technique: "group_policy_extension_dll"
action: "get-gp-extension-dlls"
artifacts: ["windows:persistence:group_policy_extension_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1411"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Search index language libraries", "slug": "windows-nldp-dll-override-path"}, {"name": "AppCertDlls", "slug": "windows-app-cert-dlls"}, {"name": "AppInit libraries", "slug": "windows-app-init-dlls"}]
image: "/assets/images/social/faramir.png"
---

The GUID identifies the extension that processes policy. The same extension may appear across most domain members.

## What to check next

Match the GUID to the GroupPolicy operational log and verify the publisher of the file named in DllName.
