---
layout: "masstin-source"
lang: "es"
ref: "ma-security-5140"
permalink: "/es/artifacts/masstin/security-5140/"
title: "5140 · Acceso a un recurso compartido"
description: "El servidor registró el recurso Docs al que accedió la sesión 0x731. El lector utiliza la identidad de Subject y lleva el nombre del recurso a detail. El registro carece del nombre de cada fichero abierto."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["5140"]
action: "parse-windows"
search_ids: "ShareName SubjectLogonId SubjectUserName IpAddress Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5145", "name": "5145 · Comprobación de acceso a un objeto SMB"}, {"slug": "security-4624", "name": "4624 · Inicio de sesión en el destino"}]
fields: "ShareName SubjectLogonId SubjectUserName IpAddress"
---

El servidor registró el recurso Docs al que accedió la sesión `0x731`. El lector utiliza la identidad de Subject y lleva el nombre del recurso a `detail`. El registro carece del nombre de cada fichero abierto.

## Qué contrastar

Relaciona `SubjectLogonId` con el 4624 de FS01. Si se auditaba el acceso detallado, revisa los 5145 originales para recuperar las rutas que el resumen de masstin puede agrupar.
