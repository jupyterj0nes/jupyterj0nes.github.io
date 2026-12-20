---
layout: post
title: "Fuentes de contexto en Linux: logins, logs de paquetes, logs de acceso web, contenedores y cloud-init"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 350
lang: es
ref: linux-logins-packages-web
tags: [linux, wtmp, packages, weblogs, ejecucion, artefactos]
description: "Las fuentes de Linux que rodean a una ejecución: utmp, wtmp y btmp, los logs del gestor de paquetes, los logs de acceso del servidor web leídos en busca de ejecución de scripts e inyección de comandos, la configuración de contenedores y cloud-init, y qué toma caarea de cada una."
comments: true
---

Cinco fuentes de Linux no registran arranques de proceso, pero los sitúan. Un registro de login dice quién estaba en qué terminal. Un log de paquetes dice cuándo se instaló una herramienta. Un log de acceso web dice qué petición llegó a un script del servidor. La configuración de un contenedor dice con qué comando arrancó. El log de cloud-init dice qué comandos ejecutó cloud-init en la instancia. Juntas responden a una pregunta: **qué estaba pasando en el equipo alrededor de una ejecución**. Esta página indica dónde está cada una y qué se puede sacar de ella.

## Dónde está

| Fuente | Ruta | Formato |
|--------|------|---------|
| Logins | `/var/log/wtmp` (histórico), `/var/log/btmp` (logins fallidos), `/run/utmp` (sesiones actuales) | Binario, registros de 384 bytes |
| Logs de paquetes, Debian y Ubuntu | `/var/log/dpkg.log`, `/var/log/apt/history.log` | Texto |
| Logs de paquetes, familia RHEL | `/var/log/dnf.rpm.log`, `/var/log/yum.log` | Texto |
| Logs de paquetes, Arch y SUSE | `/var/log/pacman.log`, `/var/log/zypp/history` | Texto |
| Logs de acceso web | `/var/log/apache2/access.log` (Debian), `/var/log/httpd/access_log` (RHEL), `/var/log/nginx/access.log` | Texto, Common o Combined Log Format |
| Docker | `/var/lib/docker/containers/<id>/config.v2.json` | JSON |
| cloud-init | `/var/log/cloud-init.log` | Texto |

Todas existen por defecto cuando el software está instalado.

## Qué registra

| Fuente | Campos | Hora |
|--------|--------|------|
| `wtmp`, `utmp`, `btmp` | Tipo de registro (login, logout, arranque, nivel de ejecución), PID, terminal (`pts/0`), usuario, equipo remoto | Epoch con microsegundos, **UTC** |
| `dpkg.log` | `status installed <paquete> <versión>` y otros cambios de estado | Hora local del equipo, sin zona |
| `apt/history.log` | Un bloque por ejecución: `Start-Date`, `Commandline`, `Requested-By` y después `Install:`, `Upgrade:`, `Remove:` | Hora local, sin zona |
| `dnf.rpm.log`, `yum.log` | `Installed:`, `Upgraded:`, `Erased:` y el paquete | `dnf.rpm.log` lleva año y desplazamiento. `yum.log` lleva `Dec 02 21:47:31`: hora local, sin año |
| Log de acceso | Dirección del cliente, usuario autenticado, hora, método, URI con su cadena de consulta, código de estado | `[02/Dec/2026:21:40:02 +0000]`, con su desplazamiento |
| `config.v2.json` | Nombre e identificador del contenedor, imagen, comando y argumentos, entrypoint, usuario, PID, `Created`, `State.StartedAt`, `State.FinishedAt`, código de salida | ISO 8601, UTC |
| `cloud-init.log` | Líneas `Running command [...]` | Hora local, sin zona |

## Qué se puede afirmar y qué no

- **Logins.** Se puede afirmar que se abrió una sesión para ese usuario en ese terminal desde esa dirección. No se puede afirmar qué ejecutó el usuario. Un `ssh equipo 'comando'` sin terminal no deja registro aquí. En `btmp`, el campo de usuario contiene lo que se tecleó en el prompt, sea lo que sea. Root puede truncar o editar estos ficheros.
- **Paquetes.** Se puede afirmar que un paquete se instaló o se eliminó a esa hora y, con `apt/history.log`, el comando exacto y la cuenta que lo pidió. No se puede afirmar que la herramienta instalada se usara. Un binario copiado a mano no aparece en ningún log de paquetes.
- **Logs de acceso web.** Se puede afirmar que llegó una petición a esa URI desde esa dirección y que recibió ese estado. No se puede afirmar que se ejecutara un comando: un 200 en `?cmd=id` dice que el script respondió, no qué hizo. El cuerpo de un POST no se registra, así que una webshell que recibe los comandos por POST solo deja el nombre del script.
- **Contenedores.** Se puede afirmar con qué imagen y qué comando se creó un contenedor, y su último arranque y su última parada. Los arranques anteriores del mismo contenedor se sobrescriben.
- **cloud-init.** Se puede afirmar qué comandos ejecutó cloud-init en esa instancia. El log no dice quién aportó los datos de usuario (user data).

## Un ejemplo resuelto

Tres registros de `web01`. El equipo está en `Europe/Madrid`, UTC+1 en diciembre.

Un registro de `/var/log/wtmp`, decodificado:

```
type=7 (USER_PROCESS)  pid=2150  line=pts/0  user=alice  host=198.51.100.23  time=1796247524.120338
```

Una línea de `/var/log/apache2/access.log`:

```
198.51.100.23 - - [02/Dec/2026:21:40:02 +0000] "GET /uploads/img.php?cmd=id HTTP/1.1" 200 54 "-" "curl/8.5.0"
```

Una línea de `/var/log/dpkg.log`:

```
2026-12-02 22:47:31 status installed nmap:amd64 7.94+git20230807.3be01efb1+dfsg-3build2
```

Las filas que escribe caarea:

```csv
"2026-12-02T21:38:44.120338Z","web01","linux:utmp:login",0,"live","","","pts/0","","alice","",2150,"Login: alice on pts/0 from 198.51.100.23","var/log/wtmp",,,,,
"2026-12-02T21:40:02.000000Z","web01","linux:web:command_injection",0,"live","www-data/web","","/uploads/img.php","httpd/nginx","198.51.100.23","",0,"GET /uploads/img.php?cmd=id (Status: 200, Client: 198.51.100.23)","var/log/apache2/access.log",,,,,
"2026-12-02T21:47:31.000000Z","web01","linux:package:dpkg",0,"live","N/A","","nmap:amd64","dpkg/apt","root","",0,"Debian Package Installed: nmap:amd64 (7.94+git20230807.3be01efb1+dfsg-3build2)","var/log/dpkg.log",,,,,
```

Cómo leerlas:

- En la fila de login, `processname` es el terminal y `pid` es el PID del proceso de la sesión. La misma dirección aparece 78 segundos después en la fila web.
- En la fila web, `subject_username` es la dirección del cliente y `processname` es el script. `target_username` vale `www-data/web` porque la petición no traía usuario autenticado. La fila dice que se atendió una petición con un comando en la cadena de consulta. Es una pista que hay que confirmar con evidencia de procesos.
- La línea de `dpkg` dice 22:47:31 en hora local. La fila dice 21:47:31 UTC, convertida con la zona del equipo. En esta fuente `subject_username` es siempre `root` y `target_username` siempre `N/A`.

## Cómo lo lee caarea

| `artifact` | Fuente y regla |
|------------|----------------|
| `linux:utmp:login`, `linux:utmp:logout`, `linux:utmp:boot`, `linux:utmp:runlevel` | `wtmp`, `utmp` y sus copias rotadas |
| `linux:utmp:failed_login` | `btmp` |
| `linux:package:dpkg` | `dpkg.log`, solo las líneas `status installed` |
| `linux:package:apt` | `apt/history.log`, una fila por bloque: línea de comandos, solicitante y un resumen de lo instalado, actualizado o eliminado |
| `linux:package:rpm:installed`, `linux:package:rpm:upgraded`, `linux:package:rpm:erased`... | `dnf.rpm.log`, `yum.log`. En `yum.log` el año es el de la última escritura del fichero |
| `linux:package:pacman`, `linux:package:pacman:installed`, `linux:package:pacman:removed` | `pacman.log`: el comando ejecutado y cada paquete |
| `linux:package:zypper` | `zypp/history`, las líneas `command` |
| `linux:web:command_injection` | Cualquier fichero con `access.log` o `access_log` en el nombre. La cadena de consulta tiene un parámetro llamado `cmd`, `exec`, `execute`, `command`, `shell`, `run`, `system`, `payload`, `code`, `func`, `function` o `ping` con valor, o un valor contiene una palabra como `whoami`, `curl`, `wget`, `bash`, `nc`, `base64`, `/bin/sh` o `chmod` |
| `linux:web:script_execution` | La ruta termina en una extensión de script de servidor: `.php`, `.jsp`, `.jspx`, `.asp`, `.aspx`, `.cgi`, `.pl`, `.py`, `.sh` y similares |
| `linux:web:http_post` | Cualquier otro POST |
| `linux:container:created`, `linux:container:started`, `linux:container:finished` | `config.v2.json` de Docker. También el `config.json` de las tareas de containerd (una fila `started`, fechada con la hora del fichero) y el `containers.json` de podman (una fila `created`) |
| `linux:cloud_init:command` | `cloud-init.log`, las líneas `Running command` que ejecutan scripts de la instancia, una shell o comandos como `curl`, `wget`, `apt`, `yum`, `dnf`, `useradd` o `systemctl` |
| `linux:cron:mail` | Buzones bajo `/var/mail/` y `/var/spool/mail/`: correos cuyo asunto empieza por `Cron`, que lleva el comando que ejecutó cron. La hora de la fila es la cabecera `Date:` del correo |

Las demás peticiones de un log de acceso (un GET de una imagen o de una página) no dan fila. Las horas sin zona se convierten a UTC con la zona horaria del equipo encontrada en la evidencia, o con la indicada en `--tz`.

```bash
caarea -d <carpeta> -o timeline.csv
```

El resto de fuentes y opciones está en [caarea: qué se ejecutó en esa máquina](/es/tools/caarea-execution/).

## Referencia rápida

| Fuente | Ubicación | Responde a | Hora |
|--------|-----------|------------|------|
| Logins | `/var/log/wtmp`, `/var/log/btmp`, `/run/utmp` | Quién estaba en qué terminal y desde dónde | UTC |
| Paquetes | `/var/log/dpkg.log`, `/var/log/apt/history.log`, `/var/log/dnf.rpm.log`, `/var/log/yum.log` | Qué se instaló, cuándo y con qué comando | Casi siempre local |
| Web | `access.log`, `access_log` | Qué peticiones llegaron a scripts o llevaban comandos | Con desplazamiento |
| Contenedores | `/var/lib/docker/containers/<id>/config.v2.json` | Imagen y comando, creación, último arranque, última parada | UTC |
| cloud-init | `/var/log/cloud-init.log` | Comandos que ejecutó cloud-init | Local |
