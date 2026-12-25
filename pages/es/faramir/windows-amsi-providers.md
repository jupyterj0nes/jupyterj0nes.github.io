---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-amsi-providers"
permalink: "/es/artifacts/faramir/windows-amsi-providers/"
title: "Proveedores AMSI"
description: "El registro de un proveedor da un identificador de clase. Resuélvelo antes de asociarlo con un producto de seguridad."
system: "Windows"
source_path: "Software\\Microsoft\\AMSI\\Providers · CLSID"
technique: "amsi_provider"
action: "get-amsi-providers"
artifacts: ["windows:persistence:amsi_provider"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L209"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "Paquetes de LSA", "slug": "windows-lsa-packages"}, {"name": "Proveedores de seguridad", "slug": "windows-security-providers"}, {"name": "Proveedores de red", "slug": "windows-network-providers"}, {"name": "Proveedores de credenciales", "slug": "windows-credential-providers"}]
image: "/assets/images/social/faramir.png"
---

El registro de un proveedor da un identificador de clase. Resuélvelo antes de asociarlo con un producto de seguridad.

## Qué contrastar

Contrasta la ruta con la versión instalada y el estado del producto en la captura. El registro no mide la eficacia del análisis.
