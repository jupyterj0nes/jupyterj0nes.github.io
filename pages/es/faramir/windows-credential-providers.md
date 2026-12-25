---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-credential-providers"
permalink: "/es/artifacts/faramir/windows-credential-providers/"
title: "Proveedores de credenciales"
description: "El GUID identifica el componente registrado. Conserva también las referencias a filtros y el proveedor de autenticación corporativo del puesto."
system: "Windows"
source_path: "Authentication\\Credential Providers · CLSID"
technique: "credential_provider"
action: "get-credential-providers"
artifacts: ["windows:persistence:credential_provider"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L191"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "Paquetes de LSA", "slug": "windows-lsa-packages"}, {"name": "Proveedores de seguridad", "slug": "windows-security-providers"}, {"name": "Proveedores de red", "slug": "windows-network-providers"}, {"name": "Proveedores AMSI", "slug": "windows-amsi-providers"}]
image: "/assets/images/social/faramir.png"
---

El GUID identifica el componente registrado. Conserva también las referencias a filtros y el proveedor de autenticación corporativo del puesto.

## Qué contrastar

Comprueba si la clase resuelve a un componente firmado del producto esperado. La fila por sí sola no acredita un inicio de sesión.
