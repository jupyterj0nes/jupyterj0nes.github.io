---
layout: post
title: "Parsers custom de masstin: un YAML por fabricante, una timeline para todo"
date: 2026-04-15 07:00:00 +0100
category: tools
section: masstin-read
order: 60
lang: es
ref: tool-masstin-custom-parsers
tags: [masstin, custom-parsers, yaml, vpn, firewall, proxy, dfir, herramientas]
description: "Los custom parsers de masstin (`parse --rules`) convierten cualquier log de VPN, firewall o proxy en entradas de la timeline unificada de movimiento lateral con solo escribir un fichero YAML. Recorrido por el esquema, la biblioteca de reglas ya hechas y un parser para Palo Alto GlobalProtect, investigado a fondo, como primera entrada."
comments: true
image: /assets/images/social/masstin.png
---

## El problema del parseo por fabricante

Todo caso DFIR acaba tropezando en el mismo sitio. La parte Windows es manejable: EVTX, UAL, prefetch y registro son formatos bien definidos. La parte Linux es algo más sucia, pero sigue acotada: auth.log, secure, wtmp, audit. Y luego viene el resto: Palo Alto GlobalProtect, Cisco AnyConnect, Fortinet SSL-VPN, Checkpoint, OpenVPN, Squid, Cloudflare Access, ZScaler, cualquier firewall hardware, cualquier VPN cloud. Cada uno trae su formato de log y sus rarezas, y escribir un parser dedicado por fabricante es una batalla perdida.

La respuesta de masstin son los custom parsers: `parse --rules` lee cualquier log de texto a partir de ficheros YAML de reglas. Hay un fichero por formato de fabricante y una biblioteca de reglas ya hechas que va creciendo. Dentro de cada fichero, una lista de sub-parsers se ocupa de los distintos tipos de línea que emite un mismo producto. La salida es la misma timeline CSV que masstin usa en todas partes, así que un chunk EVTX carved de un desktop, un brute-force SSH en Linux y un login VPN de GlobalProtect aparecen lado a lado, listos para verlos en el grafo y reconstruir en el tiempo la ruta del atacante.

La primera regla que se publica con la biblioteca es un parser para Palo Alto GlobalProtect, construido a partir de la documentación oficial de Palo Alto Networks y validado contra líneas de log reales. Su recorrido está más abajo, después del diseño y del esquema.

---

## Decisiones de diseño

Esta sección cuenta por qué el esquema es como es, y es para quien vaya a escribir reglas. Si solo quieres leer tus logs con las reglas que ya vienen hechas, salta a [Uso](#uso). Los nombres que salen aquí son otras formas de describir logs: Sigma es un formato de reglas de detección escrito en YAML, Grok son los patrones que usa Logstash para trocear líneas de log, y Lua es un lenguaje de scripting.

El esquema es aburrido a propósito: YAML plano, cuatro bloques por parser y sustitución de strings para el mapeo de salida. Estas alternativas las descartamos de forma explícita:

- Embeber un lenguaje de scripting (Lua, Python) da la máxima flexibilidad, pero rompe la premisa de "fácil para usuarios". Si necesitas código, probablemente lo correcto sea contribuir un parser nativo a masstin.
- Los patrones Grok / Logstash son elegantes, pero añaden una curva de aprendizaje encima del regex plano. Cualquiera que haya tocado una regla Sigma ya entiende YAML + substrings + regex.
- Un mapeo columna a columna del tipo `columna_3 = source_ip` se queda corto: los logs reales tienen 4-6 tipos de línea distintos por producto, cada uno con su forma, y hacen falta varios sub-parsers por fichero.

Lo que sí se quedó:

- Cada combinación de fabricante y formato va en su fichero. `palo-alto-globalprotect.yaml` cubre el formato legacy del SYSTEM log, y un fichero aparte cubrirá el log type dedicado `globalprotect` de PAN-OS 9.1+ cuando esté listo. Mezclar dos formatos en un mismo fichero es una trampa.
- Gana el primer match. Dentro de un fichero los parsers se prueban en orden, y el primero que reclama una línea produce exactamente un record antes de pasar a la línea siguiente. Sale barato y el resultado es predecible.
- Las líneas rechazadas no se tiran: cualquier línea que ningún parser reclama va a un log de rechazos. `--dry-run` te enseña las primeras para que veas qué le falta a tu regla, y `--debug` guarda una muestra junto al CSV de salida para analizarla después.
- Hay cuatro extractores, y con ellos se cubren los logs que salen en la práctica: CSV para logs tabulares (Palo Alto, muchos exports cloud), keyvalue para logs `key=value` (Fortinet, formatos tipo CEF-lite), regex para prosa libre (OpenVPN, syslog legacy) y JSON para logs de eventos NDJSON (un objeto por línea), donde los campos escalares se extraen por ruta con puntos, planos (`EventID`, `TargetUserName`) o anidados (`winlog.event_id`).

---

## El esquema de un vistazo

Tres cosas para leer el ejemplo de abajo:

- `fields_by_index` pone nombre a las columnas del CSV por su posición, empezando en 0: la de índice 6 pasa a llamarse `generated_time`.
- `strip_before` quita el principio de un campo, hasta el texto que le indiques.
- `${nombre}` se sustituye por el valor del campo que tiene ese nombre.

```yaml
meta:
  vendor: "Palo Alto Networks"
  product: "GlobalProtect (VPN)"
  reference_url: "https://docs.paloaltonetworks.com/..."

prefilter:           # vía rápida opcional antes del matching por parser
  contains_any: ["globalprotectgateway-", "globalprotectportal-"]

parsers:
  - name: "gp-gateway-auth-succ"
    match:
      contains: ["globalprotectgateway-auth-succ"]
    extract:
      type: csv
      delimiter: ","
      quote: '"'
      fields_by_index:
        6: generated_time
        9: gateway_name
        14: description
    sub_extract:
      field: description
      strip_before: ". "
      type: keyvalue
      pair_separator: ","
      kv_separator: ":"
      trim: true
    map:
      time_created:       "${generated_time}"
      computer:           "${gateway_name}"
      event_type:         "SUCCESSFUL_LOGON"
      event_id:           "GP-GW-AUTH-SUCC"
      subject_user_name:  "${User name}"
      workstation_name:   "${Login from}"
      ip_address:         "${Login from}"
      logon_type:         "VPN"
      filename:           "${__source_file}"
      detail:             "GlobalProtect gateway auth OK | user=${User name} from=${Login from} auth=${Auth type}"
```

Cada parser tiene cuatro bloques:

| Bloque | Qué hace |
|---|---|
| `match` | Dice qué líneas reclama este parser. Combina `contains`, `contains_any` y `regex`. |
| `extract` | Dice cómo sacar campos de la línea matcheada. Eliges uno de `csv`, `regex`, `keyvalue`, `json`. |
| `sub_extract` | Segunda pasada opcional sobre un campo ya extraído. Hace falta en formatos anidados como el de Palo Alto, donde la forma exterior es CSV pero los datos de usuario e IP van dentro de uno de los campos exteriores, como una frase narrativa seguida de `Key: value, Key: value`. |
| `map` | Rellena las 14 columnas de `LogData` con sustitución `${variable}`. Lo desconocido se queda vacío, y cualquier texto puede embeberse en cualquier campo. |

Lo demás (prefilter, strip_before, las variables especiales `${__source_file}` / `${__line_number}`) es azúcar de conveniencia sobre esos cuatro bloques.

La referencia completa del esquema está en [`docs/custom-parsers.md`](https://github.com/jupyterj0nes/masstin/blob/main/docs/custom-parsers.md) dentro del repo.

---

## Recorrido por la regla de Palo Alto GlobalProtect

La VPN GlobalProtect de Palo Alto era el primer objetivo natural: está muy desplegada, el formato de log está documentado y hay logs de ejemplo públicos contra los que pude validar. Formatos hay dos: el SYSTEM log legacy (el que usa la mayoría de deployments con syslog forwarding clásico) y un log type dedicado `globalprotect`, nuevo en PAN-OS 9.1, con 49+ columnas CSV separadas. La regla v1 cubre el legacy, porque es lo que el 90% de los deployments reales siguen produciendo. La regla del log type dedicado se publicará en un fichero separado cuando tenga líneas de ejemplo confirmadas contra las que probar.

### El formato legacy

Un evento de login de GlobalProtect en el SYSTEM log tiene este aspecto (muestra real del Palo Alto Splunk data generator):

```
1,2016/02/24 21:45:08,007200001165,SYSTEM,globalprotect,0,2016/02/24 21:40:52,,globalprotectgateway-auth-succ,VPN-GW-N,0,0,general,informational,"GlobalProtect gateway user authentication succeeded. Login from: 216.113.183.230, User name: user3, Auth type: profile, Client OS version: Microsoft Windows Server 2008 R2 Enterprise",641953,0x8000000000000000,0,0,0,0,,PA-VM
```

La forma exterior es CSV con el campo 14 entre comillas dobles. El mapeo índice-a-campo, de la página oficial de descripciones de campos syslog:

| Índice | Campo |
|---|---|
| 0 | FUTURE_USE (normalmente "1") |
| 1 | Receive Time |
| 2 | Serial Number |
| 3 | Type (`SYSTEM`) |
| 4 | Subtype (`globalprotect`) |
| 6 | Generated Time (timestamp canónico) |
| 8 | Event ID (`globalprotectgateway-auth-succ`, `-auth-fail`, `-logout-succ`, `-regist-succ`, `portal-auth-*`) |
| 9 | Nombre del objeto (gateway o portal) |
| 14 | Description (entre comillas, contiene los datos de usuario/IP como key-value interno) |

Fíjate en el campo 14. Es un campo CSV por derecho propio, pero el usuario, la IP, el tipo de autenticación y el SO van dentro de él, como una frase en inglés seguida de `Key: value, Key: value`:

```
GlobalProtect gateway user authentication succeeded. Login from: 216.113.183.230, User name: user3, Auth type: profile, Client OS version: Microsoft Windows Server 2008 R2 Enterprise
```

Para este tipo de formato anidado se diseñó `sub_extract`.

### Manejar el description anidado

Primero va un extract CSV que saca el description como un único string. Sobre ese string se pasa después un sub-extract keyvalue, pero antes hay que quitar la frase inicial. Sin el strip, el splitter keyvalue vería la primera coma y trataría toda la frase hasta esa coma como una clave gigante:

```
KEY: "GlobalProtect gateway user authentication succeeded. Login from"
VAL: "216.113.183.230"
```

Con eso, la sustitución `${Login from}` no devolvería nada y no daría ningún aviso.

El arreglo es `strip_before: ". "`, que elimina todo hasta el primer ". " del campo, incluido. Después del strip, el input del keyvalue queda limpio:

```
Login from: 216.113.183.230, User name: user3, Auth type: profile, Client OS version: Microsoft Windows Server 2008 R2 Enterprise
```

y el extractor keyvalue produce `Login from`, `User name`, `Auth type`, `Client OS version` como variables de contexto, listas para `${Login from}` y compañía en el map.

### Los cinco sub-parsers

La regla v1 tiene cinco parsers, que cubren los eventos que importan para seguir el movimiento lateral:

| Parser | Evento | Sale como |
|---|---|---|
| `gp-gateway-auth-succ` | Autenticación correcta en el gateway | `SUCCESSFUL_LOGON` |
| `gp-gateway-regist-succ` | Sesión establecida por completo | `SUCCESSFUL_LOGON` (variante marcada con su propio `event_id`) |
| `gp-auth-fail` | Fallo de autenticación en gateway o portal | `FAILED_LOGON` |
| `gp-gateway-logout` | Logout del gateway | `LOGOFF` |
| `gp-portal-auth-succ` | Auth OK en el portal (previo al gateway, informacional) | `SUCCESSFUL_LOGON` con `event_id=GP-PORTAL-AUTH-SUCC` |

Los eventos que no son logons (push de configuración, mensajes del agente, config release) caen a propósito al log de rechazos, porque masstin sigue movimiento lateral y no pretende agregar logs en general.

### Validación contra muestras reales

La regla se validó con `--dry-run` contra 7 líneas de ejemplo tomadas textualmente del [Palo Alto Splunk data generator](https://github.com/PaloAltoNetworks/Splunk-App-Data-Generator/blob/master/bin/data/pan_globalprotect.txt). De ellas, 4 matchearon (los eventos de logon) y 3 se rechazaron, que era lo correcto (config push / agent message / config release):

```
[2/3] Processing 1 log file(s)...
    lines=7 matched=4 rejected=3

Custom parser summary:
  Lines read:    7
  Matched:       4 (57.1%)
  Rejected:      3
  Hits per parser:
         1 gp-gateway-regist-succ
         1 gp-gateway-logout
         1 gp-gateway-auth-succ
         1 gp-auth-fail

First matched records:
  2016/02/24 22:01:41 | LOGOFF            | user=user3         | src=              | dst=VPN-GW-N    | detail=GlobalProtect gateway logout | user=user3 reason=client logout.
  2016/02/24 21:40:52 | SUCCESSFUL_LOGON  | user=user3         | src=216.113.183.230 | dst=VPN-GW-N  | detail=GlobalProtect gateway auth OK | user=user3 from=216.113.183.230 auth=profile
  2016/02/24 21:40:28 | FAILED_LOGON      | user=Administrator | src=60.28.233.48  | dst=GP-Portal-1 | detail=GlobalProtect auth FAIL | user=Administrator from=60.28.233.48 reason=Authentication failed: Invalid username or password
  2016/02/24 22:41:24 | SUCCESSFUL_LOGON  | user=user1         | src=64.147.162.160 | dst=VPN-GW-N  | detail=GlobalProtect gateway register (session up) | user=user1 from=64.147.162.160 os=Microsoft Windows Server 2008 R2 Enterprise Edition Service Pack 1
```

La IP de origen, el nombre de usuario, el tipo de autenticación y la versión del SO quedan bien rellenos en cada evento de logon. Los cuatro records matcheados aterrizan en la misma timeline CSV que el resto (hoy 19 columnas: las 14 del evento y las 5 del análisis) y están listos para `load-memgraph` o `load-neo4j` como cualquier otra fuente de masstin.

---

## La biblioteca de reglas

La biblioteca trae ya 9 reglas investigadas, con 37 sub-parsers, que cubren los productos VPN, firewall y proxy más habituales, más una regla JSON/SIEM. Cada regla se investigó contra la documentación oficial del fabricante y se validó contra líneas de ejemplo realistas, que están commiteadas junto a cada regla en `<categoría>/samples/`.

| Categoría | Regla | Parsers | Formato |
|---|---|---|---|
| VPN | [`vpn/palo-alto-globalprotect.yaml`](https://github.com/jupyterj0nes/masstin/blob/main/rules/vpn/palo-alto-globalprotect.yaml) | 5 | SYSTEM log subtype=globalprotect (CSV syslog legacy) |
| VPN | [`vpn/cisco-anyconnect.yaml`](https://github.com/jupyterj0nes/masstin/blob/main/rules/vpn/cisco-anyconnect.yaml) | 4 | `%ASA-6-113039` / `722022` / `722023` / `%ASA-4-113019` |
| VPN | [`vpn/fortinet-ssl-vpn.yaml`](https://github.com/jupyterj0nes/masstin/blob/main/rules/vpn/fortinet-ssl-vpn.yaml) | 3 | `type=event subtype=vpn action=tunnel-up/down/ssl-login-fail` |
| VPN | [`vpn/openvpn.yaml`](https://github.com/jupyterj0nes/masstin/blob/main/rules/vpn/openvpn.yaml) | 4 | Syslog libre (`Peer Connection Initiated`, `AUTH_FAILED`, `SIGTERM`) |
| Firewall | [`firewall/palo-alto-traffic.yaml`](https://github.com/jupyterj0nes/masstin/blob/main/rules/firewall/palo-alto-traffic.yaml) | 2 | PAN-OS TRAFFIC CSV: sesiones autenticadas vía User-ID |
| Firewall | [`firewall/cisco-asa.yaml`](https://github.com/jupyterj0nes/masstin/blob/main/rules/firewall/cisco-asa.yaml) | 6 | Auth AAA (`113004/5`), login permit/deny (`605004/5`), WebVPN (`716001/2`) |
| Firewall | [`firewall/fortinet-fortigate.yaml`](https://github.com/jupyterj0nes/masstin/blob/main/rules/firewall/fortinet-fortigate.yaml) | 4 | `type=event subtype=system\|user` admin login, user auth |
| Proxy | [`proxy/squid.yaml`](https://github.com/jupyterj0nes/masstin/blob/main/rules/proxy/squid.yaml) | 3 | `access.log` nativo: CONNECT tunnel, HTTP, TCP_DENIED |
| JSON/SIEM | [`json/mordor.yaml`](https://github.com/jupyterj0nes/masstin/blob/main/rules/json/mordor.yaml) | 6 | NDJSON plano de Mordor / OTRF Security-Datasets (`type: json`): Sysmon Event 3 en puertos de movimiento lateral, 4624/4625/4634/4647/4648/5140 |

Ejecutar las ocho reglas de logs de texto contra sus ficheros de ejemplo (antes de añadir la regla JSON) produce:

```
Loaded 8 rule file(s), 31 parsers total
Lines read:    46
Matched:       38 (82.6%)
Rejected:      8   ← todos rechazados intencionalmente (config-release, paquetes TLS
                     de handshake, logs de system health, DNS no autenticado,
                     peticiones de proxy anónimas)
```

Al pasar cada regla de stub a regla salieron algunas decisiones de diseño:

- Cisco va en dos ficheros. `cisco-anyconnect.yaml` cubre el ciclo de vida de la sesión VPN (parent session start, SVC connect/disconnect, session disconnect con duración) y `cisco-asa.yaml` cubre el camino genérico de firewall: autenticación AAA, login permit/deny de management, sesiones WebVPN de portal. El flujo syslog es el mismo, pero sirven para cosas distintas.
- La regla de Palo Alto TRAFFIC filtra por User-ID. Los logs TRAFFIC tienen un volumen enorme, pero la señal de movimiento lateral solo está en las sesiones donde el firewall pudo resolver el usuario de dominio con User-ID. La regla usa un regex posicional (`[^,]+` en la coma índice 12) para exigir un `srcuser` no vacío antes de que el parser toque la línea, así el tráfico a internet y las sesiones DNS/NTP se descartan barato en la fase de match.
- Las reglas de Squid usan match positivo en lugar de look-ahead negativo, porque el crate `regex` de Rust es linear-time y no soporta `(?!...)`. En lugar de "el usuario no es `-`", dicen "el usuario empieza por carácter alfanumérico" (`[A-Za-z0-9][^\s]*`), que para el formato real del log es equivalente.
- Los eventos de admin de FortiGate no llevan `action=login`: llevan `logdesc="Admin login successful"`. Salió durante la validación, cuando la primera versión de la regla matcheó cero líneas porque asumía un convenio de nombres que solo vale para el subtype VPN. Para detectar cosas así está el bucle de validación con `--dry-run`.

Para contribuir se sigue el mismo modelo que con las reglas Sigma: recoger líneas de ejemplo, escribir el YAML, validar con `--dry-run` y abrir un PR que añada un fichero nuevo y una fila en la tabla de referencias. La guía completa está en [`rules/README.md`](https://github.com/jupyterj0nes/masstin/blob/main/rules/README.md).

---

## Uso

La carpeta `rules/` no va dentro del binario: está en el [repositorio de masstin](https://github.com/jupyterj0nes/masstin/tree/main/rules). Antes de lanzar estos comandos, clona el repositorio o descarga esa carpeta. A `--rules` le pasas la ruta de un fichero de regla o de la carpeta entera; en los ejemplos, `rules/` está en la carpeta desde la que ejecutas masstin.

```bash
# Un fichero de regla único
masstin -a parse --rules rules/vpn/palo-alto-globalprotect.yaml -f vpn.log -o timeline.csv

# Biblioteca entera — todas las reglas se prueban contra todos los logs
masstin -a parse --rules rules/ -f vpn.log -f fw.log -o timeline.csv

# Dry-run: muestra primeros matches + muestras de rechazados, no escribe CSV
masstin -a parse --rules rules/vpn/palo-alto-globalprotect.yaml -f vpn.log --dry-run

# Debug: conserva una muestra de líneas rechazadas junto al output
masstin -a parse --rules rules/ -f vpn.log -o timeline.csv --debug
```

Apunta la salida a cualquier pipeline compatible con masstin (Neo4j, Memgraph, el merge CSV) y tus eventos VPN pasan por el mismo grafo que tu RDP de Windows, tu SSH de Linux y tus datos EVTX carved.

[![La regla de FortiGate probada con --dry-run contra el log de muestra que trae el repositorio: las cuatro líneas casan, cada una con su parser, y se ven los registros que saldrían sin escribir el CSV.](/assets/images/terminal/custom.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/terminal/custom.webp)

<p class="video-cap">La regla de FortiGate probada con --dry-run contra el log de muestra que trae el repositorio: las cuatro líneas casan, cada una con su parser, y se ven los registros que saldrían sin escribir el CSV.</p>

---

## Relacionado: filtrado de ruido para la timeline unificada

Esta sección es un resumen de otro tema, que tiene su propio artículo: [filtrado de ruido](/es/tools/masstin-noise-filtering/). No hace falta para escribir ni usar reglas; si has venido por los parsers, puedes saltar a «Qué sigue».

En cuanto empiezas a meter logs de VPN / firewall / proxy en la timeline de masstin junto con EVTX de Windows y auth.log de Linux, la salida combinada crece rápido, y buena parte de lo que crece es ruido: logons de servicio desde `LOCAL SYSTEM`, intentos de RDP fallidos en los que no se capturó la IP de origen, brute force desde jumpboxes ruidosos, autenticaciones de red de machine accounts (`HOST$`) y cosas parecidas.

Masstin v0.12.0 incorpora cuatro flags de filtrado opt-in, construidas sobre el análisis de CSVs reales de 178k eventos:

- `--ignore-local` descarta registros sin información útil de origen. La regla se basa en una tabla de verdad: un registro se mantiene siempre que `src_ip` o `src_computer` tenga señal real (la IP manda: `MSTSC|<IP-real>` se queda, `MSTSC|-` se filtra). Captura IPs de loopback, literales `LOCAL`, logon_type 5/2 de Windows con origen vacío, self-reference sin IP, y placeholders de ruido (`MSTSC`, `default_value`).
- `--exclude-users <LIST>` descarta registros cuyo campo de usuario matchea algún glob de la lista. Soporta match exacto, prefijo (`svc_*`), sufijo (`*$` para machine accounts), contains (`*admin*`), CSV inline y `@file.txt`.
- `--exclude-hosts <LIST>` usa la misma sintaxis y matchea `src_computer` / `dst_computer`. Sirve para excluir jumpboxes y hosts de monitoring conocidos.
- `--exclude-ips <LIST>` acepta IPs individuales, rangos CIDR (`10.0.0.0/8`, `fe80::/10`) y `@file.txt`. Hace falta en casos multi-sede con docenas de subredes de confianza.

Combinado con `--dry-run` obtienes un informe previo de estadísticas que dice cuántos registros eliminaría cada capa del filtro, desglosado por regla y sin escribir el CSV de salida. Así validas el filtrado antes de lanzar una ejecución larga.

Las cuatro flags aplican a `parse`, a las acciones de Cortex XDR (`parse-cortex`, `parse-cortex-evtx-forensics`) y a `merge`, así que también puedes volver a filtrar un CSV existente sin parsear otra vez la evidencia original.

Medidas contra la timeline combinada del DefCon DFIR CTF 2018 (178k eventos de FileServer + HRServer + Desktop):

```
🧹 Filter summary:
   Total records seen: 178,274
   Total kept:         110,070 (61.7%)
   Total filtered:     68,204 (38.3%)

   --ignore-local:     68,204 (38.3%)
      both_noise              67,703
      self_reference             134
      service_logon              306
      interactive_logon           21
      literal_LOCAL               39
      loopback_ip                  1
```

La documentación completa está en la [sección de filtrado de `docs/parsing.md`](https://github.com/jupyterj0nes/masstin/blob/main/docs/parsing.md#noise-filtering---ignore-local-and---exclude-).

## Qué sigue

- Un map condicional, con predicados tipo `when: ${action} == "fail"`, para que un único parser pueda manejar las variantes de éxito y de fallo del mismo evento cuando el formato lo deja más limpio que dos parsers.
- Más reglas. La biblioteca tiene hoy 13: las de Cisco, Fortinet, OpenVPN, Squid, Check Point, Zscaler y Cloudflare Access que aquí figuraban como pendientes ya están dentro, y el extractor JSON (`type: json`) también. Las siguientes dependen de las muestras que lleguen.
- Una segunda regla de Palo Alto para el log type dedicado `globalprotect` de PAN-OS 9.1+, el formato de 49+ columnas, en cuanto pueda validarla contra muestras reales.
- Un comando de validación por regla, que compruebe un fichero de reglas en busca de errores de esquema sin ejecutarlo contra un log.

Si quieres contribuir una regla o una muestra de los logs de tu fabricante, la guía está en [`rules/README.md`](https://github.com/jupyterj0nes/masstin/blob/main/rules/README.md) dentro del repo de masstin.

---

## Referencias: documentación oficial por fabricante

Cada regla de la biblioteca se escribió a partir de la documentación oficial del fabricante sobre el formato de log y después se validó contra líneas de ejemplo reales. Estas son las fuentes usadas en la fase de investigación:

### Palo Alto GlobalProtect (`vpn/palo-alto-globalprotect.yaml`)

- [GlobalProtect Log Fields (Palo Alto Networks oficial)](https://docs.paloaltonetworks.com/ngfw/administration/monitoring/use-syslog-for-monitoring/syslog-field-descriptions/globalprotect-log-fields)
- [Event Descriptions for the GlobalProtect Logs in PAN-OS](https://docs.paloaltonetworks.com/globalprotect/10-1/globalprotect-admin/logging-for-globalprotect-in-pan-os/event-descriptions-for-the-globalprotect-logs-in-pan-os)
- [Líneas de ejemplo: Palo Alto Splunk App Data Generator](https://github.com/PaloAltoNetworks/Splunk-App-Data-Generator/blob/master/bin/data/pan_globalprotect.txt) (usadas literalmente para la validación)

### Palo Alto TRAFFIC (`firewall/palo-alto-traffic.yaml`)

- [Traffic Log Fields, PAN-OS 11.0 (Palo Alto Networks oficial)](https://docs.paloaltonetworks.com/pan-os/11-0/pan-os-admin/monitoring/use-syslog-for-monitoring/syslog-field-descriptions/traffic-log-fields)
- [Índice de Syslog Field Descriptions](https://docs.paloaltonetworks.com/ngfw/administration/monitoring/use-syslog-for-monitoring/syslog-field-descriptions)

### Cisco AnyConnect (`vpn/cisco-anyconnect.yaml`)

- [Cisco Secure Firewall ASA Series Syslog Messages (oficial, todas las versiones)](https://www.cisco.com/c/en/us/td/docs/security/asa/syslog/b_syslog.html)
- [ASA Event 113039: AnyConnect Parent Session Started (referencia ManageEngine)](https://www.manageengine.com/products/eventlog/cisco-asa-events-auditing/cisco-anyconnect-parent-session-started-113039.html)

### Cisco ASA (`firewall/cisco-asa.yaml`)

- [ASA Syslog Messages 101001–199021 (oficial)](https://www.cisco.com/c/en/us/td/docs/security/asa/syslog/b_syslog/syslogs1.html)
- [ASA Syslog Messages 715001–721019 (eventos WebVPN)](https://www.cisco.com/c/en/us/td/docs/security/asa/syslog/asa-syslog/syslog-messages-715001-to-721019.html)
- [Messages by Severity Level](https://www.cisco.com/c/en/us/td/docs/security/asa/syslog/b_syslog/syslogs-sev-level.html)

### Fortinet SSL VPN (`vpn/fortinet-ssl-vpn.yaml`)

- [FortiOS Log Message Reference (Fortinet oficial, latest)](https://docs.fortinet.com/document/fortigate/latest/fortios-log-message-reference)
- [Understanding VPN-related logs (FortiGate cookbook)](https://docs.fortinet.com/document/fortigate/6.2.0/cookbook/834425/understanding-vpn-related-logs)
- [`LOG_ID_EVENT_SSL_VPN_USER_SSL_LOGIN_FAIL` (39426)](https://docs.fortinet.com/document/fortigate/7.6.6/fortios-log-message-reference/39426/39426-log-id-event-ssl-vpn-user-ssl-login-fail)

### Fortinet FortiGate (`firewall/fortinet-fortigate.yaml`)

- [FortiOS Log Message Reference (Fortinet oficial, latest)](https://docs.fortinet.com/document/fortigate/latest/fortios-log-message-reference)

### OpenVPN (`vpn/openvpn.yaml`)

- [OpenVPN 2.6 Reference Manual](https://openvpn.net/community-resources/reference-manual-for-openvpn-2-6/)
- [Documentación de logging de OpenVPN Access Server](https://openvpn.net/as-docs/logging.html)

### Squid proxy (`proxy/squid.yaml`)

- [Squid wiki: LogFormat feature reference](https://wiki.squid-cache.org/Features/LogFormat)
- [Squid FAQ: Log Files](https://wiki.squid-cache.org/SquidFaq/SquidLogs)
- [Directiva `logformat`](https://www.squid-cache.org/Doc/config/logformat/)

---

## Documentación relacionada

| Tema | Enlace |
|------|--------|
| Página principal de masstin | [masstin](/es/tools/masstin-lateral-movement-rust/) |
| Esquema de custom parsers | [`docs/custom-parsers.md`](https://github.com/jupyterj0nes/masstin/blob/main/docs/custom-parsers.md) |
| Biblioteca de reglas | [`rules/`](https://github.com/jupyterj0nes/masstin/tree/main/rules) |
| Tabla de referencias de la biblioteca | [`rules/README.md`](https://github.com/jupyterj0nes/masstin/blob/main/rules/README.md) |
| Formato CSV y clasificación de eventos | [Formato CSV](/es/tools/masstin-csv-format/) |
| Visualización en grafo | [Memgraph](/es/tools/memgraph-visualization/) / [Neo4j](/es/tools/neo4j-cypher-visualization/) |
