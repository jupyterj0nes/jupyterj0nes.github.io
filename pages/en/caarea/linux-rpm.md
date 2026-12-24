---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-rpm"
permalink: "/en/artifacts/caarea/linux-rpm/"
title: "UAC · RPM"
description: "The RPM database query describes packages present at acquisition."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "UAC · rpm"
artifacts: ["linux:package:rpm"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/packages.rs"
external: "https://github.com/tclahr/uac"
reference: "uac"
image: "/assets/images/social/caarea.png"
---

The RPM database query describes packages present at acquisition. Compare install times with package manager history before reconstructing a whole transaction.
