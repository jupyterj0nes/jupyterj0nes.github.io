---
layout: hub
title: "Artefactos"
description: "Artefactos forenses, ordenados por la pregunta que responden."
lang: es
ref: artifacts
permalink: /es/artifacts/
groups:
  - title: "Inicios de sesión y movimiento lateral"
    anchor: lateral
    text: "Busca una conexión por canal e ID de evento, por ruta o por el nombre que recibe en el CSV. Las fichas incluyen muestras de laboratorio. [Ver la demo de masstin](/es/tools/masstin/)."
  - title: "Windows"
    section: lateral-windows
    sub: true
  - title: "Linux"
    section: lateral-linux
    sub: true
  - title: "macOS"
    section: lateral-macos
    sub: true
  - title: "EDR, SIEM y red"
    section: lateral-feeds
    sub: true
  - title: "Ejecución"
    section: execution
    anchor: execution
    text: "Busca una fuente por nombre, ruta o identificador de evento. [Abrir la demo de CAAREA](/es/tools/caarea-execution/)."
  - title: "Persistencia"
    anchor: persistence
    text: "Busca por etiqueta del CSV, ruta, acción o ID de evento. [Explora el atlas de Faramir](/es/tools/faramir-techniques/#atlas) o [sigue el caso en vídeo](/es/tools/faramir-window/)."
  - title: "Recuperar lo borrado (carving)"
    section: recovery
    anchor: recovery
    text: "Lo que queda cuando alguien limpió los logs."
    links:
      - title: "EVTX borrados: carving del espacio no asignado"
        url: "/tools/evtx-carving-unallocated/"
      - title: "Volume Shadow Copies: los logs de antes del borrado"
        url: "/tools/masstin-vss-recovery/"
      - title: "UAL: tres años de accesos que sobreviven al borrado de eventos"
        url: "/tools/masstin-ual/"
---

Qué deja escrito cada sistema, dónde, y qué se puede afirmar con ello. Están ordenados por la pregunta que responden, que es como se buscan en mitad de un caso.
