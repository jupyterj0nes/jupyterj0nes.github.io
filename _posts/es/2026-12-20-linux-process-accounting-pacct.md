---
layout: post
title: "Contabilidad de procesos (pacct): un registro por cada proceso terminado"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 330
lang: es
ref: linux-process-accounting-pacct
tags: [linux, pacct, ejecucion, artefactos]
description: "La contabilidad de procesos de Linux: dónde está el fichero pacct, los campos de un registro acct_v3, qué significan los indicadores AFORK, ASU, ACORE y AXSIG, por qué no hay argumentos ni ruta y cómo lo lee caarea."
comments: true
---

La contabilidad de procesos (process accounting) es una función del kernel. Cuando está activa, el kernel añade un registro de tamaño fijo a un fichero cada vez que termina un proceso. Responde a una pregunta: **qué comandos se ejecutaron en este equipo, con qué identificador de usuario, con qué PID y PID del padre, y cuándo empezaron**. Cubre todos los procesos, incluidos los que lanzan scripts, cron y servicios. Solo da el nombre del comando: sin argumentos y sin ruta.

## Dónde está

| Distribución | Paquete | Fichero |
|--------------|---------|---------|
| Debian, Ubuntu | `acct` | `/var/log/account/pacct` |
| Familia RHEL | `psacct` | `/var/account/pacct` |

No viene instalada. El paquete instala un servicio que ejecuta `accton <fichero>`, que ordena al kernel empezar a escribir. Si el paquete no se instaló nunca, el fichero no existe. Compruébalo pronto: cuando existe, lista todos los procesos que terminaron mientras la contabilidad estuvo activa.

El fichero es binario. En un sistema encendido se lee con `lastcomm` y `sa`, y `dump-acct` imprime los registros tal cual.

## Qué registra

Los kernels actuales escriben `struct acct_v3`, 64 bytes por registro:

| Campo | Tamaño | Significado |
|-------|--------|-------------|
| `ac_flag` | 1 byte | Indicadores, ver más abajo |
| `ac_version` | 1 byte | `3` para este formato |
| `ac_tty` | 2 bytes | Terminal de control, como número de dispositivo |
| `ac_exitcode` | 4 bytes | Código de salida |
| `ac_uid`, `ac_gid` | 4 + 4 bytes | Identificador de usuario y de grupo, numéricos |
| `ac_pid`, `ac_ppid` | 4 + 4 bytes | Identificador del proceso y del proceso padre |
| `ac_btime` | 4 bytes | Hora de creación del proceso, en segundos desde 1970, **UTC** |
| `ac_etime` | 4 bytes | Tiempo transcurrido |
| `ac_utime`, `ac_stime`, `ac_mem`, `ac_io`, `ac_rw`, `ac_minflt`, `ac_majflt`, `ac_swaps` | 2 bytes cada uno | Tiempo de CPU y contadores de recursos |
| `ac_comm` | 16 bytes | Nombre del comando |

Los indicadores de `ac_flag`:

| Indicador | Valor | Significado |
|-----------|-------|-------------|
| `AFORK` | `0x01` | El proceso se creó con fork y nunca llamó a exec. Ejecutó el código de su padre, y `ac_comm` es el nombre del padre |
| `ASU` | `0x02` | El proceso usó privilegios de superusuario |
| `ACORE` | `0x08` | El proceso generó un volcado de memoria (core) |
| `AXSIG` | `0x10` | Al proceso lo terminó una señal |

Dos hechos sobre la hora y el nombre:

- El registro se escribe cuando el proceso **termina**, pero `ac_btime` es cuándo **empezó**. En el fichero los registros están en orden de finalización; una línea de tiempo los ordena por inicio. La precisión es de un segundo.
- `ac_comm` es el nombre de comando que el kernel guarda del proceso. El kernel conserva como mucho 15 caracteres, así que un nombre más largo queda cortado. Un proceso puede cambiar su propio nombre.

## Qué se puede afirmar y qué no

Se puede afirmar:

- Que se ejecutó un proceso con ese nombre de comando, con ese PID y ese PID de padre, bajo ese identificador numérico de usuario, y que empezó en ese segundo.
- Con `ASU`: que usó privilegios de root. Con `ACORE` o `AXSIG`: que terminó con un volcado de memoria o por una señal.
- Padre e hijo: el `ac_ppid` de un registro es el `ac_pid` de otro. Con eso se reconstruye la cadena, por ejemplo `sshd` → `bash` → `curl`.

No se puede afirmar:

- Los argumentos. `curl` es todo lo que hay; la URL no se registra.
- La ruta del binario. `/usr/bin/curl` y `/tmp/curl` dan el mismo registro.
- Nada sobre un proceso que sigue en ejecución. No tiene registro hasta que termina. Una puerta trasera que nunca sale no está en el fichero.
- El nombre del usuario. El registro tiene el identificador numérico; resuélvelo con el `/etc/passwd` del mismo equipo.

Retención: el paquete rota el fichero (`pacct.1`, `pacct.2.gz`...). Cuántas copias se conservan depende de la distribución.

Qué hace un atacante con root: `accton off` detiene la contabilidad, o trunca o borra el fichero. Un hueco en los registros durante un periodo con actividad en otras fuentes es un hallazgo.

## Un ejemplo resuelto

Un registro de `/var/log/account/pacct` en `web01`, 64 bytes:

```
00000000  02 03 00 88 00 00 00 00  00 00 00 00 00 00 00 00  |................|
00000010  8c 08 00 00 35 08 00 00  2b 91 10 6b 00 00 40 41  |....5...+..k..@A|
00000020  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
00000030  63 75 72 6c 00 00 00 00  00 00 00 00 00 00 00 00  |curl............|
```

Decodificado a mano:

| Desplazamiento | Bytes | Campo | Valor |
|----------------|-------|-------|-------|
| `0x00` | `02` | `ac_flag` | `ASU` |
| `0x01` | `03` | `ac_version` | 3 |
| `0x08` | `00 00 00 00` | `ac_uid` | 0 |
| `0x10` | `8c 08 00 00` | `ac_pid` | 2188 |
| `0x14` | `35 08 00 00` | `ac_ppid` | 2101 |
| `0x18` | `2b 91 10 6b` | `ac_btime` | 1796247851 = 2026-12-02 21:44:11 UTC |
| `0x30` | `63 75 72 6c 00...` | `ac_comm` | `curl` |

La fila que escribe caarea:

```csv
"2026-12-02T21:44:11.000000Z","web01","linux:process:pacct",0,"live","root","","curl","PID: 2101","root","",2188,"Command: curl, UID: 0, SuperUser: true, ForkNoExec: false, CoreDump: false, KilledBySignal: false, AcctVersion: 3","var/log/account/pacct",,,,,
```

Cómo leerla:

- `timestamp` es `ac_btime`: el inicio del proceso, no el momento en que se escribió el registro.
- `processname` es `curl` y nada más. Para saber qué descargó, busca el mismo PID o el mismo segundo en un historial de shell, en auditd o en el journal.
- `subject_username` vale `root` porque el uid es 0. Cualquier otro uid se escribe como número, por ejemplo `1001`.
- `target_username` vale `root` porque el indicador `ASU` está activo. Sin el indicador repite el valor de subject.
- `parentprocessname` es el PID del padre. Si el registro del PID 2101 también está en la línea de tiempo, caarea le añade ahí el nombre del comando.
- `ForkNoExec: false` indica que el proceso sí llamó a exec: `curl` es el programa que se ejecutó, no un nombre heredado.

## Cómo lo lee caarea

caarea lee los ficheros llamados `pacct` o `acct` y sus copias rotadas (`pacct.1`, también comprimidas con gzip, xz o bzip2). Corta el fichero en registros de 64 bytes y decodifica cada uno según `ac_version`:

- Versión 3 (`struct acct_v3`): todos los campos anteriores.
- Versiones 0 a 2 (el `struct acct` antiguo): la misma fila, sin PID ni PID del padre, que ese formato no tiene.

Se leen los dos órdenes de bytes. Un registro con hora de inicio cero o con el nombre de comando vacío no da fila.

| `artifact` | Significado |
|------------|-------------|
| `linux:process:pacct` | Un proceso terminado |

```bash
caarea -d <carpeta> -o timeline.csv
```

El resto de fuentes y opciones está en [caarea: qué se ejecutó en esa máquina](/es/tools/caarea-execution/).

## Referencia rápida

| | |
|---|---|
| **Ubicación** | `/var/log/account/pacct` (Debian, Ubuntu, paquete `acct`); `/var/account/pacct` (familia RHEL, paquete `psacct`) |
| **Requiere** | El paquete instalado y la contabilidad activa (`accton`) |
| **Responde a** | Nombre de comando, uid, PID, PID del padre y segundo de inicio de cada proceso terminado |
| **Hora** | `ac_btime`, segundos epoch, UTC: inicio del proceso |
| **No registra** | Argumentos, ruta, nombre de usuario, procesos aún en ejecución |
| **Indicadores** | `AFORK` 0x01, `ASU` 0x02, `ACORE` 0x08, `AXSIG` 0x10 |
| **Herramientas en vivo** | `lastcomm`, `sa`, `dump-acct` |
| **`artifact` en caarea** | `linux:process:pacct` |
