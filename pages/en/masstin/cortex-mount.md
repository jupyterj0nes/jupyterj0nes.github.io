---
layout: "masstin-source"
lang: "en"
ref: "ma-cortex-mount"
permalink: "/en/artifacts/masstin/cortex-mount/"
title: "Cortex Forensics · MountPoints2 shares"
description: "In the registry collection, host_name identifies the client holding the subkey. The double-hash path identifies the share and server. The reader puts the server at the receiving end."
system: "Cortex XDR"
source_path: "forensics_registry · MountPoints2"
artifacts: ["MountPoints2"]
action: "parse-cortex"
search_ids: "forensics_registry path host_name key_last_modified user"
image: "/assets/images/social/masstin.png"
related: [{"slug": "mountpoints", "name": "MountPoints2 · Network shares in a user profile"}, {"slug": "security-5140", "name": "5140 · Share access"}]
fields: "forensics_registry path host_name key_last_modified user"
---

In the registry collection, `host_name` identifies the client holding the subkey. The double-hash `path` identifies the share and server. The reader puts the server at the receiving end.

## What to cross-check

Check the account associated with the profile and retain `key_last_modified` as the key timestamp. Look for an event on that share in the server’s own logs to establish a server-side operation.

## Example with fictional data

The row combines `host_name=WS01`, `user=ana` and a path ending in `##FS01#Docs`. Start with ana’s profile on WS01. Then check access events for the Docs share on FS01. That keeps the host storing the key separate from the host serving the files.
