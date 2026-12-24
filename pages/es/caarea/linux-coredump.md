---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-coredump"
permalink: "/es/artifacts/caarea/linux-coredump/"
title: "systemd-coredump"
description: "Separa el PID del recolector del PID del programa que falló."
system: "Linux"
guide: "linux-journald-syslog-execution"
guide_ref: "linux-journald-syslog-execution"
source_path: "journal · COREDUMP_EXE / COREDUMP_PID"
artifacts: ["linux:journal:coredump", "linux:syslog:coredump"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/journald.rs"
external: "https://man7.org/linux/man-pages/man8/systemd-coredump.8.html"
reference: "systemd-coredump.8"
image: "/assets/images/social/caarea.png"
---

Separa el PID del recolector del PID del programa que falló. Conserva señal, ejecutable y hora del fallo. Una entrada de journal puede sobrevivir a la eliminación del volcado.
