---
layout: "masstin-source"
lang: "en"
ref: "ma-security-5140"
permalink: "/en/artifacts/masstin/security-5140/"
title: "5140 · Share access"
description: "The server recorded the Docs share accessed by session 0x731. The reader uses the Subject identity and puts the share name in detail. This record lacks individual filenames."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["5140"]
action: "parse-windows"
search_ids: "ShareName SubjectLogonId SubjectUserName IpAddress Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5145", "name": "5145 · SMB object access check"}, {"slug": "security-4624", "name": "4624 · Logon on the destination"}]
fields: "ShareName SubjectLogonId SubjectUserName IpAddress"
---

The server recorded the Docs share accessed by session `0x731`. The reader uses the Subject identity and puts the share name in `detail`. This record lacks individual filenames.

## What to cross-check

Tie `SubjectLogonId` to the 4624 on FS01. If detailed share auditing was enabled, examine the original 5145 records for paths the masstin summary may group together.
