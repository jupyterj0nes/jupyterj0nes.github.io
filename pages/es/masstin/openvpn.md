---
layout: "masstin-source"
lang: "es"
ref: "ma-openvpn"
permalink: "/es/artifacts/masstin/openvpn/"
title: "OpenVPN · Autenticación y establecimiento del enlace"
description: "La regla puede reconocer aceptación, rechazo, establecimiento del enlace y salida del cliente. El aviso de que se inició la conexión con el par y la validación del usuario son fases distintas."
system: "YAML"
source_path: "rules/vpn/openvpn.yaml"
artifacts: ["OPENVPN-AUTH-SUCC", "OPENVPN-AUTH-FAIL", "OPENVPN-PEER-INIT", "OPENVPN-CLIENT-EXIT"]
action: "parse-custom"
search_ids: "AUTH Peer Connection Initiated client-instance user FAILED_LOGON LOGOFF SUCCESSFUL_LOGON vpn"
image: "/assets/images/social/masstin.png"
related: [{"slug": "auth", "name": "auth.log · Clave aceptada por sshd"}, {"slug": "user-login", "name": "Audit USER_LOGIN · Resultado del inicio"}]
fields: "AUTH Peer Connection Initiated client-instance user"
---

La regla puede reconocer aceptación, rechazo, establecimiento del enlace y salida del cliente. El aviso de que se inició la conexión con el par y la validación del usuario son fases distintas.

## Qué contrastar

Relaciona la dirección real con la virtual mediante el registro de asignación o estado del servidor. Si faltan los mensajes de cierre, indica hasta qué hora llega la recogida.
