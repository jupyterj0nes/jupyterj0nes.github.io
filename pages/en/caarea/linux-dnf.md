---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-dnf"
permalink: "/en/artifacts/caarea/linux-dnf/"
title: "DNF"
description: "Separate first installation from version replacement."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/dnf.rpm.log"
artifacts: ["linux:package:rpm:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/packages.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Separate first installation from version replacement. Check whether another architecture is present and retain the operation with the full package name.
