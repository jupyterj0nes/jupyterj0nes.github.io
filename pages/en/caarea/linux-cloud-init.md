---
samples: ["linux:cloud_init:command"]
layout: "caarea-source"
lang: "en"
ref: "ca-linux-cloud-init"
permalink: "/en/artifacts/caarea/linux-cloud-init/"
title: "cloud-init"
description: "Match Running command with the initialization stage and module output."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/cloud-init.log"
artifacts: ["linux:cloud_init:command"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/cloudinit.rs"
external: "https://cloudinit.readthedocs.io/en/latest/reference/modules.html"
reference: "cloud-init"
image: "/assets/images/social/caarea.png"
---

Match Running command with the initialization stage and module output. On cloned systems check the instance identifier before combining events from different boots.
