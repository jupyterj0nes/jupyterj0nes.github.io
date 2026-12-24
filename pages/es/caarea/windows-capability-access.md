---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-capability-access"
permalink: "/es/artifacts/caarea/windows-capability-access/"
title: "CapabilityAccessManager"
description: "Una autorización y un intervalo de uso son datos distintos."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "ConsentStore · webcam / microphone / location"
artifacts: ["registry:capability_access"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Una autorización y un intervalo de uso son datos distintos. Revisa LastUsedTimeStart y LastUsedTimeStop, si existen. Un intervalo de cámara no permite deducir qué se grabó ni si se guardó un fichero.
