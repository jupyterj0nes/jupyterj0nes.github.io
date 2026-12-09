---
layout: post
title: "vshadow-rs: Parser VSS en Rust puro para imagenes forenses"
date: 2026-04-08 10:00:00 +0100
category: tools
section: common
order: 10
lang: es
ref: tool-vshadow
tags: [vshadow, vss, shadow-copy, forensics, dfir, rust, herramientas]
description: "Parser en Rust puro para snapshots de Volume Shadow Copy (VSS) de Windows. Identifica, genera timelines y recupera ficheros de stores VSS en imagenes forenses E01 y dd, multiplataforma."
comments: true
---

![vshadow-rs logo](/assets/images/vshadow-rs-logo.png){: style="display:block; margin: 0 auto 2rem; max-width: 100%; width: 400px;" loading="lazy"}

## El problema

Una Volume Shadow Copy (VSS) es una instantánea que Windows guarda de un volumen en un momento dado. Es lo que hay detrás de los puntos de restauración y de las «versiones anteriores» de un fichero. Cada instantánea se llama también *snapshot* o *store*.

Los atacantes borran los logs de eventos de Windows. Si en el disco hay Volume Shadow Copies, los logs antiguos siguen dentro de ellas, tal como estaban el día en que se hizo cada snapshot. Lo difícil es llegar hasta ellos con las herramientas que existen:

| Herramienta | Limitación |
|-------------|-----------|
| vshadowmount | Requiere FUSE, solo Linux |
| EVTXECmd --vss | Requiere la API COM de VSS de Windows, solo sistemas en vivo |
| Ambas | No pueden leer directamente de imágenes forenses E01 |

## Qué es vshadow-rs

Es una librería y una herramienta de línea de comandos, escritas en Rust puro, que leen el formato VSS directamente desde imágenes E01, raw/dd, imágenes de partición o volúmenes montados. No usa APIs de Windows ni tiene dependencias en C, y funciona en Windows, Linux y macOS.

El logo es [Ferris](https://rustacean.net/) (el cangrejo de Rust) con casco de minero. Es un guiño a los mineros del carbón de [León](https://es.wikipedia.org/wiki/Provincia_de_Le%C3%B3n), que excavaban capas de oscuridad para sacar a la superficie lo que estaba oculto.

- Repositorio: [github.com/jupyterj0nes/vshadow-rs](https://github.com/jupyterj0nes/vshadow-rs)
- Crate: [crates.io/crates/vshadow](https://crates.io/crates/vshadow)
- Licencia: AGPL-3.0

---

## Qué hace

| Función | Descripción |
|----------------|-------------|
| Inspeccionar stores VSS | Lista todos los snapshots con sus GUID, fechas de creación y tamaño del delta |
| Listar ficheros | Recorre los directorios NTFS de cualquier store VSS o del volumen activo |
| Detección de delta | Compara los snapshots VSS con el volumen activo para encontrar ficheros borrados y modificados |
| Timelines MACB | Genera timelines forenses del delta con la precisión completa de los timestamps NTFS |
| Extraer ficheros | Saca ficheros de los stores VSS a disco, por ejemplo logs de eventos borrados |
| Soporte E01 | Lee directamente imágenes Expert Witness Format, sin ewfmount |
| Volúmenes montados | Lee directamente desde letras de unidad (`C:`), dispositivos de bloque (`/dev/sda2`) o puntos de montaje (`/mnt/evidence`), sin tener que crear antes una imagen |
| Detección automática de particiones | Encuentra las particiones NTFS por su cuenta, vía GPT y MBR |
| Multiplataforma | Windows, Linux y macOS, con un binario único y sin dependencias |
| Librería y CLI | Se usa como crate de Rust o como herramienta de línea de comandos |

---

## Instalar

### Descargar el binario precompilado (recomendado)

> No necesitas tener Rust: descargas el binario y lo ejecutas.

| Plataforma | Descarga |
|------------|----------|
| Windows | [`vshadow-rs-windows.exe`](https://github.com/jupyterj0nes/vshadow-rs/releases/latest) |
| Linux | [`vshadow-rs-linux`](https://github.com/jupyterj0nes/vshadow-rs/releases/latest) |
| macOS | [`vshadow-rs-macos`](https://github.com/jupyterj0nes/vshadow-rs/releases/latest) |

Entra en [Releases](https://github.com/jupyterj0nes/vshadow-rs/releases) y descarga el binario de tu plataforma.

### Compilar desde el código fuente (alternativa)

```bash
cargo install vshadow
```

`cargo install` descarga el crate publicado en crates.io y lo compila en tu máquina, así que necesitas tener Rust instalado. El crate se llama `vshadow`; el programa que instala se llama `vshadow-rs`.

---

## Uso desde la línea de comandos

Todos los comandos aceptan imágenes forenses (E01, dd/raw) y también volúmenes montados o discos: letras de unidad en Windows, dispositivos `/dev/` o puntos de montaje en Linux y macOS.

### Inspeccionar: encontrar stores VSS

```bash
# Desde imagen forense
vshadow-rs info -f evidence.E01

# Desde volumen montado (Windows — requiere Administrador)
vshadow-rs info -f C:

# Desde dispositivo de bloque (Linux — requiere root)
sudo vshadow-rs info -f /dev/sda2
sudo vshadow-rs info -f /mnt/evidence
```

<img src="/assets/images/vshadow-rs-volume.png" alt="vshadow-rs leyendo desde volumen montado C:" width="700" loading="lazy">

### Listar: navegar ficheros en un store VSS o volumen activo

```bash
# Volumen activo
vshadow-rs list -f evidence.E01 --live -p "Windows/System32/winevt/Logs"

# Store VSS 0
vshadow-rs list -f evidence.E01 -s 0 -p "Windows/System32/winevt/Logs"
```

`-s` es el índice del store VSS, empezando en 0. Ejecuta antes `info` para ver qué stores hay. `-s 0` es el primero.

### List-delta: encontrar qué cambió entre VSS y el volumen activo

Este comando compara el filesystem del snapshot con el del volumen activo y enseña solo los ficheros que se borraron o se modificaron.

```bash
# Mostrar delta de todos los stores VSS
vshadow-rs list-delta -f evidence.E01

# Enfocarse solo en los logs de eventos
vshadow-rs list-delta -f evidence.E01 -p "Windows/System32/winevt/Logs"

# Exportar delta a CSV
vshadow-rs list-delta -f evidence.E01 -o delta.csv
```

<img src="/assets/images/vshadow-rs-list-delta.png" alt="vshadow-rs list-delta output" width="700" loading="lazy">

Para cada fichero modificado, la salida pone su tamaño en el volumen activo al lado del que tiene en el store VSS, así que un log que ha sido borrado se ve enseguida.

### Extraer: recuperar ficheros de stores VSS

```bash
vshadow-rs extract -f evidence.E01 -s 0 -p "Windows/System32/winevt/Logs" -o ./recuperados/
```

### Timeline: generar timeline MACB del delta VSS

Genera un CSV con la timeline MACB (Modified, Accessed, Changed, Born) completa del delta, es decir, solo de los ficheros que existen en el VSS pero no en el volumen activo, o que cambiaron.

NTFS guarda dos juegos de cuatro fechas por fichero: el de `$STANDARD_INFORMATION` (SI), que es el que muestra Windows, y el de `$FILE_NAME` (FN). De ahí las 8 filas del formato expandido. En el formato MACB cada fichero ocupa una fila, marcada con las letras M, A, C y B: las iniciales de las cuatro fechas (Modified, Accessed, Changed, Born).

```bash
# Formato expandido: 8 filas por fichero (timestamps SI + FN)
vshadow-rs timeline -f evidence.E01 -o timeline.csv

# Formato MACB: 1 fila por fichero con flags MACB
vshadow-rs timeline -f evidence.E01 --format macb -o timeline.csv

# Incluir volumen activo en la timeline
vshadow-rs timeline -f evidence.E01 --include-live -o timeline.csv
```

### Flujo de trabajo forense típico

```bash
# 1. Comprobar si hay stores VSS
vshadow-rs info -f suspect.E01

# 2. Encontrar que cambio entre VSS y el volumen activo
vshadow-rs list-delta -f suspect.E01 -p "Windows/System32/winevt/Logs"

# 3. Extraer los logs previos al borrado desde VSS
vshadow-rs extract -f suspect.E01 -s 0 -p "Windows/System32/winevt/Logs" -o ./recuperados/

# 4. Generar timeline de ficheros borrados/modificados
vshadow-rs timeline -f suspect.E01 -o timeline.csv

# 5. Parsear los logs recuperados con masstin
masstin -a parse -d ./recuperados/ -o lateral.csv
```

---

## Lo que aporta vshadow-rs

1. `list-delta` compara los snapshots VSS con el volumen activo y muestra exactamente qué cambió, cosa que no hace ninguna otra herramienta. Es la forma más rápida de encontrar logs borrados, ficheros eliminados y evidencia manipulada.

2. `timeline` genera timelines MACB forenses del delta: solo los cambios relevantes, no el filesystem completo.

3. Lee las imágenes E01 directamente, sin montarlas, convertirlas ni extraer nada antes.

4. Lee volúmenes montados y discos en vivo. Le das una letra de unidad (`C:`, `D:`), un dispositivo de bloque (`/dev/sda2`) o un punto de montaje (`/mnt/evidence`) y lee el volumen raw directamente. Como no hay que crear antes una imagen, viene bien en un triage o cuando trabajas con un bloqueador de escritura.

5. Es Rust puro y multiplataforma. No necesita FUSE, APIs de Windows ni bibliotecas en C, y funciona en cualquier sistema operativo.

6. Sirve como librería y como CLI: puedes usar el crate `vshadow` en tus propias herramientas en Rust, o el binario `vshadow-rs` desde la línea de comandos.

---

## Comparación con herramientas existentes

| Funcionalidad | libvshadow (C) | vshadowmount | vshadowinfo | vshadow-rs |
|---------------|:---:|:---:|:---:|:---:|
| Lenguaje | C | C (libvshadow) | C (libvshadow) | Rust |
| Listar stores VSS | Sí | No | Sí | Sí |
| Mostrar GUIDs, fechas | Sí | No | Sí | Sí |
| Mostrar tamaño del delta | No | No | No | Sí |
| Montar como filesystem FUSE | No | Sí | No | No |
| Listar ficheros en store VSS | No | Vía mount | No | Sí |
| Extraer ficheros de VSS | No | Vía mount | No | Sí |
| Comparar VSS vs live (delta) | No | No | No | Sí |
| Timeline MACB del delta | No | No | No | Sí |
| Listar ficheros en volumen activo | No | No | No | Sí |
| Leer E01 directamente | No | No | No | Sí |
| Leer volúmenes montados / discos en vivo | No | No | No | Sí |
| Detectar particiones GPT/MBR | No | No | No | Sí |
| Sin dependencias en C | No | No | No | Sí |
| Sin FUSE | Sí | No | Sí | Sí |
| Multiplataforma | Linux/Mac | Solo Linux | Linux/Mac/Win | Win/Linux/Mac |

> libvshadow es la biblioteca de referencia en C de Joachim Metz, y vshadowmount y vshadowinfo son sus herramientas de línea de comandos. vshadow-rs es una implementación independiente en Rust que no utiliza libvshadow.

---

## Cómo funciona VSS

Esta sección y la siguiente («Uso como biblioteca») son para quien quiera conocer el formato por dentro o programar con la librería. Si solo vas a usar la herramienta, puedes saltar a «Integración con masstin».

Volume Shadow Copy utiliza un mecanismo de copy-on-write a nivel de bloques (16 KiB):

1. Al crear un snapshot, el catálogo registra sus metadatos (GUID, timestamp).
2. Cuando un bloque va a ser sobrescrito, los datos antiguos se copian primero a un área de almacenamiento.
3. Para reconstruir el snapshot se lee del store en los bloques que cambiaron y del volumen activo en los que no.

vshadow-rs parsea las estructuras en disco: la cabecera en `0x1E00`, el catálogo (una lista enlazada de bloques de 16 KiB) y los descriptores de bloques (entradas de 32 bytes que mapean offsets originales a datos almacenados).

---

## Uso como biblioteca

```rust
use vshadow::VssVolume;

let mut reader = /* cualquier fuente Read+Seek */;
let vss = VssVolume::new(&mut reader)?;

for i in 0..vss.store_count() {
    let mut store = vss.store_reader(&mut reader, i)?;
    // store implementa Read + Seek — pasar al crate ntfs
}
```

---

## Integración con masstin

[Masstin](/es/tools/masstin-lateral-movement-rust/) usa vshadow-rs para procesar imágenes forenses con un solo comando:

```bash
masstin -a parse -f evidence.E01 -o timeline.csv
```

Ese comando extrae los EVTX del volumen activo y de todos los snapshots VSS, y genera una única timeline de movimiento lateral en la que están también los eventos que el atacante borró.

---

## Trabajo futuro

- Leer VSS directamente desde imágenes de disco de máquinas virtuales (VMDK, VHD, VHDX). Esto se refiere a la herramienta `vshadow-rs`: masstin ya abre imágenes VMDK, VHD y VHDX y recupera sus shadow copies.
- Comparar varios snapshots VSS entre sí (delta multi-store) para construir un historial completo de cambios.
- Detectar y recuperar ficheros eliminados entre snapshots analizando la MFT.
- Integrarse con Plaso/log2timeline, exportando las timelines en formatos compatibles con las toolchains DFIR existentes.
- Leer imágenes forenses AFF4.
