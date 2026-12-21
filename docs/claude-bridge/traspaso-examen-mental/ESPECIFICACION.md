# Examen mental guiado: especificación del rediseño

Prototipo de referencia: `prototipo-examen-mental.html` (un solo archivo, sin dependencias; ábrelo en el navegador). Todo el contenido clínico está en el array `S` dentro del `<script>`.

## Objetivo
Sustituir el asistente actual de `/tools/examen-mental` (14 pasos con botones y Anterior/Siguiente) por una exploración guiada que:
1. Enseña: cada término tiene definición, ejemplo literal y diagnóstico diferencial.
2. Evita omisiones: cada apartado muestra si está explorado o no, y el riesgo es obligatorio.
3. Redacta la nota formal en vivo, lista para copiar a la historia clínica.

## Pantallas y navegación
- **Escritorio (>1180 px):** 3 columnas. Barra lateral de apartados con su estado y una barra de progreso | apartado actual | nota en vivo.
- **Tableta (760–1180 px):** barra lateral y apartado; la nota se abre como panel lateral desde la barra inferior.
- **Móvil (<760 px):** pestañas horizontales con scroll arriba; barra inferior fija con «Anterior», «Nota (n.º de alertas)» y «Siguiente».
- Enlace profundo por hash (`#pensamiento`). Atajos: ← → para cambiar de apartado y `/` para abrir el buscador.
- **Modos:** *Aprendizaje* (con ⓘ, fichas e introducción) y *Rápido* (solo botones y nota). La preferencia se guarda en localStorage (`em-mode`).

## Modelo de datos
```
Apartado { id, name, intro?, skel? (esqueleto), must? (obligatorio), groups[], qs[] (preguntas), tips[] (que no se te pase) }
Grupo    { id, l (etiqueta), nl? (etiqueta en la nota; '' = sin etiqueta), norm? (frase si no hay hallazgos), req? (obligatorio en Riesgo), it[] }
Término  { id, t (término), n (frase para la nota), d (definición), e (ejemplo literal), c (no confundir con), k (palabras clave coloquiales para el buscador), f (banderas) }
```
Banderas de `f` (combinables):
- `o`: descartar causa orgánica o tóxica.
- `u`: posible urgencia, avisa al adjunto.
- `f`: posible causa farmacológica.
- `r`: obliga a explorar el riesgo.
- `n`: hallazgo negativo explícito; cuenta como explorado, no como hallazgo.

## Estado de cada apartado
- **No explorado:** nada marcado.
- **Sin alteraciones:** solo hay negativos `n`, o se pulsó «Explorado: sin alteraciones».
- **Con hallazgos:** hay al menos un término que no es `n`.
- **Riesgo:** no tiene botón de «sin alteraciones». Queda completo solo cuando cada grupo `req` (ideación suicida, heteroagresividad y menores o dependientes a cargo) tiene algo marcado. Si no, queda «Incompleto».
- Cuando ya hay hallazgos, el botón pasa a «Resto sin alteraciones»: los grupos vacíos se rellenan con su frase `norm`.

## Generación de la nota
Por apartado, en orden: `**Nombre.** ` y luego cada grupo con selección como `Etiqueta: frase1, frase2`; los grupos vacíos con «sin alteraciones» activo usan `norm`. Al final se añade el texto libre («Matices o cita literal»). Los apartados no explorados salen como `[no explorado]`, y Riesgo incompleto como `[pendiente: completar exploración de riesgo]`.
«Copiar nota» copia texto plano, con un renglón por apartado. Si falta Riesgo, primero pide una confirmación en el propio botón.

## Alertas (en vivo, en el apartado y en la nota)
Son líneas compactas que se despliegan al tocarlas e indican qué términos las disparan.
- `u` → «Posible urgencia: avisa al adjunto».
- Algún `r` con Riesgo sin completar → «Falta explorar el riesgo», con un botón para ir a Riesgo.
- `o` → estudio orgánico básico (constantes, glucemia, iones, función renal y hepática, hemograma, TSH, tóxicos y revisión de fármacos; neuroimagen o neurología según la clínica), ajustado al protocolo local.
- `f` → revisar antipsicóticos, cambios de dosis, ISRS, litio e interacciones.

## Buscador «¿Cómo describo esto?»
Normaliza el texto (minúsculas y sin acentos) y lo divide en palabras de más de 2 letras. Puntuación: +5 si coincide con el término, +3 con las palabras clave y +1 con la definición, el ejemplo o el diferencial. Se muestran los resultados con al menos max(2, máximo/3) puntos, hasta 10. Cada resultado permite «Añadir a la nota» o «Ver en su apartado».

## Privacidad (requisito)
- Sin backend ni analítica de contenido: el estado vive solo en memoria y se pierde al recargar.
- Ningún dato del paciente va a localStorage, a la URL ni a un servidor.
- Debe mostrarse un aviso de no introducir datos identificativos.

## Contenido
- Completos: **Pensamiento** (curso, forma, tipo de idea, temática y características del delirio), **Percepción** (modalidades, características de las voces, conducta observada y extrañeza) y **Riesgo** (suicidio, autolesiones, heteroagresividad, menores o dependientes y factores).
- En esqueleto (sin fichas): Aspecto, Conciencia y atención, Orientación, Memoria, Lenguaje, Afecto, Psicomotricidad, Sueño y apetito, Juicio e insight.
- Los textos clínicos son borradores y necesitan revisión clínica antes de producción. NICE NG225 se cita solo por su postura general sobre las escalas de riesgo.

## Pendiente
- Completar las fichas de los apartados en esqueleto.
- Decidir el formato de la nota: un renglón por apartado o párrafo continuo.
- Revisión clínica de todos los textos.
