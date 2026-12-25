---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-network-hook-script"
permalink: "/es/artifacts/faramir/linux-network-hook-script/"
title: "Scripts de eventos de red"
description: "Un servidor puede conservar configuraciones de más de un gestor de red. Asocia cada script con su gestor y con el evento esperado."
system: "Linux"
source_path: "NetworkManager/dispatcher.d · /etc/network/if-*.d · dhclient-*-hooks.d"
technique: "linux:network:hook_script"
action: "get-linux-persistence"
artifacts: ["linux:network:hook_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L178"
external: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/docs/techniques.md#linux"
reference: "Faramir · Linux"
related: [{"name": "Acciones de udev", "slug": "linux-udev-run-action"}]
image: "/assets/images/social/faramir.png"
---

Un servidor puede conservar configuraciones de más de un gestor de red. Asocia cada script con su gestor y con el evento esperado.

## Qué contrastar

Revisa cambios de enlace o concesiones DHCP en el mismo arranque y determina qué gestor controlaba esa interfaz.
