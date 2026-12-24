---
samples: ["linux:systemd:timer_triggered"]
layout: "caarea-source"
lang: "es"
ref: "ca-linux-timer"
permalink: "/es/artifacts/caarea/linux-timer/"
title: "systemd · stamp"
description: "Un temporizador persistente conserva la última activación en la modificación del stamp."
system: "Linux"
guide: "linux-cron-systemd-persistence"
guide_ref: "linux-cron-systemd-persistence"
source_path: "/var/lib/systemd/timers/stamp-*"
artifacts: ["linux:systemd:timer_triggered"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/timer_stamp.rs"
external: "https://man7.org/linux/man-pages/man5/systemd.timer.5.html"
reference: "systemd.timer.5"
image: "/assets/images/social/caarea.png"
---

Un temporizador persistente conserva la última activación en la modificación del stamp. Comprueba el servicio que activaba y busca su arranque. Un disparo posterior sustituye la hora anterior.
