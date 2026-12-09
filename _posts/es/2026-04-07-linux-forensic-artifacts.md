---
layout: post
title: "Artefactos forenses de Linux para movimiento lateral"
date: 2026-04-07 11:00:00 +0100
category: artifacts
section: lateral-linux
order: 10
lang: es
ref: artifact-linux-logs
tags: [linux, ssh, lateral-movement, dfir, masstin, logs, utmp, wtmp, btmp, audit, systemd-journal, sssd, active-directory]
description: "Guía forense de artefactos Linux para detectar movimiento lateral: /var/log/secure, auth.log, audit.log, logs binarios de systemd-journald (esenciales en hosts SSSD + AD), utmp/wtmp/btmp y lastlog."
comments: true
---

## El movimiento lateral en Linux pasa por SSH

[![Inicios de sesión por SSH del servidor Linux del laboratorio en la timeline: la cuenta, la dirección de origen, el método (clave pública) y el proceso sshd de cada sesión.](/assets/images/artifacts/tl-ssh.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/artifacts/tl-ssh.webp)

<p class="video-cap">Inicios de sesión por SSH del servidor Linux del laboratorio en la timeline: la cuenta, la dirección de origen, el método (clave pública) y el proceso sshd de cada sesión.</p>

Cuando se habla de movimiento lateral, casi siempre se habla de Windows: EVTX, Kerberos, PsExec, RDP. Pero las redes de empresa de hoy son híbridas y los atacantes no se paran al cambiar de sistema operativo. Los servidores Linux, sobre todo los que llevan servicios web, bases de datos o infraestructura de contenedores, son objetivos frecuentes.

El vector principal de movimiento lateral en Linux es SSH. En Windows hay varios protocolos de acceso remoto (RDP, WMI, WinRM, SMB); en Linux prácticamente todo el acceso remoto pasa por SSH. Eso simplifica el análisis, pero obliga a saber exactamente dónde buscar.

[Masstin](/es/tools/masstin-lateral-movement-rust/) parsea los logs de Linux y mete la actividad SSH en la misma timeline de movimiento lateral que los artefactos de Windows.

A lo largo del artículo verás nombres en mayúsculas como `SSH_FAILED` o `AUDIT_CONNECT` y columnas como `event_id` o `logon_id`. Son los valores y las columnas del CSV que escribe masstin, una fila por evento. Están explicados en [el formato CSV de masstin](/es/tools/masstin-csv-format/).

---

## /var/log/secure y /var/log/auth.log

Los eventos de autenticación se registran en un fichero o en otro según la distribución:

| Fichero | Distribuciones |
|---------|----------------|
| /var/log/secure | Red Hat, CentOS, Fedora, Rocky Linux |
| /var/log/auth.log | Debian, Ubuntu |

Los dos contienen la misma información. Solo cambia la ruta.

### Logon SSH exitoso

Un logon SSH exitoso deja una línea como esta:

```
Apr  7 14:23:01 servidor sshd[12345]: Accepted publickey for admin from 10.0.1.50 port 52341 ssh2
```

| Campo | Descripción |
|-------|------------|
| Timestamp | Fecha y hora del evento |
| Hostname | Máquina donde se produjo el logon |
| PID | Process ID del proceso sshd que gestiona la sesión |
| Método | `publickey`, `password`, `keyboard-interactive`, `gssapi-with-mic` (Kerberos) |
| Usuario | Cuenta que inició sesión |
| IP origen | Dirección IP desde la que se conectó |
| Puerto origen | Puerto efímero del cliente |

> Lo que apunta a movimiento lateral:
> - Logon con `password` desde una IP interna que normalmente usa clave pública.
> - Logon como `root` directamente (si `PermitRootLogin` está habilitado).
> - Logon desde una IP no reconocida o fuera de horario laboral.

### Logon SSH fallido

```
Apr  7 14:23:05 servidor sshd[12346]: Failed password for admin from 10.0.1.50 port 52342 ssh2
Apr  7 14:23:06 servidor sshd[12346]: Failed password for invalid user test from 10.0.1.50 port 52343 ssh2
```

| Patrón | Significado |
|--------|-----------|
| `Failed password for <usuario>` | Contraseña incorrecta para usuario existente |
| `Failed password for invalid user <usuario>` | El usuario no existe en el sistema |
| `Connection closed by <IP> [preauth]` | Conexión cerrada antes de completar autenticación |
| `Too many authentication failures` | Múltiples intentos fallidos: fuerza bruta |

> Una ráfaga de `Failed password` seguida de un `Accepted password` indica una fuerza bruta que acertó.

Masstin escribe las líneas `Failed <método> for invalid user` como `SSH_FAILED`, igual que cualquier otro fallo. Expande el `message repeated N times: [ ... ]` de rsyslog en N eventos. Los toques previos a la autenticación (cierres `[preauth]`, `Did not receive identification string`) los registra como filas `CONNECT` con event_id `SSH_PREAUTH`.

### Eventos de conexión y desconexión

```
Apr  7 14:23:01 servidor sshd[12345]: Connection from 10.0.1.50 port 52341
Apr  7 14:45:30 servidor sshd[12345]: Disconnected from user admin 10.0.1.50 port 52341
Apr  7 14:45:30 servidor sshd[12345]: pam_unix(sshd:session): session closed for user admin
```

Con estos eventos se calcula cuánto duró la sesión y se confirma que se cerró de forma limpia. Masstin empareja la línea `session closed` con su `Accepted` por el pid de sshd y escribe una fila `LOGOFF` (event_id `LOGOUT`) por cada sesión cerrada, con el pid en `logon_id` en ambas filas.

---

## /var/log/messages

En las distribuciones basadas en Red Hat, `/var/log/messages` registra los eventos generales del sistema, entre ellos algunos de SSH y PAM que no aparecen en `/var/log/secure`.

| Tipo de entrada | Ejemplo | Relevancia |
|----------------|---------|-----------|
| PAM session opened | `pam_unix(sshd:session): session opened for user admin` | Confirma inicio de sesión SSH |
| PAM session closed | `pam_unix(sshd:session): session closed for user admin` | Confirma cierre de sesión |
| systemd-logind | `New session 42 of user admin` | Sesión registrada por systemd |
| su/sudo | `admin : TTY=pts/0 ; COMMAND=/bin/bash` | Escalada de privilegios post-logon |

---

## /var/log/audit/audit.log

El subsistema de auditoría de Linux (auditd) da más detalle que los logs estándar. Resulta especialmente útil cuando se le configuran reglas específicas para vigilar SSH y los accesos remotos.

### Eventos SSH en audit.log

```
type=USER_AUTH msg=audit(1712502181.123:4567): pid=12345 uid=0 auid=4294967295 ses=4294967295 msg='op=PAM:authentication grantors=pam_unix acct="admin" exe="/usr/sbin/sshd" hostname=10.0.1.50 addr=10.0.1.50 terminal=ssh res=success'
```

| Campo | Descripción |
|-------|------------|
| type | `USER_AUTH` (autenticación), `USER_LOGIN` (logon), `USER_LOGOUT` (logout) |
| pid | PID del proceso sshd |
| acct | Cuenta autenticada |
| exe | Ejecutable que realizó la autenticación |
| hostname / addr | IP de origen |
| res | `success` o `failed` |

Los tipos de registro que interesan para el movimiento lateral:

| Tipo audit | Descripción |
|-----------|------------|
| USER_AUTH | Resultado de autenticación PAM |
| USER_LOGIN | Logon de usuario completado |
| USER_LOGOUT | Logout de usuario |
| CRED_ACQ | Credenciales adquiridas |
| CRED_DISP | Credenciales liberadas |
| USER_ACCT | Verificación de cuenta (existe, no expirada, etc.) |

> A diferencia de `/var/log/secure`, audit.log usa un formato estructurado con timestamps Unix precisos, y eso facilita cruzarlo en el tiempo con otros artefactos.

Masstin se queda solo con `USER_LOGIN` (un registro por conexión SSH; `USER_AUTH` se usa como fallback), descarta los registros de audit de una conexión que el log de sshd ya cubre (los empareja por pid) y toma los finales de sesión de `USER_END`.

### Lo que una sesión hizo en la red: `ses=` y los registros `connect`

Windows tiene el logon ID para saber qué sesión hizo qué. Linux tiene algo parecido y se habla poco de ello: cada login deja en auditd un identificador de sesión, `ses=`, y el kernel lo pone en todos los registros de todos los procesos que cuelgan de esa sesión.

Una regla de auditoría es una instrucción que le dice a auditd qué operaciones del sistema debe apuntar. `connect` es la llamada al sistema que hace un programa para abrir una conexión de red.

Si el equipo tiene una regla de auditoría sobre `connect` (es habitual en guías de bastionado), cada conexión saliente queda así:

```
type=SYSCALL msg=audit(1712502493.390:10045): arch=c000003e syscall=42 success=no exit=-115 ... auid=1002 ... ses=7 comm="smbclient" exe="/usr/bin/smbclient" key="netconn"
type=SOCKADDR msg=audit(1712502493.390:10045): saddr=020001BD0A00013C0000000000000000 SADDR={ saddr_fam=inet laddr=10.0.1.60 lport=445 }
```

No hace falta entender cada campo. De la primera línea (`SYSCALL`) interesan el programa que conectó (`comm`, `exe`) y la sesión a la que pertenece (`ses=7`). De la segunda (`SOCKADDR`), el destino: la parte entre llaves trae ya la dirección y el puerto (`laddr=10.0.1.60 lport=445`), y el `saddr=` en hexadecimal es ese mismo dato sin traducir.

Eso es la máquina de origen diciendo «la sesión 7 conectó con 10.0.1.60 por el 445». Masstin lo convierte en una fila `AUDIT_CONNECT`, escrita desde el origen, y le pone como `logon_id` el del login SSH de esa misma sesión. Así, cuando buscas caminos por sesión en la ventana, ese salto queda probado: ya no se trata de que la conexión saliera mientras la sesión estaba abierta, la hizo esa sesión.

Algunos detalles:

- Solo cuentan las conexiones de sesiones de login (los demonios no tienen `ses`) y a puertos de acceso remoto: 22, 23, 135, 139, 445, 3389, 5900, 5985 y 5986.
- `exit=-115` no es un fallo. Es una conexión en curso sobre un socket no bloqueante, y cuenta.
- Sin la regla no hay nada que leer. Es esta, y va en la configuración de auditd del equipo: `-a always,exit -F arch=b64 -S connect -F a2=16 -k netconn`.

Esto llega con masstin 1.5.0.

---

## utmp, wtmp y btmp

Son ficheros binarios que guardan información de las sesiones de usuario. No se pueden leer con `cat`: hacen falta herramientas como `who`, `w`, `last`, `lastb` y `utmpdump`.

### utmp: sesiones activas

Ubicación: `/var/run/utmp`

Registra las sesiones que hay abiertas en el sistema en ese momento. Es lo que consultan los comandos `who` y `w`.

| Campo | Descripción |
|-------|------------|
| ut_type | Tipo de registro (USER_PROCESS, LOGIN_PROCESS, etc.) |
| ut_user | Nombre de usuario |
| ut_line | Terminal (ej: `pts/0`, `tty1`) |
| ut_host | IP o hostname de origen (para sesiones remotas) |
| ut_time | Timestamp del evento |

> utmp solo contiene sesiones activas. Cuando una sesión se cierra, se elimina de utmp y se escribe en wtmp.

### wtmp: historial de sesiones

Ubicación: `/var/log/wtmp`

Registra todos los logon y logout, y también los reinicios del sistema. Es un histórico acumulativo.

```bash
last -f /var/log/wtmp
```

Salida típica:
```
admin    pts/0        10.0.1.50        Mon Apr  7 14:23 - 14:45  (00:22)
root     pts/1        10.0.1.100       Mon Apr  7 03:15 - 03:17  (00:02)
reboot   system boot  5.14.0-284.el9   Mon Apr  7 00:00
```

| Información | Relevancia forense |
|-------------|-------------------|
| Usuario + IP origen | Quién se conectó y desde dónde |
| Terminal | `pts/*` = sesión remota (SSH/telnet), `tty*` = consola local |
| Duración | Tiempo de la sesión. Las sesiones cortas pueden ser automatizadas |
| Reinicios | El evento `reboot` indica arranques del sistema |

> Las sesiones de `root` desde IPs internas a las 3 AM y con 2 minutos de duración son altamente sospechosas.

### btmp: intentos de logon fallidos

Ubicación: `/var/log/btmp`

Registra todos los intentos de logon fallidos. Es el equivalente en Linux del Event ID 4625 de Windows.

```bash
lastb -f /var/log/btmp
```

Salida típica:
```
admin    ssh:notty    10.0.1.50        Mon Apr  7 14:22 - 14:22  (00:00)
root     ssh:notty    192.168.1.200    Mon Apr  7 14:22 - 14:22  (00:00)
test     ssh:notty    10.0.1.50        Mon Apr  7 14:22 - 14:22  (00:00)
```

> Cómo se reconoce cada ataque:
> - Múltiples entradas desde la misma IP con diferentes usuarios = password spraying.
> - Múltiples entradas con el mismo usuario desde la misma IP = fuerza bruta.
> - Intentos con usuarios como `admin`, `test`, `root`, `oracle` = ataque de diccionario.

---

## lastlog: último logon por usuario

Ubicación: `/var/log/lastlog`

Registra la fecha, hora y origen del último logon exitoso de cada usuario del sistema.

```bash
lastlog
```

Salida típica:
```
Username         Port     From             Latest
root             pts/1    10.0.1.100       Mon Apr  7 03:15:22 +0100 2026
admin            pts/0    10.0.1.50        Mon Apr  7 14:23:01 +0100 2026
www-data                                   **Never logged in**
```

> Si una cuenta de servicio como `www-data` o `postgres` muestra un logon reciente, es un fuerte indicador de compromiso, porque estas cuentas normalmente no tienen logons interactivos.

---

## Logs binarios de systemd-journald en el Linux moderno {#logs-binarios-de-systemd-journald--la-mitad-que-falta-en-el-linux-moderno}

En Ubuntu 18+, Debian 11+, RHEL 8+ y en cualquier distribución donde SSSD esté enrolado en Active Directory, `/var/log/auth.log` suele estar casi vacío. La causa está en el diseño, y no en la retención ni en la rotación: `systemd-journald` captura la corriente de eventos y, o bien `rsyslog`/`syslog-ng` no reenvía los eventos SSH al fichero de texto, o bien ni siquiera está instalado. El registro real de SSH está en el journal binario, en:

```
/var/log/journal/<machine-id>/system.journal
/var/log/journal/<machine-id>/system@<secuencia>.journal
/var/log/journal/<machine-id>/system@<secuencia>.journal~   # archivado (rotado)
```

Cada fichero `.journal` es una base de datos binaria. No necesitas conocer su interior para seguir el artículo; por si tienes curiosidad, estas son sus piezas:
- Una cabecera y una arena de `OBJECT_DATA` (campos tipo `MESSAGE=`, `_COMM=sshd`, `_HOSTNAME=`, `_UID=0`) y `OBJECT_ENTRY` (una entrada de log que referencia un conjunto de data objects).
- El modo compacto (versiones recientes de `journalctl`), que usa offsets de 4 bytes en lugar de 8 bytes + hash para ocupar menos.
- Payloads comprimidos con zstd para los campos `MESSAGE` grandes (es el default en Ubuntu 22+).

Los campos que importan para el análisis forense de movimiento lateral:

| Campo | Qué contiene |
|-------|--------------|
| `_COMM` | Nombre del comando: `sshd`, `sudo`, `systemd`, etc. Filtrar por `sshd` quita el ruido rápido. |
| `SYSLOG_IDENTIFIER` | Identificador estilo syslog, normalmente igual a `_COMM` para servicios simples. |
| `MESSAGE` | La línea de log real, p.ej. `Accepted publickey for ubuntu from 192.168.10.1 port 41764 ssh2` |
| `_HOSTNAME` | Host que emitió el evento. Útil cuando has agregado journals de varias máquinas. |
| `_PID` | PID del sshd de la sesión. |
| `__REALTIME_TIMESTAMP` | Microsegundos desde epoch Unix. Está siempre y es preciso. |

La línea de log que va dentro de `MESSAGE` es textualmente idéntica a la que verías en `auth.log` en una configuración clásica de syslog:

```
Accepted publickey for ubuntu from 192.168.10.1 port 41764 ssh2: RSA SHA256:/uCIzrTZ...
Failed password for invalid user test from 203.0.113.9 port 43112 ssh2
```

Por eso las mismas regex que matchean `/var/log/auth.log` matchean también el `MESSAGE` de los ficheros `.journal`. Solo hace falta un lector que sepa recorrer el formato binario y entregarte la cadena `MESSAGE`.

### Qué pasa en un Linux enrolado en dominio

En un servidor Ubuntu unido a un dominio Active Directory por SSSD (`realmd join`, `adcli`...), lo que suele encontrarse el analista es esto:

```
$ cat /var/log/auth.log | grep sshd
(vacío — o como mucho unos pocos mensajes de systemd-logind sobre seats)

$ sudo journalctl -u ssh --since "-30d" | grep Accepted
Apr 12 18:20:44 LNX01-oldtown sshd[2134]: Accepted publickey for ubuntu from 192.168.10.1 port 41764 ssh2
Apr 12 18:20:53 LNX01-oldtown sshd[2141]: Accepted publickey for ubuntu from 192.168.10.1 port 57200 ssh2
...
```

Si extraes `/var/log/auth.log` de una imagen forense ext4 y lo parseas con una herramienta clásica, concluirás "aquí no pasó nada" y te perderás el 100% de la evidencia de movimiento lateral. Un pipeline de DFIR que ignore el journal binario en un Linux moderno deja fuera toda la huella SSH.

Masstin lo lee de forma nativa: abre directamente los ficheros `.journal` y `.journal~`, decodifica el modo compacto y los data objects comprimidos con zstd, filtra por `_COMM=sshd` (y `sshd-session`, el proceso por conexión de OpenSSH 9.8+) y aplica las mismas regex que usa sobre logs de texto: `Accepted <método>` con cualquier método (`password`, `publickey`, `keyboard-interactive`, `gssapi-with-mic`…) y `Failed <método>`. La implementación es Rust puro, sin binding a `libsystemd`, así que también funciona cuando analizas evidencia Linux desde una workstation DFIR con Windows.

---

## Tabla resumen de artefactos Linux

| Artefacto | Ubicación | Formato | Qué registra | Herramienta de lectura |
|-----------|-----------|---------|--------------|----------------------|
| auth.log / secure | `/var/log/auth.log` (Debian/Ubuntu) o `/var/log/secure` (RHEL) | Texto | Autenticación SSH (éxitos, fallos, conexiones). A menudo vacío en hosts SSSD + AD | `cat`, `grep` |
| messages | `/var/log/messages` | Texto | Eventos del sistema, PAM, systemd | `cat`, `grep` |
| audit.log | `/var/log/audit/audit.log` | Texto estructurado | `USER_LOGIN` / `USER_AUTH` / `USER_END`: auditoría detallada, señal SSH primaria en Ubuntu + SSSD | `ausearch`, `aureport` |
| systemd-journald | `/var/log/journal/<machine-id>/*.journal[~]` | Binario (comprimido con zstd) | Todos los eventos sshd en distros modernas (Ubuntu 18+, RHEL 8+, Debian 11+). Es el registro real de SSH cuando `auth.log` está vacío | `journalctl --file`, masstin |
| utmp | `/var/run/utmp` | Binario | Sesiones activas | `who`, `w` |
| wtmp | `/var/log/wtmp` | Binario | Historial de logon/logout | `last` |
| btmp | `/var/log/btmp` | Binario | Logons fallidos | `lastb` |
| lastlog | `/var/log/lastlog` | Binario | Último logon por usuario | `lastlog` |

---

## Cómo masstin parsea artefactos Linux

[Masstin](/es/tools/masstin-lateral-movement-rust/) parsea los logs de autenticación de Linux: ficheros de texto (`/var/log/auth.log`, `/var/log/secure`, `/var/log/audit/audit.log`), accounting binario (`utmp`/`wtmp`/`btmp`/`lastlog`, incluidos los rotados `wtmp-YYYYMMDD` / `btmp-YYYYMMDD[.gz]`) y los logs binarios de systemd-journald que hay en `/var/log/journal/`. Cada evento lo normaliza al mismo formato CSV que usa para los artefactos de Windows.

```bash
# Directorio con logs extraidos
masstin -a parse -d /evidence/var/log/ -o timeline.csv

# Paquete forense comprimido (extraccion automatica, soporta contrasenas)
masstin -a parse -d /evidence/triage_package/ -o timeline.csv
```

![Salida CLI de masstin sobre logs de Linux](/assets/images/masstin_cli_linux.png){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}

El segundo comando apunta a la carpeta donde está el paquete comprimido, no al paquete: masstin recorre la carpeta y abre los ZIP y `tar.gz` que encuentra dentro.

Masstin dice en la salida todo lo que ha tenido que deducir: de dónde sacó el hostname (`/etc/hostname`, `dmesg` o la cabecera syslog), de dónde sacó el año (el sufijo de logrotate de los ficheros rotados, `dpkg.log`, `wtmp` o la fecha de modificación del fichero), qué zona horaria usó para pasar los timestamps RFC3164 a UTC y qué ZIPs protegidos con contraseña extrajo.

Cada sesión cerrada produce una fila `LOGOFF` (event_id `LOGOUT`) emparejada con su login por el pid de sshd. El cierre puede salir de wtmp (`DEAD_PROCESS`), del `session closed` de pam, de journald o del `USER_END` de auditd. `logon_id` lleva ese pid en todas las filas de Linux que lo tienen, y `logon_type` es `SSH` en todas las filas de Linux.

Con esto salen timelines de movimiento lateral que cruzan de un sistema operativo a otro: un atacante que pasa de una workstation Windows a un servidor Linux por SSH aparece en la misma timeline que sus movimientos por RDP o SMB.

---

## Compatibilidad entre distribuciones

Los logs de Linux cambian según la distribución. [Masstin](/es/tools/masstin-lateral-movement-rust/) lee todos estos sin que tengas que decirle cuál es cuál:

| Distribución | Fuente principal | Formato |
|-------------|------------------|---------|
| Debian, Ubuntu (rsyslog clásico) | `/var/log/auth.log` | RFC3164 (syslog legacy) |
| RHEL, CentOS, Fedora, Rocky | `/var/log/secure` | RFC3164 (syslog legacy) |
| Cualquiera (rsyslog estructurado) | Variable | RFC5424 |
| Debian 13 / rsyslog `RSYSLOG_FileFormat` | `/var/log/auth.log` | Timestamps ISO (`2026-09-25T10:11:12.123456+02:00 host sshd[1]: ...`). Se usa el offset del propio timestamp |
| Ubuntu 18+ / Debian 11+ / RHEL 8+ (stock, sin rsyslog) | `/var/log/journal/<id>/*.journal[~]` | Binario (comprimido con zstd), parseado directamente |
| SSSD + Active Directory (Ubuntu 22, RHEL 9) | `/var/log/journal/` + `/var/log/audit/audit.log` | Binario + texto estructurado |

### Formatos de timestamp

RFC3164 (el más común en la práctica) usa timestamps sin año:

```
Mar 16 08:25:22 app-1 sshd[4894]: Accepted password for user3 from 192.168.126.1 port 61474 ssh2
```

A estos timestamps les faltan el año y la zona horaria. Masstin deduce los dos:

- El año lo infiere de ficheros vecinos del mismo directorio, por este orden: `dpkg.log` (contiene fechas completas `YYYY-MM-DD`), `wtmp` (timestamps epoch con año), la fecha de modificación del fichero y, como último recurso, el año actual.
- Los ficheros rotados (`secure-20260301`, `auth.log.1.gz`) toman el año de su sufijo de logrotate. Una línea de diciembre en el fichero actual, sin rotar, se fecha en el año anterior cuando el año inferido la dejaría después de la última escritura del fichero.
- La zona horaria: los timestamps RFC3164 son la hora local del host. Masstin resuelve la zona desde `/etc/timezone`, `/etc/sysconfig/clock` o `/etc/localtime` y los convierte a UTC para que cuadren con wtmp, audit y journald.

Masstin dice qué ha inferido y de qué fuente lo sacó, para que el analista sepa siempre en qué se apoyan los timestamps.

Con el hostname hace lo mismo: comprueba `/etc/hostname`, `dmesg` y `/etc/hosts`, y como fallback saca el hostname de la propia cabecera syslog. Todas las inferencias aparecen en la salida.

RFC5424 (syslog estructurado) incluye timestamps completos con zona horaria:

```
<38>1 2024-03-16T08:25:22+00:00 app-1 sshd 4894 - - Accepted password for user3 from 192.168.126.1 port 61474 ssh2
```

Este formato es el que sale al exportar el journal de systemd o cuando rsyslog está configurado con salida estructurada.

### Soporte de triage comprimido

Masstin procesa directamente los paquetes de triage de Linux comprimidos. Descomprime los ZIP de forma recursiva, también los protegidos con contraseña, probando contraseñas forenses comunes (`cyberdefenders.org`, `infected`, `malware`, `password`). Cuando detecta y desbloquea un archivo protegido, avisa al usuario.

Los archivos `tar` / `tar.gz` / `tgz` también se recorren (en streaming, solo se desempaquetan los ficheros de log), anidados en cualquier combinación (zip → tar.gz, tar.gz → tar.gz). Las colecciones de UAC (Unix-like Artifacts Collector) se reconocen por su layout `uac.log` + `[root]/` o por su nombre `uac-<host>-<os>-<timestamp>` y se etiquetan `[TRIAGE: UAC]`, con el hostname tomado del nombre del fichero o del `/etc/hostname` recolectado.
