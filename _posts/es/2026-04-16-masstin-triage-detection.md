---
layout: post
title: "Detección de triages en masstin: KAPE, Velociraptor, Cortex XDR y un desglose por fuente"
date: 2026-04-16 09:00:00 +0100
category: tools
section: masstin-read
order: 40
lang: es
ref: tool-masstin-triage-detection
tags: [masstin, triage, kape, velociraptor, cortex-xdr, dfir, herramientas]
description: "Masstin v0.12 detecta paquetes de triaje KAPE, Velociraptor y Cortex XDR durante el recorrido de directorios y agrupa cada artefacto parseado por su fuente real: imagen forense, zip de triage con hostname, archivo plano o ruta completa de carpeta. La salida por consola le dice al analista qué eventos vinieron de qué evidencia."
comments: true
image: /assets/images/social/masstin.png
---

## El problema con la agrupación por nombre de directorio padre

Hasta ahora, cuando masstin terminaba de parsear una carpeta de evidencia, el desglose por artefacto se agrupaba por el nombre del directorio padre inmediato de cada fichero EVTX. Suena razonable hasta que ves lo que pasa en un caso.

Si tienes tres zips de triaje KAPE en `D:\evidence\`, todos conteniendo ficheros EVTX dentro del mismo subdirectorio interno (`<host>\C\Windows\System32\winevt\Logs\`), masstin los renderizaba como un único grupo llamado `Logs`:

```
[+] Artifacts with lateral movement events:
      => Logs (12,847 events total)
         - Security.evtx (10,234)
         - Microsoft-Windows-WinRM%4Operational.evtx (1,453)
         - Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx (1,160)
```

Son tres hosts y tres triajes distintos, todos metidos en "Logs", y el analista no tiene forma de saber qué eventos vinieron de qué colección. Empeora cuando mezclas triages con imágenes forenses y dumps EVTX sueltos en la misma carpeta: todas las variantes de fuente acaban fundidas en cubos anónimos con el nombre del directorio padre.

Lo mismo pasaba en la fase de descubrimiento: masstin decía `100 compressed packages found` cuando lo que había eran 100 EVTX dentro de 2 archivos. El número era correcto y el sustantivo no, y tampoco había forma de saber qué tipo de archivos eran.

El fix llegó en v0.12 y tiene dos partes: detección de triages durante el recorrido de directorios y agrupación por fuente en el desglose final.

Para usarlo no tienes que activar nada: la detección corre sola cada vez que lanzas `parse` sobre una carpeta. El comando está al final, en la sección «Pruébalo». Lo de en medio explica cómo reconoce masstin cada tipo de paquete y cómo leer el resumen que imprime. Un *triage* (o triaje) es el paquete, normalmente un ZIP, en el que una herramienta de recogida guarda los artefactos forenses de una máquina.

## Cómo se reconoce cada herramienta de triaje

La mayoría de equipos DFIR acaban usando un conjunto pequeño de colectores de triaje. Hablando con analistas y mirando datos de casos reales, los tres que salen una y otra vez son:

- KAPE (Kroll Artifact Parser and Extractor), el estándar de facto para colección dirigida en Windows.
- Velociraptor Offline Collector, el colector standalone de Velocidex, cada vez más común en entornos mixtos Linux+Windows.
- Cortex XDR Offline Collector, el colector de Palo Alto para endpoints que ya corren el agente XDR.

Cada uno produce archivos ZIP con un layout interno reconocible. La detección es pattern matching contra la lista de entradas top-level del ZIP, y los patrones son lo bastante estables como para detectar cada uno con fiabilidad y sin falsos positivos.

### Cortex XDR: un fichero marcador propio

El offline collector de Cortex XDR escribe en su salida un fichero llamado `cortex-xdr-payload.log`. Ese nombre solo lo usa el colector XDR: ninguna otra herramienta DFIR lo usa y ningún proceso de triaje normal lo produce, así que una sola coincidencia es concluyente.

En llano: masstin mira si dentro del ZIP hay un fichero con ese nombre. El pseudocódigo de abajo dice lo mismo, y no hace falta saber Rust para seguir:

```rust
// pseudocódigo del detector real
if entries.iter().any(|n| n.ends_with("cortex-xdr-payload.log")) {
    return Some(TriageType::CortexXdr);
}
```

El colector de Cortex XDR también sigue una convención estricta de nombre de fichero:

```
offline_collector_output_<HOSTNAME>_<YYYY-MM-DD>_<HH-MM-SS>.zip
```

Así que extraemos el hostname del filename siempre que coincida con esa forma. Ejemplo: `offline_collector_output_TESTHOST01_2026-03-17_21-18-38.zip` → host `TESTHOST01`.

Dentro del paquete, Cortex XDR tiene un layout por módulos: cada categoría de artefacto forense está en su propia carpeta `<nombre>-parsing/` o `<nombre>-collection/`, y cada carpeta contiene un `script_output.zip` anidado con la evidencia real. Los ficheros EVTX terminan en `output/event_log-parsing/script_output.zip` dentro de rutas como `entry_159_0/Microsoft-Windows-Windows Firewall With Advanced Security%4FirewallDiagnostics.evtx`. Las bases de datos UAL `.mdb` terminan en `output/user_access_logging_db-collection/script_output.zip`. El colector XDR cubre unos 70+ módulos de artefactos.

La recursión de zips anidados que masstin ya tenía (construida originalmente para paquetes de triaje comprimidos) maneja el layout de doble zip sin tratamiento especial: una vez que la detección identifica el paquete exterior como Cortex XDR, el walker recursivo encuentra los EVTX dentro de los zips internos y los pasa por el pipeline normal.

### Velociraptor: firma por combinación de ficheros

El offline collector de Velociraptor no tiene un marker file único, pero la combinación de ficheros root es lo bastante distintiva. Una colección Velociraptor sin cifrar siempre tiene estos en el top level de su ZIP:

- `client_info.json`
- `collection_context.json`
- `uploads.json`
- `log.json`
- `requests.json`

La regla de detección necesita `client_info.json` más al menos uno de `collection_context.json` o `uploads.json`. Esa combinación no aparece en la salida de ninguna otra herramienta.

Para colecciones cifradas (Velociraptor envuelve el data zip en un contenedor exterior con un fichero de password separado), los markers cambian a `metadata.json` + `data.zip`. El detector maneja ambas variantes.

Patrón de filename: `Collection-<HOSTNAME>-<YYYY-MM-DD>T<HH_MM_SS>Z.zip`. La extracción de hostname toma todo entre el prefijo literal `Collection-` y el primer `-` seguido de un dígito (el inicio del timestamp).

Los ficheros EVTX dentro de colecciones Velociraptor están en `uploads/auto/C%3A/Windows/System32/winevt/Logs/` (rutas URL-encoded porque el upload accessor las almacena por ruta literal de origen). Los artefactos Linux van en rutas `uploads/auto/` similares bajo los directorios POSIX correspondientes.

### KAPE: heurístico con markers y fallback de layout

KAPE es el más complicado de los tres porque no impone ningún filename canónico ni marker único, y los operadores lo usan de muchas formas distintas. El detector prueba dos capas:

1. Primero busca markers directos: `_kape.cli` (el fichero command-line que KAPE escribe junto a su salida) o `Console/KAPE.log` (el log de ejecución). Cualquiera de los dos es concluyente.
2. Si los markers directos no están, cae al layout: cuenta las entradas que coinciden con el layout típico de KAPE `<prefix>/C/Windows/System32/winevt/Logs/<nombre>.evtx`, y con cinco o más coincidencias se dispara la detección de KAPE. Así se pilla el caso común en el que alguien ejecuta KAPE con `--zip <hostname>` y el archivo resultante tiene el hostname como directorio top-level.

Que KAPE no tenga un patrón de filename estricto también hace poco fiable la extracción del hostname. El detector es conservador a propósito: solo devuelve un hostname cuando el filename del ZIP tiene una forma clara `<palabra>_<dígitos>...`, que es lo que sale cuando el operador usa `KAPE.exe ... --zip <hostname>_<timestamp>`. Con filenames ambiguos como `kape-output.zip` el detector no reporta host, porque es mejor omitir información que inventarla.

### UAC: añadido después para el lado Linux

Desde v1.1.0 [UAC (Unix-like Artifacts Collector)](https://github.com/tclahr/uac) es también un layout reconocido. Sus archivos se detectan por `uac.log` en la raíz más el directorio de layout `[root]/` (o `live_response/`), o por el nombre de fichero obligatorio `uac-<host>-<os>-<YYYYMMDDhhmmss>.tar.gz`. El hostname sale del nombre del fichero; cuando UAC se ejecutó contra una imagen montada escribe `unknown`, así que masstin cae a `[root]/etc/hostname`, `/etc/sysconfig/network`, `uac.log`, `/etc/hosts` o la cabecera syslog de los logs recolectados. masstin recorre el tar.gz en streaming (solo desempaqueta los ficheros de log) y etiqueta el grupo como `[TRIAGE: UAC]`.

## Agrupación por fuente en el desglose

Lo que te importa como analista: en el resumen final, cada grupo de eventos lleva delante una etiqueta que dice de dónde salió. `[IMAGE]` es una imagen de disco, `[TRIAGE: ...]` un paquete de triaje reconocido, `[ARCHIVE]` un ZIP cualquiera y `[FOLDER]` una carpeta con ficheros sueltos. Los nombres con forma `EvtxLocation::...` que salen más abajo son piezas del código de masstin; puedes pasar por encima de ellos.

La detección corre una vez por ZIP en tiempo de descubrimiento y el resultado se guarda en un `HashMap<zip_path, TriageInfo>`. Después, cuando cada EVTX individual se parsea y cuenta, masstin computa una **source label** para él:

```
[IMAGE]  HRServer_Disk0.e01
[TRIAGE: Cortex XDR]  triages/offline_collector_output_TESTHOST01_2026-04-13_15-30-00.zip  [host: TESTHOST01]
[TRIAGE: Velociraptor]  triages/Collection-WIN-DC01-2026-04-13T15_30_00Z.zip  [host: WIN-DC01]
[TRIAGE: KAPE]  kape-output/workstation05_20260413.zip  [host: workstation05]
[ARCHIVE]  archives/some-other-archive.zip
[FOLDER]  D:/evidence/loose/extracted_evtx
```

Las labels se computan a partir del enum `EvtxLocation` que masstin ya usa para trackear de dónde vino cada EVTX:

- `EvtxLocation::File(path)` donde la ruta contiene el marker `masstin_image_extract/` → extract de imagen forense → `[IMAGE]  <nombre-imagen>`
- `EvtxLocation::File(path)` en otro caso → fichero suelto → `[FOLDER]  <ruta completa del directorio padre>`
- `EvtxLocation::ZipEntry { zip_path, .. }` → busca el zip exterior en el triage map → `[TRIAGE: <type>]` si fue detectado, `[ARCHIVE]` en otro caso. La label incluye el directorio padre inmediato del zip (`triages/host.zip`) para que dos copias físicas del mismo triage en carpetas distintas aparezcan como grupos source distintos, en lugar de colapsarse en un mismo cubo con entradas duplicadas dentro. Es extremadamente común en casos reales: el cliente sube un triage a `SFTP/...` y el equipo IR lo copia a `To-IR/...`.

El desglose de fase 2 agrupa entonces por source label y renderiza cada grupo con su event count y la lista por EVTX. Los eventos recuperados de VSS llevan un tag inline, para que el analista vea de un vistazo qué logs vinieron de un shadow copy y cuáles de la partición live:

```
[+] Lateral movement events grouped by source (4 sources):

      => [IMAGE]  HRServer_Disk0.e01  (4521 events total)
         - Security.evtx (3220)
         - Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx (134)
         - Security.evtx (1095)  [VSS]
         - Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx (72)  [VSS]

      => [TRIAGE: Cortex XDR]  triages/offline_collector_output_TESTHOST01_...zip  [host: TESTHOST01]  (834 events total)
         - Security.evtx (612)
         - Microsoft-Windows-WinRM%4Operational.evtx (89)
         - Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx (133)

      => [TRIAGE: Velociraptor]  triages/Collection-WIN-DC01-...zip  [host: WIN-DC01]  (4521 events total)
         - Security.evtx (4380)
         - Microsoft-Windows-WinRM%4Operational.evtx (141)

      => [FOLDER]  D:/evidence/loose/extracted_evtx  (131 events total)
         - Security.evtx (120)
         - Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx (11)
```

El tagging VSS es automático. masstin detecta rutas `partition_<N>_vss_<M>/` en el árbol temporal de extracción y etiqueta las entradas correspondientes con un sufijo `[VSS]` (o `[VSS-0]`, `[VSS-1]` cuando coexisten varios snapshots de la misma imagen). Las entradas live no llevan anotación. Dentro de cada grupo `[IMAGE]` los items se ordenan con los live primero y luego por índice VSS, así el analista lee arriba "lo que el sistema tiene ahora" y debajo "lo que masstin recuperó de los snapshots", como una sección aparte y bien delimitada. Eso es lo que la feature de VSS recovery de masstin tiene que contar. La recuperación VSS es una de las features más valiosas del tool, y el desglose tiene que dejarla a la vista en lugar de enterrarla bajo nombres de fichero duplicados que a la vista son idénticos.

Cada evento está contabilizado. Con este desglose el analista puede responder enseguida a preguntas como *"¿cuántos eventos WinRM vinieron de la partición live del DC, cuántos de un shadow copy y cuántos del triage de Cortex XDR?"* sin tener que hacer grep al CSV.

[![Salida real de masstin sobre la carpeta del caso del laboratorio: una imagen de disco, cuatro paquetes de triage, una carpeta de EVTX sueltos y dos triages de Linux, cada uno reconocido y con sus eventos agrupados bajo su etiqueta.](/assets/images/terminal/triage.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/terminal/triage.webp)

<p class="video-cap">Salida real de masstin sobre la carpeta del caso del laboratorio: una imagen de disco, cuatro paquetes de triage, una carpeta de EVTX sueltos y dos triages de Linux, cada uno reconocido y con sus eventos agrupados bajo su etiqueta.</p>

## Por qué tags ASCII en lugar de emoji

Esta sección y la siguiente son notas de cambios: cuentan decisiones y arreglos de la salida por consola. Si solo quieres usar la detección, salta a «Qué significa esto para `parse`».

Pensé en usar emoji para los marcadores de fuente (uno para imagen, otro para triage, otro para archivo y otro para carpeta), que quedan bien en terminales modernos. Pero masstin se ejecuta, siendo realistas, en entornos como estos:

| Entorno | Qué pasa con los emoji |
|---|---|
| Windows Server 2016/2019 conhost (fuente por defecto: Consolas, sin glyphs de emoji) | Se renderizan como cajas o caracteres `?` |
| PowerShell 5.1 en conhost legacy | El mismo problema |
| PowerShell ISE | Renderizado de emoji roto |
| Sesiones RDP a hosts Windows antiguos | Depende de la fuente remota |
| SSH desde Linux/Mac a servidores Windows | Depende de la capacidad del terminal local |

Estos entornos son la mayoría de los engagements DFIR reales. Un analista conectado por RDP a un Windows Server 2019 que mira un run de masstin y ve cajas `□` en lugar de `💿` es un fallo de UX.

Los tags ASCII funcionan en todas partes. Combinados con el styling de color que ya había (cyan / yellow / white / dim), diferencian las fuentes igual de bien que los emoji:

- `[IMAGE]` en cyan bold
- `[TRIAGE: <tipo>]` en yellow bold
- `[ARCHIVE]` en white bold
- `[FOLDER]` en dim white

Además encaja con el resto del estilo visual de masstin, que siempre ha sido ASCII-only, con `=>`, `[+]`, `[1/3]` y los mismos helpers de color `style().cyan().bold()`.

## Mejoras en la fase de descubrimiento

La detección de triages no es el único fix de este commit. De paso entraron los arreglos de otros cuatro bugs de salida por consola, que venían de un reporte de verificación previo:

### "Compressed packages found" decía lo que no era

El mensaje viejo era:

```
[1/3] Searching for artifacts...
        100 compressed packages found
        => 102 EVTX artifacts found
```

Pero solo había 2 archivos: el `100` era el número de EVTX que había dentro de ellos. El wording era engañoso, y ahora dice:

```
[1/3] Searching for artifacts...
        100 EVTX artifacts found inside 2 of 2 compressed archives
        => 102 EVTX artifacts found total
```

El "2 of 2" también sirve: te dice que los 2 archivos escaneados aportaron al menos un EVTX cada uno. Si uno de los archivos era un ZIP genérico sin EVTX (por ejemplo, un zip que contiene una imagen forense en lugar de un triage), el mensaje pasa a ser:

```
[1/3] Searching for artifacts...
        100 EVTX artifacts found inside 1 of 2 compressed archives
        => 102 EVTX artifacts found total
```

Así el analista ve que un archivo se escaneó pero no aportó nada, que es lo que necesitas cuando apuntas masstin a una carpeta y quieres saber si todos tus archivos se procesaron.

### Aviso cuando ningún archivo contiene EVTX

Cuando una carpeta contenía ZIPs pero ninguno tenía EVTX dentro (porque eran archivos de imagen, o estaban protegidos con password desconocido, o estaban vacíos), la fase de descubrimiento vieja no mostraba nada sobre ellos. El analista se quedaba sin saber si masstin había llegado a ver los archivos.

Ahora, cuando hay archivos presentes pero contribuyen cero entradas, la fase de descubrimiento imprime:

```
[1/3] Searching for artifacts...
        2 compressed archives scanned, none contained EVTX artifacts
        => 98 EVTX artifacts found total
```

Con esa línea queda claro si masstin abrió tus archivos o no.

### Normalización de ruta larga

Windows genera nombres cortos 8.3 para cualquier directorio cuyo nombre largo sea más antiguo que el sistema, y el `tempdir` de PowerShell para el usuario actual a menudo aparece como `C:\Users\ANALYS~1\AppData\Local\Temp\` en lugar de la forma larga. La línea `Output:` del summary de masstin imprimía la ruta corta 8.3 cruda:

```
Output: C:/Users/ANALYS~1/AppData/Local/Temp/timeline.csv
```

Ahora la ruta se canonicaliza vía `std::fs::canonicalize` y se le quita el prefijo verbatim `\\?\` de Windows:

```
Output: C:/Users/analyst/AppData/Local/Temp/timeline.csv
```

### Wording de Skipped más limpio

El summary viejo decía:

```
Skipped: 100 (no relevant events or access denied)
```

Eso mezclaba dos casos distintos: ficheros que masstin parseó bien pero en los que no encontró eventos de movimiento lateral (normal, esperado) y ficheros que fallaron al abrirse por permisos o corrupción (anómalo, requiere atención). Hasta que el stack del parser de masstin devuelva un tipo de error más rico que distinga los dos casos, el wording se queda en:

```
Skipped: 100 (no relevant events found in file)
```

Un desglose completo por causa (no_events / access_denied / parse_error) está en el roadmap para v0.12.1.

## Qué significa esto para `parse`

La detección de triages y la agrupación por fuente aplican a todo lo que `parse` recorre buscando artefactos:

- En carpetas y ZIPs recorre los directorios `-d`, encuentra los EVTX sueltos, abre los ZIPs, detecta triages y agrupa por fuente.
- En imágenes de disco salen las mismas etiquetas. masstin extrae los EVTX de imágenes forenses a un directorio temporal cuya ruta contiene el marker `masstin_image_extract/`. El helper de source-label reconoce este marker y etiqueta cada EVTX extraído como `[IMAGE]  <nombre-imagen>`.
- En evidencia mixta, las carpetas con imágenes, triages y EVTX sueltos quedan todas bien clasificadas.
- La evidencia Linux recibe el mismo tratamiento. Los helpers de detección se reusan vía `crate::parse::detect_triage_type()` y el desglose por fuente usa el mismo helper `print_artifact_detail_grouped`. Los artefactos Linux dentro de colecciones Velociraptor o Cortex XDR (ambos soportan endpoints Linux) y dentro de tarballs de UAC quedan atribuidos a su triage de origen.

Las source labels son las mismas para todo tipo de evidencia, así que un run de `parse` contra una carpeta con una imagen E01, dos zips de triage y un directorio de `auth.log` sueltos produce un único desglose:

```
[+] Lateral movement events grouped by source (4 sources):

      => [IMAGE]  ubuntu-srv01.e01  (245 events total)
         - auth.log (180)
         - secure (45)
         - wtmp (20)

      => [TRIAGE: Velociraptor]  triages/Collection-LINUX-DC01-2026-04-13T15_30_00Z.zip  [host: LINUX-DC01]  (1834 events total)
         - auth.log (1500)
         - audit.log (334)

      => [TRIAGE: Cortex XDR]  triages/offline_collector_output_WIN-DB01_2026-04-13_16-15-22.zip  [host: WIN-DB01]  (612 events total)
         - Security.evtx (480)
         - Microsoft-Windows-WinRM%4Operational.evtx (132)

      => [FOLDER]  D:/evidence/standalone-syslog  (89 events total)
         - auth.log (89)
```

Con un solo comando salen cuatro clases de fuente y cada evento queda atribuido a la suya.

Después del summary, masstin imprime una hint "Load into graph (pick one):" con los comandos de Memgraph y Neo4j listos para copiar y pegar. La ruta de salida va canonicalizada a forma larga, para que no se cuelen en la sugerencia nombres cortos 8.3 tipo `ANALYS~1`:

```
        Load into graph (pick one):
          Memgraph:  masstin -a load-memgraph -f C:/Users/analyst/.../timeline.csv --database localhost:7687
          Neo4j:     masstin -a load-neo4j   -f C:/Users/analyst/.../timeline.csv --database bolt://localhost:7687 --user neo4j
```

Salen las dos alternativas juntas y con las rutas en forma larga, así que no hace falta buscar aparte la sintaxis de neo4j.

## Qué viene a continuación

En el backlog de v0.12.1 hay algunos follow-ups:

- Desglose de Skipped por causa, con contadores separados `no_events` / `access_denied` / `parse_error` en la línea de summary. Requiere un pequeño refactor del tipo de retorno de `parselog()`.
- Tiempo por fase. En runs muy largos (100+ imágenes) viene bien ver cuánto tiempo consumió cada una de las 3 fases. Es cosmético, pero ayuda cuando se depuran runs lentos.
- Más herramientas de triaje: Magnet RAM Capture, CyLR, Belkasoft Triage, IBM IRIS y otros colectores menos comunes. Se aceptan PRs con un sample ZIP real y el patrón de marker.
- Enumeración de los módulos de un triage Cortex XDR: cuando se detecta uno, listar cuáles de sus ~70 módulos de artefactos están presentes, para que el analista vea de un vistazo si la colección fue completa o parcial. Ahora mismo la detección solo reporta el hostname y el conteo de entradas.

Si quieres contribuir un nuevo detector de triage, los patrones están como helpers `pub(crate)` en `src/parse.rs` (`detect_triage_type` + `extract_triage_hostname`). Añadir una herramienta nueva es una rama nueva en esas dos funciones, más documentación opcional en el README.

## Pruébalo

La detección de triages y el desglose por fuente vienen en masstin v0.12.0. Los binarios precompilados están en la [Releases page](https://github.com/jupyterj0nes/masstin/releases), así que no hace falta toolchain de Rust. Apunta masstin a cualquier carpeta que contenga una mezcla de zips de triage, imágenes forenses y EVTX sueltos, y el desglose nuevo te dirá qué eventos vinieron de qué fuente.

```bash
# Ejemplo del mundo real: parsear la carpeta de evidencia de un cliente
masstin -a parse -d D:/incidents/2026-04-customer-x/evidence/ -o timeline.csv
```

Si detectas un layout de triage que el detector se salta, o un patrón de hostname que falla al extraer correctamente, abre un issue en el [repo de masstin](https://github.com/jupyterj0nes/masstin/issues) con un filename de sample (sanitizado). Añadir patrones nuevos es directo, y queremos que el detector maneje la variedad de formatos que aparecen en los casos reales.

---

## Documentación relacionada

| Tema | Enlace |
|------|--------|
| Página principal de masstin | [masstin](/es/tools/masstin-lateral-movement-rust/) |
| docs/parsing.md, sección de detección de triages | [`docs/parsing.md#triage-detection-and-per-source-breakdown`](https://github.com/jupyterj0nes/masstin/blob/main/docs/parsing.md#triage-detection-and-per-source-breakdown) |
| Post de custom parsers (feature relacionada de v0.12) | [Custom parsers + 9 reglas YAML](/es/tools/masstin-custom-parsers/) |
| EVTX carving | [evtx-carving-unallocated](/es/tools/evtx-carving-unallocated/) |
| Parseo de imágenes forenses + recuperación VSS | [masstin-vss-recovery](/es/tools/masstin-vss-recovery/) |
