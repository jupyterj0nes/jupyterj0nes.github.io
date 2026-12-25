---
layout: "masstin-source"
lang: "en"
ref: "ma-mac-archive"
permalink: "/en/artifacts/masstin/mac-archive/"
title: "macOS · Inside a .logarchive"
description: "The reader opens a Unified Log archive and looks for SSH and screen sharing messages. The bundle name helps identify the destination Mac, so renaming it after the case can change the host label."
system: "macOS"
source_path: "*.logarchive · tracev3"
artifacts: ["MAC-SSHD", "MAC-SCREENSHARE"]
action: "parse-mac"
search_ids: "tracev3 timesync uuidtext logarchive MAC-SSHD-OK MAC-SSHD-FAIL MAC-SSHD-DENY MAC-SSHD-LOGOFF MAC-SSHD-PREAUTH MAC-SCREENSHARE-OK MAC-SCREENSHARE-FAIL MAC-SCREENSHARE-CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "mac-json", "name": "macOS · log show JSON export"}, {"slug": "mac-screen", "name": "macOS · Screen Sharing authentication"}]
fields: "tracev3 timesync uuidtext logarchive"
---

The reader opens a Unified Log archive and looks for SSH and screen sharing messages. The bundle name helps identify the destination Mac, so renaming it after the case can change the host label.

## What to cross-check

Keep the whole bundle and its acquisition name. If only an export survives, document the time range, processes and message level selected when it was produced.

## Example with fictional data

You receive `MAC01.logarchive` and a JSON export filtered to `sshd`. The archive also contains messages from `screensharingd`. The filter explains the difference. Compare SSH records over the same interval first to establish where the two copies overlap.
