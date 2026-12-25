---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-active-setup"
permalink: "/en/artifacts/faramir/windows-active-setup/"
title: "Active Setup StubPath"
description: "A machine-wide component may have completed setup for one profile while another is still pending. Join the records on the component GUID."
system: "Windows"
source_path: "Software\\Microsoft\\Active Setup\\Installed Components · StubPath"
technique: "active_setup_stubpath"
action: "get-active-setup"
artifacts: ["windows:persistence:active_setup_stubpath"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1765"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Group Policy scripts", "slug": "windows-gpo-scripts"}, {"name": "Explorer policy Run entries", "slug": "windows-policies-run"}]
image: "/assets/images/social/faramir.png"
---

A machine-wide component may have completed setup for one profile while another is still pending. Join the records on the component GUID.

## What to check next

Compare per-user versions with installation history before assigning the same activity to every session.
