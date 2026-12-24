---
samples: ["ntfs:usn:deleted", "ntfs:usn:deleted:carved", "ntfs:usn:file_create", "ntfs:usn:file_create:carved", "ntfs:usn:file_delete", "ntfs:usn:file_delete:carved", "ntfs:usn:file_modified", "ntfs:usn:file_modified:carved", "ntfs:usn:log_cleared", "ntfs:usn:log_cleared:carved", "ntfs:usn:renamed:carved"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-usn"
permalink: "/es/artifacts/caarea/windows-usn/"
title: "NTFS · $UsnJrnl"
description: "Empareja cambios de nombre por referencia de fichero."
system: "Windows"
guide: "windows-mft-usnjrnl-executables"
guide_ref: "windows-mft-usnjrnl-executables"
source_path: "$Extend\\$UsnJrnl:$J"
artifacts: ["ntfs:usn:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/ntfs/usn.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/fileio/change-journals"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Empareja cambios de nombre por referencia de fichero. Comprueba el motivo del cambio y la secuencia del directorio padre. Un PF reescrito es una pista para consultar el propio Prefetch.
