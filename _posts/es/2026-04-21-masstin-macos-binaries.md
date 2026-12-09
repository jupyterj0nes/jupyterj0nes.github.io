---
layout: post
title: "masstin en macOS: binarios nativos arm64 e Intel, sin dependencias runtime"
date: 2026-04-21 08:00:00 +0100
category: tools
section: masstin-read
order: 110
lang: es
ref: tool-masstin-macos
tags: [masstin, macos, arm64, apple-silicon, release, dfir, tools]
description: "Masstin ahora distribuye binarios nativos separados para Apple Silicon (arm64) e Intel macOS. Sin Homebrew, sin instalar libewf, sin fallback a Rosetta para M1/M2/M3. Cómo el build se mantiene zero-dep, la nota de Gatekeeper para la primera ejecución, y la verificación end-to-end contra los fixtures de test del crate evtx upstream sobre un runner macOS arm64 real."
comments: true
image: /assets/images/social/masstin.png
---

## Instalación: un binario y un `chmod +x`

Hasta ahora el asset `masstin-macos` de cada release era un único binario Intel `x86_64`. En un Mac con Apple Silicon (M1, M2, M3, M4) eso significaba traducción con Rosetta 2 en cada ejecución: funcionaba, pero un 20-30% más lento que nativo, y era un pequeño punto de fricción para quien le importara. El pipeline de release produce ahora dos binarios separados:

| Plataforma | Binario | Corre nativo en |
|------------|---------|-----------------|
| Apple Silicon (M1 / M2 / M3 / M4) | [`masstin-macos-arm64`](https://github.com/jupyterj0nes/masstin/releases/latest) | macOS arm64 |
| Mac Intel | [`masstin-macos-x86_64`](https://github.com/jupyterj0nes/masstin/releases/latest) | macOS x86_64 |

Los dos son standalone: los descargas, les das permiso de ejecución y los ejecutas. No hace falta Homebrew, ni `libewf`, ni `libesedb`.

Si no sabes qué Mac tienes, míralo en el menú Apple › «Acerca de este Mac». Si pone un chip Apple (M1, M2, M3, M4) es Apple Silicon; si pone un procesador Intel, es Intel. Desde la terminal, `uname -m` responde `arm64` o `x86_64`. Los comandos de abajo son para Apple Silicon: en un Mac Intel, cambia `arm64` por `x86_64` en el nombre del fichero.

```bash
# Apple Silicon
# cambia v1.4.4 por la última versión de la página de releases
curl -LO https://github.com/jupyterj0nes/masstin/releases/download/v1.4.4/masstin-v1.4.4-macos-arm64
chmod +x masstin-v1.4.4-macos-arm64
./masstin-v1.4.4-macos-arm64 -a parse -d /evidencia/logs -o timeline.csv
```

---

## Por qué el binario no tiene dependencias

Esta sección y la siguiente («El cambio en el CI») son para quien compila o mantiene software. Si solo quieres usar masstin en tu Mac, quédate con la conclusión: el binario no necesita que instales nada más. Puedes saltar a «La nota de Gatekeeper».

Masstin lee formatos forenses que tradicionalmente tienen backend C: E01 (EnCase/libewf), ESE (bases de datos UAL vía libesedb), NTFS, VMDK, ext4. La forma habitual en que una herramienta Rust consume esto es enlazar contra la librería C instalada en el sistema (`libewf.dylib`, `libesedb.dylib`) y esperar a que el usuario haga `brew install` primero. Ese modelo arruina el "descargar y ejecutar" en macOS porque cada máquina necesita un paso de setup.

El árbol de dependencias con el que masstin se distribuye evita eso en cada nodo:

| Dependencia | Cómo entra en el binario |
|---|---|
| `ewf` 0.2 | Rust puro, sin wrapper alrededor de `libewf`. Es un lector E01 en Rust escrito desde cero. |
| `libesedb-sys` 0.2.1 | Vendora el source C completo de `libesedb 20230824` dentro del crate y lo compila estáticamente vía `cc::Build` en su `build.rs`. En ningún punto se lee una `libesedb.dylib` del sistema. |
| `ntfs`, `ext4-view`, `vshadow` | Rust puro. |
| `vmdk` reader, `polars`, `tokio`, `evtx` | Rust puro. |
| `systemd-journal-reader` | Rust puro. Lee el formato binario `.journal` directamente, sin `libsystemd`. |

Las únicas dependencias dinámicas que el linker emite en macOS son tres bibliotecas del propio sistema, que están en cada instalación de macOS. Ejecutar `otool -L masstin-macos-arm64` lo confirma:

```
masstin-macos-arm64:
  /usr/lib/libSystem.B.dylib (compatibility version 1.0.0, current version 1351.0.0)
  /usr/lib/libc++.1.dylib (compatibility version 1.0.0, current version 1700.255.5)
  /usr/lib/libiconv.2.dylib (compatibility version 7.0.0, current version 7.0.0)
```

Las tres las garantiza el OS, así que el mismo binario vale en cualquier Mac con macOS 11+.

---

## El cambio en el CI

La matrix del workflow `release.yml` previamente compilaba solo `x86_64-apple-darwin` sobre el `macos-latest` que tocara. Desde octubre de 2024 `macos-latest` es ya arm64, así que el target Intel se estaba cross-compilando. Eso va bien para crates de Rust puro, pero es frágil para `libesedb-sys`, que tiene que invocar `cc::Build` con el target triple correcto y a veces no lo hacía.

La nueva matrix separa las dos arquitecturas en runners nativos:

```yaml
- target: x86_64-apple-darwin
  os: macos-13          # runner Intel real, sin cross-compile para libesedb-sys
  mac_arch: x86_64
- target: aarch64-apple-darwin
  os: macos-latest      # Apple Silicon nativo
  mac_arch: arm64
```

Cada tag push ahora produce cuatro assets de release: `windows.exe`, `linux`, `macos-arm64`, `macos-x86_64`.

---

## La nota de Gatekeeper "cannot verify"

Gatekeeper de macOS etiqueta los ficheros descargados desde un navegador con el atributo extendido `com.apple.quarantine`, y se niega a ejecutar binarios sin firmar en la primera ejecución. Firmar y notarizar una herramienta CLI en Rust cuesta $99/año de cuenta de Apple Developer, un gasto que no podemos justificar para una utilidad forense pequeña, así que el workaround está en el README: quitar el atributo una vez y ejecutar con normalidad.

```bash
chmod +x masstin-v1.4.4-macos-arm64
xattr -d com.apple.quarantine masstin-v1.4.4-macos-arm64
./masstin-v1.4.4-macos-arm64 --version
```

A quien use curl / wget esto no le afecta: el atributo de quarantine solo lo aplican Safari, la UI del Finder y AirDrop. Las descargas con `curl`, `wget` o `git clone` nunca se etiquetan, así que si tu equipo baja el binario desde un script, Gatekeeper no entra en juego.

---

## Verificación end-to-end sobre un runner macOS arm64 real

Otra sección para curiosos: cuenta cómo se comprobó el binario. Tres palabras para seguirla: un *runner* es una máquina que GitHub presta para compilar y probar, `tmate` da una terminal remota dentro de ella, y los *fixtures* son ficheros de ejemplo que un proyecto usa en sus pruebas.

La forma habitual de convencerte de que un binario funciona en una plataforma que no tienes es levantar un runner hosted y comprobarlo. Como GitHub Actions da minutos gratuitos de macOS a los repositorios públicos, sale barato. Monté un pequeño workflow manual-only (`mac-debug.yml`) que compila masstin y abre una shell accesible vía SSH con `mxschmitt/action-tmate@v3`. Luego metí los fixtures de test canónicos de `github.com/omerbenamram/evtx`, el repositorio del parser `evtx` sobre el que masstin está construido, y corrí masstin sobre ellos.

Input: 27 fixtures EVTX de `omerbenamram/evtx/samples/` (chunks intencionalmente dirty, caché de strings rota, post-security, big security, ficheros Security renombrados, RdpCoreTS, forwarded events).

Output sobre macOS arm64 (build nativo de `main`):

```
  [2/3] Processing artifacts...

  [+] Lateral movement events grouped by source (1 sources):

        => [FOLDER]  /private/tmp/evtx-upstream/samples  (14660 events total)
           - 2-system-Security-dirty.evtx (2985)
           - 2-vss_0-Microsoft-Windows-RemoteDesktopServices-RdpCoreTS%4Operational.evtx (126)
           - Archive-ForwardedEvents-test.evtx (618)
           - Security_short_selected.evtx (2)
           - Security_with_size_t.evtx (272)
           - post-Security.evtx (27)
           - security.evtx (675)
           - security_bad_string_cache.evtx (675)
           - security_big_sample.evtx (9280)

  [3/3] Generating output...
        2841 duplicate events removed (live + VSS overlap)

  Artifacts parsed: 9
  Events collected: 11819
  Completed in: 1.48s
```

Son 11.819 eventos extraídos en 1,48 segundos sobre un runner gratuito de GitHub, contra EVTX diseñados a propósito para estresar un parser. El esquema del CSV es el mismo que en los builds de Windows y Linux: un `timeline.csv` producido en macOS tiene las mismas columnas, en el mismo orden, que el producido en Windows o Linux.

Por simetría, relancé el mismo dataset con el binario de release v0.14.0 (Intel, corriendo bajo Rosetta sobre el mismo runner arm64):

| Binario | Eventos | Notas |
|---------|--------:|-------|
| v0.14.0 release (Intel + Rosetta) | 0 | Le afectó el bug del dispatcher por Provider.Name (ver [post separado](/es/tools/masstin-archived-evtx-provider-dispatch/)) |
| main en runner macos-13 (Intel nativo) | 11.819 | Igual en las versiones publicadas desde entonces |
| main en runner macos-latest (arm64 nativo) | 11.819 | Mismos números, nativo, 20-30% más rápido en wall clock |

El binario de release Intel también corrió bien bajo Rosetta 2, sin errores de dyld y sin fricción de Gatekeeper (porque vino de `curl`). No extrajo ningún evento, pero fue por un bug de dispatcher no relacionado que ya está arreglado en `main`. La compatibilidad con Rosetta para quien esté pasando de Intel a Apple Silicon queda confirmada, aunque el nuevo binario arm64 nativo se salta entera la capa de traducción.

---

## Para flujos MSP / consultoría

- En triage kits entra como drop-in: un binario por arch, sin instalador y sin pasos post-install. Se copia a `/usr/local/bin/` o se ejecuta en sitio.
- En pipelines CI sobre runners Apple Silicon (cada vez más el default en las build farms Mac) basta un `curl -LO` del binario arm64. No hace falta andamiaje de `brew update` ni toquetear `HOMEBREW_NO_AUTO_UPDATE`.
- En labs de análisis air-gapped, el binario no necesita nada de internet después de la descarga, porque todos los parsers forenses están enlazados estáticamente.
- Si tu organización requiere binarios notarizados (ejecución firmada), el camino de rebuild está documentado: forkea el repo, instala las Xcode command line tools, lanza `cargo build --release --target aarch64-apple-darwin` y haz el codesign tú mismo. El único input externo es `rustup`.

---

## macOS como evidencia

En aquel momento los parsers eran Windows y Linux. macOS como *objetivo de investigación* lo cubre hoy `parse`, que lee el Unified Log, como `.logarchive` o como export JSON de `log show`, para los logons por SSH y Screen Sharing. Este release era solo la paridad de plataforma para *ejecutar* masstin desde una workstation macOS.

---

## Documentación relacionada

| Tema | Enlace |
|------|--------|
| Página principal de masstin | [masstin](/es/tools/masstin-lateral-movement-rust/) |
| EVTX archivados / dispatch por Provider.Name | [EVTX archivados](/es/tools/masstin-archived-evtx-provider-dispatch/) |
| EVTX carving desde espacio no asignado | [EVTX carving](/es/tools/evtx-carving-unallocated/) |
| Formato CSV | [Formato CSV](/es/tools/masstin-csv-format/) |
