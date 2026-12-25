---
layout: "masstin-source"
lang: "en"
ref: "ma-security-5145"
permalink: "/en/artifacts/masstin/security-5145/"
title: "5145 · SMB object access check"
description: "Windows checked permissions on agenda.txt. Masstin joins the share and relative path in detail. This reader’s SUCCESSFUL_LOGON label cannot establish whether access was granted or any bytes were read."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["5145"]
action: "parse-windows"
search_ids: "ShareName RelativeTargetName SubjectLogonId AccessMask AccessList Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5140", "name": "5140 · Share access"}, {"slug": "security-4624", "name": "4624 · Logon on the destination"}]
fields: "ShareName RelativeTargetName SubjectLogonId AccessMask AccessList"
---

Windows checked permissions on agenda.txt. Masstin joins the share and relative path in `detail`. This reader’s `SUCCESSFUL_LOGON` label cannot establish whether access was granted or any bytes were read.

## What to cross-check

The connection view can keep only the first object per session and share. To reconstruct a full list return to Security.evtx and check each path, requested rights and audit outcome.
