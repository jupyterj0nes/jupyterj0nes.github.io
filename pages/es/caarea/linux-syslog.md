---
samples: ["linux:syslog:systemd_started"]
layout: "caarea-source"
lang: "es"
ref: "ca-linux-syslog"
permalink: "/es/artifacts/caarea/linux-syslog/"
title: "Syslog"
description: "En un fichero rotado de enero, una línea de diciembre puede corresponder al año anterior."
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

En un fichero rotado de enero, una línea de diciembre puede corresponder al año anterior. Contrasta la zona y el año con registros que conserven fecha completa. Conserva los rotados comprimidos.
