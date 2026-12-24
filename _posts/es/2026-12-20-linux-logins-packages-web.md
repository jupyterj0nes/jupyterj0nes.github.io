---
layout: post
title: "Quién estaba conectado y qué cambió en el servidor Linux"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 350
lang: es
ref: linux-logins-packages-web
tags: [linux, wtmp, packages, weblogs, ejecucion, artefactos]
description: "Sesiones, paquetes, contenedores y cloud-init alrededor de una ejecución."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

En la demo, la primera entrada de APT y la primera de dpkg comparten hora. Al terminar el recuento tengo **10 bloques de APT y 87 filas de dpkg**. Si sumo ambos contadores como acciones de un operador, cuento por separado cada dependencia y la orden que la instaló.

## Acotar la sesión

`wtmp` conserva entradas y salidas por terminal. `utmp` refleja las sesiones presentes y `btmp` recoge intentos fallidos. Separo los reinicios y reviso los rotados antes de emparejar usuarios y terminales. Para atribuir una orden busco el identificador de sesión en [auditd](/es/artifacts/linux-auditd-execve/).

## Identificar el paquete

En Debian leo `Commandline` y `Requested-By` en `apt/history.log` y busco el estado instalado en `dpkg.log`. Los logs de DNF, Yum, pacman y Zypper tienen sus propias fichas al pie. Para fechar la primera ejecución del programa necesito otra fuente.

## Tres fechas que se parecen en un contenedor

| Fuente | Qué hora aporta |
|---|---|
| Docker · `config.v2.json` | Creación, inicio o fin según el campo |
| containerd · `config.json` | Modificación de la configuración OCI usada como aproximación |
| Podman · `containers.json` | Creación del contenedor |

Un PID del contenedor y uno del host pueden referirse a procesos distintos. Antes de cruzar logs compruebo el identificador del contenedor y el espacio de nombres.

## Primer arranque y peticiones web

La muestra contiene dos filas de `linux:cloud_init:command`. Compruebo la fase y el resultado del módulo en `cloud-init.log`. Si la máquina parte de una plantilla, verifico la instancia y el arranque.

Consulto por separado los logs de acceso de Apache o nginx. **CAAREA no ingiere los access logs.** Un HTTP 200 confirma una respuesta. Para comprobar actividad en el servidor comparo la petición con los procesos del equipo y su árbol, teniendo en cuenta el desfase entre relojes.

**Referencias** · [utmp(5)](https://man7.org/linux/man-pages/man5/utmp.5.html) · [dpkg(1)](https://manpages.debian.org/bookworm/dpkg/dpkg.1.en.html) · [Docker](https://docs.docker.com/reference/cli/docker/inspect/) · [cloud-init](https://cloudinit.readthedocs.io/en/latest/reference/modules.html)
