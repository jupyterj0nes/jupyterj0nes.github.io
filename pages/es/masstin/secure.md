---
layout: "masstin-source"
lang: "es"
ref: "ma-secure"
permalink: "/es/artifacts/masstin/secure/"
title: "secure · Autenticación SSH en Red Hat"
description: "En la muestra sshd rechazó un método para ana. El campo detail conserva el método. Un mismo proceso puede registrar varios intentos antes de aceptar otro método o cerrar la conexión."
system: "Linux"
source_path: "/var/log/secure"
artifacts: ["SSH_SUCCESS", "SSH_FAILED", "SSH_PREAUTH", "LOGOUT"]
action: "parse-linux"
search_ids: "sshd Failed invalid-user Accepted PID FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "pam", "name": "pam_unix · Fallo durante la autenticación SSH"}, {"slug": "btmp", "name": "btmp · Intentos de inicio fallidos"}]
fields: "sshd Failed invalid-user Accepted PID"
---

En la muestra `sshd` rechazó un método para ana. El campo `detail` conserva el método. Un mismo proceso puede registrar varios intentos antes de aceptar otro método o cerrar la conexión.

## Qué contrastar

Ordena los mensajes por `PID` y origen. Si la fecha del fichero rotado termina en año, mes y día, consérvala al extraerlo. El lector la aprovecha para fechar líneas antiguas que solo traen mes y día.
