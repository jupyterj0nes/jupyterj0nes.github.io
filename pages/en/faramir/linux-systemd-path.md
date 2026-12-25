---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-systemd-path"
permalink: "/en/artifacts/faramir/linux-systemd-path/"
title: "systemd path units"
description: "Preserve the exact condition. A path existing and its contents changing are different observations."
system: "Linux"
source_path: "systemd · *.path · PathChanged / PathExists"
technique: "linux:systemd:path"
action: "get-linux-persistence"
artifacts: ["linux:systemd:path"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/systemd.rs#L241"
external: "https://www.freedesktop.org/software/systemd/man/latest/systemd.path.html"
reference: "systemd.path"
related: [{"name": "systemd services", "slug": "linux-systemd-service"}, {"name": "systemd timers", "slug": "linux-systemd-timer"}, {"name": "systemd sockets", "slug": "linux-systemd-socket"}, {"name": "systemd generators", "slug": "linux-systemd-generator"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
---

Preserve the exact condition. A path existing and its contents changing are different observations.

## What to check next

Compare metadata for the watched object with service activation. A final image rarely records every transition.
