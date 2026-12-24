---
layout: post
title: "¿Se ejecutó el trabajo de cron o el temporizador de systemd?"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 340
lang: es
ref: linux-cron-systemd-persistence
tags: [linux, cron, systemd, ejecucion, artefactos]
description: "Cómo contrastar una programación con el journal, el correo de cron y la última activación de un temporizador persistente."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

En la imagen Linux del vídeo encontré **ocho marcas de temporizadores persistentes** y 52 mensajes `linux:journal:systemd_started`. Cada cifra mide una cosa distinta. Para investigar un trabajo concreto necesito el nombre de la unidad y el arranque en el que estoy trabajando.

## Cron y sus dos rastros

Un mensaje `CMD` en `/var/log/cron`, `syslog` o el journal sitúa al usuario y la orden que cron entregó al intérprete. Si el mensaje aparece en dos sitios, compruebo si uno recibió una copia del otro.

El correo de cron añade algo que a veces ya se perdió del log. En `/var/mail` o `/var/spool/mail`, el asunto puede conservar el comando y el cuerpo el error que devolvió. CAAREA lo identifica como `linux:cron:mail`. La hora del mensaje puede ir por detrás del inicio.

## La hora que guarda systemd

1. Localizo `/var/lib/systemd/timers/stamp-*` y anoto el mtime que utiliza `linux:systemd:timer_triggered`.
2. Consulto la definición en [Faramir](/es/tools/faramir-persistence/) para identificar el servicio asociado.
3. Busco el arranque del servicio en el [journal](/es/artifacts/linux-journald-syslog-execution/) y el resultado de salida. Si hay [auditd](/es/artifacts/linux-auditd-execve/), compruebo el ejecutable y los argumentos.

La siguiente activación puede reemplazar la hora del stamp. Para reconstruir una semana completa necesito el histórico. El mtime de una crontab solo fecha una modificación del fichero de configuración.

| Evidencia | Pregunta |
|---|---|
| Crontab o unidad en Faramir | ¿Qué se programó? |
| `linux:journal:cron` o `linux:syslog:cron` | ¿Qué orden recibió el intérprete? |
| `linux:systemd:timer_triggered` | ¿Cuándo se activó por última vez? |
| Salida del servicio o correo | ¿Qué resultado quedó registrado? |

**Referencias** · [systemd.timer(5)](https://man7.org/linux/man-pages/man5/systemd.timer.5.html) · [crontab(5)](https://man7.org/linux/man-pages/man5/crontab.5.html)
