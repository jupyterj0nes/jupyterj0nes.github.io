---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-iis-handlers"
permalink: "/es/artifacts/faramir/windows-iis-handlers/"
title: "Asignaciones de controladores de IIS"
description: "La fila conserva el patrón de solicitud y el componente asociado. Revisa la ruta, el verbo y la configuración efectiva del sitio, incluidas las secciones heredadas."
system: "Windows"
source_path: "applicationHost.config · web.config · handlers / httpHandlers · scriptProcessor"
technique: "iis_handler"
action: "get-iis-handlers"
artifacts: ["windows:persistence:iis_handler"]
search_ids: "CFGHISTORY CGI ISAPI FastCGI"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L2492"
external: "https://learn.microsoft.com/en-us/iis/configuration/system.webserver/handlers/"
reference: "Microsoft · IIS handlers"
related: [{"name": "Módulos de IIS", "slug": "windows-iis-modules"}, {"name": "machineKey explícita en ASP.NET", "slug": "windows-iis-machine-key"}]
image: "/assets/images/social/faramir.png"
example: "faramir-iis"
---

La fila conserva el patrón de solicitud y el componente asociado. Revisa la ruta, el verbo y la configuración efectiva del sitio, incluidas las secciones heredadas.

## Qué contrastar

Cruza el intervalo de vigencia con los registros del sitio. Una petición a una URL compatible todavía necesita una traza que la vincule al controlador.

En la versión 1.0.4, una lista actual vacía puede dejar fuera los controladores de copias anteriores. [Ver la prueba con cuatro copias de IIS](/es/tools/faramir-iis/).
