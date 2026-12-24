---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-yum"
permalink: "/en/artifacts/caarea/linux-yum/"
title: "Yum"
description: "Verify the inferred year on older timestamps."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/yum.log"
artifacts: ["linux:package:rpm:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/packages.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Verify the inferred year on older timestamps. Compare the version with the acquired RPM inventory and include rotated logs when sequencing upgrades.
