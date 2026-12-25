---
layout: "masstin-source"
lang: "es"
ref: "ma-checkpoint-admin"
permalink: "/es/artifacts/masstin/checkpoint-admin/"
title: "Check Point · Acceso de administración"
description: "La regla separa el inicio de administración, su rechazo y la entrada a Expert. El nombre del dispositivo o la cabecera de syslog ayudan a identificar qué sistema registró el cambio."
system: "YAML"
source_path: "rules/firewall/checkpoint-admin.yaml"
artifacts: ["CP-ADMIN-LOGIN-FAIL", "CP-ADMIN-LOGIN", "CP-EXPERT-LOGIN"]
action: "parse-custom"
search_ids: "device_name syslog_host administrator Expert FAILED_LOGON SUCCESSFUL_LOGON firewall"
image: "/assets/images/social/masstin.png"
related: [{"slug": "checkpoint-remote-access", "name": "Check Point · Acceso remoto por VPN"}, {"slug": "fortinet-fortigate", "name": "FortiGate · Administración y autenticación de usuarios"}]
fields: "device_name syslog_host administrator Expert"
---

La regla separa el inicio de administración, su rechazo y la entrada a `Expert`. El nombre del dispositivo o la cabecera de syslog ayudan a identificar qué sistema registró el cambio.

## Qué contrastar

Compara el origen con los registros de gestión. Una entrada a `Expert` posterior al inicio puede pertenecer a la misma sesión de administración. Documenta por separado cualquier cambio de configuración.
