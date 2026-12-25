---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-initramfs"
permalink: "/en/artifacts/faramir/linux-initramfs/"
title: "initramfs contents"
description: "The reader distinguishes scripts, preload references and file replacements inside the early boot image. Record the member and containing image."
system: "Linux"
source_path: "/boot/initrd.img-* · /boot/initramfs-*.img"
technique: "linux:initramfs"
action: "get-linux-persistence"
artifacts: ["linux:initramfs:file_replaced", "linux:initramfs:preload", "linux:initramfs:script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/initramfs.rs#L420"
external: "https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html"
reference: "Linux · initramfs"
related: [{"name": "SysV init scripts", "slug": "linux-sysv-init-script"}, {"name": "rc.local commands", "slug": "linux-boot-rc-local"}, {"name": "GRUB init selection", "slug": "linux-boot-init-override"}]
image: "/assets/images/social/faramir.png"
---

The reader distinguishes scripts, preload references and file replacements inside the early boot image. Record the member and containing image.

## What to check next

Identify the kernel version that booted. An older image may remain on disk for recovery.
