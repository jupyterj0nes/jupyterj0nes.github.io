---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-iis-modules"
permalink: "/es/artifacts/faramir/windows-iis-modules/"
title: "Módulos de IIS"
description: "La declaración global de una DLL y su habilitación en una aplicación son datos distintos. Identifica el sitio, el ámbito heredado y el grupo de aplicaciones."
system: "Windows"
source_path: "applicationHost.config · web.config · globalModules / modules · inetpub\\history"
technique: "iis_module"
action: "get-iis-modules"
artifacts: ["windows:persistence:iis_module"]
search_ids: "CFGHISTORY globalModules w3wp.exe"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L2269"
external: "https://learn.microsoft.com/en-us/iis/configuration/system.webserver/globalmodules/"
reference: "Microsoft · IIS globalModules"
related: [{"name": "Asignaciones de controladores de IIS", "slug": "windows-iis-handlers"}, {"name": "machineKey explícita en ASP.NET", "slug": "windows-iis-machine-key"}]
image: "/assets/images/social/faramir.png"
example: "faramir-iis"
---

La declaración global de una DLL y su habilitación en una aplicación son datos distintos. Identifica el sitio, el ámbito heredado y el grupo de aplicaciones.

## Qué contrastar

El primer historial conservado que contiene el módulo acota su presencia. Para confirmar una carga, busca la biblioteca en la instancia correcta de w3wp.exe.
