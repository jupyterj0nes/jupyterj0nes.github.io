---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-docker"
permalink: "/en/artifacts/caarea/linux-docker/"
title: "Docker"
description: "Created, StartedAt and FinishedAt are three different clocks."
system: "Linux"
guide: "linux-logins-packages-web"
guide_ref: "linux-logins-packages-web"
source_path: "/var/lib/docker/containers/{id}/config.v2.json"
artifacts: ["linux:container:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/containers.rs"
external: "https://docs.docker.com/reference/cli/docker/inspect/"
reference: "Docker Docs"
image: "/assets/images/social/caarea.png"
---

Created, StartedAt and FinishedAt are three different clocks. Match the container ID to its logs and check for restarts. Current state may hide earlier attempts.
