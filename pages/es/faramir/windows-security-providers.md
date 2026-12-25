---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-security-providers"
permalink: "/es/artifacts/faramir/windows-security-providers/"
title: "Proveedores de seguridad"
description: "Conserva la lista original antes de normalizar nombres. Un proveedor adicional puede corresponder al cliente de autenticación corporativo."
system: "Windows"
source_path: "SYSTEM · Control\\SecurityProviders · SecurityProviders"
technique: "security_support_provider"
action: "get-security-providers"
artifacts: ["windows:persistence:security_support_provider"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L113"
external: "https://learn.microsoft.com/en-us/windows/win32/secauthn/lsa-authentication"
reference: "Microsoft · LSA"
related: [{"name": "Paquetes de LSA", "slug": "windows-lsa-packages"}, {"name": "Proveedores de red", "slug": "windows-network-providers"}, {"name": "Proveedores de credenciales", "slug": "windows-credential-providers"}, {"name": "Proveedores AMSI", "slug": "windows-amsi-providers"}]
image: "/assets/images/social/faramir.png"
---

Conserva la lista original antes de normalizar nombres. Un proveedor adicional puede corresponder al cliente de autenticación corporativo.

## Qué contrastar

Compara las versiones de ese cliente y los proveedores registrados en equipos con el mismo rol.
