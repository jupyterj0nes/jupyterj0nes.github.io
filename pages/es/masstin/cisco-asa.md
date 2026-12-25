---
layout: "masstin-source"
lang: "es"
ref: "ma-cisco-asa"
permalink: "/es/artifacts/masstin/cisco-asa/"
title: "Cisco ASA · AAA, administración y WebVPN"
description: "Los seis mensajes se reparten entre el resultado de AAA, el acceso al propio dispositivo y la sesión WebVPN. El código de mensaje conserva esta diferencia aunque el CSV agrupe varios como SUCCESSFUL_LOGON."
system: "YAML"
source_path: "rules/firewall/cisco-asa.yaml"
artifacts: ["ASA-113004", "ASA-113005", "ASA-605004", "ASA-605005", "ASA-716001", "ASA-716002"]
action: "parse-custom"
search_ids: "113004 113005 605004 605005 716001 716002 FAILED_LOGON LOGOFF SUCCESSFUL_LOGON firewall"
image: "/assets/images/social/masstin.png"
related: [{"slug": "cisco-anyconnect", "name": "Cisco AnyConnect · Sesión principal y canal SVC"}, {"slug": "checkpoint-admin", "name": "Check Point · Acceso de administración"}]
fields: "113004 113005 605004 605005 716001 716002"
---

Los seis mensajes se reparten entre el resultado de AAA, el acceso al propio dispositivo y la sesión WebVPN. El código de mensaje conserva esta diferencia aunque el CSV agrupe varios como `SUCCESSFUL_LOGON`.

## Qué contrastar

Para contar accesos administrativos separa primero `605004` y `605005`. Una autenticación AAA próxima puede formar parte de la misma solicitud. Busca la misma identidad y dirección en el equipo que la inició.
