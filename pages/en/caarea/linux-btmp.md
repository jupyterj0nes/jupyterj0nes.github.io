---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-btmp"
permalink: "/en/artifacts/caarea/linux-btmp/"
title: "btmp"
description: "An account may appear hundreds of times without gaining access."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/btmp"
artifacts: ["linux:utmp:failed_login"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/utmp.rs"
external: "https://man7.org/linux/man-pages/man5/utmp.5.html"
reference: "utmp.5"
image: "/assets/images/social/caarea.png"
---

An account may appear hundreds of times without gaining access. Match source and time with authentication logs and verify a successful session independently.
