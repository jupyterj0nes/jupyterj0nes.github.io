---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-lsa-packages"
permalink: "/es/artifacts/faramir/windows-lsa-packages/"
title: "Paquetes de LSA"
description: "Es una lista de paquetes. Faramir filtra entradas habituales, así que el número de filas puede ser menor que el de elementos del valor original."
system: "Windows"
source_path: "SYSTEM · Control\\Lsa · Authentication / Security / Notification Packages"
technique: "lsa_packages"
action: "get-lsa-packages"
artifacts: ["windows:persistence:lsa_packages"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1683"
external: "https://learn.microsoft.com/en-us/windows/win32/secauthn/lsa-authentication"
reference: "Microsoft · LSA"
related: [{"name": "Proveedores de seguridad", "slug": "windows-security-providers"}, {"name": "Proveedores de red", "slug": "windows-network-providers"}, {"name": "Proveedores de credenciales", "slug": "windows-credential-providers"}, {"name": "Proveedores AMSI", "slug": "windows-amsi-providers"}]
image: "/assets/images/social/faramir.png"
---

Es una lista de paquetes. Faramir filtra entradas habituales, así que el número de filas puede ser menor que el de elementos del valor original.

## Qué contrastar

Contrasta los nombres con la imagen de referencia y el inventario de proveedores de identidad del servidor.
