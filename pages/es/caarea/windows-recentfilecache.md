---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-recentfilecache"
permalink: "/es/artifacts/caarea/windows-recentfilecache/"
title: "RecentFileCache.bcf"
description: "Si veinte ejecutables aparecen en el mismo segundo en Windows 7 o Server 2008 R2, abre el BCF."
system: "Windows"
guide: "windows-amcache"
guide_ref: "windows-amcache"
source_path: "Windows\\AppCompat\\Programs\\RecentFileCache.bcf"
artifacts: ["recentfilecache"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/recentfilecache.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Si veinte ejecutables aparecen en el mismo segundo en Windows 7 o Server 2008 R2, abre el BCF. Las entradas solo conservan rutas. CAAREA les asigna la modificación del fichero. Usa Prefetch o el registro de seguridad para ordenar los arranques.
