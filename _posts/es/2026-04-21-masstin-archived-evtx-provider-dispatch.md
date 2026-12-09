---
layout: post
title: "EVTX archivados: por qué tu timeline de masstin estaba vacía y cómo el dispatch por Provider.Name lo arregla"
date: 2026-04-21 07:00:00 +0100
category: tools
section: masstin-read
order: 50
lang: es
ref: tool-masstin-archived-evtx
tags: [masstin, evtx, provider, archivados, dfir, parse, tools]
description: "Windows rota los Security.evtx llenos en archivos Security-YYYY-MM-DD-HH-MM-SS.evtx. Los EVTX renombrados, extraídos por operador o generados por herramientas de terceros rompían silenciosamente el dispatcher por nombre de fichero de masstin. Aquí se cuenta cómo masstin despacha ahora por Provider.Name leído del XML y acepta cualquier EVTX con un provider conocido, verificado end-to-end contra los propios fixtures de test del crate evtx upstream."
comments: true
image: /assets/images/social/masstin.png
---

## El fallo silencioso

Un compañero me señaló `D:\evidence\archive\`, donde había dos ficheros zip:

```
Security-2026-04-17-02-09-25.zip
Security-2026-04-17-02-47-33.zip
```

Los dos de ~80 KB, cada uno con un único EVTX del mismo nombre dentro. Es Windows haciendo lo suyo: cuando el Security event log se llena y el canal está configurado para *"Archive the log when full, do not overwrite events"*, Windows rota el `Security.evtx` activo a `C:\Windows\System32\winevt\Logs\Archive\Security-<YYYY-MM-DD-HH-MM-SS>.evtx` y abre uno nuevo. En cualquier DC ocupado, servidor Exchange o terminal farm vas a encontrar docenas de estos, y son la diferencia entre una ventana forense de 2 horas y dos meses de historial.

Apuntas masstin:

```bash
masstin -a parse -d D:/evidence/archive/ -o timeline.csv
```

Salida:

```
  [1/3] Searching for artifacts...
        2 EVTX artifacts found inside 2 of 2 compressed archives
        => 2 EVTX artifacts found total

  [2/3] Processing artifacts...

  [3/3] Generating output...

  ──────────────────────────────────────────────────
  Artifacts parsed: 0
  Skipped: 2 (no relevant events found in file)
  Events collected: 0
```

Cero eventos, sin ningún warning sobre ficheros corruptos y sin exit code de error: un descarte silencioso con la frase poco útil *"no relevant events found in file"*.

El bug llevaba un tiempo ahí y lo pillé en un caso real. Lo que sigue cuenta por qué pasaba y el fix de una línea que rescató la timeline.

---

## A dónde fueron los eventos

El parser EVTX de masstin hacía dos cosas sobre cada fichero que encontraba:

1. El walker recorre cada directorio, abre cada `.zip` y lista cada `.evtx` que hay dentro. Funciona igual con ZIPs anidados (triage packages, output de collectors, lo que sea). Esta parte estaba bien: la línea `2 EVTX artifacts found` es el walker reportando éxito.
2. El dispatcher mira el nombre del fichero y lo enruta al parser correcto por match exacto de string.

En llano: masstin decidía cómo leer cada EVTX por el nombre del fichero. Si el nombre no era exactamente uno de los que conocía, lo descartaba sin avisar.

El dispatcher era así (no hace falta saber Rust: cada línea dice «si el fichero se llama así, léelo con este parser»):

```rust
match file_name.as_str() {
    "Security.evtx" => parse_security_log(...),
    "Microsoft-Windows-SMBServer%4Security.evtx" => parse_smb_server(...),
    "Microsoft-Windows-SmbClient%4Security.evtx" => parse_smb_client(...),
    "Microsoft-Windows-TerminalServices-RDPClient%4Operational.evtx" => parse_rdp_client(...),
    // ... ~10 nombres canónicos más ...
    _ => Vec::new(),    // ← todo lo demás descartado silenciosamente
}
```

`Security-2026-04-17-02-09-25.evtx` no es `Security.evtx`. El match cae al brazo `_`, devuelve un vector vacío, el fichero queda marcado como *"no relevant events found"* y se salta. Pasa lo mismo con cualquier EVTX que un operador haya renombrado por la razón que sea: copias con timestamp, `hostname_Security.evtx`, `Security_DC01_2025-01-15.evtx`, extractos de herramientas de terceros que añaden un prefijo o un sufijo.

Los tests internos de masstin usaban nombres canónicos, así que nada pillaba esto. La primera vez que lo noté fue en el caso de arriba, un incidente real en producción donde había habido una rotación unas horas antes de la captura de memoria y el único registro del 4624 inicial del atacante estaba dentro de uno de esos ficheros de archivo.

---

## El fix: dispatch por Provider.Name en lugar de por nombre de fichero

Un EVTX trae dentro más información que su nombre. Cada record de un EVTX lleva un bloque XML `System` completo con metadatos del provider:

```xml
<System>
  <Provider Name="Microsoft-Windows-Security-Auditing" Guid="..."/>
  <EventID>4624</EventID>
  <Computer>DC01.example.corp</Computer>
  ...
</System>
```

El campo `Provider.Name` es canónico e inmutable: Microsoft lo genera a partir del manifest del propio canal. Un `Security-2026-04-17-02-09-25.evtx` archivado por la política de retención sigue llevando `Microsoft-Windows-Security-Auditing` dentro. Un operador que renombre el fichero a `Cliente-ABC_Security.evtx` no puede cambiarlo. Y si lo extrae Velociraptor, KAPE o un script de triage forense, el provider sigue siendo el mismo.

En llano: ahora masstin abre el fichero, mira qué provider escribió sus eventos y elige el parser por eso, se llame como se llame el fichero.

Así que el dispatcher deja de mirar el nombre de fichero. Lee el segundo record, extrae `Provider.Name` y enruta:

```rust
match provider.as_str() {
    "Microsoft-Windows-Security-Auditing"      => parse_security_log(...),
    "Microsoft-Windows-SMBServer"              => parse_smb_server(...),
    "Microsoft-Windows-SMBClient"              => parse_smb_client(...),
    "Microsoft-Windows-TerminalServices-ClientActiveXCore" => parse_rdp_client(...),
    "Microsoft-Windows-RemoteDesktopServices-RdpCoreTS"    => parse_rdpkore(...),
    "Microsoft-Windows-WinRM"                  => parse_winrm(...),
    "Microsoft-Windows-WMI-Activity"           => parse_wmi(...),
    // ...
    _ => Vec::new(),    // provider genuinamente desconocido, no tenemos parser
}
```

Un apunte de historia interna, que puedes saltarte: el arreglo ya estaba escrito, pero solo se usaba en un modo. La función `parse_unknown()` existía en el código desde hace un tiempo, detrás de un atómico `MASSIVE_MODE`, para que solo la usara el modo que recorre una carpeta de evidencia entera. El razonamiento era precaución: mantener el camino normal de los EVTX estricto y predecible, dejar el fallback agresivo detrás del flag *"off-the-leash"*. En la práctica eso significaba que una carpeta de EVTX perdía en silencio sus logs archivados, mientras que los mismos ficheros dentro de una carpeta de evidencia completa sí se recogían. Era una distinción que ningún usuario podía razonablemente adivinar sin leer el código fuente.

El mismo caso, relanzado ahora con el comando sin cambios:

```bash
masstin -a parse -d D:/evidence/archive/ -o timeline.csv
```

```
  [1/3] Searching for artifacts...
        2 EVTX artifacts found inside 2 of 2 compressed archives
        => 2 EVTX artifacts found total

  [2/3] Processing artifacts...

  [+] Lateral movement events grouped by source (2 sources):
        => [ARCHIVE]  archive/Security-2026-04-17-02-09-25.zip  (76 events total)
        => [ARCHIVE]  archive/Security-2026-04-17-02-47-33.zip  (169 events total)

  [3/3] Generating output...
  Artifacts parsed: 2
  Events collected: 245
```

Con los mismos bytes en disco y el mismo comando salen 245 eventos recuperados en vez de 0.

[![La comprobación en el laboratorio: un Security.evtx renombrado como lo deja el archivado automático de Windows (Archive-Security-fecha.evtx) se lee igual que el original, con sus 1.255 eventos.](/assets/images/terminal/arch.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/terminal/arch.webp)

<p class="video-cap">La comprobación en el laboratorio: un Security.evtx renombrado como lo deja el archivado automático de Windows (Archive-Security-fecha.evtx) se lee igual que el original, con sus 1.255 eventos.</p>

---

## Prueba contra los fixtures de upstream

Tres palabras antes de seguir: un *crate* es una biblioteca de Rust, *upstream* es el proyecto original de esa biblioteca, y los *fixtures* son los ficheros de ejemplo que un proyecto usa en sus pruebas.

La mejor validación para un parser es correrlo contra los fixtures de test que usan los propios autores del parser subyacente. Masstin depende del crate `evtx` de [omerbenamram](https://github.com/omerbenamram/evtx), y ese crate incluye un directorio `samples/` con ficheros EVTX reales e intencionalmente malformados para su propio test suite. Muchos tienen nombres no canónicos: `security_big_sample.evtx`, `2-system-Security-dirty.evtx`, `post-Security.evtx`, `Security_short_selected.evtx`, `Security_with_size_t.evtx`, `security_bad_string_cache.evtx`, etc. Es la clase de nombres que el dispatcher antiguo descartaba.

Hice un test rápido con el binario de release público `masstin-v0.14.0-macos` (pre-fix) y con un build de `main` después del fix, los dos apuntando al mismo directorio de samples de `omerbenamram/evtx`:

| Build | Artifacts parsed | Events collected | CSV size |
|-------|-----------------:|-----------------:|---------:|
| v0.14.0 release (filename-strict) | 0 | 0 | 180 B (solo cabecera) |
| main después del fix (Provider.Name) | 9 | 11,819 | 2.3 MB |

El binario de release descarta en silencio todos esos fixtures. El binario nuevo parsea nueve, los que tienen providers que masstin conoce. Los otros dieciocho son logs que no son de movimiento lateral (CAPI2, HelloForBusiness, Shell-Core, etc.), y con ellos el dispatcher devuelve un vec vacío, que es lo correcto.

Fíjate en los fixtures dirty/broken: `2-system-Security-dirty.evtx` (corrupción de chunk intencional), `security_bad_string_cache.evtx` (caché de strings roto intencional) y `sample-with-irregular-bool-values.evtx` (codificación de bool inválida intencional). El dispatcher por Provider.Name extrae eventos de ellos sin problemas, porque el mismo hardening que protege al carving de chunks malformados protege también este camino.

---

## Qué se parsea y qué no

El dispatcher ahora acepta cualquier EVTX cuyo `Provider.Name` coincida con uno de los canales que masstin conoce:

| Provider.Name | Parser | Canal / fichero típico |
|---------------|--------|------------------------|
| `Microsoft-Windows-Security-Auditing` | `parse_security_log` | `Security.evtx`, `Security-<ts>.evtx` (archivado) |
| `Microsoft-Windows-SMBServer` | `parse_smb_server` | `Microsoft-Windows-SMBServer%4Security.evtx` |
| `Microsoft-Windows-SMBClient` | `parse_smb_client` | `Microsoft-Windows-SmbClient%4Security.evtx` |
| `Microsoft-Windows-TerminalServices-ClientActiveXCore` | `parse_rdp_client` | `...TerminalServices-RDPClient%4Operational.evtx` |
| `Microsoft-Windows-TerminalServices-RemoteConnectionManager` | `parse_rdp_connmanager` | `...RemoteConnectionManager%4Operational.evtx` |
| `Microsoft-Windows-TerminalServices-LocalSessionManager` | `parse_rdp_localsession` | `...LocalSessionManager%4Operational.evtx` |
| `Microsoft-Windows-RemoteDesktopServices-RdpCoreTS` | `parse_rdpkore` | `...RdpCoreTS%4Operational.evtx` |
| `Microsoft-Windows-WinRM` | `parse_winrm` | `Microsoft-Windows-WinRM%4Operational.evtx` |
| `Microsoft-Windows-WMI-Activity` | `parse_wmi` | `Microsoft-Windows-WMI-Activity%4Operational.evtx` |

Los EVTX cuyo provider no sea ninguno de los anteriores (`Application.evtx`, `System.evtx`, Sysmon, cualquier canal ETW de tercero) siguen devolviendo un vec vacío. Quedan fuera del scope de un tracker de movimiento lateral, y sus providers no coinciden con ninguno de la tabla.

En la práctica queda así:

| Tipo de fichero | Qué pasa |
|---|---|
| Logs archivados (`Security-<YYYY-MM-DD-HH-MM-SS>.evtx` en `winevt/Logs/Archive/`) | Se parsean correctamente |
| Copias renombradas por el operador (`Security_DC01_2025-01-15.evtx`, `Cliente-ABC_Security.evtx`) | Se parsean correctamente |
| Output de extracción de terceros (dumps re-zippeados de Velociraptor, layouts por máquina de KAPE `hostname_Security.evtx`, collectors de triage custom) | Se parsean correctamente |
| Sysmon y otros providers no-LM | Se siguen saltando (no es trabajo de masstin) |

---

## Cuándo preocuparse por el trabajo extra

El fallback es barato: lee el segundo record de cada fichero de nombre desconocido para saber el provider y luego enruta. Si el provider tampoco se conoce, el fichero se salta de inmediato, sin parsear el resto de records. En un árbol masivo de directorios lleno de EVTX no relacionados (un Application.evtx por máquina, por ejemplo), el overhead es de microsegundos por fichero.

Si quieres el comportamiento estricto antiguo, por velocidad en un árbol enorme donde ya sabes que los ficheros canónicos están en un sitio concreto, apunta `-d` directo a `winevt/Logs`. El walker solo abre ficheros con extensión `.evtx` o `.zip` de todos modos, así que con un path dirigido todo el pipeline es proporcional al tamaño del objetivo.

```bash
# Scope solo a la carpeta canónica, equivalente al comportamiento estricto antiguo
masstin -a parse -d /evidencia/C/Windows/System32/winevt/Logs -o timeline.csv

# Incluir también los logs archivados
masstin -a parse -d /evidencia/C/Windows/System32/winevt/Logs \
                          -d /evidencia/C/Windows/System32/winevt/Logs/Archive \
                          -o timeline.csv
```

---

## Dónde está el fix y cómo saber si te afectó

1. Si alguna vez apuntaste masstin a un archivo de logs rotados, a un extract de KAPE por hostname o a un dump de collector offline de Velociraptor y viste `Events collected: 0`, lo que viste fue este bug: la timeline no estaba vacía.
2. El fix está en `main` (commit [`9419c95`](https://github.com/jupyterj0nes/masstin/commit/9419c95)) y en todas las versiones desde la 1.0.0. El commit es de una línea: quita el gate `MASSIVE_MODE` y llama a `parse_unknown` incondicionalmente.
3. Toda la evidencia pasa por el mismo dispatch EVTX: `masstin -a parse` lee ficheros, carpetas con zips recursivos, imágenes forenses de disco (`winevt/Logs` del NTFS + VSS) y paquetes de triage de una pasada.
4. El test canónico para la robustez de cualquier parser EVTX es una corrida contra `github.com/omerbenamram/evtx/samples/`, y vale la pena tenerlo a mano.

Si estás investigando un caso ahora mismo y te pareció que masstin no veía nada, relánzalo con una versión 1.0.0 o posterior (`masstin --version` te dice cuál tienes). Los bytes en disco son los mismos, pero la timeline probablemente no lo sea.

---

## Documentación relacionada

| Tema | Enlace |
|------|--------|
| Página principal de masstin | [masstin](/es/tools/masstin-lateral-movement-rust/) |
| EVTX carving desde espacio no asignado | [EVTX carving](/es/tools/evtx-carving-unallocated/) |
| Formato CSV y clasificación de eventos | [Formato CSV](/es/tools/masstin-csv-format/) |
| Artefactos Security.evtx | [Security.evtx](/es/artifacts/security-evtx-lateral-movement/) |
| Triage detection | [triage detection](/es/tools/masstin-triage-detection/) |
