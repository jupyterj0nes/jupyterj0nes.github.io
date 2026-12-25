---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-udev-run-action"
permalink: "/en/artifacts/faramir/linux-udev-run-action/"
title: "udev device actions"
description: "The action makes sense only alongside its device conditions. Preserve rule name, priority and version."
system: "Linux"
source_path: "/etc/udev/rules.d · /usr/lib/udev/rules.d · RUN"
technique: "linux:udev:run_action"
action: "get-linux-persistence"
artifacts: ["linux:udev:run_action"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/udev.rs#L49"
external: "https://www.freedesktop.org/software/systemd/man/latest/udev.html"
reference: "systemd · udev"
related: [{"name": "Network event scripts", "slug": "linux-network-hook-script"}]
image: "/assets/images/social/faramir.png"
---

The action makes sense only alongside its device conditions. Preserve rule name, priority and version.

## What to check next

Look in the journal for a matching device and relate its arrival to the service involved.
