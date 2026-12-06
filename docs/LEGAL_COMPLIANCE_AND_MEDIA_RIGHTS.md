# Auditoría de Cumplimiento Legal y Derechos de Medios — ALIADO SOFT (`aliadosoft.com`)

**Fecha:** 2026-12-04  
**Jurisdicción principal:** República de Colombia

---

## 1. Verificación de Derechos de Imágenes y Videos (21 Activos Locales)

Se auditaron todas las etiquetas `<img>`, `<video>` y `poster` en `index.html`.  
**Resultado:** **0 imágenes externas** (se eliminó `https://images.unsplash.com` de `_headers` porque no se utiliza ninguna imagen de Unsplash ni de bancos externos).

| Recurso | Tipo | Uso en `index.html` | Origen / Estado de Derechos |
| :--- | :--- | :--- | :--- |
| `assets/logos/aliadosoft_icono_nav.png` | PNG | Logo navbar, menú móvil y footer | Marca propia de Aliado Soft |
| `assets/hero_original_tech.jpg` | JPG | Poster Hero + `og:image` / `twitter:image` | Activo local propio del proyecto |
| `assets/videos/hero_aliadosoft_live.mp4` | MP4 | Video Hero principal | Video propio generado para Aliado Soft |
| `assets/projects/car-center/hero.jpg` | JPG | Poster caso Agenda Car Center | Captura/activo propio del proyecto |
| `assets/projects/asados/hero.jpg` | JPG | Poster caso Asados IA | Captura/activo propio del proyecto |
| `assets/projects/felipe-bike/workshop.jpg` | JPG | Poster caso Felipe Bike SaaS | Captura/activo propio del proyecto |
| `assets/projects/kronosport/hero.jpg` | JPG | Poster caso KronoSport | Captura/activo propio del proyecto |
| `assets/projects/nativa/preview.jpg` | JPG | Poster caso NATIVA Platform | Captura/activo propio del proyecto |
| `assets/projects/cotizamudanzas/hero_v2.jpg` | JPG | Poster caso y landing CotizaMudanzas | Composición propia con capturas reales del software |
| `assets/videos/demos/demo_car_center.mp4` | MP4 | Demo Agenda Car Center | Grabación propia de demo |
| `assets/videos/demos/demo_asados.mp4` | MP4 | Demo Asados IA | Grabación propia de demo |
| `assets/videos/demos/demo_felipe_bike.mp4` | MP4 | Demo Felipe Bike SaaS | Grabación propia de demo |
| `assets/videos/demos/demo_kronosport.mp4` | MP4 | Demo KronoSport | Grabación propia de demo |
| `assets/videos/demos/demo_nativa.mp4` | MP4 | Demo NATIVA Platform | Grabación propia de demo |
| `assets/videos/demos/demo_cotizamudanzas_v2.mp4` | MP4 | Demo CotizaMudanzas (portada y `/cotizamudanzas/`) | Video HD propio con narración y capturas reales |
| `assets/videos/servicios/srv_2.jpg` / `.mp4` | JPG/MP4 | Servicio: Presencia digital | Video/poster generado con Google Flow (commit `0516257`) |
| `assets/videos/servicios/srv_4.jpg` / `.mp4` | JPG/MP4 | Servicio: Automatización e IA | Video/poster generado con Google Flow (commit `0516257`) |
| `assets/videos/servicios/srv_5.jpg` / `.mp4` | JPG/MP4 | Servicio: Digitalización empresarial | Video/poster generado con Google Flow (commit `0516257`) |
| `assets/videos/servicios/srv_8.jpg` / `.mp4` | JPG/MP4 | Servicio: Operación administrada | Video/poster generado con Google Flow (commit `0516257`) |

> **Nota de gobernanza sobre derechos:** Todos los archivos son locales (sin hotlinking ni stock de terceros con atribución pendiente). Se recomienda conservar los comprobantes/términos de uso comercial de Google Flow y las marcas de clientes en demos (Agenda Car Center, KronoSport, Felipe Bike, Asados IA, NATIVA) como respaldo ante terceros.

---

## 2. Revisión de Cumplimiento Normativo (Colombia)

| Norma | Requisito Clave | Implementación en `aliadosoft.com` | Estado |
| :--- | :--- | :--- | :--- |
| **Ley 1581 de 2012 & Decreto 1377 de 2013** (Habeas Data) | Política de privacidad, finalidad explícita, derechos ARCO, consentimiento previo, expreso e informado, minimización de datos. | Modal `#legal-modal` (pestaña Privacidad), minimización en `#contact-form` (solo Nombre, WhatsApp, Necesidad y Descripción obligatorios), Casilla 1 obligatoria no pre-marcada. | Cumplido |
| **Ley 2300 de 2023** ("Dejen de Fostar") | Autorización separada para comunicaciones comerciales y canales autorizados. | Casilla 2 independiente y opcional en `#contact-form` especificando WhatsApp y correo electrónico. | Cumplido |
| **Ley 1480 de 2011** (Estatuto del Consumidor) | Identificación del proveedor, derecho de retracto (Art. 47, 5 días hábiles), reversión del pago (Art. 51 / Decreto 587/2016) y política de reembolsos clara. | Modal `#legal-modal` (pestañas Términos y Reembolso) + identificación y correo en footer. | Cumplido |
| **Ley 527 de 1999** (Comercio Electrónico) | Validez y trazabilidad de mensajes de datos y aceptación electrónica. | Registro `recordConsentAcceptance()` con ID único, fecha/hora ISO, canal y versión de políticas (`2026-12-04`), guardado en `localStorage` (exportable `.json`) y adjuntado al envío por WhatsApp/Correo. | Cumplido (límite estático documentado) |
| **Cookies y Transparencia** | Informar cookies/almacenamiento y permitir control al usuario. | Política de Cookies + banner `#cookie-banner` (`Aceptar todas` / `Solo esenciales`) + enlace `"Preferencias de Cookies"` en footer. 0 cookies publicitarias. | Cumplido |

> **Nota legal:** Esta implementación cubre los requisitos técnicos y documentales estándar para portales comerciales en Colombia; se recomienda revisión final por abogado local si Aliado Soft formaliza razón social/NIT específico para añadirlo al encabezado de los documentos legales.
