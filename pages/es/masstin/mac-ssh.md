---
layout: "masstin-source"
lang: "es"
ref: "ma-mac-ssh"
permalink: "/es/artifacts/masstin/mac-ssh/"
title: "macOS · Acceso remoto por SSH"
description: "En la muestra el Mac recibió la conexión y aceptó la clave de ana. El lector clasifica el mensaje de sshd y conserva el método en detail. Un mensaje anterior a la autenticación puede dar únicamente CONNECT."
system: "macOS"
source_path: "Unified Log · sshd / sshd-session / sshd-auth"
artifacts: ["MAC-SSHD-OK", "MAC-SSHD-FAIL", "MAC-SSHD-DENY", "MAC-SSHD-LOGOFF", "MAC-SSHD-PREAUTH"]
action: "parse-mac"
search_ids: "processImagePath process eventMessage timestamp sshd-session sshd-auth SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "mac-json", "name": "macOS · Exportación JSON de log show"}, {"slug": "mac-archive", "name": "macOS · El paquete .logarchive"}]
fields: "processImagePath process eventMessage timestamp sshd-session sshd-auth"
---

En la muestra el Mac recibió la conexión y aceptó la clave de ana. El lector clasifica el mensaje de `sshd` y conserva el método en `detail`. Un mensaje anterior a la autenticación puede dar únicamente `CONNECT`.

## Qué contrastar

Comprueba el nivel de registro conservado. Si el archivo carece de mensajes informativos, una búsqueda sin Accepted puede reflejar la recogida. Revisa también los mensajes de cierre.
