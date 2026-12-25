---
layout: "masstin-source"
lang: "en"
ref: "ma-mac-screen"
permalink: "/en/artifacts/masstin/mac-screen/"
title: "macOS · Screen Sharing authentication"
description: "In the example, one line holds the result, user and viewer. Other records separate the address from authResult. Masstin attempts to pair them by process within five seconds."
system: "macOS"
source_path: "Unified Log · screensharingd / ScreensharingAgent"
artifacts: ["MAC-SCREENSHARE-OK", "MAC-SCREENSHARE-FAIL", "MAC-SCREENSHARE-CONNECT"]
action: "parse-mac"
search_ids: "screensharingd ScreensharingAgent Viewer Address authResult outUID processID SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "mac-archive", "name": "macOS · Inside a .logarchive"}, {"slug": "mac-ssh", "name": "macOS · Remote login over SSH"}]
fields: "screensharingd ScreensharingAgent Viewer Address authResult outUID processID"
---

In the example, one line holds the result, user and viewer. Other records separate the address from `authResult`. Masstin attempts to pair them by process within five seconds.

## What to cross-check

An address alone may yield `CONNECT`. A result without a matching address can be skipped. Inspect adjacent messages and preserve the unresolved UID when no account is available.
