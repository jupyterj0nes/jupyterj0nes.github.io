---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-network-providers"
permalink: "/es/artifacts/faramir/windows-network-providers/"
title: "Proveedores de red"
description: "ProviderOrder contiene nombres lógicos. Para comparar equipos hay que asociar cada nombre con su proveedor y la ruta de su biblioteca."
system: "Windows"
source_path: "Control\\NetworkProvider\\Order · ProviderOrder / NetworkProvider\\ProviderPath"
technique: "network_provider_dll"
action: "get-network-providers"
artifacts: ["windows:persistence:network_provider_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L154"
external: "https://learn.microsoft.com/en-us/windows/win32/secauthn/network-providers"
reference: "Microsoft · Network providers"
related: [{"name": "Paquetes de LSA", "slug": "windows-lsa-packages"}, {"name": "Proveedores de seguridad", "slug": "windows-security-providers"}, {"name": "Proveedores de credenciales", "slug": "windows-credential-providers"}, {"name": "Proveedores AMSI", "slug": "windows-amsi-providers"}]
image: "/assets/images/social/faramir.png"
---

ProviderOrder contiene nombres lógicos. Para comparar equipos hay que asociar cada nombre con su proveedor y la ruta de su biblioteca.

## Qué contrastar

Revisa los clientes de red y escritorio remoto instalados cuando cambió el orden.
