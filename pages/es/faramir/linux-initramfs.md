---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-initramfs"
permalink: "/es/artifacts/faramir/linux-initramfs/"
title: "Contenido de initramfs"
description: "El lector distingue scripts, referencias de precarga y sustituciones de archivo en la imagen inicial. Anota el miembro interno y la imagen que lo contiene."
system: "Linux"
source_path: "/boot/initrd.img-* · /boot/initramfs-*.img"
technique: "linux:initramfs"
action: "get-linux-persistence"
artifacts: ["linux:initramfs:file_replaced", "linux:initramfs:preload", "linux:initramfs:script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/initramfs.rs#L420"
external: "https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html"
reference: "Linux · initramfs"
related: [{"name": "Scripts de inicio SysV", "slug": "linux-sysv-init-script"}, {"name": "Órdenes de rc.local", "slug": "linux-boot-rc-local"}, {"name": "Selección de init en GRUB", "slug": "linux-boot-init-override"}]
image: "/assets/images/social/faramir.png"
---

El lector distingue scripts, referencias de precarga y sustituciones de archivo en la imagen inicial. Anota el miembro interno y la imagen que lo contiene.

## Qué contrastar

Comprueba la versión de kernel que arrancó. Una copia conservada para el arranque anterior puede seguir en disco.
