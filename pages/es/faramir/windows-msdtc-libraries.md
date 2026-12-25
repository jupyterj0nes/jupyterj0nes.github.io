---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-msdtc-libraries"
permalink: "/es/artifacts/faramir/windows-msdtc-libraries/"
title: "Bibliotecas de Oracle en MSDTC"
description: "La presencia de un cliente Oracle cambia la referencia adecuada para esta máquina. Conserva el nombre del valor y la biblioteca señalada."
system: "Windows"
source_path: "Software\\Microsoft\\MSDTC\\MTxOCI · OracleOciLib / OracleSqlLib / OracleXaLib"
technique: "msdtc_oracle_library"
action: "get-msdtc-libraries"
artifacts: ["windows:persistence:msdtc_oracle_library"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/rest.rs#L211"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "DLL de un servicio", "slug": "windows-service-dlls"}]
image: "/assets/images/social/faramir.png"
---

La presencia de un cliente Oracle cambia la referencia adecuada para esta máquina. Conserva el nombre del valor y la biblioteca señalada.

## Qué contrastar

Compara con equipos de la misma aplicación y versión de cliente. Verifica qué archivo se cargó realmente.
