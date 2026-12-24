---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-containerd"
permalink: "/en/artifacts/caarea/linux-containerd/"
title: "containerd · OCI"
description: "The row is labeled as a start but uses the OCI configuration mtime."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "io.containerd.runtime.v2.task/{ns}/{id}/config.json"
artifacts: ["linux:container:started"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/containers.rs"
external: "https://github.com/opencontainers/runtime-spec/blob/main/config.md"
reference: "runtime-spec"
image: "/assets/images/social/caarea.png"
---

The row is labeled as a start but uses the OCI configuration mtime. Check process.args and annotations. Verify the actual start against runtime or orchestrator events.
