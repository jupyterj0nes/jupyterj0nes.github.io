---
layout: post
title: "SMB EVTX: Eventos forenses de movimiento lateral por SMB"
date: 2026-04-07 10:00:00 +0100
category: artifacts
section: lateral-windows
order: 30
lang: es
ref: artifact-smb-events
tags: [evtx, smb, lateral-movement, dfir, masstin, shares, network]
description: "Guía forense de los eventos EVTX de SMBServer y SMBClient para detectar movimiento lateral mediante Server Message Block: conexiones, autenticación y acceso a shares."
comments: true
---

## Para qué se usa SMB en el movimiento lateral

Server Message Block (SMB) es el protocolo nativo de Windows para compartir archivos, impresoras y servicios entre máquinas en red. Por eso mismo es uno de los vectores más usados en el movimiento lateral:

- PsExec usa SMB para copiar un ejecutable al share `ADMIN$` y crear un servicio remoto.
- Herramientas de post-explotación como Cobalt Strike, Impacket y CrackMapExec se apoyan en SMB para ejecutar comandos remotos.
- La exfiltración de datos se hace a menudo copiando archivos a shares de red por SMB.
- El ransomware se propaga con frecuencia cifrando los shares SMB a los que llega.

A diferencia de los eventos de logon de Security.evtx, los logs propios de SMB dejan ver las conexiones de red a nivel de protocolo, también los intentos fallidos que pueden no generar eventos en otros logs.

[Masstin](/es/tools/masstin-lateral-movement-rust/) parsea los logs de SMBServer y SMBClient y mete esta actividad en la timeline de movimiento lateral.

---

## SMBServer/Security

Log: `Microsoft-Windows-SMBServer/Security`

Fichero: `Microsoft-Windows-SMBServer%4Security.evtx`, en `C:\Windows\System32\winevt\Logs\`. En el nombre del fichero, la `/` del canal se escribe `%4`.

Estos eventos se generan en la máquina destino (el servidor SMB que recibe las conexiones).

### Event ID 1009: acceso anónimo denegado

Se genera cuando el servidor deniega el acceso anónimo (sesión nula) a un cliente. Registra un toque sin autenticar, no una conexión establecida, así que masstin lo escribe como `FAILED_LOGON`.

| Campo | Descripción |
|-------|------------|
| ClientName | Nombre o IP del equipo que intenta conectar |
| ServerName | Nombre del servidor destino |
| ShareName | Share al que se intenta acceder |

> Un volumen inusual de 1009 desde una misma IP hacia varios shares puede indicar enumeración de shares, una técnica de reconocimiento habitual antes del movimiento lateral.

### Event ID 551: fallo de autenticación SMB

Se genera cuando falla la autenticación SMB. No es lo mismo que el 4625 de Security.evtx: el 551 es propio del protocolo SMB y puede recoger fallos que no se registran en otros logs.

| Campo | Descripción |
|-------|------------|
| ClientName | Equipo origen del intento |
| UserName | Cuenta con la que se intentó autenticar |
| Status | Código de error (similar a los Sub Status del 4625) |

> Una ráfaga de 551 seguida de un acceso exitoso a un share (un 4624 tipo 3 en Security.evtx del mismo servidor, desde la misma dirección) indica que el atacante hizo fuerza bruta o *password spraying* y acertó.

---

## SMBClient/Security

Log: `Microsoft-Windows-SMBClient/Security`

Fichero: `Microsoft-Windows-SmbClient%4Security.evtx`, en `C:\Windows\System32\winevt\Logs\`

Estos eventos se generan en la máquina origen (el cliente SMB que inicia las conexiones). Con ellos se determina desde qué máquina accedió el atacante a los shares remotos.

### Event ID 31001: fallo de autenticación contra un servidor remoto

Se genera (nivel Error) cuando el cliente SMB no consigue autenticarse en un servidor. Es un evento de fallo: no dice que se accediera a nada. Masstin lo escribe como `FAILED_LOGON`.

| Campo | Descripción |
|-------|------------|
| Server name | Servidor contra el que se intentó la conexión |
| User name | Cuenta con la que se intentó |
| Error / Security status | Por qué falló |
| Share | El recurso que se pedía, cuando el evento lo trae (ej: `\\servidor\ADMIN$`) |

> Lo que apunta a movimiento lateral:
> - Intentos fallidos contra `ADMIN$` o `C$`: alguien probando credenciales con PsExec, Impacket o herramientas parecidas.
> - Muchos fallos contra servidores distintos en poco tiempo: prueba de credenciales en marcha.
>
> Este evento vale por el lado en el que se escribe, la máquina origen. Aunque no tengas los logs del servidor atacado, aquí queda su nombre.

---

## SMBClient/Connectivity

Log: `Microsoft-Windows-SMBClient/Connectivity`

Fichero: `Microsoft-Windows-SmbClient%4Connectivity.evtx`

Este log apunta los problemas de las conexiones SMB salientes: conexiones que no se pudieron abrir, sesiones que se cortaron y recursos que se perdieron y se recuperaron. Una conexión que va bien de principio a fin no deja nada aquí.

### Event IDs 30803 - 30808: conexiones que fallan, se cortan o se recuperan

El texto es el que escribe el propio Windows:

| Event ID | Texto del evento | Qué significa |
|:--------:|------------------|---------------|
| 30803 | *Failed to establish a network connection* | No se pudo abrir la conexión de red con el servidor. Es un fallo de red, no de SMB |
| 30804 | *A network connection was disconnected* | Una conexión que estaba abierta se cortó |
| 30805 | *The client lost its session to the server* | Se perdió la sesión con el servidor |
| 30806 | *The client re-established its session to the server* | La sesión perdida se recuperó |
| 30807 | *The connection to the share was lost* | Se perdió la conexión a un recurso compartido |
| 30808 | *The connection to the share was re-established* | Esa conexión al recurso se recuperó |

| Campo común | Descripción |
|-------------|------------|
| Server name | Servidor con el que se hablaba |
| Server address | Su dirección, cuando el evento la trae |
| Share name | El recurso, en 30807 y 30808 |
| Error | Motivo, en los de fallo |

> Aunque sean eventos de avería, sirven en una investigación porque cada uno nombra un servidor, y los 30807 y 30808 nombran además un recurso compartido. Un 30807 con `\\servidor\Finanzas$` prueba que esa máquina tenía ese recurso abierto en ese momento, aunque no quede ningún otro rastro.

> Para detectar reconocimiento: muchos 30803 (no se pudo conectar) hacia direcciones distintas desde una misma máquina, en poco tiempo, es lo que deja un escaneo en busca de servidores SMB.

---

[![Eventos SMB del laboratorio en la timeline: los 30806 de SMBClient/Connectivity nombran el servidor con el que hablaba cada máquina, y abajo, en rojo, los fallos 1009 y 551 que apunta el servidor.](/assets/images/artifacts/tl-smb.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/artifacts/tl-smb.webp)

<p class="video-cap">Eventos SMB del laboratorio en la timeline: los 30806 de SMBClient/Connectivity nombran el servidor con el que hablaba cada máquina, y abajo, en rojo, los fallos 1009 y 551 que apunta el servidor.</p>

## Tabla resumen de eventos SMB

| Log | Event ID | Máquina | Descripción | Relevancia |
|-----|:--------:|:-------:|-------------|-----------|
| SMBServer/Security | 1009 | Destino | Acceso anónimo denegado | Alta: detecta enumeración |
| SMBServer/Security | 551 | Destino | Fallo de autenticación | Alta: fuerza bruta SMB |
| SMBClient/Security | 31001 | Origen | Fallo de autenticación contra un servidor | Alta: nombra el destino desde el lado origen |
| SMBClient/Connectivity | 30803 | Origen | No se pudo abrir la conexión de red | Media: muchos seguidos delatan un escaneo |
| SMBClient/Connectivity | 30804 | Origen | Conexión de red cortada | Baja: nombra el servidor |
| SMBClient/Connectivity | 30805 | Origen | Sesión con el servidor perdida | Baja: nombra el servidor |
| SMBClient/Connectivity | 30806 | Origen | Sesión con el servidor recuperada | Baja: nombra el servidor |
| SMBClient/Connectivity | 30807 | Origen | Conexión al recurso perdida | Alta: nombra el recurso que estaba abierto |
| SMBClient/Connectivity | 30808 | Origen | Conexión al recurso recuperada | Alta: nombra el recurso que estaba abierto |

---

## Correlación con otros artefactos

Los eventos SMB conviene cruzarlos con estos otros:

| Artefacto | Evento | Qué aporta |
|-----------|--------|-----------|
| Security.evtx | 4624 tipo 3 | Confirma logon de red exitoso (a menudo causado por SMB) |
| Security.evtx | 4625 | Logon fallido. Puede correlacionarse con el 551 del SMBServer |
| Security.evtx | 4648 | Credenciales explícitas: RunAs previo a la conexión SMB |
| System.evtx | 7045 | Instalación de servicio: PsExec crea un servicio tras copiar por SMB |
| Prefetch | `psexesvc.exe` | Confirma ejecución de PsExec en el destino |

---

## Qué deja cada ataque habitual

En cada escenario, origen es la máquina desde la que actúa el atacante y destino la que recibe la conexión. Los eventos de cada lado están en ficheros distintos, de máquinas distintas.

### PsExec

1. Destino: 4624 tipo 3 en Security.evtx (logon de red)
2. Destino: 7045 en System.evtx (instalación del servicio PSEXESVC)
3. Destino: 1009 solo si antes hubo una sonda sin credenciales (acceso anónimo denegado)
4. Origen: si todo fue bien, los logs de SMBClient no apuntan nada. Puede quedar un 30807 más tarde, al perderse la conexión a `ADMIN$`

### Prueba de credenciales (CrackMapExec, Impacket)

1. Origen: 31001 por cada intento fallido, con el servidor y la cuenta
2. Destino: 551 por cada intento fallido, con la dirección del cliente
3. Destino: cuando una credencial acierta, 4624 tipo 3 con `LogonProcessName: NtLmSsp`
4. Destino: posible 7045 (servicio temporal), si después se ejecuta algo

### Escaneo y enumeración de shares

1. Origen: muchos 30803 hacia direcciones distintas (máquinas que no responden por SMB)
2. Origen: muchos 31001 contra servidores distintos (los que responden y rechazan la credencial)
3. Destino: muchos 1009 desde la misma dirección de origen

---

## Cómo masstin parsea los logs SMB

[Masstin](/es/tools/masstin-lateral-movement-rust/) extrae los eventos de SMBServer y SMBClient y los pone en la timeline CSV, con la dirección de origen, el servidor, el recurso cuando lo hay y la cuenta. 1009, 551 y 31001 acaban como `FAILED_LOGON`, y los eventos 30803-30808 como `CONNECT`: no son inicios de sesión, pero dicen que esa máquina hablaba con ese servidor.

```bash
masstin -a parse -d /evidence/logs/ -o timeline.csv
```

Junto con los eventos de Security.evtx y de Terminal Services, los de SMB completan lo que se ve del movimiento lateral por red en sus tres vectores principales: RDP, SMB y autenticación.

Muchos analistas pasan por alto los logs de SMBServer y SMBClient porque se quedan en Security.evtx. Traen detalle a nivel de protocolo que puede sacar a la luz enumeración, fuerza bruta y accesos a shares que de otro modo no se verían, y [masstin](/es/tools/masstin-lateral-movement-rust/) los mete en tu análisis de movimiento lateral sin que tengas que hacerlo a mano.
