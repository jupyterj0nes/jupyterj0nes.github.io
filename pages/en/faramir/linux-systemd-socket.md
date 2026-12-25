---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-systemd-socket"
permalink: "/en/artifacts/faramir/linux-systemd-socket/"
title: "systemd sockets"
description: "A socket can belong to the service manager while the application remains idle. Preserve the local path or network endpoint from the unit."
system: "Linux"
source_path: "systemd · *.socket · ListenStream / ListenDatagram"
technique: "linux:systemd:socket"
action: "get-linux-persistence"
artifacts: ["linux:systemd:socket"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/systemd.rs#L241"
external: "https://www.freedesktop.org/software/systemd/man/latest/systemd.socket.html"
reference: "systemd.socket"
related: [{"name": "systemd services", "slug": "linux-systemd-service"}, {"name": "systemd timers", "slug": "linux-systemd-timer"}, {"name": "systemd path units", "slug": "linux-systemd-path"}, {"name": "systemd generators", "slug": "linux-systemd-generator"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
---

A socket can belong to the service manager while the application remains idle. Preserve the local path or network endpoint from the unit.

## What to check next

Verify the associated service and check journal activations before tying a connection to a process.
