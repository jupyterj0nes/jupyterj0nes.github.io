---
layout: post
title: "Memgraph: In-Memory Lateral Movement Visualization"
date: 2026-04-07 04:00:00 +0100
category: tools
section: masstin-graph
order: 20
lang: en
ref: tool-masstin-memgraph
tags: [masstin, memgraph, cypher, grafos, lateral-movement, visualization]
description: "Guide to visualizing lateral movement with Memgraph and masstin: in-memory graph database, Docker installation, and Cypher queries for incident analysis."
comments: true
image: /assets/images/social/masstin.png
---

## What Memgraph is

Memgraph is an in-memory, open-source graph database. It uses openCypher as its query language and speaks the Bolt protocol, so any tool that works with Neo4j can connect to Memgraph without changes.

The main difference is that Memgraph runs everything in RAM. That makes its graph queries a good deal faster than Neo4j's, which helps when you need the result right away, as you do during incident response.

---

## Why Memgraph for DFIR

| Reason | Detail |
|---|---|
| Speed | Running in memory, queries return in milliseconds even on large graphs |
| Lightweight | No JVM required, and a small resource footprint compared to Neo4j |
| Instant deployment | A single Docker command gives you the full environment |
| Open source | No licenses and no node limits |
| Bolt compatible | The same libraries and connectors you use with Neo4j work directly |

In the middle of an incident, when a visualization environment has to come up fast, this saves nearly all the setup.

---

## Installing Memgraph

| Platform | Installation |
|----------|-------------|
| Windows | Via Docker (see [Windows prerequisites](#windows-prerequisites-wsl-2--docker) below) |
| Linux | `sudo apt install memgraph` or download the `.deb`/`.rpm` package from [memgraph.com/download](https://memgraph.com/download). Start with `sudo systemctl start memgraph` |
| macOS | `docker compose` (same approach as Windows/Docker) |

**On Windows, do not run the command below yet if you do not have Docker.** Do Steps 1 and 2 of [Windows prerequisites](#windows-prerequisites-wsl-2--docker) first and come back here. Without Docker Desktop running, the command fails.

Once Docker is running, install Memgraph with:

```powershell
iwr https://windows.memgraph.com | iex
```

The command downloads a `docker-compose.yml` and starts two containers:

| Container | Image | Port | Purpose |
|-----------|-------|------|---------|
| `memgraph` | `memgraph/memgraph-mage` | 7687 (Bolt), 7444 (logs) | Graph database engine + MAGE algorithms |
| `lab` | `memgraph/lab` | 3000 | Web interface (Memgraph Lab) |

Open [http://localhost:3000](http://localhost:3000) in your browser, click "Connect now", and Memgraph Lab is ready. There is no database to create and no project to set up, because Memgraph is schemaless and accepts data from the start.

---

## Windows prerequisites: WSL 2 + Docker

On Windows, Memgraph runs inside a Docker container, and Docker Desktop requires WSL 2 (Windows Subsystem for Linux). The dependency chain is:

```
WSL 2 → Docker Desktop → Memgraph container
```

### Step 1: enable WSL 2

Open PowerShell as Administrator and run:

```powershell
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart
```

When both commands have finished, restart the PC.

After the restart, open PowerShell as Administrator again:

```powershell
wsl --update
wsl --set-default-version 2
wsl --install
```

Ubuntu is installed by default, and you will be asked to create a Unix username and password.

### Step 2: install Docker Desktop

1. Download Docker Desktop from [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/)
2. Run the installer and check that "Use WSL 2 instead of Hyper-V" is selected
3. Restart the PC if it asks you to
4. Launch Docker Desktop and confirm that "Engine running" appears in green at the bottom left

### Step 3: install and run Memgraph

With Docker Desktop running, open PowerShell and run:

```powershell
iwr https://windows.memgraph.com | iex
```

The command downloads a `docker-compose.yml` and starts two containers: the Memgraph database (`memgraph/memgraph-mage`) and the web interface (`memgraph/lab`).

Open [http://localhost:3000](http://localhost:3000), click "Connect now", and Memgraph Lab is ready.

<details>
<summary><strong>Troubleshooting WSL / Docker</strong></summary>

If the WSL service is not found (`ERROR_SERVICE_DOES_NOT_EXIST` when running `wsl --status`), check that the Windows features from Step 1 are enabled and that you have restarted the PC. If the error is still there, register the service by hand:

```powershell
sc.exe create WslService binPath= 'C:\Program Files\WSL\wslservice.exe' start= auto
sc.exe start WslService
wsl --install
```

If it is wsl --update that fails ("The older version cannot be removed"), a previous WSL installation left a corrupted entry. Remove it first, then reinstall:

```powershell
winget uninstall "Windows Subsystem for Linux"
wsl --install
```

To verify that everything works:

```powershell
wsl --status              # WSL is working
docker --version          # Docker is installed
docker run hello-world    # Docker engine is running
docker ps                 # Memgraph container is up
```

</details>

---

## Loading data with masstin

The command to load the timeline into Memgraph is `load-memgraph` (not `load-neo4j`):

```bash
masstin -a load-memgraph -f timeline.csv --database localhost:7687
```

By default, Memgraph has no authentication enabled. If you've configured credentials on your instance, use the corresponding parameters; for a quick analysis deployment the default configuration will do.

Masstin keeps the original values from the evidence. Node names are stored as they are, only turned to upper case; dots and hyphens are left alone. The only thing normalized is the relationship types (user accounts), which have to be valid Cypher identifiers: uppercase, underscores, `@domain` stripped and any non-alphanumeric character replaced, including the trailing `$` of machine accounts. The [Neo4j article](/en/tools/neo4j-cypher-visualization/) explains it in more detail.

### Two loading modes: grouped vs ungrouped

The loader has two modes, and each is for a different job.

**Grouped (default)** produces one edge per unique `(destination, user, logon_type)` combination, with a `count` property showing how many events collapsed into it and `time` set to the earliest. It gives the global picture: who talks to whom, how often and with which logon type. Use it for understanding the network topology, mapping trust boundaries and presenting findings to stakeholders.

**Ungrouped (`--ungrouped`)** produces one edge per CSV row and keeps the real timestamp of every event. It is the mode for temporal path hunting, which means finding chronologically coherent attacker routes, where each hop happened after the previous one. Always scope it with `--start-time` / `--end-time`: a full 250k-row timeline loaded ungrouped gives an unusable graph.

| Mode | Use case | Edges |
|------|----------|-------|
| Grouped (default) | Global overview, topology, presentations | ~100-200 |
| `--ungrouped` + time window | Temporal path hunting, incident timeline | 1 per event |

### Loader flags

| Flag | What it does |
|------|--------------|
| `--ungrouped` | One edge per CSV row. Preserves real timestamps for temporal path queries. |
| `--start-time "YYYY-MM-DD HH:MM:SS"` | Drop rows earlier than this before building the graph. |
| `--end-time "YYYY-MM-DD HH:MM:SS"` | Drop rows later than this. |

```bash
# Global overview (default) — who talks to whom
masstin -a load-memgraph -f timeline.csv --database localhost:7687

# Temporal hunting — every event in a 30-minute window
masstin -a load-memgraph -f timeline.csv --database localhost:7687 \
        --ungrouped --start-time "2026-03-15 14:00:00" --end-time "2026-03-15 14:30:00"
```

### IP and hostname unification

The same physical host often appears in different events sometimes as an IP and sometimes as a hostname. Both loaders build an internal frequency map and resolve the two to a single graph node without being asked. Events `4778` (Session Reconnected) and `4779` (Session Disconnected) carry an x1000 weight in that map, because in them Windows always fills in both the workstation name and the IP reliably. A single 4778/4779 therefore outweighs hundreds of conflicting normal events. External attacker IPs that have no matching session stay as IP nodes.

If after loading you still see duplicates, see the `merge-memgraph-nodes` action at the end of this article.

---

## Differences from Neo4j

Memgraph is openCypher compatible, but there are a few differences worth knowing.

### Timestamps

Memgraph uses `localDateTime()` instead of `datetime()` for timestamps:

```cypher
// Neo4j
WHERE datetime(r.time) >= datetime("2026-03-12T00:00:00.000000000Z")

// Memgraph
WHERE localDateTime(r.time) >= localDateTime("2026-03-12T00:00:00")
```

### Shortest path

Here the syntax changes: instead of `shortestPath()`, Memgraph uses BFS notation on the relationship.

```cypher
// Neo4j
MATCH path = shortestPath((a:host {name:'WS-HR02'})-[*]->(b:host {name:'SRV-BACKUP'}))
RETURN path

// Memgraph
MATCH path = (a:host {name:'WS-HR02'})-[*BFS]->(b:host {name:'SRV-BACKUP'})
RETURN path
```

### Persistence

Of the three, this is the difference that matters most. **Memgraph works in memory: if you restart the Docker container, the data is gone.** For a one-off analysis during an incident that isn't a problem, because you load, analyze and finish. If you need persistence you can configure snapshots in Memgraph, though most DFIR use cases don't need it.

---

## Cypher queries

The queries are virtually the same as in Neo4j, replacing `datetime()` with `localDateTime()`. These are the ones used most.

### View all lateral movement

```cypher
MATCH (h1:host)-[r]->(h2:host)
RETURN h1, r, h2
```

![Lateral movement graph in Memgraph Lab](/assets/images/memgraph_output1.png){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}

### Filter by time range

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE localDateTime(r.time) >= localDateTime("2026-03-12T00:00:00")
  AND localDateTime(r.time) <= localDateTime("2026-03-13T00:00:00")
RETURN h1, r, h2
ORDER BY localDateTime(r.time)
```

### Exclude machine accounts and unresolved users

```cypher
MATCH (h1:host)-[r]->(h2:host)
WHERE localDateTime(r.time) >= localDateTime("2026-03-12T00:00:00")
  AND localDateTime(r.time) <= localDateTime("2026-03-13T00:00:00")
  AND NOT r.target_user_name ENDS WITH '$'
  AND NOT r.target_user_name = 'NO_USER'
RETURN h1, r, h2
ORDER BY localDateTime(r.time)
```

### Temporal path between two hosts

The temporal path query works the same way, because the `ALL()` + `range()` logic is compatible:

```cypher
MATCH path = (start:host {name:'10.99.88.77'})-[*]->(end:host {name:'SRV-BACKUP'})
WHERE ALL(i IN range(0, size(relationships(path))-2)
  WHERE localDateTime(relationships(path)[i].time) < localDateTime(relationships(path)[i+1].time))
RETURN path
ORDER BY length(path)
LIMIT 5
```

![Temporal path reconstruction in Memgraph Lab](/assets/images/memgraph_temporal_path.png){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}

For the full query catalog (filtering by logon type, service accounts, specific users, most connected nodes), see the [Neo4j and Cypher article](/en/tools/neo4j-cypher-visualization/). All of them work in Memgraph by replacing `datetime()` with `localDateTime()`.

---

## Graph style

By default, Memgraph Lab shows all text in the same color, and it is hard to tell machine names (nodes) from user names (edges). The masstin repository includes its own GSS style at [`memgraph-resources/style.gss`](https://github.com/jupyterj0nes/masstin/blob/main/memgraph-resources/style.gss) that fixes this:

- Node labels (machine names) are black, in a larger font
- Edge labels (user names) are blue, in a smaller font

To apply it:

1. Open the Graph Style editor tab in Memgraph Lab (next to Cypher editor)
2. Select all the existing content (Ctrl+A)
3. Paste the contents of [`style.gss`](https://github.com/jupyterj0nes/masstin/blob/main/memgraph-resources/style.gss)
4. Click Apply

To save it permanently and make it the default for all future queries:

1. Click Save style
2. Enter the name `masstin`
3. Select Save locally
4. Enable Default Graph Style, which applies the style to all new query results with nothing more to do

![Save style as default](/assets/images/memgraph_save_style.png){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}

---

## When to use Memgraph vs Neo4j

| | Memgraph | Neo4j |
|---|----------|-------|
| Speed | Faster (in-memory) | Slower (disk-based) |
| Resources | Lightweight, no JVM | Requires JVM, more RAM |
| Deployment | One Docker command | More configuration |
| Persistence | Volatile by default | Persistent |
| License | Open source | Community / Enterprise |

For a quick analysis during an incident, Memgraph is the most practical option. If you need a persistent environment for long investigations, Neo4j may fit better.

---

## After loading: merge two nodes that are the same physical host

Sometimes the loader cannot tie an IP-shaped node to its hostname-shaped twin. That usually happens when the dataset had no `4778` or `4779` Security events to act as authoritative evidence. Masstin ships with a `merge-memgraph-nodes` action that fuses the two nodes into one: it moves every relationship from the old node to the new one, keeping the relationship type and its properties, and then deletes the orphan node. It does not require the MAGE module.

```bash
masstin -a merge-memgraph-nodes \
        --database localhost:7687 \
        --old-node "10.0.0.10" --new-node "WORKSTATION-A"
```

That command is enough. What follows explains how to do the same by hand, and you only need it if you want to write the Cypher yourself: you can skip it.

Internally, masstin finds out which relationship types touch the old node and runs one transfer query per type. It does so because vanilla Cypher does not allow dynamic relationship types in `CREATE`, and masstin produces one type per `target_user_name`. If you prefer to run the Cypher manually for a single type `:RELTYPE`, the pattern is:

```cypher
// Outgoing edges of one specific type
MATCH (new:host {name:'WORKSTATION-A'})
WITH new
MATCH (old:host {name:'10.0.0.10'})-[r:RELTYPE]->(target)
CREATE (new)-[nr:RELTYPE]->(target)
SET nr = properties(r)
DELETE r;

// Incoming edges of the same type
MATCH (new:host {name:'WORKSTATION-A'})
WITH new
MATCH (source)-[r:RELTYPE]->(old:host {name:'10.0.0.10'})
CREATE (source)-[nr:RELTYPE]->(new)
SET nr = properties(r)
DELETE r;

// Delete the orphan node once all of its edges are gone
MATCH (old:host {name:'10.0.0.10'}) DELETE old;
```

If you have the MAGE `merge` module installed, `CALL merge.nodes([new, old]) YIELD merged` does the same thing in one statement. The masstin action covers the case where MAGE is not available.

---

## Read next

- [masstin: lateral movement in Rust](/en/tools/masstin-lateral-movement-rust/)
- [Neo4j and Cypher: Visualization with masstin](/en/tools/neo4j-cypher-visualization/)
- [Memgraph Documentation](https://memgraph.com/docs)
