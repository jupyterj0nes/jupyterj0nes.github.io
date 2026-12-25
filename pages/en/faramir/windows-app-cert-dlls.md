---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-app-cert-dlls"
permalink: "/en/artifacts/faramir/windows-app-cert-dlls/"
title: "AppCertDlls"
description: "The useful lead is the referenced library. Preserve the value name too, since different products may reference the same file."
system: "Windows"
source_path: "SYSTEM · Control\\Session Manager\\AppCertDlls"
technique: "appcertdlls_properties_"
action: "get-app-cert-dlls"
artifacts: ["windows:persistence:appcertdlls_properties_"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1349"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Search index language libraries", "slug": "windows-nldp-dll-override-path"}, {"name": "Group Policy client extensions", "slug": "windows-gp-extension-dlls"}, {"name": "AppInit libraries", "slug": "windows-app-init-dlls"}]
image: "/assets/images/social/faramir.png"
---

The useful lead is the referenced library. Preserve the value name too, since different products may reference the same file.

## What to check next

Compare its hash with the installed package and check image-load telemetry for the incident window.
