---
layout: "post"
title: "Quién puede crear cada proceso en Windows y Linux"
short: "Reglas de parentesco"
date: 2026-12-24 10:05:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 50
lang: "es"
ref: "caarea-process-rules"
tags: ["caarea", "dfir", "windows", "linux"]
description: "Tres preguntas para configurar una regla de padre e hijo. Cuándo usar una lista permitida y cuándo basta con una pareja concreta."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "process-rules"
---
Empiezo por una fila conocida del equipo. Si el padre de `lsass.exe` aparece vacío, antes de tocar la regla compruebo cuándo empezó la recogida. Es fácil que el arranque de Windows quede fuera.

![Reglas de procesos con el perfil de Linux seleccionado. Se puede editar cada extremo de la relación.](/assets/images/caarea/hunting.jpg)

## Qué extremo de la relación quiero fijar

En el editor de desarrollo abro **Hunting → Process rules**. El padre está a la izquierda.

- **Allowed parents**. Fijo el hijo. En Windows tomo como referencia `wininit.exe` para `lsass.exe`. Investigo otros padres identificados.
- **Allowed children**. Fijo el padre. En un servicio dedicado puedo enumerar sus auxiliares habituales. Primero reviso un ciclo de mantenimiento completo.
- **Forbidden pair**. Marco una relación directa concreta. Por ejemplo, un proceso de servidor web que lanza un intérprete de comandos. Compruebo si el despliegue usa auxiliares legítimos.

## Cambiar a Linux

En **Startup guide** selecciono **Linux · systemd**. Un ejemplo sencillo es `systemd → systemd-journald`. En una sesión SSH puede haber procesos intermedios que cambian según la versión y la configuración del servicio. Comparo la guía con el [journal](/es/artifacts/linux-journald-syslog-execution/) y con [auditd](/es/artifacts/linux-auditd-execve/) de esa máquina.

**Flag other parents** copia la lista al editor. **Track this pair** sigue una pareja exacta. Reviso los dos nombres antes de guardar. La guía sirve para proponer una regla local. Un contenedor con otro PID 1 necesita su propia referencia.

## Una prueba que merece la pena

Compruebo una pareja habitual, otra que debería saltar y una fila con el padre sin resolver. El editor omite las relaciones sin nombre de padre y las de nombres idénticos. Si la evidencia solo contiene un PID, reviso el intervalo de vida y los reinicios antes de asignar el nombre.

[Guía del editor](https://github.com/jupyterj0nes/caarea/blob/main/docs/window.md#process-rules) · [Unidades especiales de systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.special.html)

{% include caarea-route.html %}
