---
layout: "masstin-source"
lang: "es"
ref: "ma-cortex-ual"
permalink: "/es/artifacts/masstin/cortex-ual/"
title: "Cortex Forensics · Accesos por rol de servidor"
description: "El registro agregado combina cuenta, rol y dirección. El lector descarta entradas sin equipo o usuario. Si dispone de dos fechas distintas puede escribir dos filas para el mismo contador."
system: "Cortex XDR"
source_path: "forensics_user_access_logging"
artifacts: ["SMB", "RDP", "HTTP", "LDAP", "DHCP", "DNS", "PRINT", "CERT", "UAL"]
action: "parse-cortex"
search_ids: "forensics_user_access_logging user host_name ip_address role_name role_guid insert_date last_access access_count"
image: "/assets/images/social/masstin.png"
related: [{"slug": "ual", "name": "UAL · Primer y último acceso por rol"}, {"slug": "cortex-forensics", "name": "Cortex Forensics · Copia del registro de eventos"}]
fields: "forensics_user_access_logging user host_name ip_address role_name role_guid insert_date last_access access_count"
---

El registro agregado combina cuenta, rol y dirección. El lector descarta entradas sin equipo o usuario. Si dispone de dos fechas distintas puede escribir dos filas para el mismo contador.

## Qué contrastar

Compara el rol y los extremos del intervalo con la base `UAL` del disco. Si son la misma observación conserva las dos procedencias sin sumar de nuevo `access_count`.

## Ejemplo con datos ficticios

La exportación indica `access_count=6` para ana en FS01. La base local contiene una entrada con la misma dirección, rol, primer acceso y último acceso. Conserva los dos registros vinculados y documenta seis accesos mientras ambas fuentes describan el mismo agregado.
