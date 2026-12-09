---
layout: post
title: "AD DFIR Lab, Parte 7.5. Mantener vivos los Siete Reinos: Licencias Eval y Longevidad del Laboratorio"
date: 2026-04-13 14:00:00 +0100
category: laboratorio
redirect_from:
  - /es/cases/ad-dfir-lab-part7-5-licenses/
lang: es
ref: case-ad-dfir-lab-part7-5
tags: [dfir, lab, windows, licencias, proxmox, telegram]
description: "Las evaluaciones de Windows consumen tiempo de reloj real, no de ejecución. Un test empírico sobre una VM Win10 eval, los límites de rearm en Server 2019 y Win10, y un sistema de alertas Telegram para el laboratorio."
comments: true
---

*Este es un interludio de la serie [AD DFIR Lab]({% post_url es/2026-04-12-ad-dfir-lab-intro %}). Es un post operativo corto sobre cómo mantener el laboratorio vivo durante años en lugar de meses.*

## Qué pasa cuando expire la evaluación de Windows

Planificando la Fase 10 (generar dos años de actividad histórica sintética, lo que cubre la Parte 8) surgió una duda práctica: qué pasa dentro de 6 meses, cuando expire la evaluación de Windows. Todo el bosque está construido sobre ISOs eval. Server 2019 dura 180 días y Win10 Enterprise, 90. Y la intención es mantener este laboratorio vivo durante años.

Lo que se suele oír es "apaga las VMs cuando no las uses, el tiempo de evaluación solo se consume mientras están encendidas". No encontré una respuesta definitiva en ningún sitio, así que lo medí.

## La prueba: reloj real frente a tiempo de ejecución

La prueba la hice con la VM 106 (`highgarden`, Win10 Enterprise Eval). La consulta es este PowerShell:

```powershell
$p = Get-WmiObject -Class SoftwareLicensingProduct |
     Where-Object { $_.PartialProductKey -and $_.LicenseStatus -ne 0 } |
     Select-Object -First 1
[math]::Floor($p.GracePeriodRemaining / 1440)  # días
$p.GracePeriodRemaining                         # minutos (valor crudo)
```

Y estos fueron los pasos:

```
12:19:00  Baseline:     128506 minutos restantes
12:19:07  qm stop 106
          (VM completamente apagada — no suspendida, no hibernada)
12:29:25  qm start 106  (exactamente 10 minutos después)
          Esperar al guest agent...
          Leer minutos de nuevo: 128496
```

El delta es de -10 minutos, que coincide exactamente con el tiempo de reloj transcurrido. Tener la VM apagada no ahorró ni un minuto.

De ahí se deduce que Windows guarda una fecha absoluta de expiración (`install_date + eval_period`) y la compara con la hora actual del sistema en cada verificación. Que la VM esté corriendo o parada da igual. Las únicas formas de ganar más tiempo son `slmgr /rearm` y viajar hacia atrás en el reloj, que es justo lo que la Fase 10 va a hacer por otras razones (generar dos años de historia falsa).

Con este resultado tuve que rehacer la cuenta de cuánto iba a durar el laboratorio.

## Límites de rearm y vida útil real

El rearm es el comando `slmgr /rearm`: se ejecuta dentro de Windows como administrador y reinicia el contador de evaluación. Cada edición admite un número limitado de rearms. No hace falta que lo teclees en cada VM, porque lo lanza por ti el script de la sección siguiente.

```
Server 2019/2016   →  180 d inicial + 6 × 180 d  ≈  3.4 años
Win10 Enterprise   →   90 d inicial + 2 ×  90 d  ≈  9 meses
```

Windows 10 es el cuello de botella. Y esos "9 meses" son siendo generoso, porque suponen que no te descuidas con los rearms.

Hay un matiz: Win10 eval degrada mejor que Server eval. Cuando Server 2019 expira entra en "Notification Mode" y se apaga solo cada hora, con lo que queda inutilizable. Win10 eval se limita a poner el fondo de escritorio negro, añadir una marca de agua "not genuine" y molestar una vez por hora. RDP, WinRM, Sysmon, los servicios y la pertenencia al dominio siguen funcionando. En un laboratorio DFIR donde Kali ataca desde fuera y tú analizas EVTX después, un fondo negro no es un problema.

Así que la estrategia se parte en dos. A las VMs Server se les hace rearm según calendario y no se deja que expiren nunca. A WS01 (Win10) se le hace rearm mientras se pueda, y cuando no, se reemplaza con una VM fresca.

## Los scripts de monitorización

En el host Proxmox viven dos scripts Bash pequeños que hablan con los guests vía el QEMU guest agent. Para esto el guest agent es el transporte adecuado: no necesita red ni SSH, no depende del reloj y funciona sea cual sea el estado del AD.

`scripts/lab-license-status.sh` es un check de sólo lectura, que se puede correr a diario sin riesgo:

```
VMID  NAME                   STATE      DAYS REMAINING  EXPIRES ON   STATUS
------------------------------------------------------------------------------------
101   kingslanding           running    178 days        2026-10-08   OK
102   winterfell             running    178 days        2026-10-08   OK
103   meereen                running    178 days        2026-10-08   OK
104   castelblack            running    178 days        2026-10-08   OK
105   braavos                running    178 days        2026-10-08   OK
106   highgarden             running     89 days        2026-07-11   OK
```

`scripts/lab-license-rearm.sh` hace el rearm de una VM o de todas, o sólo consulta:

```bash
./lab-license-rearm.sh check     # sólo lectura, muestra rearms restantes por VM
./lab-license-rearm.sh 101       # rearm DC01 (confirma, reinicia)
./lab-license-rearm.sh all       # rearm todas las VMs Windows
```

El rearm requiere un reinicio para surtir efecto, así que el script reinicia el guest y espera a que el agente vuelva antes de leer el nuevo estado.

## Alertas por Telegram

La tercera pieza es un wrapper con niveles, `scripts/lab-license-alert.sh`, que corre desde cron y envía un mensaje de Telegram cuando alguna VM cruza uno de estos umbrales:

```
30  15  10  5  4  3  2  1   días restantes
```

El script tiene dos detalles de diseño.

El primero es un fichero de estado para no repetir avisos. Cada VM tiene una línea en `/root/lab/state/license-alert-state` con `(vmid, ultimo_umbral, ultimos_dias, ultimos_rearms)`. Una alerta sólo se dispara cuando la VM cruza un umbral *más bajo* que la última vez. Si haces un rearm y los días suben, el estado se resetea, así que la próxima vez que baje a 30 días vuelves a recibir aviso.

El segundo es la alerta de rearms agotados. No depende del umbral de días: la primera vez que una VM llega a `RemainingAppReArmCount == 0`, dispara un mensaje aparte. Esa es la señal para programar el reemplazo o aceptar el modo eval degradado.

Esta es la entrada en cron. La línea lleva campo de usuario (`root`), así que va en `/etc/crontab` o en un fichero dentro de `/etc/cron.d/`, no en `crontab -e`:

```cron
0 9 * * * root /root/lab/scripts/lab-license-alert.sh >> /var/log/lab-license.log 2>&1
```

La configuración está en `/root/lab/config/telegram.conf` (gitignoreado):

```bash
TELEGRAM_BOT_TOKEN="123456789:ABCdefGhIjKlMnOpQrStUvWxYz"
TELEGRAM_CHAT_ID="123456789"
```

Falta el bot, que se crea vía `@BotFather` en Telegram. La llamada curl es un POST sencillo con campos de formulario:

```bash
curl -sS -X POST "https://api.telegram.org/bot${TOKEN}/sendMessage" \
    -d chat_id="${CHAT_ID}" \
    -d parse_mode="Markdown" \
    --data-urlencode text="$MENSAJE"
```

### Montarlo en tu propio laboratorio

Si estás siguiendo la serie y quieres estas mismas alertas, necesitas tu propio bot. Un bot de Telegram sólo puede enviar mensajes a `chat_id`s que previamente le han escrito, así que el token del mío no le sirve a nadie más (y compartirlo sería una fuga de credenciales de todos modos). El alta son cinco minutos:

1. Habla con [@BotFather](https://t.me/BotFather) en Telegram, mándale `/newbot`, elige un nombre visible y un username que acabe en `bot`, y copia el token que te devuelve.
2. Abre el chat con tu bot recién creado y envíale cualquier mensaje (`/start`, `hola`, lo que sea). Telegram no te dará un `chat_id` para un usuario que nunca le ha hablado al bot.
3. Desde Proxmox, consulta una vez el endpoint de updates para leer tu propio chat id:
   ```bash
   TOKEN="<tu-token>"
   curl -sS "https://api.telegram.org/bot${TOKEN}/getUpdates" | jq '.result[].message.chat.id'
   ```
4. Mete `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID` en `/root/lab/config/telegram.conf`, hazle `chmod 600` e instala la línea de cron de la sección anterior.

Si quieres que las alertas lleguen a un equipo entero, crea un grupo de Telegram, mete a tu bot dentro y usa el chat id (negativo) del grupo en la config. El mismo script envía a grupos sin cambiar una línea de código.

Lo que no vas a poder hacer es suscribirte al bot de mi laboratorio para recibir alertas sobre mi laboratorio. Es intencional: un bot compartido obligaría a publicar el token, permitiría a cualquiera rate-limitearlo o spamear el canal, y mezclaría laboratorios no relacionados en el mismo flujo de alertas. Un bot por laboratorio es el modelo seguro más simple.

## Reemplazo de WS01, preparado por adelantado

Cuando Win10 agote los rearms no quiero tener que reconstruirlo a mano. `scripts/replace-ws01.sh` es un one-shot: le pasas el nombre de una ISO Win10 fresca y hace esto, en orden:

1. Destruye la VM 106.
2. La recrea con el mismo VMID/RAM/disco/VLAN.
3. Arranca la instalación desatendida con el autounattend ISO preconstruido.
4. Espera al escritorio.
5. Pide una vez la instalación manual de `virtio-win-guest-tools.exe` por VNC (que aún no se puede automatizar, ver Parte 2).
6. Configura hostname, IP estática y DNS.

Después quedan dos pasos manuales (`ansible-playbook 07.5-join-extras.yml --limit ws01` y la reaplicación del audit). Usan los mismos playbooks documentados en partes anteriores, y por eso el script no los duplica.

Con esto, reconstruir WS01 son ~25 minutos en lugar de una tarde haciendo click en el instalador de Windows. Y con las alertas puestas desde el primer día, de una expiración te enteras por un aviso y no al intentar hacer login.

Lo siguiente es la Fase 10: la generación de ruido histórico, con el viaje hacia atrás en el reloj.

---

*Siguiente: [Parte 8: Un Día en el Reino: Generando Dos Años de Ruido Histórico]({% post_url es/2026-04-13-ad-dfir-lab-part8-historical-noise %})*

*Anterior: [Parte 7: El Rey de la Noche se Alza: Kali como Plataforma de Ataque]({% post_url es/2026-04-13-ad-dfir-lab-part7-kali %})*
