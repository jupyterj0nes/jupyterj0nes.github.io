---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-deleted-persistence"
permalink: "/es/artifacts/faramir/windows-deleted-persistence/"
title: "Persistencia recuperada del Registro"
description: "Una celda libre puede conservar datos de un valor anterior. El lector intenta reconstruir la ruta y clasificar la técnica que contenía. La fila puede llevar el nombre de esa técnica."
system: "Windows"
source_path: "SYSTEM / SOFTWARE / NTUSER.DAT / UsrClass.dat · LOG1 / LOG2 · hive_cell"
technique: "deleted_registry_persistence"
action: "get-deleted-persistence"
artifacts: ["windows:persistence:deleted:*", "windows:persistence:previous_version:*", "windows:persistence:carved:deleted:*"]
search_ids: "deleted txlog previous_version hive_cell carved"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/deleted.rs#L649"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft · Registry hives"
related: [{"name": "Rastros de archivos en el diario ext4", "slug": "linux-file"}]
image: "/assets/images/social/faramir.png"
---

Una celda libre puede conservar datos de un valor anterior. El lector intenta reconstruir la ruta y clasificar la técnica que contenía. La fila puede llevar el nombre de esa técnica.

## Qué contrastar

Conserva el hive, la procedencia y la confianza. Contrasta los datos con la versión activa y una instantánea fechada antes de proponer una ventana de retirada.
