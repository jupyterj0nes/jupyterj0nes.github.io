---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-browser-extensions"
permalink: "/en/artifacts/faramir/windows-browser-extensions/"
title: "Browser extensions on Windows"
description: "Distinguish a policy requirement from a copy found in a browser profile. The extension ID connects the two records."
system: "Windows"
source_path: "Chromium · Preferences / Secure Preferences / Extensions · Firefox · extensions.json"
technique: "browser_extension"
action: "get-browser-extensions"
artifacts: ["windows:persistence:browser_extension"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L635"
external: "https://learn.microsoft.com/en-us/deployedge/microsoft-edge-browser-policies/extensioninstallforcelist"
reference: "Microsoft · Microsoft Edge · ExtensionInstallForcelist"
related: [{"name": "Browser extensions on Linux", "slug": "linux-browser"}]
image: "/assets/images/social/faramir.png"
---

Distinguish a policy requirement from a copy found in a browser profile. The extension ID connects the two records.

## What to check next

Compare version, origin and enabled state per profile. Requested permissions alone cannot show actual use.
