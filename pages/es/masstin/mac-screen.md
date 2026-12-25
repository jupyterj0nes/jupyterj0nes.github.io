---
layout: "masstin-source"
lang: "es"
ref: "ma-mac-screen"
permalink: "/es/artifacts/masstin/mac-screen/"
title: "macOS · Autenticación de Compartir Pantalla"
description: "En el ejemplo, la misma línea contiene el resultado, el usuario y el visor. Otros registros separan la dirección de authResult. Masstin intenta reunirlos por proceso en una ventana de cinco segundos."
system: "macOS"
source_path: "Unified Log · screensharingd / ScreensharingAgent"
artifacts: ["MAC-SCREENSHARE-OK", "MAC-SCREENSHARE-FAIL", "MAC-SCREENSHARE-CONNECT"]
action: "parse-mac"
search_ids: "screensharingd ScreensharingAgent Viewer Address authResult outUID processID SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "mac-archive", "name": "macOS · El paquete .logarchive"}, {"slug": "mac-ssh", "name": "macOS · Acceso remoto por SSH"}]
fields: "screensharingd ScreensharingAgent Viewer Address authResult outUID processID"
---

En el ejemplo, la misma línea contiene el resultado, el usuario y el visor. Otros registros separan la dirección de `authResult`. Masstin intenta reunirlos por proceso en una ventana de cinco segundos.

## Qué contrastar

Con solo la dirección puede quedar `CONNECT`. Un resultado sin dirección asociable puede quedar fuera. Comprueba los mensajes adyacentes y conserva un UID sin resolver si falta la cuenta.
