---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-office-trust"
permalink: "/es/artifacts/caarea/windows-office-trust/"
title: "Office TrustRecords"
description: "Conserva versión de Office, aplicación y ruta del documento."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Office\\…\\Security\\Trusted Documents\\TrustRecords"
artifacts: ["registry:msoffice:trustrecords"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Conserva versión de Office, aplicación y ruta del documento. Revisa el documento original antes de interpretar el tipo de confianza y comprueba la actividad del proceso de Office en ese momento.
