---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-iis-machine-key"
permalink: "/es/artifacts/faramir/windows-iis-machine-key/"
title: "machineKey explícita en ASP.NET"
description: "Faramir indica qué campos contienen material explícito y su longitud. Una granja web puede tener valores compartidos por diseño. Mantén su contenido fuera del informe."
system: "Windows"
source_path: "system.web · machineKey · web.config / applicationHost.config"
technique: "iis_machine_key"
action: "get-iis-machine-key"
artifacts: ["windows:persistence:iis_machine_key"]
search_ids: "validationKey decryptionKey"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L2499"
external: "https://learn.microsoft.com/en-us/dotnet/api/system.web.configuration.machinekeysection"
reference: "Microsoft · MachineKeySection"
related: [{"name": "Módulos de IIS", "slug": "windows-iis-modules"}, {"name": "Asignaciones de controladores de IIS", "slug": "windows-iis-handlers"}]
image: "/assets/images/social/faramir.png"
example: "faramir-iis"
---

Faramir indica qué campos contienen material explícito y su longitud. Una granja web puede tener valores compartidos por diseño. Mantén su contenido fuera del informe.

## Qué contrastar

Identifica el ámbito y la versión de la configuración. Esta fila describe una decisión de configuración. No establece por sí sola acceso, filtración ni ejecución.
