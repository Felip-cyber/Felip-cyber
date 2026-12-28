# Política de Seguridad y Continuidad — Aliado Soft

Este documento establece las políticas de seguridad, protección de datos y continuidad operativa del proyecto conforme a la **Directiva Permanente CTO**.

## 1. Reporte de Vulnerabilidades
Si detectas una vulnerabilidad de seguridad, **no** abras un issue público. Reporta de forma privada a:
- **Correo:** `contacto@aliadosoft.com`
- **Asunto:** `[SECURITY] <proyecto> - <resumen>`
- Tiempo objetivo de acuse de recibo: 24–48 horas hábiles.

## 2. Secretos y Configuración
- Prohibido almacenar API Keys, tokens, contraseñas o claves privadas en código fuente o historial Git.
- Usar variables de entorno y Secret Managers en staging/producción (`.env` excluido en `.gitignore`, `.env.example` sin valores reales).
- Redacción obligatoria de credenciales y PII en logs.

## 3. Protección de Datos y Privacidad
- Cumplimiento orientado a la **Ley 1581 de 2012** y **Ley 2300 de 2023** en Colombia (minimización, autorización, retención y eliminación controlada).
- Cifrado en tránsito (HTTPS/HSTS) y control de acceso por mínimo privilegio.

## 4. Copias de Seguridad y Recuperación
- Ningún backup se considera válido hasta verificar su restauración controlada (`PRAGMA integrity_check` o equivalente) y conteos de filas/checksums.
- Prohibida la restauración destructiva sobre producción sin autorización explícita.

## 5. Respuesta a Incidentes
1. Detección y clasificación de severidad (`CRÍTICO` / `ALTO` / `MEDIO` / `BAJO`).
2. Contención y revocación/rotación inmediata de credenciales comprometidas.
3. Investigación de causa raíz y erradicación.
4. Recuperación desde respaldos verificados y validación posterior.
5. Informe post-incidente y prevención de regresión.

## 6. Directiva Permanente CTO
1. Ningún cambio debe comprometer la seguridad.
2. Ninguna tarea debe perder continuidad por una interrupción.
3. Ningún secreto debe exponerse.
4. Ningún backup es válido sin prueba de restauración.
5. Ninguna funcionalidad crítica llega a producción sin pruebas.
6. Ningún despliegue queda sin verificación ni estrategia de rollback.
7. Ninguna vulnerabilidad crítica se oculta.
8. Ninguna dependencia se agrega sin evaluar riesgo y licencia.
