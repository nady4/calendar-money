---
sessionId: session-261208-022536-212f
---

# Requirements

### Objetivo
Reducir líneas repetidas en SCSS mediante abstracciones que se puedan mantener y reutilizar entre pantallas, conservando el aspecto y el comportamiento responsive existentes.

### Alcance
- Revisar las 18 hojas SCSS y detectar duplicaciones entre archivos y simplificaciones locales, incluyendo hojas grandes y estilos específicos de vistas.
- Extraer patrones reutilizables cuando reduzcan código o hagan la estructura más sencilla de mantener, sin forzar abstracciones que añadan complejidad.
- Reutilizar los placeholders de botones existentes en `src/styles/buttons.scss` en vez de recrear estilos equivalentes.
- Mantener las clases CSS, los `className` de React y las reglas específicas de cada vista.
- Conservar el aspecto y el comportamiento responsive; no abstraer breakpoints que solo comparten el valor pero no las reglas.

### Criterio de aceptación
La revisión cubre todas las hojas SCSS; el conjunto refactorizado tiene menos líneas y declaraciones repetidas, el build sigue compilando y se conservan las reglas y variantes propias de cada componente.

# Technical Design

### Implementación actual
El proyecto compila SCSS con Vite y Sass (`npm run build`). Las hojas están separadas por pantalla/componente. `src/styles/variables.scss` centraliza tokens de tema y `src/styles/buttons.scss` define placeholders (`%exit-button`, `%submit-button`, `%add-button`, `%delete-button`) que ya se extienden desde `form.scss`, `auth.scss`, `list.scss` y `ScanReview.scss`.

Hay solapamientos concretos: `auth.scss` y `form.scss` comparten la superficie de formulario y buena parte de los estilos de campos; `Budgets.scss` y `Stats.scss` repiten la superficie `.card` y la estructura de sus controles segmentados. Varias vistas repiten también declaraciones base de fondo, color y tipografía.

### Decisiones y cambios propuestos
- Añadir `src/styles/_shared.scss` para placeholders Sass de patrones realmente comunes, consumidos desde las hojas existentes con `@use`.
- Seguir el patrón de `buttons.scss`: usar `@extend` para bloques estáticos idénticos y reservar mixins para reglas con parámetros o variaciones reales. Mantener fuera de la abstracción propiedades como márgenes y paddings que dependen de cada pantalla.
- Revisar sistemáticamente todas las hojas: compartir patrones entre vistas y simplificar estructuras locales repetidas en hojas grandes cuando el resultado sea claro y mantenible.
- Revaluar las abstracciones ya implementadas y ampliar los parciales Sass según los hallazgos, conservando selectores, estados, estilos particulares y media queries.
- Comparar las declaraciones base entre vistas y abstraerlas solo si la equivalencia es real; no generalizar breakpoints por compartir únicamente el mismo valor.

### Estructura y flujo
Se mantienen las hojas de cada vista; estas consumen tokens y patrones compartidos sin cambios en JSX.

```mermaid
graph LR
  V[Hojas por vista] --> S[_shared.scss]
  V --> B[buttons.scss]
  S --> T[variables.scss]
  B --> T
```

### Archivos previstos
- Revisar las 18 hojas en `src/styles` y modificar solo aquellas donde el inventario confirme oportunidades de reducción o simplificación.
- Ampliar `src/styles/_shared.scss` o añadir parciales Sass adicionales únicamente cuando el inventario justifique su alcance y mantenibilidad.
- Mantener `src/styles/buttons.scss` como fuente de verdad para botones; incorporar cualquier patrón adicional solo si evita duplicación real.

# Testing

### Validación
- Ejecutar `npm run build` para verificar la compilación Sass y TypeScript/Vite.
- Comparar el número de líneas SCSS del conjunto modificado antes y después; confirmar que la abstracción no aumenta el total sin una justificación de mantenimiento.
- Revisar el CSS compilado de formularios, tarjetas y controles para comprobar que se mantienen los selectores, estados de foco/activo y media queries existentes.
- Ejecutar `npm run lint` como comprobación del proyecto; no se esperan cambios de JSX.

# Delivery Steps

### ✓ Step 1: Extraer superficies y campos de formulario reutilizables
Las hojas de autenticación, formulario y tarjetas comparten sus reglas Sass comunes sin perder sus ajustes locales.
- Crear `src/styles/_shared.scss` con placeholders para la superficie de formulario/tarjeta y los estilos comunes de campos, usando tokens de `variables.scss`.
- Adaptar `src/styles/auth.scss` y `src/styles/form.scss` para extender esos placeholders; mantener padding, espaciado y variantes específicos.
- Reutilizar la superficie compartida desde `src/styles/Budgets.scss` y `src/styles/Stats.scss` donde coincida con `.card`.

### ✓ Step 2: Consolidar controles compartidos y validar el resultado
Los controles segmentados comparten su estructura Sass, los estilos particulares siguen intactos y el proyecto compila correctamente.
- Aplicar el patrón compartido en `src/styles/Budgets.scss` y `src/styles/Stats.scss` para la estructura común de `.segmented` y `.stats-scope-toggle`, conservando sus estados y nombres de clase.
- Mantener `src/styles/buttons.scss` como fuente de verdad para botones; comprobar sus usos desde `form.scss`, `auth.scss`, `list.scss` y `ScanReview.scss` sin duplicar reglas locales.
- Extraer declaraciones base de vistas solo si reducen líneas netas y son idénticas; no generalizar los breakpoints específicos.
- Ejecutar `npm run build` y `npm run lint`, comparar las líneas SCSS modificadas y revisar que el CSS compilado conserve estados y reglas responsive.

### ✓ Step 3: Inventariar las hojas SCSS y clasificar oportunidades
La revisión amplia identifica oportunidades concretas en todas las hojas antes de ampliar el refactor.
- Enumerar las 18 hojas y establecer una referencia de líneas del conjunto.
- Detectar duplicación entre archivos y simplificaciones locales, incluyendo las hojas grandes; distinguir patrones idénticos de reglas que solo parecen similares.
- Registrar qué archivos necesitan cambios y cuáles deben permanecer intactos para proteger estilos propios.

### ✓ Step 4: Refactorizar las oportunidades adicionales
Las repeticiones justificadas quedan consolidadas sin alterar nombres de clases ni comportamiento.
- Aplicar las abstracciones compartidas o simplificaciones locales que reduzcan código y sean mantenibles.
- Conservar las diferencias intencionales de cada pantalla, los estados y las reglas responsive.
- Comparar las líneas antes y después y descartar cambios que aumenten el código sin una justificación clara.

### ✓ Step 5: Validar el refactor completo
Todas las hojas fueron revisadas y los cambios adicionales compilan conservando el CSS funcional.
- Ejecutar `npm run build` y `npm run lint`.
- Revisar los cambios CSS/SCSS y comprobar selectores, estados y media queries; comparar el total de líneas del conjunto revisado.