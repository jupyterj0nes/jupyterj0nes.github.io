---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-deleted-persistence"
permalink: "/en/artifacts/faramir/windows-deleted-persistence/"
title: "Recovered registry persistence"
description: "A free cell can retain an earlier value. The reader attempts to reconstruct the path and identify the original technique. The row can carry that technique’s name."
system: "Windows"
source_path: "SYSTEM / SOFTWARE / NTUSER.DAT / UsrClass.dat · LOG1 / LOG2 · hive_cell"
technique: "deleted_registry_persistence"
action: "get-deleted-persistence"
artifacts: ["windows:persistence:deleted:*", "windows:persistence:previous_version:*", "windows:persistence:carved:deleted:*"]
search_ids: "deleted txlog previous_version hive_cell carved"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/deleted.rs#L649"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft · Registry hives"
related: [{"name": "File traces in the ext4 journal", "slug": "linux-file"}]
image: "/assets/images/social/faramir.png"
---

A free cell can retain an earlier value. The reader attempts to reconstruct the path and identify the original technique. The row can carry that technique’s name.

## What to check next

Retain the hive, provenance and confidence. Compare with the active version and a dated snapshot before proposing a removal interval.
