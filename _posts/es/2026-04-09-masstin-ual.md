---
layout: post
title: "Masstin UAL: Logs de acceso a servidor que sobreviven al borrado de eventos"
date: 2026-04-09 14:00:00 +0100
category: tools
section: lateral-windows
order: 60
lang: es
ref: tool-masstin-ual
tags: [masstin, ual, user-access-logging, forensics, dfir, movimiento-lateral, ese, herramientas]
description: "Cómo parsea masstin las bases de datos UAL (User Access Logging) de Windows Server para recuperar 3 años de historial de acceso, incluso cuando los event logs han sido borrados."
comments: true
---

## El problema

[![Las filas que salen del UAL del servidor del laboratorio: quién accedió al servidor de ficheros, desde qué dirección y cuántas veces. No vienen de ningún log de eventos.](/assets/images/artifacts/tl-ual.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/artifacts/tl-ual.webp)

<p class="video-cap">Las filas que salen del UAL del servidor del laboratorio: quién accedió al servidor de ficheros, desde qué dirección y cuántas veces. No vienen de ningún log de eventos.</p>

Recoges la evidencia forense de un Domain Controller. Es un servidor con mucha carga y el log de seguridad ha estado rotando cada pocas horas, o peor, el atacante lo ha borrado. Necesitas saber quién accedió a ese servidor, desde qué IP y cuándo, y los event logs ya no te lo pueden decir. Esa información sigue estando en **User Access Logging (UAL)**.

## Qué es UAL

User Access Logging es una funcionalidad de Windows Server (2012, 2012 R2, 2016, 2019, 2022) que va registrando en silencio cada acceso de cliente, por rol y por servicio. Guarda:

- El usuario (dominio\usuario)
- La dirección IP de origen
- Los timestamps del primer y del último acceso
- El número de accesos
- El rol del servidor al que se accedió (File Server/SMB, Remote Access/RDP, DHCP, AD DS, Web Server, etc.)

Su ventaja frente a los event logs es que retiene los datos hasta 3 años y que se guarda aparte, en bases de datos ESE. Los atacantes que borran los event logs rara vez conocen UAL.

### Dónde se encuentra

```
C:\Windows\System32\LogFiles\Sum\
├── Current.mdb              # Año activo (se actualiza cada 24h)
├── {GUID}.mdb               # Snapshot del año actual
├── {GUID}.mdb               # Año anterior
├── {GUID}.mdb               # Hace dos años
└── SystemIdentity.mdb       # Metadatos del servidor + mapeo de roles
```

El formato es **ESE (Extensible Storage Engine)**, el mismo motor de base de datos que usan Active Directory y Exchange.

---

## Cómo parsea masstin UAL

Masstin usa [libesedb](https://github.com/libyal/libesedb) (la biblioteca forense ESE de Joachim Metz, el mismo autor de libvshadow) para leer las bases de datos UAL directamente. Eso incluye las bases de datos *dirty*, las que estaban en uso cuando se capturó la imagen: no hay que repararlas ni pasarles esentutl.

### Qué extrae masstin

Cada registro UAL guarda dos fechas, la del primer acceso y la del más reciente, y masstin escribe una fila para cada una. Por eso `time_created` sale dos veces en la tabla.

De la tabla CLIENTS de cada fichero `.mdb` saca estos campos:

| Campo UAL | Columna masstin | Descripción |
|-----------|----------------|-------------|
| `LastAccess` | `time_created` | Timestamp del acceso más reciente |
| `InsertDate` | `time_created` | Timestamp del primer acceso (segunda entrada) |
| `AuthenticatedUserName` | `target_user_name` + `target_domain_name` | Separado por `\` |
| `Address` | `src_ip` | IPv4, IPv6 o localhost (binario → legible) |
| Role (via `RoleGuid`) | `event_id` | Mapeado a protocolo: SMB, RDP, HTTP, LDAP, etc. |
| Hostname servidor | `dst_computer` | De `SystemIdentity.mdb` → tabla `SYSTEM_IDENTITY` |
| `TotalAccesses` | `detail` | Incluido como número de accesos |

Esas dos entradas por registro, la del primer acceso (`InsertDate`) y la del más reciente (`LastAccess`), te dan dos puntos de anclaje en la línea temporal.

### Mapeo de rol a protocolo

| Rol UAL | `event_id` masstin | Significado |
|---------|-------------------|-------------|
| File Server | `SMB` | Acceso a shares SMB, named pipes (PsExec, sc.exe) |
| Remote Access | `RDP` | Conexiones Remote Desktop |
| Web Server | `HTTP` | Acceso al servidor web IIS |
| FTP Server | `HTTP` | Conexiones FTP. masstin las agrupa con las web bajo `HTTP`; el rol exacto queda en la columna `detail` |
| Active Directory Domain Services | `LDAP` | Autenticación y consultas AD |
| Active Directory Certificate Services | `CERT` | Solicitud de certificados |
| DHCP Server | `DHCP` | Solicitudes de lease DHCP |
| DNS Server | `DNS` | Consultas DNS |
| Print and Document Services | `PRINT` | Acceso al servidor de impresión |
| Otros roles | `UAL` | Acceso UAL genérico |

---

## Uso

### Detección automática

Cuando masstin recorre un árbol de directorios (con `-d`), busca por su cuenta las bases de datos UAL en `Windows\System32\LogFiles\Sum\` y en cualquier subdirectorio que contenga ficheros `.mdb`:

```bash
# Apunta a la raiz de la evidencia — masstin encuentra EVTX + UAL automaticamente
masstin -a parse -d /evidence/C_drive/ -o timeline.csv

# Apunta directamente a la carpeta Sum
masstin -a parse -d /evidence/Windows/System32/LogFiles/Sum/ -o timeline.csv
```

### Ficheros directos

También puedes pasar ficheros `.mdb` individuales con `-f`:

```bash
masstin -a parse -f Current.mdb -f SystemIdentity.mdb -o timeline.csv
```

> Cuando uses `-f`, incluye siempre `SystemIdentity.mdb`: contiene los mapeos de nombres de rol y el hostname del servidor.

### Desde imágenes forenses

Cuando `parse` lee una imagen de disco, saca las bases de datos UAL del filesystem NTFS junto con los ficheros EVTX, sin que tengas que pedírselo:

```bash
masstin -a parse -f DC01.e01 -o timeline.csv
```

Ese comando extrae los EVTX y el UAL del volumen live y de todos los snapshots VSS.

### Desde volúmenes montados

```bash
masstin -a parse -d D: -o timeline.csv
```

---

## Análisis forense con UAL

### Cuando los event logs no están

UAL es el respaldo cuando Security.evtx ha rotado o lo han borrado. Si el atacante usó PsExec, montó shares de ficheros o accedió a servicios por SMB, el rol File Server lo habrá registrado, con la IP de origen, el usuario y timestamps de los últimos años.

### Análisis de frecuencia

UAL registra el número total de accesos de cada combinación de usuario, IP y rol, por año. Un usuario con `TotalAccesses: 2` en un Domain Controller donde los administradores suelen tener miles de accesos es sospechoso. Si además los timestamps caen en torno a las fechas del incidente, es evidencia sólida de movimiento lateral.

En el CSV ese número va en la columna `detail`, junto al rol. Dos accesos al rol File Server se leen así: `UAL: File Server (2x)`.

### Correlación con otros artefactos

En la timeline de masstin las entradas UAL quedan junto a los eventos EVTX, los logs de Linux y los datos de EDR. Si ves una entrada UAL `SMB` desde una IP que también aparece en un 4624 Type 3 de Security.evtx, tienes corroboración. Y si el EVTX ya no está pero el registro UAL sigue ahí, conservas la evidencia del acceso.

### Rastrear hacia atrás hasta el paciente cero

Si conoces un usuario comprometido, búscalo en la timeline UAL de todos los servidores. Las direcciones IP de origen dicen qué máquinas usó el atacante como trampolín, y siguiéndolas hacia atrás en la timeline llegas al host inicial.

---

## Detalles técnicos

Esta sección explica cómo trabaja masstin por dentro. Para usar UAL en una investigación no la necesitas: puedes saltártela.

### Manejo de bases de datos ESE

Masstin usa `libesedb` (a través de bindings FFI en Rust) para leer las bases de datos ESE. Es la misma biblioteca en C que usan herramientas forenses como `esedbexport`, y la mantiene Joachim Metz (autor de libvshadow, libewf y muchas otras bibliotecas forenses).

Las bases de datos ESE capturadas de un sistema en ejecución suelen estar en estado "dirty shutdown". A diferencia de las herramientas que exigen repararlas antes con `esentutl.exe /p`, libesedb es una biblioteca forense y lee las bases de datos dirty tal cual, sin paso de reparación.

### Deduplicación

Cuando varios ficheros `.mdb` contienen el mismo registro (por ejemplo `Current.mdb` y el snapshot anual `{GUID}.mdb`), la deduplicación que masstin hace con Polars elimina los duplicados, igual que con los eventos EVTX del volumen live y de los snapshots VSS.

### Formato de timestamps

UAL guarda los timestamps como valores FILETIME de Windows (64 bits, intervalos de 100 nanosegundos desde 1601-01-01). Masstin los convierte al formato `YYYY-MM-DD HH:MM:SS` en UTC, el mismo que llevan las demás entradas de la timeline.

---

## Comparación con otras herramientas UAL

| Funcionalidad | SumECmd | KStrike | masstin |
|---------------|:---:|:---:|:---:|
| Parsear tabla CLIENTS | Sí | Sí | Sí |
| Parsear SystemIdentity | Sí | Sí | Sí |
| Mapear RoleGuid a nombres | Sí | Sí | Sí |
| Manejar bases de datos dirty | No (necesita esentutl) | No (necesita esentutl) | Sí (nativo) |
| Fusionar con timeline EVTX | No | No | Sí |
| Extraer de imágenes E01 | No | No | Sí |
| Extraer de snapshots VSS | No | No | Sí |
| Extraer de volúmenes montados | No | No | Sí |
| Visualización en grafo | No | No | Sí |
| Multiplataforma | Solo Windows (.NET) | Python | Windows/Linux/macOS |

---

## Referencias

- [Microsoft: Get Started with User Access Logging](https://learn.microsoft.com/en-us/windows-server/administration/user-access-logging/get-started-with-user-access-logging)
- [CrowdStrike: User Access Logging Overview](https://www.crowdstrike.com/en-us/blog/user-access-logging-ual-overview/)
- [The DFIR Spot: Investigating Server Access with UAL](https://www.thedfirspot.com/post/sum-ual-investigating-server-access-with-user-access-logging)
- [SumECmd de Eric Zimmerman](https://github.com/EricZimmerman/Sum)
- [KStrike de Brian Moran](https://github.com/brimorlabs/KStrike)
- [libesedb de Joachim Metz](https://github.com/libyal/libesedb)
