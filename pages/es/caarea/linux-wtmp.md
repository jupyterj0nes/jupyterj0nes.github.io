---
samples: ["linux:utmp:boot", "linux:utmp:runlevel"]
layout: "caarea-source"
lang: "es"
ref: "ca-linux-wtmp"
permalink: "/es/artifacts/caarea/linux-wtmp/"
title: "wtmp"
description: "Empareja entradas y salidas por terminal dentro de un arranque."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/wtmp"
artifacts: ["linux:utmp:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/utmp.rs"
external: "https://man7.org/linux/man-pages/man5/utmp.5.html"
reference: "utmp.5"
image: "/assets/images/social/caarea.png"
---

Empareja entradas y salidas por terminal dentro de un arranque. Un reinicio puede cerrar la ventana sin dejar logout individual. Compara los registros rotados para evitar sesiones truncadas.
