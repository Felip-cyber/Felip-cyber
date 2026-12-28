# Kit de Envío — Meta App Review (AliadoSoft `1840887047115831`)

> **Cuándo usar este kit:** únicamente **después** de que Meta Business Suite (`2002864170361246`) cambie el estado de **Verificación del negocio (`RAMIREZ NOGUERA JAVIER FELIPE`)** de `En revisión` a **`Verificado`**, y desde tu **Google Chrome normal de Windows** (fuera de Antigravity).

---

## 1. URLs obligatorias en Configuración de la app → Básica

| Campo en Meta for Developers | URL exacta |
|---|---|
| **URL de la política de privacidad** | `https://aliadosoft.com/privacidad/` |
| **URL de condiciones del servicio** | `https://aliadosoft.com/terminos/` |
| **URL de eliminación de datos del usuario** | `https://aliadosoft.com/eliminacion-datos/` |
| **Dominios de la app** | `aliadosoft.com` |
| **Correo de contacto** | `contacto@aliadosoft.com` |

---

## 2. Permisos a solicitar con Acceso Avanzado (`Advanced Access`)

1. `instagram_manage_comments`
2. `instagram_manage_messages`
3. `instagram_business_basic`
4. `instagram_business_manage_comments`
5. `instagram_business_manage_messages`
6. `pages_manage_metadata`
7. `pages_manage_engagement`

---

## 3. Justificación lista para pegar en Meta App Review

### `instagram_manage_comments` / `instagram_business_manage_comments`
> AliadoSoft receives webhook notifications when a user publicly comments a specific demo keyword (e.g., `CLINICA`, `TALLER`, `VETERINARIA`, `RESTAURANTE`) on our own Instagram Reels. We use this permission solely to detect the requested sector and reply politely to that comment confirming that we sent the requested demo information via direct message. We do not scrape, store, or sell third-party user data.

### `instagram_manage_messages` / `instagram_business_manage_messages`
> When a user comments a keyword on our own Instagram Reel or sends a direct message to our business account (`@aliadosoft.col`), AliadoSoft uses this permission to send the requested demo link and answer follow-up questions about our business automation software via automated AI assistant, always allowing the user to request human support at any time.

### `instagram_business_basic` / `pages_manage_metadata` / `pages_manage_engagement`
> Required to verify ownership of our connected Instagram Professional account and Facebook Page (`Aliado Soft`), subscribe our webhook endpoint (`https://n8n.aliadosoft.com/webhook/aliadosoft-instagram-dm`), and deliver replies only on assets owned and managed by our business portfolio.

---

## 4. Guion del video screencast (60–90 segundos, sin cortes)

1. **(0–15 s)** Mostrar la pantalla de `https://aliadosoft.com/` y la URL `https://aliadosoft.com/privacidad/`.
2. **(15–35 s)** Mostrar la app de Meta/Instagram conectada y un Reel real de `@aliadosoft.col`.
3. **(35–55 s)** Desde una cuenta tester autorizada, comentar la palabra clave `CLINICA` en ese Reel.
4. **(55–75 s)** Mostrar en tiempo real que llega: (a) la respuesta pública al comentario y (b) el mensaje directo (DM) con el enlace de la demo.
5. **(75–90 s)** Mostrar brevemente la ejecución exitosa en `n8n` (`VrY1JylCuhdKCj2q`) y la página `https://aliadosoft.com/eliminacion-datos/`.

---

## 5. Checklist antes de enviar
- [ ] `https://aliadosoft.com/privacidad/` devuelve `HTTP 200`
- [ ] `https://aliadosoft.com/eliminacion-datos/` devuelve `HTTP 200`
- [ ] `https://aliadosoft.com/terminos/` devuelve `HTTP 200`
- [ ] Verificación del negocio en Meta Business Suite = **`Verificado`**
- [ ] `@aliadosoft.col` recuperada y con 2FA activado
- [ ] Screencast subido en formato MP4 claro (1080p)
- [ ] Enviar desde **Chrome normal de Windows** (nunca desde el navegador interno de Antigravity)
