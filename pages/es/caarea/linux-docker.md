---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-docker"
permalink: "/es/artifacts/caarea/linux-docker/"
title: "Docker"
description: "Created, StartedAt y FinishedAt son tres relojes distintos."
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

Created, StartedAt y FinishedAt son tres relojes distintos. Alinea el identificador del contenedor con sus logs y comprueba si hubo reinicios. El estado actual puede ocultar intentos anteriores.
