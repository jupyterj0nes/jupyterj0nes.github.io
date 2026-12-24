---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-zypper"
permalink: "/en/artifacts/caarea/linux-zypper/"
title: "Zypper"
description: "Find the command entry and inspect the subsequent transaction records."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/log/zypp/history"
artifacts: ["linux:package:zypper"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/packages.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#linux"
reference: "CAAREA · Linux"
image: "/assets/images/social/caarea.png"
---

Find the command entry and inspect the subsequent transaction records. Check the invoking identity and context before attributing an installation to a person.
