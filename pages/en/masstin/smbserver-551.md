---
layout: "masstin-source"
lang: "en"
ref: "ma-smbserver-551"
permalink: "/en/artifacts/masstin/smbserver-551/"
title: "551 · SMB server rejected authentication"
description: "FS01 received a request from WS01 for LAB\\ana. Code 0xc000006d is a generic logon failure. Distinguishing an unknown account from an incorrect password takes more evidence."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBServer%4Security.evtx"
artifacts: ["551"]
action: "parse-windows"
search_ids: "ClientName ClientAddress UserName Status Microsoft-Windows-SMBServer/Security EVTX  FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4625", "name": "4625 · Why a logon failed"}, {"slug": "smbclient-31001", "name": "31001 · SMB authentication failure on the client"}]
fields: "ClientName ClientAddress UserName Status"
---

FS01 received a request from WS01 for `LAB\ana`. Code `0xc000006d` is a generic logon failure. Distinguishing an unknown account from an incorrect password takes more evidence.

## What to cross-check

Look for the `SubStatus` of 4625. If `ClientName` is missing, check `ClientAddress` in the source. The reader tries to recover the IP from the socket structure when the name is absent.
