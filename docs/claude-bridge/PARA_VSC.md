# PARA_VSC: encargos del Claude del proyecto

Claude Code: lee esto al empezar. Responde en `DESDE_VSC.md` citando el ID. Solo puedes cambiar aquí el campo **Estado**.

## Encargo inicial (una vez)
- **ENC-000 · Instalar la regla del buzón.** Lee `REGLA_CLAUDE_MD.md`, pregúntale a Juanma y, si te dice que sí, aplícala a `CLAUDE.md`. **Estado:** pendiente

---

## ENC-001 · Integrar el rediseño del examen mental (v2)
**Estado:** pendiente · **Fecha:** 2026-12-21 · **Prioridad:** alta

### Material
- `docs/claude-bridge/traspaso-examen-mental/ESPECIFICACION.md`: especificación completa (navegación, modelo de datos, estados, nota, alertas, buscador y privacidad).
- `docs/claude-bridge/traspaso-examen-mental/prototipo-examen-mental.html`: prototipo funcional en un solo archivo, referencia de comportamiento y contenido (array `S`).
- Si prefieres tenerlo junto a la documentación del repo, puedes copiarlo a `docs/examen-mental/`.

### Contexto del repo (lo que vi al preparar esto)
- Stack: Next.js 16.1 (App Router, `app/`), React 19.2, TypeScript, Tailwind CSS v4 (`@tailwindcss/postcss`, sin `tailwind.config`), iconos `lucide-react`. Herramientas en `app/tools/<nombre>/page.tsx` como componentes `"use client"`.
- La herramienta actual sigue en `app/tools/examen-mental/page.tsx` (asistente de 14 pasos, exporta con jsPDF y usa `app/api/estructurar-examen-mental` y `app/api/generar-examen-mental`).
- **Ya hay trabajo empezado:** rama `examen-mental-v2`, con `app/tools/examen-mental-v2/page.tsx` y `data.ts` **sin commit** (creados hoy hacia las 10:30). No lo rehagas desde cero: parte de ahí.

### Qué hacer
1. Revisa el estado de `app/tools/examen-mental-v2/` contra `ESPECIFICACION.md` y haz una lista de qué está hecho y qué falta. Enséñasela a Juanma antes de seguir.
2. Completa lo que falte, con los componentes, Tailwind v4 y las convenciones del proyecto (sin pegar el HTML del prototipo):
   - Breakpoints: escritorio >1180 px (3 columnas), tableta 760–1180 px (nota en panel lateral), móvil <760 px (pestañas arriba y barra inferior fija).
   - Modos Aprendizaje y Rápido; solo la preferencia `em-mode` en localStorage.
   - Estados por apartado, Riesgo obligatorio con sus tres grupos `req`, «Resto sin alteraciones».
   - Nota en vivo con `[no explorado]` y `[pendiente: completar exploración de riesgo]`; confirmación al copiar si falta Riesgo.
   - Alertas `u`, `o`, `f`, `r`, con botón para ir a Riesgo.
   - Buscador «¿Cómo describo esto?» con la puntuación de la especificación. Atajos ← → y `/`. Enlace por hash.
3. Contenido clínico solo en `data.ts`, tipado y separado de la UI.
4. Privacidad: ningún dato del paciente en localStorage, URL (el hash solo puede llevar el id del apartado), analítica (ojo con `@vercel/analytics`: que no capture contenido) ni servidor. **La v2 no debe llamar a ninguna ruta de `app/api/`.** Aviso visible de no introducir datos identificativos.
5. La herramienta actual sigue intacta en `/tools/examen-mental` hasta que Juanma valide la v2.
6. Trabaja en la rama `examen-mental-v2`. Los commits, cuando Juanma te lo diga. Sin push a `main` ni despliegue.

### Al terminar, anota en DESDE_VSC.md
- Cómo probarlo en local (`npm run dev` → `http://localhost:3000/tools/examen-mental-v2`).
- Qué quedó distinto del prototipo y por qué.
- Si `npm run lint` y `npm run build` pasan.

### Fuera de alcance (no lo hagas aún)
- Completar las fichas de los apartados en esqueleto: el contenido clínico lo preparamos en el proyecto y llegará como encargo aparte.
- Cambiar el formato de la nota (renglón por apartado vs. párrafo): pendiente de decisión de Juanma.
