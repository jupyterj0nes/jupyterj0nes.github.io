---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-utmp"
permalink: "/en/artifacts/caarea/linux-utmp/"
title: "utmp"
description: "Session slots are overwritten."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/run/utmp · /var/run/utmp"
artifacts: ["linux:utmp:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/utmp.rs"
external: "https://man7.org/linux/man-pages/man5/utmp.5.html"
reference: "utmp.5"
image: "/assets/images/social/caarea.png"
---

Session slots are overwritten. Record collection time and compare the terminal with wtmp. An empty slot at acquisition may have been occupied earlier.
