---
layout: "masstin-source"
lang: "en"
ref: "ma-ual"
permalink: "/en/artifacts/masstin/ual/"
title: "UAL · First and last access by role"
description: "A User Access Logging record can produce two rows. The reader keeps InsertDate and, when different, LastAccess. The count in detail belongs to the whole record and can appear at both ends."
system: "Windows"
source_path: "Windows\\System32\\LogFiles\\Sum\\*.mdb · CLIENTS"
artifacts: ["SMB", "RDP", "HTTP", "LDAP", "DHCP", "DNS", "PRINT", "CERT", "UAL"]
action: "parse-windows"
search_ids: "InsertDate LastAccess TotalAccesses RoleGuid Address Username"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5140", "name": "5140 · Share access"}, {"slug": "cortex-ual", "name": "Cortex Forensics · Server role accesses"}]
fields: "InsertDate LastAccess TotalAccesses RoleGuid Address Username"
---

A User Access Logging record can produce two rows. The reader keeps `InsertDate` and, when different, `LastAccess`. The count in `detail` belongs to the whole record and can appear at both ends.

## What to cross-check

For a file server role with eight accesses, two rows marked 8x still represent eight. The SMB ID is inferred from the role. Look in Security for individual times and share names where available.

## Example with fictional data

On FS01, `InsertDate` is 08:10 UTC and `LastAccess` is 17:20 UTC. The record spans 9 hours and 10 minutes. Was ana still connected at noon? That takes evidence of activity around noon. The interval alone cannot tell you how long a session lasted.
