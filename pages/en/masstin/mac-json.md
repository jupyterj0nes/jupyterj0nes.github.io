---
layout: "masstin-source"
lang: "en"
ref: "ma-mac-json"
permalink: "/en/artifacts/masstin/mac-json/"
title: "macOS · log show JSON export"
description: "The reader distinguishes a JSON array from a sequence of documents, one per line. The sample process path identifies sshd and the message records ana disconnecting. Time is retained in UTC."
system: "macOS"
source_path: "log show · .json / .ndjson"
artifacts: ["MAC-SSHD", "MAC-SCREENSHARE"]
action: "parse-mac"
search_ids: "timestamp processImagePath processID eventMessage ndjson LOGOFF MAC-SSHD-OK MAC-SSHD-FAIL MAC-SSHD-DENY MAC-SSHD-LOGOFF MAC-SSHD-PREAUTH MAC-SCREENSHARE-OK MAC-SCREENSHARE-FAIL MAC-SCREENSHARE-CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "mac-ssh", "name": "macOS · Remote login over SSH"}, {"slug": "mac-archive", "name": "macOS · Inside a .logarchive"}]
fields: "timestamp processImagePath processID eventMessage ndjson"
---

The reader distinguishes a JSON array from a sequence of documents, one per line. The sample process path identifies `sshd` and the message records ana disconnecting. Time is retained in UTC.

## What to cross-check

Look for the preceding login with that account and address. If only closing messages were exported, this file cannot establish duration.
