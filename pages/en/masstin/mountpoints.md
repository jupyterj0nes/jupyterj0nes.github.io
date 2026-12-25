---
layout: "masstin-source"
lang: "en"
ref: "ma-mountpoints"
permalink: "/en/artifacts/masstin/mountpoints/"
title: "MountPoints2 · Network shares in a user profile"
description: "A subkey such as ##FS01#Docs links the user profile to a share. Masstin rebuilds the UNC path and takes the key’s last write time. That timestamp can differ from the first visit."
system: "Windows"
source_path: "NTUSER.DAT\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\MountPoints2"
artifacts: ["MountPoints2"]
action: "parse-windows"
search_ids: "NTUSER.DAT MountPoints2 LastWrite UNC"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5140", "name": "5140 · Share access"}, {"slug": "cortex-mount", "name": "Cortex Forensics · MountPoints2 shares"}]
fields: "NTUSER.DAT MountPoints2 LastWrite UNC"
---

A subkey such as `##FS01#Docs` links the user profile to a share. Masstin rebuilds the `UNC` path and takes the key’s last write time. That timestamp can differ from the first visit.

## What to cross-check

Verify which profile contained the hive. Keep any recovery or repair annotation in `detail` and compare the path with 5140 on FS01 before dating the connection.

## Example with fictional data

Ana’s profile contains `##FS01#Docs`. At 10:17 UTC, FS01 logged a 5140 for `\\FS01\Docs` from WS01. The key changed at 10:20. Keep both timestamps and their sources on the timeline. The 5140 documents access before the key’s last write.
