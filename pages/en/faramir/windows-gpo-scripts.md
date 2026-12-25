---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-gpo-scripts"
permalink: "/en/artifacts/faramir/windows-gpo-scripts/"
title: "Group Policy scripts"
description: "Separate startup and shutdown from logon and logoff. Machine and user policy point to different accounts in the logs."
system: "Windows"
source_path: "GroupPolicy\\Machine / User · scripts.ini / psscripts.ini"
technique: "group_policy_script"
action: "get-gpo-scripts"
artifacts: ["windows:persistence:group_policy_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L302"
external: "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/dn789196(v=ws.11)"
reference: "Microsoft · Group Policy scripts"
related: [{"name": "Active Setup StubPath", "slug": "windows-active-setup"}, {"name": "Explorer policy Run entries", "slug": "windows-policies-run"}]
image: "/assets/images/social/faramir.png"
---

Separate startup and shutdown from logon and logoff. Machine and user policy point to different accounts in the logs.

## What to check next

Compare the local script version with the policy copy applicable at the time.
