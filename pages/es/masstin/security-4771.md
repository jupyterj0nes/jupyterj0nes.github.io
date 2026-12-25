---
layout: "masstin-source"
lang: "es"
ref: "ma-security-4771"
permalink: "/es/artifacts/masstin/security-4771/"
title: "4771 · Fallo de preautenticación Kerberos"
description: "El controlador rechazó la preautenticación. En el ejemplo el código 0x18 figura en el registro original. La fila de masstin conserva el fallo, pero el código puede faltar en detail."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4771"]
action: "parse-windows"
search_ids: "Status TargetUserName IpAddress PreAuthType Security EVTX  Security.evtx FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4768", "name": "4768 · Petición de TGT a Kerberos"}, {"slug": "security-4625", "name": "4625 · Motivo del inicio fallido"}]
fields: "Status TargetUserName IpAddress PreAuthType"
---

El controlador rechazó la preautenticación. En el ejemplo el código `0x18` figura en el registro original. La fila de masstin conserva el fallo, pero el código puede faltar en `detail`.

## Qué contrastar

Revisa Status y `PreAuthType` en el original antes de atribuir la causa. Compara los tiempos con un 4768 posterior y con el ciclo de ejecución de servicios que usen esa cuenta.
