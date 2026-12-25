---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-app-init-dlls"
permalink: "/en/artifacts/faramir/windows-app-init-dlls/"
title: "AppInit libraries"
description: "The library list can outlive a policy change. Record the registry view and the machine’s loading policy."
system: "Windows"
source_path: "Windows NT\\CurrentVersion\\Windows · AppInit_DLLs"
technique: "appinit_dlls"
action: "get-app-init-dlls"
artifacts: ["windows:persistence:appinit_dlls"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1650"
external: "https://learn.microsoft.com/en-us/windows/win32/dlls/secure-boot-and-appinit-dlls"
reference: "Microsoft · AppInit DLLs"
related: [{"name": "Search index language libraries", "slug": "windows-nldp-dll-override-path"}, {"name": "Group Policy client extensions", "slug": "windows-gp-extension-dlls"}, {"name": "AppCertDlls", "slug": "windows-app-cert-dlls"}]
image: "/assets/images/social/faramir.png"
---

The library list can outlive a policy change. Record the registry view and the machine’s loading policy.

## What to check next

Check the restrictions on that Windows version and find an actual module load before estimating exposure.
