---
layout: post
title: "Memgraph: Visualización de movimiento lateral en memoria"
date: 2026-04-07 04:00:00 +0100
category: tools
section: masstin-graph
order: 20
lang: es
ref: tool-masstin-memgraph
tags: [masstin, memgraph, cypher, grafos, lateral-movement, visualization]
description: "Guía para visualizar movimiento lateral con Memgraph y masstin: base de datos de grafos en memoria, instalación con Docker y queries Cypher para análisis de incidentes."
comments: true
image: /assets/images/social/masstin.png
---

## Qué es Memgraph

Memgraph es una base de datos de grafos en memoria y de código abierto. Usa openCypher como lenguaje de consultas y habla el protocolo Bolt, así que cualquier herramienta que funcione con Neo4j puede conectarse a Memgraph sin cambios.

La diferencia principal es que Memgraph lo ejecuta todo en RAM. Por eso las consultas sobre grafos le salen bastante más rápidas que a Neo4j, y eso se agradece cuando necesitas el resultado ya, como en una respuesta ante incidentes.

---

## Por qué Memgraph para DFIR

| Motivo | Detalle |
|---|---|
| Velocidad | Al trabajar en memoria, las queries se ejecutan en milisegundos incluso con grafos grandes |
| Ligero | No requiere JVM, y consume pocos recursos comparado con Neo4j |
| Despliegue inmediato | Con un solo comando de Docker tienes el entorno completo funcionando |
| Open source | Sin licencias y sin restricciones de nodos |
| Compatible con Bolt | Las mismas bibliotecas y conectores que usas con Neo4j funcionan directamente |

En medio de un incidente, cuando hay que levantar deprisa un entorno de visualización, esto ahorra casi toda la preparación.

---

## Instalación de Memgraph

| Plataforma | Instalación |
|------------|-------------|
| Windows | Vía Docker (ver [Requisitos previos en Windows](#requisitos-previos-en-windows-wsl-2--docker) más abajo) |
| Linux | `sudo apt install memgraph` o descarga el paquete `.deb`/`.rpm` desde [memgraph.com/download](https://memgraph.com/download). Inicia con `sudo systemctl start memgraph` |
| macOS | `docker compose` (mismo enfoque que Windows/Docker) |

**En Windows, no ejecutes todavía el comando de abajo si no tienes Docker.** Haz primero los Pasos 1 y 2 de [Requisitos previos en Windows](#requisitos-previos-en-windows-wsl-2--docker) y vuelve aquí. Sin Docker Desktop corriendo, el comando falla.

Una vez que Docker está corriendo, instala Memgraph con:

```powershell
iwr https://windows.memgraph.com | iex
```

El comando descarga un `docker-compose.yml` y arranca dos contenedores:

| Contenedor | Imagen | Puerto | Función |
|------------|--------|--------|---------|
| `memgraph` | `memgraph/memgraph-mage` | 7687 (Bolt), 7444 (logs) | Motor de grafos + algoritmos MAGE |
| `lab` | `memgraph/lab` | 3000 | Interfaz web (Memgraph Lab) |

Abre [http://localhost:3000](http://localhost:3000) en tu navegador, haz click en "Connect now", y Memgraph Lab estará listo. No hace falta crear bases de datos ni proyectos, porque Memgraph no tiene esquema y acepta datos desde el primer momento.

---

## Requisitos previos en Windows: WSL 2 + Docker

En Windows, Memgraph se ejecuta dentro de un contenedor Docker, y Docker Desktop requiere WSL 2 (Windows Subsystem for Linux). La cadena de dependencias es:

```
WSL 2 → Docker Desktop → Contenedor Memgraph
```

### Paso 1: habilitar WSL 2

Abre PowerShell como Administrador y ejecuta:

```powershell
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart
```

Cuando terminen los dos comandos, reinicia el PC.

Después del reinicio, abre otra vez PowerShell como Administrador:

```powershell
wsl --update
wsl --set-default-version 2
wsl --install
```

Se instala Ubuntu por defecto, y te pedirá crear un nombre de usuario y una contraseña Unix.

### Paso 2: instalar Docker Desktop

1. Descarga Docker Desktop desde [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/)
2. Ejecuta el instalador y comprueba que "Use WSL 2 instead of Hyper-V" está seleccionado
3. Reinicia el PC si te lo pide
4. Abre Docker Desktop y confirma que "Engine running" aparece en verde en la parte inferior izquierda

### Paso 3: instalar y ejecutar Memgraph

Con Docker Desktop corriendo, abre PowerShell y ejecuta:

```powershell
iwr https://windows.memgraph.com | iex
```

El comando descarga un `docker-compose.yml` y arranca dos contenedores: la base de datos Memgraph (`memgraph/memgraph-mage`) y la interfaz web (`memgraph/lab`).

Abre [http://localhost:3000](http://localhost:3000), haz click en "Connect now", y Memgraph Lab estará listo.

<details>
<summary><strong>Solución de problemas WSL / Docker</strong></summary>

Si no se encuentra el servicio WSL (`ERROR_SERVICE_DOES_NOT_EXIST` al ejecutar `wsl --status`), comprueba que las features de Windows del Paso 1 están habilitadas y que has reiniciado el PC. Si el error sigue, registra el servicio a mano:

```powershell
sc.exe create WslService binPath= 'C:\Program Files\WSL\wslservice.exe' start= auto
sc.exe start WslService
wsl --install
```

Si lo que falla es wsl --update ("The older version cannot be removed"), una instalación previa de WSL dejó una entrada corrupta. Elimínala primero y luego reinstala:

```powershell
winget uninstall "Windows Subsystem for Linux"
wsl --install
```

Para verificar que todo funciona:

```powershell
wsl --status              # WSL funciona
docker --version          # Docker está instalado
docker run hello-world    # El motor de Docker está corriendo
docker ps                 # El contenedor de Memgraph está activo
```

</details>

---

## Carga de datos con masstin

El comando para cargar la timeline en Memgraph es `load-memgraph` (no `load-neo4j`):

```bash
masstin -a load-memgraph -f timeline.csv --database localhost:7687
```

Por defecto, Memgraph no tiene la autenticación habilitada. Si has configurado credenciales en tu instancia, usa los parámetros correspondientes; para un despliegue rápido de análisis vale la configuración por defecto.

Masstin conserva los valores originales de la evidencia. Los nombres de nodos se guardan tal cual, solo pasados a mayúsculas; los puntos y los guiones no se tocan. Lo único que se normaliza son los tipos de relación (las cuentas de usuario), que tienen que ser identificadores Cypher válidos: mayúsculas, guiones bajos, se elimina `@dominio` y se sustituye cualquier carácter no alfanumérico, incluido el `$` final de las cuentas de máquina. El [artículo de Neo4j](/es/tools/neo4j-cypher-visualization/) lo explica con más detalle.

### Dos modos de carga: agrupado vs sin agrupar

El cargador tiene dos modos, y cada uno sirve para una cosa distinta.

**Agrupado (por defecto)** produce una arista por cada combinación única `(destino, usuario, logon_type)`, con una propiedad `count` que indica cuántos eventos se colapsaron y `time` con la fecha del primer evento. Da la foto global: quién habla con quién, con qué frecuencia y con qué tipo de logon. Es el que conviene para entender la topología de la red, mapear fronteras de confianza y presentar hallazgos.

**Sin agrupar (`--ungrouped`)** produce una arista por cada fila del CSV y conserva el timestamp real de cada evento. Es el modo para el hunting de caminos temporales, que consiste en encontrar rutas de atacante cronológicamente coherentes, en las que cada salto ocurrió después del anterior. Acótalo siempre con `--start-time` / `--end-time`: un timeline completo de 250k filas cargado sin agrupar da un grafo inutilizable.

| Modo | Caso de uso | Aristas |
|------|-------------|---------|
| Agrupado (defecto) | Vista global, topología, presentaciones | ~100-200 |
| `--ungrouped` + ventana temporal | Hunting de caminos temporales, timeline del incidente | 1 por evento |

### Flags del cargador

| Flag | Qué hace |
|------|----------|
| `--ungrouped` | Una arista por fila del CSV. Preserva timestamps reales para queries de caminos temporales. |
| `--start-time "YYYY-MM-DD HH:MM:SS"` | Descarta filas anteriores a este momento. |
| `--end-time "YYYY-MM-DD HH:MM:SS"` | Descarta filas posteriores a este momento. |

```bash
# Vista global (defecto) — quién habla con quién
masstin -a load-memgraph -f timeline.csv --database localhost:7687

# Hunting temporal — cada evento en una ventana de 30 minutos
masstin -a load-memgraph -f timeline.csv --database localhost:7687 \
        --ungrouped --start-time "2026-03-15 14:00:00" --end-time "2026-03-15 14:30:00"
```

### Unificación de IP y nombre de host

Un mismo equipo físico aparece con frecuencia en distintos eventos unas veces como IP y otras como hostname. Los dos cargadores construyen por dentro un mapa de frecuencias y resuelven ambos a un único nodo del grafo sin que tengas que pedirlo. Los eventos `4778` (Sesión Reconectada) y `4779` (Sesión Desconectada) reciben en ese mapa un peso x1000, porque en ellos Windows rellena siempre de forma fiable tanto el nombre de la estación como la IP. Un solo 4778/4779 pesa así más que cientos de eventos normales que pudieran contradecirlo. Las IPs externas de atacantes que no tienen sesión asociada se quedan como nodos IP.

Si después de cargar todavía ves duplicados, mira la acción `merge-memgraph-nodes` al final de este artículo.

---

## Diferencias con Neo4j

Memgraph es compatible con openCypher, pero hay algunas diferencias que conviene conocer.

### Timestamps

Memgraph usa `localDateTime()` en lugar de `datetime()` para las marcas temporales:

```cypher
// Neo4j
WHERE datetime(r.time) >= datetime("2026-03-12T00:00:00.000000000Z")

// Memgraph
WHERE localDateTime(r.time) >= localDateTime("2026-03-12T00:00:00")
```

### Camino más corto (shortest path)

Aquí cambia la sintaxis: en lugar de `shortestPath()`, Memgraph usa la notación BFS en la relación.

```cypher
// Neo4j
MATCH path = shortestPath((a:host {name:'WS-HR02'})-[*]->(b:host {name:'SRV-BACKUP'}))
RETURN path

// Memgraph
MATCH path = (a:host {name:'WS-HR02'})-[*BFS]->(b:host {name:'SRV-BACKUP'})
RETURN path
```

### Persistencia

De las tres, esta es la diferencia que más importa. **Memgraph trabaja en memoria: si reinicias el contenedor Docker, los datos se pierden.** Para un análisis puntual durante un incidente no es un problema, porque cargas, analizas y terminas. Si necesitas persistencia puedes configurar snapshots en Memgraph, aunque en la mayoría de casos de DFIR no hace falta.

---

## Queries Cypher

Las queries son prácticamente las mismas que en Neo4j, cambiando `datetime()` por `localDateTime()`. Estas son las que más se usan.

### Ver todo el movimiento lateral

```cypher
MATCH (h1:host)-[r]->(h2:host)
RETURN h1, r, h2
```

![Grafo de movimiento lateral en Memgraph Lab](/assets/images/memgraph_output1.png){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}

### Filtrar por rango temporal

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE localDateTime(r.time) >= localDateTime("2026-03-12T00:00:00")
  AND localDateTime(r.time) <= localDateTime("2026-03-13T00:00:00")
RETURN h1, r, h2
ORDER BY localDateTime(r.time)
```

### Excluir cuentas de máquina y usuarios sin resolver

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE localDateTime(r.time) >= localDateTime("2026-03-12T00:00:00")
  AND localDateTime(r.time) <= localDateTime("2026-03-13T00:00:00")
  AND NOT r.target_user_name ENDS WITH '$'
  AND NOT r.target_user_name = 'NO_USER'
RETURN h1, r, h2
ORDER BY localDateTime(r.time)
```

### Camino temporal entre dos hosts

La query de camino temporal funciona igual, porque la lógica de `ALL()` + `range()` es compatible:

```cypher
MATCH path = (start:host {name:'10.99.88.77'})-[*]->(end:host {name:'SRV-BACKUP'})
WHERE ALL(i IN range(0, size(relationships(path))-2)
  WHERE localDateTime(relationships(path)[i].time) < localDateTime(relationships(path)[i+1].time))
RETURN path
ORDER BY length(path)
LIMIT 5
```

![Reconstrucción de camino temporal en Memgraph Lab](/assets/images/memgraph_temporal_path.png){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}

Para el catálogo completo de queries (filtrado por tipo de logon, cuentas de servicio, usuarios específicos, nodos más conectados), consulta el [artículo de Neo4j y Cypher](/es/tools/neo4j-cypher-visualization/). Todas funcionan en Memgraph sustituyendo `datetime()` por `localDateTime()`.

---

## Estilo del grafo

Por defecto, Memgraph Lab muestra todo el texto en el mismo color, y cuesta distinguir los nombres de máquinas (nodos) de los nombres de usuario (relaciones). El repositorio de masstin incluye un estilo GSS propio en [`memgraph-resources/style.gss`](https://github.com/jupyterj0nes/masstin/blob/main/memgraph-resources/style.gss) que lo arregla:

- Las etiquetas de nodos (nombres de máquinas) van en negro y con fuente más grande
- Las etiquetas de relaciones (nombres de usuario) van en azul y con fuente más pequeña

Para aplicarlo:

1. Abre la pestaña Graph Style editor en Memgraph Lab (junto al Cypher editor)
2. Selecciona todo el contenido existente (Ctrl+A)
3. Pega el contenido de [`style.gss`](https://github.com/jupyterj0nes/masstin/blob/main/memgraph-resources/style.gss)
4. Haz click en Apply

Para guardarlo de forma permanente y que sea el estilo por defecto en todas las queries futuras:

1. Haz click en Save style
2. Introduce el nombre `masstin`
3. Selecciona Save locally
4. Activa Default Graph Style, que aplica el estilo a todos los resultados nuevos de queries sin que hagas nada más

![Guardar estilo como defecto](/assets/images/memgraph_save_style.png){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}

---

## Cuándo usar Memgraph vs Neo4j

| | Memgraph | Neo4j |
|---|----------|-------|
| Velocidad | Más rápido (en memoria) | Más lento (disco) |
| Recursos | Ligero, sin JVM | Requiere JVM, más RAM |
| Despliegue | Un comando Docker | Más configuración |
| Persistencia | Volátil por defecto | Persistente |
| Licencia | Open source | Community / Enterprise |

Para un análisis rápido durante un incidente, Memgraph es la opción más práctica. Si necesitas un entorno persistente para investigaciones largas, Neo4j puede encajar mejor.

---

## Después de cargar: fusionar dos nodos que son el mismo equipo físico

A veces el cargador no consigue atar un nodo en forma de IP con su gemelo en forma de hostname. Suele pasar cuando el dataset no traía eventos `4778` o `4779` de Security que sirvan de evidencia autoritativa. Masstin incluye una acción `merge-memgraph-nodes` que fusiona los dos nodos en uno: pasa cada relación del nodo viejo al nuevo, conservando el tipo de relación y sus propiedades, y después borra el nodo huérfano. No requiere el módulo MAGE.

```bash
masstin -a merge-memgraph-nodes \
        --database localhost:7687 \
        --old-node "10.0.0.10" --new-node "WORKSTATION-A"
```

Con ese comando basta. Lo que sigue explica cómo hacer lo mismo a mano, y solo te hace falta si quieres escribir el Cypher tú: puedes saltártelo.

Por dentro, masstin averigua qué tipos de relación tocan al nodo viejo y ejecuta una query de transferencia por cada tipo. Lo hace así porque Cypher vanilla no permite tipos de relación dinámicos en `CREATE`, y masstin produce un tipo por cada `target_user_name`. Si prefieres ejecutar el Cypher a mano para un tipo concreto `:RELTYPE`, el patrón es:

```cypher
// Aristas SALIENTES de un tipo concreto
MATCH (new:host {name:'WORKSTATION-A'})
WITH new
MATCH (old:host {name:'10.0.0.10'})-[r:RELTYPE]->(target)
CREATE (new)-[nr:RELTYPE]->(target)
SET nr = properties(r)
DELETE r;

// Aristas ENTRANTES del mismo tipo
MATCH (new:host {name:'WORKSTATION-A'})
WITH new
MATCH (source)-[r:RELTYPE]->(old:host {name:'10.0.0.10'})
CREATE (source)-[nr:RELTYPE]->(new)
SET nr = properties(r)
DELETE r;

// Borrar el nodo huérfano una vez que ya no tiene aristas
MATCH (old:host {name:'10.0.0.10'}) DELETE old;
```

Si tienes el módulo `merge` de MAGE instalado, `CALL merge.nodes([new, old]) YIELD merged` hace lo mismo en una sola sentencia. La acción de masstin cubre el caso en que MAGE no está disponible.

---

## Más sobre esto

- [masstin: movimiento lateral en Rust](/es/tools/masstin-lateral-movement-rust/)
- [Neo4j y Cypher: Visualización con masstin](/es/tools/neo4j-cypher-visualization/)
- [Memgraph Documentation](https://memgraph.com/docs)
