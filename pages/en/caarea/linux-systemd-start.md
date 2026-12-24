---
samples: ["linux:journal:systemd_started", "linux:syslog:systemd_started"]
layout: "caarea-source"
lang: "en"
ref: "ca-linux-systemd-start"
permalink: "/en/artifacts/caarea/linux-systemd-start/"
title: "systemd · Started"
description: "Match the unit and boot with the service’s own records."
system: "Linux"
guide: "linux-cron-systemd-persistence"
guide_ref: "linux-cron-systemd-persistence"
source_path: "journal / syslog · systemd"
artifacts: ["linux:journal:systemd_started", "linux:syslog:systemd_started"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/journald.rs"
external: "https://man7.org/linux/man-pages/man7/systemd.journal-fields.7.html"
reference: "systemd.journal-fields.7"
image: "/assets/images/social/caarea.png"
---

Match the unit and boot with the service’s own records. A Started message can precede an immediate failure. Look for exit status and retries.
