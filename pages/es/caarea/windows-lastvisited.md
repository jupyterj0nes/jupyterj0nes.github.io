---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-lastvisited"
permalink: "/es/artifacts/caarea/windows-lastvisited/"
title: "LastVisitedPidlMRU"
description: "Esta combinación de aplicación y carpeta suele salir de un cuadro de diálogo."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Explorer\\ComDlg32\\LastVisitedPidlMRU"
artifacts: ["registry:lastvisitedmru"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Esta combinación de aplicación y carpeta suele salir de un cuadro de diálogo. Busca un LNK o una Jump List para identificar el fichero. El usuario pudo cancelar el diálogo después de navegar.
