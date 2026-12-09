---
layout: post
title: "Cortex XDR: Artefactos forenses de movimiento lateral"
date: 2026-04-07 13:00:00 +0100
category: artifacts
section: lateral-feeds
order: 10
lang: es
ref: artifact-cortex-xdr
tags: [cortex-xdr, lateral-movement, dfir, masstin, edr, palo-alto]
description: "Cómo masstin lee de un tenant de Cortex XDR tres fuentes (conexiones de red, los event logs de los agentes y la recolección forense) para detectar movimiento lateral."
comments: true
---

## Cortex XDR como fuente forense

Palo Alto Cortex XDR es una plataforma EDR/XDR que registra la actividad de los endpoints. Para analizar movimiento lateral, un tenant de Cortex XDR guarda tres fuentes que [masstin](/es/tools/masstin-lateral-movement-rust/) sabe leer:

1. Las conexiones de red que registran los agentes de Cortex XDR en cada endpoint.
2. Los event logs de los agentes: los eventos de Windows que cada agente manda por su cuenta, sin triage.
3. EVTX Forensics: los logs de eventos de Windows que recogió el add-on forense (triages, hunts, offline collector).

Una sola acción, `parse-cortex`, lee las tres y las deja en una única timeline. Si el tenant no tiene alguna, lo dice y sigue con las demás. Con `--cortex-sources network,eventlog,forensics` eliges cuáles.

Todos los comandos de este artículo necesitan tres valores del tenant: la URL de su API, una clave de API y el ID de esa clave. Antes de lanzar ninguna consulta, comprueba que funcionan: es un solo comando y está en la sección «Antes de leer nada: comprobar la conexión», más abajo.

---

## Fuente 1: conexiones de red

### Qué captura

Los agentes de Cortex XDR registran las conexiones de red que abren los procesos de cada endpoint. Para movimiento lateral, masstin consulta por defecto estos puertos:

| Puerto | Protocolo | Relevancia |
|:------:|-----------|-----------|
| 22   | SSH | Acceso remoto a servidores |
| 445  | SMB | Acceso a shares, PsExec |
| 3389 | RDP | Sesiones de escritorio remoto |
| 5985 | WinRM (HTTP)  | PowerShell Remoting |
| 5986 | WinRM (HTTPS) | PowerShell Remoting |

Estas opciones cambian lo que se pide:

- `--admin-ports` añade a esa lista los puertos 135 (RPC), 139 (NetBIOS), 1433 (MSSQL), 3306 (MySQL) y 5900 (VNC), para ver más rutas de pivoting (saltos de una máquina a otra).
- `--ignore-local` descarta las conexiones que no dicen nada sobre movimiento lateral: las de loopback (la máquina hablando consigo misma, `127.0.0.1`), las link-local y las de un host a sí mismo. El filtro se aplica en el propio Cortex, así que esos datos ni se descargan.
- `--start-time` y `--end-time` acotan el periodo. La API devuelve como mucho un millón de resultados por consulta. Si el periodo tiene más, masstin lo parte en trozos más pequeños y los pide uno a uno, sin que tengas que hacer nada.

### Qué información se obtiene

Los eventos de red de Cortex XDR dan la vista desde el endpoint, que complementa la de los logs de red (firewalls, proxies) y la de los EVTX. Traen estos datos:

- Timestamp de la conexión
- IP y puerto de origen y destino
- Proceso que estableció la conexión
- Usuario bajo el que se ejecuta el proceso
- Dirección de la conexión (entrante o saliente)

> Lo que tienen de más para el forense es el proceso. Además de que hubo una conexión a un puerto de movimiento lateral, dicen qué proceso la inició, y con eso se distingue una conexión RDP legítima hecha con `mstsc.exe` de una sospechosa que sale de un proceso que no debería abrirla.

### Cómo masstin obtiene estos datos

```bash
masstin -a parse-cortex --cortex-url https://api-xxxx.xdr.xx.paloaltonetworks.com \
  --cortex-sources network \
  --start-time "2024-08-12 00:00:00" --end-time "2024-08-14 00:00:00" \
  -o cortex-network.csv
```

Masstin consulta directamente la API de Cortex XDR, se queda con las conexiones a los puertos de movimiento lateral y genera la timeline CSV en el mismo formato normalizado que el resto de artefactos.

---

## Fuente 2: los event logs que mandan los agentes

Mucha gente no sabe que tiene esta fuente. Sin desplegar nada y sin pedir ningún triage, cada agente de Cortex ya está mandando al tenant los eventos de seguridad de Windows que importan para movimiento lateral, y lo hacen todas las máquinas con agente: logons y logoffs (4624, 4625, 4634, 4647, 4648), Kerberos (4768 a 4771), NTLM (4776), reconexiones de RDP (4778, 4779) y acceso a shares (5140, 5145).

Masstin pasa cada evento por el mismo mapeo que usa para un EVTX, así que la fila que sale es la que saldría del fichero original.

```bash
masstin -a parse-cortex --cortex-url https://api-xxxx.xdr.xx.paloaltonetworks.com \
  --cortex-sources eventlog --ignore-local \
  --start-time "2024-08-12 00:00:00" --end-time "2024-08-14 00:00:00" \
  -o cortex-eventlog.csv
```

La mayoría de esos eventos son logons locales de la propia máquina. `--ignore-local` se queda con los que vinieron de otra, que son los que te interesan aquí.

---

## Fuente 3: EVTX Forensics (recolección forense)

### Qué son los agentes de recolección forense de Cortex XDR

Cortex XDR permite desplegar **agentes de recolección forense** en los endpoints durante una investigación. Son agentes ligeros que se instalan temporalmente en las máquinas que interesan, recopilan artefactos forenses (entre ellos los archivos de Windows Event Logs, los EVTX) y los envían a la nube de Cortex XDR para analizarlos.

El mismo dataset de backend (`forensics_event_log`) recibe también los logs que sube el offline collector de Cortex XDR. Por eso los triages recogidos en equipos aislados o a los que no se llega por red, una vez subidos al tenant, se consultan por la misma ruta que los que recolecta en remoto el agente forense.

Los agentes de recolección forense vienen bien cuando:

- No tienes acceso directo a las máquinas comprometidas
- Necesitas recopilar evidencia de múltiples endpoints de forma centralizada
- Los logs locales pueden haber sido manipulados y necesitas una copia en la nube
- La organización ya tiene Cortex XDR desplegado y no quiere instalar herramientas adicionales

### Qué logs recopilan

La query de masstin cubre todo el conjunto de eventos de movimiento lateral que masstin lee de los EVTX, repartido en diez proveedores de Windows Event Log:

| Proveedor | Eventos |
|---|---|
| Security | Logons (4624/4625/4648), logoffs (4634/4647), Kerberos (4768/4769/4770/4771), NTLM (4776), session reconnect/disconnect (4778/4779), acceso a shares (5140) |
| TerminalServices-LocalSessionManager/Operational | Ciclo de vida de las sesiones RDP (21, 22, 24, 25) |
| TerminalServices-RemoteConnectionManager/Operational | Conexiones RDP entrantes (1149) |
| TerminalServices-RDPClient/Operational | RDP saliente (1024, 1102) |
| RemoteDesktopServices-RdpCoreTS/Operational | Transporte RDP (131) |
| SMBServer/Security | Logons SMB del lado servidor (1009, 551) |
| SmbClient/Security y SMBClient/Connectivity | SMB del lado cliente (31001, 30803-30808) |
| WinRM/Operational | Inicio de sesión de PowerShell Remoting (6) |
| WMI-Activity/Operational | WMI remoto (5858) |

El campo `message` llega localizado, y la extracción por regex contempla las variantes en inglés, español, alemán, francés e italiano. Igual que en la fuente de red, si un periodo tiene más de un millón de resultados masstin lo parte en trozos y los pide uno a uno.

### Cómo masstin obtiene estos datos

```bash
masstin -a parse-cortex --cortex-url https://api-xxxx.xdr.xx.paloaltonetworks.com \
  --cortex-sources forensics \
  --start-time "2024-08-12 00:00:00" --end-time "2024-08-14 00:00:00" \
  -o cortex-evtx.csv
```

Masstin consulta los logs que recopilaron los agentes forenses, extrae los eventos de movimiento lateral y los escribe en el mismo formato CSV normalizado. Esta fuente sola existe también como acción avanzada aparte, `parse-cortex-evtx-forensics`; por eso verás ese nombre en otros artículos.

> En la práctica esto te ahorra ir físicamente a cada máquina o desplegar herramientas de triage como KAPE: usas la infraestructura de Cortex XDR que ya existe para recopilar los EVTX en remoto y desde un solo sitio, y luego los analizas con masstin.

---

## Comparación de fuentes

| Aspecto | Conexiones de red | Event logs de los agentes | EVTX Forensics |
|---------|------------------|---------------------------|----------------|
| Fuente de datos | Eventos de red capturados por agentes Cortex | Eventos de Security que cada agente manda por sí solo | Logs EVTX recopilados por el agente forense o subidos por el offline collector |
| Qué aporta | Conexiones por proceso a puertos admin | Logons, logoffs, Kerberos, NTLM y shares de todas las máquinas con agente | Eventos completos de Windows Event Logs, con los canales de RDP, SMB y WinRM |
| Puertos/Event IDs | 22, 445, 3389, 5985, 5986 por defecto; `--admin-ports` añade 135, 139, 1433, 3306, 5900 | 4624, 4625, 4634, 4647, 4648, 4768-4771, 4776, 4778, 4779, 5140, 5145 | 32 event IDs repartidos en 10 proveedores (Security, TS-LSM/RCM/RDPClient/RdpCoreTS, SMB Server/Client/Connectivity, WinRM, WMI-Activity) |
| `--cortex-sources` | `network` | `eventlog` | `forensics` |
| Cuándo usarlo | Complementar EVTX con datos de red del endpoint | Siempre: ya está ahí y no hay que desplegar nada | Cuando necesitas los canales que el agente no manda |

---

## Antes de leer nada: comprobar la conexión

Masstin lee el tenant con XQL, el lenguaje de consultas de Cortex XDR. Cada consulta XQL gasta «unidades de cómputo» de una cuota que tiene el tenant, así que conviene no malgastarlas.

Lo primero que falla con una API es la clave. Para no enterarte a mitad de una consulta que gasta unidades de cómputo, masstin puede preguntar antes:

```bash
masstin -a parse-cortex --cortex-url https://api-xxxx.xdr.xx.paloaltonetworks.com --cortex-check
```

Hace una sola petición, la de la cuota de XQL, que no cuesta nada. Si el tenant acepta, te dice qué tipo de clave es (Standard o Advanced) y cuánta cuota llevas gastada hoy. Si no, te enseña lo que respondió el tenant y lo que suele significar: una URL que no existe, un ID que no corresponde a esa clave, un rol que no puede lanzar XQL. No lee ni escribe nada, y el código de salida es 0 cuando el tenant acepta, por si lo quieres en un script.

La clave y su ID se piden por consola, o se leen de `CORTEX_API_KEY` y `CORTEX_API_KEY_ID`. Nunca van en la línea de comandos. Los tres valores (la URL, la clave y su ID) salen de la consola de Cortex XDR, donde se crean las claves de API; el primer paso del asistente de la ventana, que viene a continuación, te dice dónde está cada uno.

---

## El asistente de la ventana

Si prefieres no escribir el comando, la ventana de masstin (`masstin -a view`) lo hace por pasos. Evidence › Cortex XDR API abre un asistente de cinco:

| Paso | Qué hay en él |
|---|---|
| 1. Tenant | Te dice dónde están en Cortex los tres valores que hacen falta (la URL, el ID de la clave y la clave) y tiene un botón que comprueba la conexión. Sale en verde si funciona, con el tipo de clave y la cuota de hoy, y en rojo si no, con el motivo |
| 2. Qué leer | Las tres fuentes, como tarjetas que marcas o desmarcas |
| 3. Qué eventos | El periodo, con botones para las últimas 24 horas, 3, 7 y 30 días, y los filtros |
| 4. Timeline | Dónde se escribe, y un resumen en palabras de lo que va a pasar |
| 5. Run | Las fases según van pasando y una barra con la parte del periodo que ya se ha leído |

La clave viaja al proceso por su entorno. No aparece en la línea de comandos ni en el log, y no se guarda en disco.

El asistente, `--cortex-check` y la barra de progreso llegan con masstin 1.5.0.

---

## Flujo de trabajo con Cortex XDR y otras fuentes

Cuando tienes Cortex XDR disponible, el orden recomendado es este:

| Paso | Acción | Fuente |
|:----:|--------|--------|
| 1 | Solo si quieres la fuente 3 (canales de RDP, SMB y WinRM): desplegar agentes de recolección forense en endpoints clave. Las otras dos fuentes no necesitan desplegar nada | Cortex XDR |
| 2 | Comprobar que la clave funciona | `parse-cortex --cortex-check` |
| 3 | Leer las tres fuentes del tenant en una timeline | `parse-cortex` |
| 4 | Complementar con EVTX nativos si están disponibles | `parse` |
| 5 | Unificar todo en una sola timeline | `merge` |
| 6 | Verlo en la ventana de masstin o en un grafo | `view` / `load-neo4j` |

Los datos de las tres fuentes de Cortex XDR entran en la timeline con los mismos campos normalizados que los EVTX nativos. Así se puede correlacionar una conexión de red vista por Cortex con un logon registrado en Security.evtx.

[Masstin](/es/tools/masstin-lateral-movement-rust/) deja las tres en una sola timeline, y esa timeline se puede combinar con EVTX nativos, datos de Winlogbeat y logs de Linux.
