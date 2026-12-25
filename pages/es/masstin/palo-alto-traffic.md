---
layout: "masstin-source"
lang: "es"
ref: "ma-palo-alto-traffic"
permalink: "/es/artifacts/masstin/palo-alto-traffic/"
title: "PAN-OS · Tráfico asociado a un usuario"
description: "El registro de tráfico conserva los extremos del flujo y la identidad que se les atribuyó. La regla distingue inicio y fin. Una fila de fin puede ser el único registro si la política solo escribe al cierre."
system: "YAML"
source_path: "rules/firewall/palo-alto-traffic.yaml"
artifacts: ["PAN-TRAFFIC-END", "PAN-TRAFFIC-START"]
action: "parse-custom"
search_ids: "srcuser src_ip dst_ip sport dport start end CONNECT firewall"
image: "/assets/images/social/masstin.png"
related: [{"slug": "palo-alto-globalprotect", "name": "GlobalProtect · Portal, autenticación y registro"}, {"slug": "sysmon-3", "name": "Sysmon 3 · Proceso y conexión de red"}]
fields: "srcuser src_ip dst_ip sport dport start end"
---

El registro de tráfico conserva los extremos del flujo y la identidad que se les atribuyó. La regla distingue inicio y fin. Una fila de fin puede ser el único registro si la política solo escribe al cierre.

## Qué contrastar

Recupera duración e identificador de sesión del original antes de situar el primer paquete. Comprueba también si hubo traducción de direcciones al comparar con Sysmon en el destino.
