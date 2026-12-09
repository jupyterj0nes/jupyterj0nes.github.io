---
layout: post
title: "AD DFIR Lab, Parte 9. Recolectando la Evidencia: Pipeline de Imagen Forense"
date: 2026-04-15 02:00:00 +0100
category: laboratorio
redirect_from:
  - /es/cases/ad-dfir-lab-part9-forensic-imaging/
lang: es
ref: case-ad-dfir-lab-part9
tags: [dfir, lab, forensics, zfs, zstd, masstin, proxmox]
description: "Imagen forense de las 7 VMs del lab sin apagar nada: clones ZFS de snapshots, dd + zstd en stream por SSH sin usar disco adicional en el host Proxmox, y un benchmark de 52 minutos y 42 GB en el que el cuello de botella resulta ser la red y no la CPU."
comments: true
---

*Esta es la Parte 9 de la serie [AD DFIR Lab]({% post_url es/2026-04-12-ad-dfir-lab-intro %}). La Parte 8 dejó un snapshot `noisy-ad-current` con 2 años de narrativa realista. La Parte 9 saca ese snapshot como imagen forense, intacta y lista para analizar.*

## Del snapshot en Proxmox a una imagen que se pueda analizar

Al terminar la Parte 8, el lab tenía en cada VM un snapshot ZFS llamado `noisy-ad-current` con ~21k markers de actividad persona-driven, ~1.3 millones de eventos EVTX backdated en 2 años, ficheros Prefetch y timestamps NTFS: un dataset sintético completo.

Pero un snapshot que vive dentro de Proxmox no es una imagen forense. Es un block device vivo gestionado por ZFS. Para analizarlo con herramientas como masstin, chainsaw, Plaso, Volatility, FTK Imager o Autopsy necesitas el contenido del disco como fichero (una imagen raw, un E01, un VMDK), algo que tu laptop forense pueda leer.

La Parte 9 cuenta cómo sacar el estado del disco de cada VM desde el host Proxmox de Hetzner hasta tu máquina local de análisis, como imagen forense y con las tres restricciones habituales:

1. Consistencia: la imagen debe representar un único estado punto-en-el-tiempo, no una mezcla emborronada.
2. Sin downtime: el lab debe seguir corriendo, y la imagen no puede obligar a apagar VMs.
3. Presupuesto de disco ajustado: el host Proxmox tiene espacio limitado y no puedes permitirte volcar 320 GB en local antes de transferirlos.

La solución que cumple las tres cabe en un comando. Primero explico cada pieza y después enseño un benchmark de la imagen de las 7 VMs.

## El enfoque que suelen enseñar los tutoriales DFIR

La imagen forense clásica de un host Windows que está corriendo se hace más o menos así:

```bash
# Apagar la VM limpiamente
qm shutdown 106
# Esperar a que pare
# ...y ahora dd sobre el block device
dd if=/dev/vm-106-disk bs=16M of=/tmp/vm-106.raw
# Copiar a la máquina de análisis
scp /tmp/vm-106.raw yo@laptop:/mnt/casos/
```

En este lab, cada uno de los tres pasos trae un problema.

El primero es el downtime forzado. Apagar cada VM para adquirir su imagen significa que el lab se cae. Si intentas simular un ejercicio de incident response, o capturar el estado mientras algo está corriendo, ya no sirve.

El segundo es el staging intermedio. `dd if=... of=/tmp/...` escribe primero la imagen raw completa en el disco local de Proxmox. Para un zvol Windows de 50 GB son 50 GB de storage temporal, y con las 7 VMs hacen falta 320 GB de scratch space en el host. La partición root de Proxmox de este lab tiene ~13 GB libres: se llenaría al instante y el host quedaría bloqueado.

El tercero es la transferencia. Sin comprimir, mover 320 GB por el cable a ~13 MB/s (el ancho de banda sostenido que medí) tarda 6.8 horas, demasiado para un workflow que quieres correr antes de cada sesión de ataque.

## El enfoque que usa el lab: snapshots ZFS, clones y compresión en stream

El trabajo pesado lo hacen dos primitivas de ZFS. Antes, dos términos. Un **zvol** es un volumen de ZFS que se presenta como un dispositivo de bloques, es decir, como un disco, y el disco de cada VM es un zvol. **Copy-on-write** significa que ZFS no sobrescribe bloques: al modificar uno escribe una copia nueva, y por eso un snapshot o un clone comparten con el original todo lo que no ha cambiado.

La primera primitiva son los snapshots, que son vistas read-only punto-en-el-tiempo de un zvol. Esto ya existe desde la Fase 10: `noisy-ad-current` es un snapshot del disco de cada VM capturado en un momento concreto. La VM sigue escribiendo en su estado live después del snapshot, pero el snapshot está congelado y es inmutable. Esa es la "consistencia" que pide la forense, sin smearing ni actualizaciones parciales. Tomar un filesystem en el momento de un snapshot ZFS equivale a una ["imagen pull-the-plug"](https://en.wikipedia.org/wiki/Pull_the_plug_procedure) de un host corriendo en ese momento, sin tirar del cable.

La segunda son los clones de snapshots, que son instantáneos y prácticamente gratis. Un clone ZFS coge un snapshot y lo expone como un zvol escribible nuevo, que comparte bloques con el snapshot vía copy-on-write. Crear un clone es una operación O(1) de metadata: tarda milisegundos y no ocupa disco extra.

```bash
# Clonar el snapshot a un device nuevo
zfs clone vmstore/images/vm-106-disk-0@noisy-ad-current \
          vmstore/images/vm-106-forensic-tmp

# Ahora /dev/zvol/vmstore/images/vm-106-forensic-tmp existe como block device
# con exactamente el estado del snapshot
ls -l /dev/zvol/vmstore/images/vm-106-forensic-tmp
# -> brw-rw---- 1 root disk 230, 8 Apr 15 02:29 /dev/zvol/...
```

Con las dos juntas, una imagen consistente de una VM se consigue sin tocar el disco vivo: clonas el snapshot, lees el clone con dd y destruyes el clone. La VM viva no se entera y no hay downtime.

Y en vez de volcar a un fichero scratch en el host Proxmox, el output de dd pasa por `zstd` (compresión) y por SSH (transporte de red), y aterriza directamente en el disco del laptop del analista. El host Proxmox lee bloques de ZFS, los comprime al vuelo y los manda por el túnel, sin escribir nada en su propio filesystem durante el dump. En Hetzner no queda footprint.

```bash
# Desde el laptop del analista:
ssh root@hetzner "
    zfs clone vmstore/images/vm-106-disk-0@noisy-ad-current \
              vmstore/images/vm-106-forensic-tmp
    dd if=/dev/zvol/vmstore/images/vm-106-forensic-tmp bs=16M status=none \
      | zstd -T0 -10
    zfs destroy vmstore/images/vm-106-forensic-tmp
" > /mnt/forensic/vm-106-ws01.raw.zst
```

Esa es toda la técnica, en un comando. (`hetzner` es un alias SSH del servidor. Más abajo el mismo host aparece por su IP.) El resto del post explica por qué se eligió cada pieza.

## Por qué `raw + zstd` y no E01 / qcow2 / VMDK

masstin, la herramienta que escribí para forense de movimiento lateral, maneja cuatro formatos de imagen nativamente. Lo comprobé con un caso real de 109 imágenes:

```
=> Image 2/109: SRV-FILE01.dd  (DD, 119.2 GB)        ← raw dd
=> Image 3/109: E01Capture.E01   (E01, 3.9 GB)         ← EnCase/libewf
=> Image 4/109: DC01_2016.vmdk (VMDK, 100.0 GB)     ← VMware
=> Image 46/109: win10-2004.vmdk (VMDK, 60.0 GB)
```

El formato, por tanto, no lo impone masstin. Lo decidí por tamaño, por velocidad y por lo simple que es de operar. Así quedan las alternativas para un zvol Windows de 50 GB con ~10 GB usados:

| Formato | Tamaño | Tiempo | masstin | Notas |
|---|---:|---:|---|---|
| dd sin comprimir | 50 GB | ~50s en disco | Sí | Inviable por el cable |
| raw + zstd -10 | ~5 GB | ~7 min | Sí | El elegido |
| raw + zstd -19 | ~3.5 GB | ~14 min | Sí | Solo vale la pena en enlaces rápidos |
| qcow2 comprimido | ~5 GB | ~2 min | No | Necesita conversión para algunas tools |
| E01 default | ~5.5 GB | ~5 min | Sí | Ligeramente más grande |
| E01 max compression | ~5 GB | ~10 min | Sí | Mismo tamaño que zstd, 3x más lento |

`zstd -10` gana en todo menos en los metadatos de cadena de custodia. E01 lleva hashes SHA1 dentro del propio formato del fichero, con metadata sobre la herramienta de adquisición, los timestamps y el operador. Si estás adquiriendo la imagen de una máquina que puede acabar en un juicio, eso importa. En un lab de training no hace falta.

Me quedé con raw + zstd por dos razones prácticas.

La primera es que, para esta workload, zstd comprime mejor que el zlib de E01. zlib es de 1995 y zstd de 2015: con el mismo input, zstd produce un output más pequeño y en menos tiempo en todos los datasets comunes. Los zvols Windows Server de este lab comprimen al ~13% de su `volsize` con zstd -10. zlib en E01 a máxima compresión hace plateau en ~10%, pero tarda 3-5x más en llegar ahí.

La segunda es que raw lo abre cualquier herramienta forense. Un `dd.raw` puedes `losetup`earlo, `mmls`earlo, `fls`earlo o dárselo a Autopsy, chainsaw, masstin, X-Ways o FTK Imager, sin ninguna conversión. E01 y VMDK requieren herramientas format-aware. `.raw.zst` se descomprime con un solo `zstd -d` y ya es una imagen de disco.

Si más adelante un caso concreto exige metadata E01, `libewf-utils` incluye `ewfacquire`, que puede leer desde el mismo device del clone ZFS y producir un E01 con su propia metadata de adquisición. Son 10 líneas más en el script cuando haga falta.

## El script

El script es `scripts/lab-forensic-dump.sh` y tiene tres subcomandos:

```
lab-forensic-dump.sh estimate [vmid ...]
    Predice tamaños de dump (sin I/O en block devices)

lab-forensic-dump.sh dump <vmid> <snapshot> [--level N]
    Stream raw+zstd a stdout (para uso por pipe SSH)

lab-forensic-dump.sh local <vmid> <snapshot> <output> [--level N]
    Escribe a fichero local en Proxmox + sidecar SHA256
```

El subcomando `dump` es la pieza que corre dentro del túnel SSH. Está diseñado para no dejar footprint en el host Proxmox: el clone no cuesta nada en ZFS, el pipe de dd nunca escribe a disco en Proxmox, y el clone se destruye vía `trap` de bash salga como salga la función (éxito, error o signal interrupt).

En el código aparecen tres piezas de bash y Linux:

- `trap`: le dice a bash qué función ejecutar cuando el script termina o recibe una señal.
- `PIPESTATUS`: un array de bash con el código de salida de cada comando del último pipe. Sin él solo sabrías si falló el último.
- udev: el servicio de Linux que crea los ficheros de dispositivo en `/dev`. Tarda un instante en crear el del clone, y por eso el script espera.

Este es el núcleo del script:

```bash
do_dump() {
    local vmid="$1"
    local snap="$2"
    local level="$3"

    local source="${POOL}/vm-${vmid}-disk-0@${snap}"
    zfs list -H -t snapshot "$source" >/dev/null 2>&1 \
        || die "snapshot not found: $source"

    # Nombre fijo por VM para que los clones orphan de runs anteriores
    # sean reutilizados en vez de acumularse
    local clone="${POOL}/vm-${vmid}-forensic-tmp"

    # Destruir clone stale si está (run anterior murió antes de cleanup)
    if zfs list -H "$clone" >/dev/null 2>&1; then
        log "removing stale clone: $clone"
        zfs destroy "$clone" || die "couldn't destroy stale clone"
    fi

    log "cloning $source -> $clone"
    zfs clone "$source" "$clone" || die "zfs clone failed"
    CLONE="$clone"     # registrar para trap EXIT cleanup

    local zvol_device="/dev/zvol/${clone}"
    # Esperar a que udev cree el node del device (hasta 10s)
    for _ in $(seq 1 20); do
        [ -b "$zvol_device" ] && break
        sleep 0.5
    done

    log "dumping $zvol_device with zstd -T0 -${level}"
    dd if="$zvol_device" bs="16M" status=none 2>/dev/null \
        | zstd -T0 "-${level}" --quiet

    local rc=${PIPESTATUS[0]} zst_rc=${PIPESTATUS[1]:-0}

    zfs destroy "$clone" 2>/dev/null || true
    CLONE=""

    [ "$rc" -eq 0 ] && [ "$zst_rc" -eq 0 ] || die "dump failed rc=$rc zst=$zst_rc"
}
```

Hay tres detalles del código que conviene explicar:

- El nombre del clone es fijo (`vm-${vmid}-forensic-tmp`), en vez de basarse en el PID. Si un run anterior murió mid-dump y dejó un clone, el siguiente run lo destruye y empieza limpio. Con nombres basados en PID, los clones se acumularían para siempre.

- `PIPESTATUS[0]` y `PIPESTATUS[1]` se capturan en una única declaración. El array `PIPESTATUS` de bash se resetea con cada comando, incluido `local`. Si escribes dos declaraciones `local` seguidas, la segunda encuentra `PIPESTATUS` vacío y, bajo `set -u`, bash falla con "unbound variable". El fix es capturar antes ambos valores en variables locales ya declaradas, o usar una asignación única. Lo aprendí por las malas en el primer test run.

- El cleanup con trap va a nivel de script:

  ```bash
  CLONE=""
  cleanup_clone() {
      [ -n "$CLONE" ] && zfs destroy "$CLONE" 2>/dev/null
  }
  trap cleanup_clone EXIT INT TERM
  ```

  Pase lo que pase (exit limpio, error, Ctrl+C, SIGTERM), el trap corre y destruye el clone que el script tenga registrado. Así no quedan clones orphan.

## El subcomando estimate

Antes de hacer el dump conviene saber cuánto espacio va a ocupar el output en el laptop del analista. ZFS lo dice directamente:

```bash
zfs get -Hp volsize,referenced vmstore/images/vm-101-disk-0
```

- `volsize` es lo que la VM ve como su disco (50 GB en los Windows VMs del lab)
- `referenced` son los datos realmente allocated (mucho menos, porque es thin-provisioned)

Con esos dos valores se predice el tamaño comprimido con un ratio simple. Al principio usé `referenced × 0.4`, a partir de lo que se suele decir sobre los ratios de zstd con datos generales. El benchmark mostró que estaba mal: en las Windows Server VMs de este lab, con 2 años de actividad phase10, el ratio está más cerca de 0.7.

Sale más alto que mi estimate porque los ficheros EVTX generados tienen mucha entropía. Cada evento lleva un timestamp único (al microsegundo), Event Record IDs únicos, GUIDs únicos en muchos campos, SIDs de usuario y SIDs de máquina, y el compresor no puede reducir esa información. La metadata NTFS y los system files de Windows comprimen razonablemente (~50-60%), pero el ruido generado es prácticamente incomprimible.

Linux sale en ~0.6 porque ext4 es más denso y la actividad generada tiene menos entropía.

El estimate usa ahora `used × 0.7` para todas las VMs. En Linux predice un poco de más (más seguro que quedarse corto) y en Windows acierta:

```
VMID   NAME                       VOLSIZE       USED     EST-ZST
----------------------------------------------------------------------
101    DC01-kingslanding             50GB      8.0GB       ~5.6GB
102    DC02-winterfell               50GB      8.1GB       ~5.7GB
103    SRV02-castelblack             50GB       12GB       ~8.1GB
104    DC03-meereen                  50GB      8.7GB       ~6.1GB
105    SRV03-braavos                 50GB      9.3GB       ~6.5GB
106    WS01-highgarden               50GB       14GB       ~9.4GB
107    LNX01-oldtown                 20GB      1.4GB       ~940MB
----------------------------------------------------------------------
TOTAL                               320GB       60GB         ~42GB
```

Son 320 GB de `volsize`, 60 GB de `referenced` y ~42 GB comprimidos. El ratio de compresión contra volsize es de ~13%, y con eso la transferencia pasa de ser demasiado lenta para ser práctica a terminar en lo que dura una comida.

## El benchmark: las 7 VMs adquiridas en una sesión

Corrí el pipeline completo end-to-end el 2026-04-15, mandando en stream cada VM por SSH desde Hetzner (`203.0.113.229`, Alemania) a un disco forense de mi laptop en España. Este es el loop (en Git Bash sobre Windows, donde `/i/forensic` es la unidad `I:`; cambia la ruta por la de tu disco):

```bash
OUTDIR="/i/forensic/lab-$(date -u +%Y-%m-%d)"
mkdir -p "$OUTDIR"

for vm in 101 102 103 104 105 106 107; do
    ssh root@203.0.113.229 \
        "/root/lab/scripts/lab-forensic-dump.sh dump $vm noisy-ad-current" \
        > "$OUTDIR/vm-${vm}.raw.zst"
done
```

Resultados:

| VM | Nombre | Comprimido | Tiempo | Throughput |
|----|------|---:|---:|---:|
| 101 | DC01-kingslanding | 5.4 GB | 6m 40s | 13 MB/s |
| 102 | DC02-winterfell | 5.5 GB | 7m 00s | 13 MB/s |
| 103 | SRV02-castelblack | 8.0 GB | 9m 45s | 13 MB/s |
| 104 | DC03-meereen | 5.8 GB | 7m 10s | 13 MB/s |
| 105 | SRV03-braavos | 6.4 GB | 8m 11s | 13 MB/s |
| 106 | WS01-highgarden | 9.8 GB | 12m 11s | 13 MB/s |
| 107 | LNX01-oldtown | 840 MB | 1m 33s | 9 MB/s |
| Total | | 42 GB | 52m 34s | |

Los SHA256 de cada fichero comprimido quedaron en `hashes.sha256` y los timestamps en `benchmark.log`. Todo tardó 52 minutos y 34 segundos, end-to-end, con mi laptop sin hacer nada más durante la espera.

El loop de arriba está simplificado. El script de benchmark real guarda además el stderr de cada dump en `vm-N.stderr` y los tiempos en `benchmark.log`, y por eso esos ficheros aparecen en el listado de más abajo.

**Ojo con lo que prueban esos hashes**: se calculan sobre los ficheros ya recibidos. Sirven para detectar cualquier cambio posterior, pero no demuestran que la transferencia llegó íntegra. Para eso hay que calcular el hash también en origen y comparar los dos.

Del run salieron tres observaciones.

### El cuello de botella es la red, no la CPU

Cada VM Windows fue a 13 MB/s exactos, que son ~100 Mbit/s sostenidos. El clone es instantáneo, el dd lee ZFS a >1 GB/s (NVMe) y `zstd -T0 -10` multithreaded corre a ~500 MB/s en la CPU del host Proxmox, así que la CPU está idle el 95% del dump. Lo único que trabaja a tope es el túnel SSH, que lleva los bytes comprimidos por Internet hasta mi laptop.

Esto cuenta a la hora de tunear. Subir zstd a `-19` no haría el dump más rápido. El stream comprimido sería más pequeño, pero el límite ya lo pone la velocidad de red y no lo rápido que Proxmox puede empujar bytes, así que gastar más CPU en comprimir mejor no reduce el wall clock time. Solo ayudaría en un enlace simétrico de 1 Gbit+, donde el bottleneck pasa a ser zstd en vez del pipe.

Si tu enlace es más rápido que el mío (host colocated, fibra a fibra, 200+ Mbit/s), merece la pena reconsiderarlo. En mi enlace de 100 Mbit/s, `-10` está bien.

### Los VMs Windows Server rondan los 6 GB, y WS01 y SRV02 se salen

Los tres DCs (101, 102, 104) salieron a 5.4-5.8 GB, el servidor ADCS (105) a 6.4 GB, SRV02 (103) a 8.0 GB y WS01 (106) a 9.8 GB.

El orden refleja cuánta actividad de la Fase 10 tocó cada VM:

- WS01 es el más pesado porque es la única workstation Windows 10, y jon.snow la usó cada día laborable durante 2 años simulados. Son dos años de Prefetch, estado de perfil de usuario, trazas de proceso Chrome y crecimiento del hive de usuario. Una workstation acumula mucho más contenido distinto que un DC.
- SRV02 es el segundo porque aloja a 4 personas humanas más el job system.backup: cada día de la narrativa generó en este VM múltiples eventos por round, de 5 usuarios distintos. También corre IIS y MSSQL en background.
- Los DCs reciben solo `system.replication` para sus dominios respectivos y un par de auths cross-forest, con un volumen similar en cada DC.
- SRV03 (ADCS) recibe system.adcs cada round y nada más.
- LNX01 es pequeño porque su volsize es de 20 GB (frente a 50 en Windows) y Linux empaqueta sus ficheros densamente, con menos espacio vacío.

Sirve también como validación de que la Fase 10 generó la distribución de actividad que diseñé en `personas.yaml`: los tamaños son proporcionales al número de personas y a la carga de actividad por persona de cada VM.

### El fichero de hashes se cortó mid-write en el primer intento

El último paso de mi script de benchmark era este:

```bash
echo "=== SHA256 ===" >> "$BENCH"
cd "$OUTDIR" && sha256sum *.raw.zst | tee hashes.sha256
```

La redirección por `tee` crea `hashes.sha256`, pero en la mayoría de shells los writes son line-buffered. Si leo el fichero demasiado pronto, veo solo las primeras líneas. Eso pasó en la primera revisión: había 4 de 7 hashes en el fichero aunque el `benchmark.log` ya tenía los 7.

Al volver a correr `sha256sum` directamente salió el fichero completo. No es un bug, es cuestión de timing. Aun así conviene recordar que el momento en que la tarea termina y el momento en que todos los ficheros intermedios están flusheados a disco no son exactamente el mismo.

## Lo que hay en el laptop ahora

```
/i/forensic/lab-2026-04-15/
├── benchmark.log          1.8 KB  (log completo de la sesión con timings)
├── hashes.sha256          620 B   (7 hashes SHA256, verificados)
├── vm-101.raw.zst         5.4 GB
├── vm-101.stderr          247 B   (log sidecar del script Proxmox-side)
├── vm-102.raw.zst         5.5 GB
├── vm-102.stderr          247 B
├── vm-103.raw.zst         8.0 GB
├── vm-103.stderr          247 B
├── vm-104.raw.zst         5.8 GB
├── vm-104.stderr          247 B
├── vm-105.raw.zst         6.4 GB
├── vm-105.stderr          247 B
├── vm-106.raw.zst         9.8 GB
├── vm-106.stderr          247 B
├── vm-107.raw.zst         840 MB
└── vm-107.stderr          202 B
```

Son 42 GB en total. Al disco del laptop le quedan 780 GB libres, así que hay sitio de sobra para descomprimir, procesar y guardar el archivo `.zst` junto a los ficheros `.raw` extraídos.

El siguiente paso es descomprimir y correr masstin en modo bulk:

```bash
cd /i/forensic/lab-2026-04-15

# Descomprimir en sitio, removiendo el .zst tras cada fichero para mantener
# el pico de footprint plano en vez de duplicado
for f in *.raw.zst; do
    zstd -d --rm "$f"
done

# Correr masstin en todo el directorio
masstin -a parse -d . -o masstin-output.csv --overwrite
```

Eso produce un CSV unificado con todos los eventos de movimiento lateral que masstin puede extraer de las 7 imágenes: logons, sesiones SMB, trazas WinRM/WMI/PsExec, tickets Kerberos, writes a registry MountPoints2, triggers de scheduled task remotos y el resto del toolkit. En este lab son 256,237 eventos de autenticación y movimiento lateral, de 30+ cuentas de usuario en los 3 dominios.

El output está pensado para cargarse en Neo4j o Memgraph y cazar sobre el grafo, con las acciones `load-neo4j` y `load-memgraph` de masstin. El paso a paso está en el artículo de [visualización con Memgraph]({% post_url es/2026-04-07-memgraph-visualization %}). Este es el resultado de cargar el timeline completo del lab en Memgraph, donde cada nodo es una máquina y cada arista una autenticación o conexión lateral:

![Grafo de movimiento lateral del lab completo en Memgraph: 256K eventos, 7 VMs, 3 dominios](/assets/img/posts/ad-dfir-lab/masstin-memgraph-full-lab.png){:loading="lazy"}

Los clusters densos de la parte superior son los Domain Controllers, con miles de autenticaciones Kerberos cruzadas entre los tres dominios. Los nodos con menos aristas, abajo, son las workstations y los servers miembro. Es la topología de dos años de actividad corporativa simulada, y sobre ella dejará su huella el atacante.

Eso ya es la Parte 10. La Parte 9 acaba aquí, con el pipeline validado y el dataset en mi disco.

## La Parte 10

La Parte 10, "Fuego y Sangre: Escenarios de Ataque y Análisis Forense", correrá ataques desde Kali sobre un rollback fresco de `noisy-ad-current`. Después se volverá a adquirir con este pipeline y masstin procesará el par antes/después, para ver qué artefactos delatan al atacante.

---

*Siguiente: Parte 10: Fuego y Sangre: Escenarios de Ataque y Análisis Forense (próximamente)*

*Anterior: [Parte 8: Un Día en el Reino: Generando Dos Años de Ruido Histórico]({% post_url es/2026-04-13-ad-dfir-lab-part8-historical-noise %})*
