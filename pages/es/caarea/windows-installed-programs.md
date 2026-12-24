---
samples: ["registry:installed_program"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-installed-programs"
permalink: "/es/artifacts/caarea/windows-installed-programs/"
title: "Uninstall · DisplayName"
description: "Compara nombre, versión y editor con los eventos de Windows Installer."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "SOFTWARE · Microsoft\\Windows\\CurrentVersion\\Uninstall"
artifacts: ["registry:installed_program"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/msi/event-logging"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Compara nombre, versión y editor con los eventos de Windows Installer. Algunas reparaciones actualizan la fecha de instalación. Para establecer el primer uso revisa una fuente de ejecución.
