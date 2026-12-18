---
title: Guía
description: Cómo funcionan la pausa, los descansos, la lista de webs y el atajo de Pausa.
---

# Guía

## La pausa

Con el focus encendido, al abrir una web de tu lista verás la pantalla de espera. Pasados 5 segundos, eliges:

- **Volver** te lleva a la última página que no esté en tu lista. Si no hay ninguna, cierra la pestaña.
- **Entrar 5 min** abre la web. Cuando acaban los 5 minutos, Pausa vuelve a preguntar.

La cuenta atrás solo corre mientras la miras. Si cambias de pestaña, empieza de nuevo cuando vuelves.

## Páginas que ya tenías abiertas

Al encender el focus también se pausan las pestañas abiertas. Pausa las tapa sin recargarlas, así que lo que estabas escribiendo sigue ahí, y para los vídeos y audios.

En una página tapada, **Volver** te lleva a otra pestaña y deja esa como estaba.

## Descansos

Con el focus encendido, el menú permite desactivarlo **30 min** o **1 h**. Vuelve solo, o cuando pulsas **Reactivar ya**.

El descanso para el reloj: si te quedaban 33 minutos de focus, al terminar te siguen quedando 33.

## Tu lista

| Escribes | Qué tiene pausa |
|---|---|
| `reddit.com` | Todo Reddit, con sus versiones `www`, `m`, `mobile`, `old` y `new` |
| `youtube.com/shorts` | Solo los Shorts. El resto de YouTube se abre como siempre |
| `web.whatsapp.com` | WhatsApp Web, pero no `whatsapp.com` |

Cualquier otro subdominio es una web distinta. Con `youtube.com` en tu lista, `music.youtube.com` se sigue abriendo.

En esa misma página puedes cambiar los segundos de espera, los minutos dentro antes de volver a preguntar y el idioma.

## Atajo de teclado

++alt+shift+f++ enciende y apaga el focus, con la última duración que usaste. El menú se abre un momento para enseñarte el resultado.

Para cambiarlo, abre `chrome://extensions/shortcuts`, o `brave://extensions/shortcuts` en Brave.

## Me ha dejado entrar

Comprueba esto, en este orden:

1. **El focus está apagado.** El icono no muestra minutos. Guardar la lista no enciende el focus.
2. **Has entrado hace menos de 5 minutos.** La web sigue abierta hasta que acabe ese tiempo.
3. **Estás en otro perfil o en una ventana privada.** Cada perfil del navegador tiene su propia Pausa, y en las ventanas privadas no funciona.
4. **La dirección no es la de tu lista.** Compáralas: `whatsapp.com` y `web.whatsapp.com` son webs distintas.

Si te sigue dejando entrar, [abre un issue](https://github.com/sergio-gimenez/pausa/issues).
