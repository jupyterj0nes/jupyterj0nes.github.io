---
layout: post
title: "EVTX Carving: Recuperando logs de eventos borrados del espacio no asignado"
date: 2026-04-12 02:00:00 +0100
category: tools
section: masstin-recover
order: 10
lang: es
ref: tool-masstin-evtx-carving
tags: [masstin, carving, evtx, forense, dfir, unallocated, recuperación, herramientas]
description: "La opción --carve de masstin escanea imágenes forenses buscando chunks EVTX en el espacio no asignado y recupera eventos de movimiento lateral después de que los atacantes borren los logs. Explica los tres niveles del carving EVTX y cómo se protege masstin de los bugs del parser upstream."
comments: true
image: /assets/images/social/masstin.png
---

## Cuando ya no quedan ni logs ni VSS

El atacante fue meticuloso. Borró todos los logs de eventos, eliminó los Volume Shadow Copies con `vssadmin delete shadows /all` y hasta limpió las bases de datos UAL. El `Security.evtx` está vacío, los stores VSS han desaparecido y en el sistema de ficheros no queda nada que parsear.

En el disco sí puede quedar algo. Cuando Windows borra un fichero, los datos no desaparecen: el sistema de ficheros solo marca ese espacio como "disponible". Los bytes, chunks EVTX completos incluidos, siguen en el disco hasta que se sobrescriben con datos nuevos. El `--carve` de masstin escanea el disco raw buscando esos restos, los recupera, los mete por el pipeline normal de parseo y devuelve una timeline que no se distingue de una construida a partir de logs vivos.

Este artículo explica con detalle cómo funciona: cómo están organizados los ficheros EVTX, los tres niveles teóricos del carving EVTX, qué implementa masstin hoy, qué dejamos como trabajo futuro y los obstáculos que nos encontramos por el camino, más dolorosos de lo que esperábamos. Entre ellos hay tres bugs nuevos que descubrimos en el crate `evtx` y reportamos upstream.

Si solo quieres usarlo, no hace falta leerlo entero: ve directo a [Uso](#uso). Y la última tabla del artículo, «Cuándo hacer carving», te dice si te hace falta o si te basta con un `parse` normal.

---

## Estructura de los ficheros EVTX en disco

Un fichero EVTX tiene un layout simple y regular:

```
[File Header - 4 KB] [Chunk 0 - 64 KB] [Chunk 1 - 64 KB] [Chunk 2 - 64 KB] ...
```

El **file header** identifica el fichero (magic `ElfFile\x00`), registra el número de chunks y guarda metadatos globales. Sirve para leer un fichero intacto, pero no hace falta para parsear chunks sueltos.

Cada chunk de 64 KB es autónomo y empieza con la firma mágica `ElfChnk\x00`. Un chunk lleva:

- Su propia tabla de strings
- Su propia tabla de templates (plantillas BinXML referenciadas por los records del interior)
- Uno o más records de eventos

Dos palabras que salen en todo el artículo. **BinXML** es el formato binario en el que EVTX guarda el XML de cada evento. Una **template** (plantilla) es el molde de un tipo de evento: el texto fijo, con huecos. Cada record guarda solo los valores que van en esos huecos, así que sin su plantilla esos valores no se pueden leer como un evento.

Esa autonomía es lo que hace viable el carving EVTX. Un solo chunk recuperado del espacio no asignado se puede parsear por su cuenta, aunque falte el file header original, falten los demás chunks o los sectores de alrededor se hayan reutilizado.

Cada record de evento dentro de un chunk empieza con la firma `\x2a\x2a\x00\x00` y sigue este layout:

| Offset | Tamaño | Campo |
|--------|--------|-------|
| 0 | 4 | Magic: `0x2A2A0000` |
| 4 | 4 | Tamaño del record (u32) |
| 8 | 8 | Record ID (u64) |
| 16 | 8 | Timestamp (FILETIME) |
| 24 | var | Datos BinXML del evento |
| size-4 | 4 | Copia del tamaño (validación) |

Esto importa porque hay tres estrategias distintas para recuperar eventos, y cada una trabaja a un nivel de granularidad diferente.

---

## Los tres niveles del carving EVTX

El carving EVTX se suele describir en tres niveles, de menor a mayor potencia y complejidad. Conviene tenerlos claros antes de ver qué hace masstin.

### Nivel 1: chunk carving

Recupera chunks EVTX completos de 64 KB que han sobrevivido intactos en disco.

Para eso se escanea el disco (en secuencia, o solo los extents no asignados) buscando el magic de 8 bytes `ElfChnk\x00` en un límite de alineación conocido. Cuando aparece una coincidencia, se leen los 64 KB completos, se valida que sea un chunk parseable y se le pasa a un parser EVTX estándar.

La fidelidad es perfecta. El chunk recuperado trae su propia tabla de strings y de templates, así que cada record de dentro se parsea a XML completo con todos sus valores sustituidos. Los eventos que obtienes son idénticos a los que `wevtutil` habría mostrado en un sistema vivo.

Se pierde cualquier chunk que haya sido sobrescrito en parte. Basta un solo byte dañado dentro de los 64 KB para que falle la validación, y entonces el Nivel 1 lo descarta entero.

El coste es muy bajo: un solo escaneo lineal del disco.

### Nivel 2: escaneo de records huérfanos

Recupera records de evento sueltos que han sobrevivido aunque su chunk padre no lo haya hecho.

Se escanea el disco buscando el magic de record `\x2a\x2a\x00\x00`. En cada coincidencia se valida la cabecera (campo de tamaño razonable, copia del tamaño al final que coincide, byte de preámbulo BinXML, timestamp plausible) para filtrar las coincidencias casuales. Los records que pasan la validación son "huérfanos": records EVTX reales que flotan fuera de cualquier chunk recuperable.

La fidelidad es parcial. La cabecera del record se parsea y te da el record ID, el tamaño y el timestamp. El cuerpo es BinXML, una codificación binaria compacta que sustituye valores en templates guardadas en la tabla de templates del chunk. Sin la tabla de templates del chunk padre puedes recuperar la cabecera del record y ver que un evento *existió*, pero convertir el cuerpo BinXML en un evento legible (con su Event ID, provider, campos sustituidos, etc.) requiere más trabajo.

Lo que aporta hoy es un recuento y los metadatos que se pueden sacar solo de la cabecera. Con eso ya se puede decir "había N eventos adicionales en el espacio no asignado con estos timestamps", que por sí solo es evidencia útil para reconstruir una timeline.

El coste es bajo: el mismo escaneo lineal del Nivel 1, con un patrón mágico más que buscar.

### Nivel 3: template matching

Recupera el XML completo de records huérfanos cuyos chunks padre ya no existen.

Hay que construir un corpus de templates BinXML conocidas, a partir de los chunks que sí sobrevivieron en la misma imagen, de una biblioteca de templates comunes de Windows recopiladas de otros sistemas, o de ambas fuentes. Después, para cada record huérfano se recorre su cuerpo BinXML y cada referencia a una template se busca en el corpus. Cuando hay match, los valores inline del record se sustituyen en la template y el XML se renderiza como lo haría el parser normal.

La fidelidad es variable. Un record huérfano de un logon Security 4624 en un Windows Server 2019 es muy probable que encuentre una template coincidente en el corpus, porque esas templates son estables entre instalaciones. Un record de un provider poco común o de una build de SO inusual puede no encontrar match y quedarse decodificado a medias.

Es difícil porque BinXML está diseñado para parsearse *con su tabla de templates a mano*, no hacia atrás desde un record parcial. Hay que reimplementar lo suficiente de la máquina de estados BinXML para recorrer un record sin explotar en el primer token desconocido, hay que decidir cómo manejar las colisiones de hashes de templates, y hay que construir y mantener el corpus de templates.

El coste no está en el escaneo, que es una pasada extra, sino en el código y en la base de datos de templates.

---

## Qué implementa masstin hoy

| Nivel | Estado en masstin |
|-------|-------------------|
| Nivel 1, chunk carving | Implementado. Chunks completos de 64 KB recuperados, agrupados por provider y parseados por el pipeline normal de masstin hacia la timeline CSV unificada. |
| Nivel 2, detección de records huérfanos | Implementado (solo detección). Los records huérfanos se encuentran, se validan y se cuentan, y se reportan sus metadatos de cabecera. La reconstrucción completa del XML a partir del cuerpo BinXML no se hace. |
| Nivel 3, template matching | Trabajo futuro. El diseño está claro y el corpus podría arrancarse con la salida del Nivel 1 en la misma imagen (usar las tablas de templates de los chunks recuperados para decodificar los records huérfanos), pero no está en la release actual. |

Este orden tiene una razón: el Nivel 1 aporta la inmensa mayoría del valor por una fracción del coste de ingeniería. En las imágenes que hemos probado, el Nivel 1 por sí solo recupera decenas de miles de eventos completos. El recuento del Nivel 2 sirve como evidencia corroborativa ("había N eventos más de los que el Nivel 1 pudo recuperar"). El Nivel 3 es para cuando necesitas hasta el último byte, y en un incidente real rara vez es la diferencia entre atrapar al atacante y no atraparlo.

---

## Nivel 1 en masstin: de la firma a la timeline

El pipeline completo tiene nueve pasos:

1. Abre la imagen. Con E01, masstin usa el crate `ewf` para leer la vista lógica del disco (bytes descomprimidos). Con VMDK usa su propio reader, que maneja tanto `monolithicFlat` como `streamOptimized`. Con `dd`/`001` raw abre el fichero sin más.
2. Escanea en bloques de 4 MB. Cada bloque se lee a memoria en secuencia, sin seeks, así que los discos giratorios y los shares de red se mantienen a velocidad de read-ahead.
3. Busca `ElfChnk\x00`, el magic de 8 bytes, en alineación de 512 bytes dentro de cada bloque.
4. Valida el chunk. Cuando encuentra una firma, lee los 64 KB completos desde la coincidencia y se los pasa al crate `evtx`. Si el chunk parsea se conserva, y si falla se descarta sin avisar.
5. Saca el nombre del provider. Para eso parsea el primer record y lee su atributo `Provider Name="..."`, que decide en qué "fichero EVTX sintético" se escribirá el chunk.
6. Agrupa por provider. Todos los chunks con el mismo provider van al mismo bucket en memoria: los de Security-Auditing juntos, los de TerminalServices-LocalSessionManager juntos, y así con el resto.
7. Construye los ficheros EVTX sintéticos. Para cada bucket escribe un file header (magic `ElfFile\x00`, número de chunks, CRC32) seguido de los chunks de 64 KB concatenados. Sale un `.evtx` real y parseable, con el nombre del provider que contiene.
8. Valida los ficheros sintéticos. Cada uno se abre en un thread aislado y se recorre de principio a fin para detectar crashes, cuelgues y OOM antes de que llegue al pipeline principal. Este paso resultó ser imprescindible, y más abajo se explica por qué.
9. Los parsea por el pipeline normal de masstin. Los ficheros validados se pasan a `parse_events_ex` exactamente igual que si se hubieran extraído de un sistema de ficheros NTFS, con los mismos 37 Event IDs, la misma clasificación, las mismas columnas CSV y la misma carga a grafo.

La consecuencia es que, en la salida de masstin, los eventos carved no se distinguen de los eventos live. Aparecen en la misma timeline y en las mismas columnas, listos para `load-memgraph` o `load-neo4j` como cualquier otra fuente.

---

## Nivel 2 en masstin: escaneo de records huérfanos

En el mismo barrido en bloques de 4 MB, masstin busca también el magic de record `\x2a\x2a\x00\x00` en los bytes que *no* están dentro de un chunk recuperado por el Nivel 1. Cada candidato tiene que pasar cuatro comprobaciones:

- El campo de tamaño está entre 28 y 65024 bytes
- La copia del tamaño al final (en `size-4`) coincide con el tamaño de la cabecera
- El byte de preámbulo BinXML en offset 24 es `0x0F`
- El timestamp en offset 16 es un FILETIME en el rango 2000–2030

Los records que pasan las cuatro se cuentan y se reportan en el resumen final. Sus metadatos de cabecera (record ID, timestamp) quedan disponibles para la investigación. Su cuerpo BinXML todavía no se renderiza a XML, porque eso es el Nivel 3.

En las imágenes que probamos, el Nivel 2 suele encontrar varias veces más records huérfanos que chunks completos encuentra el Nivel 1. La mayoría son records cuyo chunk padre se ha sobrescrito en parte: los primeros kilobytes del chunk ya no están y las tablas de strings y de templates se han perdido, pero records sueltos de más adelante en el chunk siguen intactos. El Nivel 3 es lo que hace falta para convertir esos recuentos en eventos.

---

## Nivel 3: trabajo futuro

El template matching es el próximo hito del carving de masstin. El plan es este:

1. En la misma imagen, el Nivel 1 recupera chunks completos. Cada chunk que sobrevive aporta su tabla de templates a un corpus local.
2. Ampliar el corpus con una biblioteca ya construida de templates comunes de Windows (Security, SMB, TerminalServices, WinRM, etc.) recopiladas de instalaciones limpias conocidas, dado que esas templates son estables entre versiones de Windows.
3. Para cada record huérfano del Nivel 2, recorrer su cuerpo BinXML consultando el corpus. Cuando todas las templates que referencia el record tienen match, renderizar el XML completo.
4. Enviar el XML renderizado al pipeline normal de clasificación de eventos de masstin, de modo que los eventos del Nivel 3 acaben en la misma timeline que los del Nivel 1.

Es un trabajo más de diseño que de codificación. Las preguntas principales son con cuánta agresividad hacer match contra el corpus (igualdad estricta de hash o matching estructural), cómo reportar los records decodificados solo en parte y cómo versionar la biblioteca de templates. No está en la release actual, pero la arquitectura es compatible con ello.

---

## Endurecimiento contra bugs del parser upstream

Esta sección es para quien desarrolla. Cuenta los fallos que encontramos en la biblioteca que masstin usa para leer EVTX (el crate `evtx`; «upstream» es el proyecto original de esa biblioteca) y cómo masstin se protege de ellos. Para usar el carving puedes saltar a [Uso](#uso).

Esta parte nos sorprendió. El crate `evtx` (omerbenamram/evtx, el parser EVTX de facto en Rust) es excelente parseando logs bien formados de un sistema Windows vivo. Nunca se diseñó para lidiar con buffers corruptos arbitrarios de 64 KB que dicen ser chunks, que es exactamente lo que produce el carving.

Durante el desarrollo nos encontramos con tres clases distintas de bugs en el parser upstream, y más tarde con una cuarta (el Bug 4, más abajo):

### Bug 1: bucle infinito en BinXML malformado

Un chunk carved con una cabecera `ElfChnk\x00` aparentemente válida y un recuento de records razonable colgaba el parser indefinidamente cuando iterábamos sus records. No había crash ni panic, solo un bucle infinito silencioso, y contra un bucle `std::panic::catch_unwind` no sirve de nada.

### Bug 2: asignación de varios GB (≈14 GB) en una template corrupta

Un segundo chunk hacía que el parser leyera un campo de tamaño de una template BinXML corrupta e intentara asignar un `Vec` de ~14 GB. En una máquina con 64 GB de RAM eso seguía abortando el proceso completo con `memory allocation of 14136377380 bytes failed`. Un fallo de asignación en Rust es un abort y no un panic, así que `catch_unwind` tampoco podía recuperarlo.

### Bug 3: segunda asignación sin cota (≈2.3 GB)

Otro chunk, de otro provider, fallaba del mismo modo: un intento de asignación de 2.3 GB que abortaba el proceso.

Los tres bugs eran reproducibles, los disparaban datos reales recuperados del espacio no asignado y habrían dejado el carving de Nivel 1 inservible en la práctica. Los reportamos upstream con repros mínimos y adjuntamos los chunks que los provocaban ([issues #290, #291, #292](https://github.com/omerbenamram/evtx/issues/290)). Se cerraron como presumiblemente arreglados en evtx 0.11.2, y la imagen Desktop patológica que antes abortaba el proceso entero ahora se carvea limpiamente, con 35,477 eventos y cero rechazos en un build stable. Aun así, el fix no cubría todos los caminos de asignación de BinXML.

### Bug 4: una asignación de ~16 GB en `read_template_values_cursor` que 0.11.2 no cubre

Probando masstin contra una `ws01-wipe-novss.raw` recién limpiada (una workstation Windows de 50 GB cuya imagen se tomó después del cleanup del atacante), el carver produjo 108 ficheros EVTX sintéticos, y en uno de ellos el proceso entero se murió:

```
memory allocation of 17179868328 bytes failed
stack backtrace:
 0: std::alloc::rust_oom
 1: std::alloc::_::__rust_alloc_error_handler
 2: alloc::alloc::handle_alloc_error
 3: alloc::raw_vec::handle_error
 4: evtx::binxml::tokens::read_template_values_cursor
 5: evtx::binxml::ir::build_tree_from_binxml_bytes_direct_with_mode
...
 13: rayon::iter::...
```

17,179,868,328 bytes son ~16 GiB, la firma típica de un `u32` leído del stream y usado como capacidad sin cota superior. Es de la misma familia que los bugs 2 y 3, pero por otro camino de código: el header del chunk y los tamaños de record son válidos, y lo que es basura es el contador de values dentro de una template BinXML. evtx 0.11.2 acota los bucles top-level y los tamaños de record, pero no este `Vec::with_capacity` concreto dentro de `read_template_values_cursor`.

Lo más difícil es que esto es un `alloc_error` y no un panic. El allocator de Rust llama a `abort()` directamente (status de Windows `0xC0000409`). `std::panic::catch_unwind` no lo intercepta y el aislamiento por thread no ayuda, porque el abort mata el proceso entero. Además rayon lo amplifica: el crate paraleliza el decoding de chunks, así que el abort puede venir de un thread del pool de workers que el padre nunca ve.

### Cómo se defiende masstin

Encima del fix upstream, la escalera de defensas mantiene dos capas pensadas para los fallos del tipo `alloc_error`:

1. La validación de fase 2 se aísla en un subproceso. Cada EVTX sintético se valida en un proceso hijo dedicado, que masstin lanza sobre su mismo binario con `MASSTIN_VALIDATE_EVTX=<path>`. El hijo abre el fichero, itera todos los records y sale con exit 0 si todo fue bien. Si aborta por OOM, el padre ve un exit code distinto de cero, rechaza el fichero y sigue con los sintéticos que quedan. Es la única estrategia que sobrevive a un `abort()`, cosa que ninguna protección dentro del mismo proceso consigue.
2. Dentro del hijo hay un `catch_unwind` para cualquier panic ordinario del BinXML malformado, y del lado del padre un timeout de poll de 60 segundos para matar los cuelgues limpiamente.
3. Los peeks del escaneo de chunks se aíslan por thread. Al sacar el nombre del provider durante el escaneo inicial, `peek_chunk_provider` corre en un thread worker dedicado con un `recv_timeout` de 3 segundos. Si se cuelga, masstin imprime `[evtx hang] chunk at 0xOFFSET — skipping corrupt BinXML`, abandona el worker con `std::mem::forget` y sigue escaneando.
4. Queda `--skip-offsets` como vía de escape. En imágenes patológicas donde ni siquiera el thread aislado basta (una llamada de read dentro del descompresor E01 que no retorna), el analista puede pasar `--skip-offsets 0x6478b6000,0x7a0000000` para que masstin salte, en la siguiente ejecución, una ventana de 32 MB alrededor de cada offset indicado. Los offsets de los reads atascados se imprimen con una sugerencia lista para copiar y pegar.
5. En modo debug se conservan los ficheros rechazados. Con `--debug`, masstin copia cada EVTX sintético rechazado a `<output_dir>/masstin_rejected_evtx/` con un prefijo que indica el modo de fallo (`panic_oom__`, `hang__`, `open_fail__`). Sirve para el post-mortem, para reportar bugs upstream o para saber exactamente qué no pudiste usar.

Está verificado de extremo a extremo en el caso `ws01-wipe-novss.raw` de arriba. Un EVTX sintético (`Security.evtx`, reconstruido desde 108 chunks carved) abortó el hijo validador con `0xC0000409` y quedó en cuarentena como `panic_oom__Security.evtx`. Los 107 restantes parsearon limpiamente, y de ahí salieron 49 eventos de movimiento lateral recuperados de un disco en el que el atacante había borrado todo y limpiado los VSS.

---

## Uso

El carving es una opción de `parse`: se añade `--carve` y los eventos recuperados entran en la misma timeline que los vivos. Un evento carveado que ya está en los logs vivos se descarta, así que lo que se suma es solo lo recuperado, y la consola dice cuántos.

```bash
# La carpeta del caso entera, logs vivos y carving en una timeline
masstin -a parse -d /evidence/case/ --carve -o timeline.csv

# Imágenes concretas
masstin -a parse -f DC01.e01 -f SRV-FILE.vmdk --carve -o timeline.csv

# --carve-unalloc (solo el espacio no asignado) está previsto pero aún no hace nada:
# hoy --carve recorre siempre la imagen entera

# Saltar offsets problemáticos conocidos (para E01 patológicos)
masstin -a parse -f roto.e01 --carve --skip-offsets 0x6478b6000 -o timeline.csv

# Conservar los ficheros sintéticos rechazados para el post-mortem (útil para reportar bugs)
masstin -a parse -f imagen.e01 --carve --debug -o timeline.csv
```

La salida es el mismo CSV que escribe `parse`, y la columna `log_filename` indica el origen carved:

```
HRServer_Disk0.e01:carved:Security.evtx
```

[![Carving real sobre la imagen de un servidor del laboratorio (50 GB, casi ocho minutos de escaneo): 1.410 chunks encontrados y 13.755 eventos, de los que 13.753 ya estaban en los logs vivos. Solo 2 son nuevos. En un disco al que nadie le ha borrado nada, eso es lo normal.](/assets/images/terminal/carve.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/terminal/carve.webp)

<p class="video-cap">Carving real sobre la imagen de un servidor del laboratorio (50 GB, casi ocho minutos de escaneo): 1.410 chunks encontrados y 13.755 eventos, de los que 13.753 ya estaban en los logs vivos. Solo 2 son nuevos. En un disco al que nadie le ha borrado nada, eso es lo normal.</p>

---

## Resultados con las imágenes del DEFCON DFIR CTF 2018

Los números de abajo son de masstin v0.14.0 (evtx 0.11.2, build stable, sin feature flags) contra las imágenes del DEFCON DFIR CTF 2018.

### HRServer (E01 de 12.6 GB / ~50 GB lógicos)

| Métrica | Resultado |
|---------|-----------|
| Chunks encontrados (Nivel 1) | 1,104 |
| Records huérfanos (Nivel 2) | 7,895 |
| Ficheros EVTX sintéticos | 93 (agrupados por provider) |
| Ficheros sintéticos rechazados | 0 |
| Eventos de movimiento lateral recuperados | 37,288 |
| Tiempo de escaneo | 3m 54s |

Por Event ID, Security.evtx domina con 31,791 eventos (4625 failed logons, 4624/4634/4648/4776), SMBServer aporta 5,291 (551 fallos de auth, 1009 eventos de servidor), TerminalServices-LocalSessionManager 67 (21/22/24/25) y RdpCoreTS 139 (event 131). Es una timeline completa de movimiento lateral construida solo con bytes raw del disco, sin necesidad de NTFS ni de VSS.

### Desktop (E01 de 29.2 GB / ~50 GB lógicos)

| Métrica | Resultado |
|---------|-----------|
| Chunks encontrados (Nivel 1) | 2,376 |
| Records huérfanos (Nivel 2) | 24,911 |
| Ficheros EVTX sintéticos | 103 |
| Ficheros sintéticos rechazados | 0 |
| Eventos de movimiento lateral recuperados | 35,477 |
| Tiempo de escaneo | 5m 39s |

Esta es la imagen que sacó a la luz los tres bugs upstream durante el desarrollo del carving de masstin. Con evtx 0.8.0 y el antiguo workaround de `alloc_error_hook` se rechazaban dos ficheros sintéticos (los intentos de asignación de 14 GB y 2.3 GB descritos arriba) y salían ~34,916 eventos. Con evtx 0.11.2 el parser maneja esos chunks limpiamente: no se rechaza ningún fichero, los 103 EVTX sintéticos se parsean de extremo a extremo y se recuperan 561 eventos más, los de los chunks que el camino basado en el hook descartaba enteros. De ahí sale el total de 35,477 de la tabla.

---

## Rendimiento

La velocidad del carving depende solo de la I/O: es una única pasada secuencial, sin seeks y casi sin CPU.

| Almacenamiento | Velocidad | Tiempo para 100 GB |
|----------------|-----------|---------------------|
| NVMe local | ~3 GB/s | ~35 segundos |
| SSD SATA | ~500 MB/s | ~3.5 minutos |
| E01 en SSD | ~200-400 MB/s | ~5-8 minutos |
| E01 en HDD | ~100-150 MB/s | ~12-17 minutos |
| Share de red | ~50-100 MB/s | ~17-33 minutos |

La fase de validación añade unos pocos segundos por fichero sintético. Lo que más pesa en ella es el timeout de 15 segundos, que se agota cuando hay que rechazar un fichero.

---

## Comparación con otras herramientas de carving

| Herramienta | Lenguaje | Nivel 1 | Nivel 2 | Nivel 3 | Parseo de movimiento lateral |
|-------------|----------|---------|---------|---------|------------------------------|
| masstin `parse --carve` | Rust | Sí | Detección | Planificado | Sí, pipeline completo |
| EVTXtract (Ballenthin) | Python | Sí | Sí | Sí | No, genera XML raw |
| bulk_extractor-rec | C++ | Sí | Sí | No | No, genera ficheros raw |
| EvtxCarv | Python | Sí | Sí | Reensamblaje de fragmentos | No, genera ficheros raw |

Masstin es la única herramienta que hace carving de chunks EVTX y a continuación los parsea para movimiento lateral, de modo que sale una timeline lista para usar y para cargar en grafo. También es la única endurecida contra los bugs del propio parser upstream.

---

## Cuándo hacer carving

| Escenario | Usar |
|-----------|------|
| Análisis forense normal | `parse`: extrae de NTFS + VSS |
| Logs borrados, VSS intacto | `parse`: la recuperación VSS lo cubre |
| Logs borrados, VSS borrado, UAL intacto | `parse`: UAL proporciona 3 años de historial |
| Todo borrado | `parse --carve`: recupera del espacio no asignado |
| Recuperación máxima | `parse --carve`: las dos cosas en una ejecución, y un evento que está vivo y también carveado sale una sola vez |

---

## Más sobre esto

| Tema | Enlace |
|------|--------|
| Masstin: página principal | [masstin](/es/tools/masstin-lateral-movement-rust/) |
| Imágenes forenses y recuperación VSS | [Imágenes de disco y VSS](/es/tools/masstin-vss-recovery/) |
| MountPoints2 del registro | [MountPoints2](/es/artifacts/mountpoints2-lateral-movement/) |
| Formato CSV y clasificación de eventos | [Formato CSV](/es/tools/masstin-csv-format/) |
| Artefactos Security.evtx | [Security.evtx](/es/artifacts/security-evtx-lateral-movement/) |
