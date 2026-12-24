---
samples: ["linux:syslog:systemd_started"]
layout: "caarea-source"
lang: "en"
ref: "ca-linux-syslog"
permalink: "/en/artifacts/caarea/linux-syslog/"
title: "Syslog"
description: "A January rotation can contain December records from the previous year."
system: "Linux"
guide: "linux-journald-syslog-execution"
guide_ref: "linux-journald-syslog-execution"
source_path: "/var/log/syslog · messages · secure · auth.log · cron"
artifacts: ["linux:syslog:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/syslog.rs"
external: "https://www.rfc-editor.org/rfc/rfc3164"
reference: "RFC 3164"
image: "/assets/images/social/caarea.png"
---

A January rotation can contain December records from the previous year. Check year and time zone against records with full dates. Keep compressed rotations.
