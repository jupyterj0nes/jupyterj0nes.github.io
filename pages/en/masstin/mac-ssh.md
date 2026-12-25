---
layout: "masstin-source"
lang: "en"
ref: "ma-mac-ssh"
permalink: "/en/artifacts/masstin/mac-ssh/"
title: "macOS · Remote login over SSH"
description: "In the sample the Mac received the connection and accepted a key for ana. The reader classifies the sshd message and preserves the method in detail. A message before authentication may yield only CONNECT."
system: "macOS"
source_path: "Unified Log · sshd / sshd-session / sshd-auth"
artifacts: ["MAC-SSHD-OK", "MAC-SSHD-FAIL", "MAC-SSHD-DENY", "MAC-SSHD-LOGOFF", "MAC-SSHD-PREAUTH"]
action: "parse-mac"
search_ids: "processImagePath process eventMessage timestamp sshd-session sshd-auth SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "mac-json", "name": "macOS · log show JSON export"}, {"slug": "mac-archive", "name": "macOS · Inside a .logarchive"}]
fields: "processImagePath process eventMessage timestamp sshd-session sshd-auth"
---

In the sample the Mac received the connection and accepted a key for ana. The reader classifies the `sshd` message and preserves the method in `detail`. A message before authentication may yield only `CONNECT`.

## What to cross-check

Check which log levels survived. If the archive lacks informational messages, an empty search for Accepted may reflect collection coverage. Also inspect disconnect messages.
