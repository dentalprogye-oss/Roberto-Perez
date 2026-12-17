# Design Brief · Roberto Pérez (robertoperez.com)

## 1. La idea (una frase) y el mundo visual
- **Mundo principal**: Editorial revista + Lujo silencioso (`kinfolk.com`, `aesop.com`, `bottegaveneta.com`).
- **La idea**: En esta página, *la trayectoria de casi tres décadas de Roberto Pérez sobre escenarios internacionales* se vuelve *una monografía editorial en negro obsidiana, marfil cálido y champán, donde sus fotografías reales de auditorios y su obra publicada sostienen cada afirmación sin adornos de plantilla*.
- **La cosa viva**:
  1. **Diagnóstico interactivo de contratación y asesoría empresarial**: organizadores de eventos y directivos eligen su perfil (*Empresa en inicio*, *Compañía en operación*, *Convención o seminario*), consultan los formatos, duración y temas reales aplicables, y prellenan automáticamente el formulario de solicitud.
  2. **Archivo internacional filtrable por país confirmado** (Puerto Rico, Estados Unidos, México, Colombia, Perú, Bolivia, República Dominicana, Guatemala, España) con fotografías reales y ciudades documentadas.
  3. **Selector funcional de Tema Oscuro / Claro** con persistencia en `localStorage` y transición sin recarga.

## 2. Qué SÍ y qué NO
- **SÍ**:
  - Protagonismo absoluto de Roberto con sus fotografías reales (retrato de estudio en el Hero, auditorios reales, seminarios con público sosteniendo el libro, video real en Puerto Rico, foto real con Kerensa Luciano).
  - Asimetría editorial y contraste de ritmo entre secciones (superficies en `#0A0B0E`, `#141619`, `#202328` y un respiro editorial en marfil `#F5F3EE`).
  - Tipografía con escala fuerte (display ≥ 4.5× respecto al cuerpo de 17px), máximo 2 familias (`Playfair Display` + `Manrope`) y 6 tamaños reales.
  - Posicionamiento corporativo explícito de la Asesoría Empresarial diferenciada para empresas nacientes y consolidadas.
  - Portada y mockup 3D originales de *MULTINIVEL — Cómo Prospectar y Duplicar Masivamente*.
- **NO**:
  - Cajas con íconos arriba o rejillas de 3 tarjetas idénticas.
  - Degradados dorados, brillos, paneles translúcidos con desenfoque tipo vidrio, ni bordes dorados omnipresentes.
  - Etiquetas en mayúsculas chiquitas con tracking encima de los títulos.
  - Titulares de más de 2 líneas en escritorio, tablet o móvil.
  - Testimonios inventados, cifras sin respaldo o fotos de stock / IA que sustituyan a Roberto.

## 3. Paleta cromática (con contraste AA verificado)
### Tema Oscuro (predeterminado)
- `--bg`: `#0A0B0E` (Negro profundo)
- `--surface`: `#141619` (Negro grafito)
- `--surface-2`: `#202328` (Gris oscuro)
- `--ink`: `#F5F3EE` (Blanco cálido · contraste 17.6:1 sobre `#0A0B0E`)
- `--ink-muted`: `#C9C4B8` (Tinta secundaria cálida · contraste 10.7:1 sobre `#0A0B0E`)
- `--accent`: `#D2AE63` (Dorado champán)
- `--accent-2`: `#A9894D` (Dorado secundario)
- `--accent-ink`: `#0A0B0E` (Contraste 9.2:1 sobre `#D2AE63`)

### Tema Claro
- `--bg`: `#F5F3EE` (Marfil cálido)
- `--surface`: `#EBE7DF` (Piedra marfil)
- `--surface-2`: `#DFDAD0` (Gris piedra)
- `--ink`: `#111317` (Negro carbón · contraste 16.4:1 sobre `#F5F3EE`)
- `--ink-muted`: `#3A3D45` (Contraste 9.6:1 sobre `#F5F3EE`)
- `--accent`: `#D2AE63`
- `--accent-2`: `#8F6F36`
- `--accent-ink`: `#111317` (Contraste 8.8:1 sobre `#D2AE63`)

## 4. Tipografía y escala
- `--font-display`: `'Playfair Display', Georgia, serif`
- `--font-body`: `'Manrope', -apple-system, BlinkMacSystemFont, sans-serif`
- Escala (6 tamaños):
  - Display (`h1`): `clamp(3.25rem, 6.2vw, 5.75rem)` (~92px en 1440px, 52px en 390px)
  - H2: `clamp(2rem, 3.6vw, 3.25rem)` (~52px)
  - H3: `clamp(1.375rem, 2vw, 1.75rem)` (~28px)
  - Lead: `clamp(1.125rem, 1.35vw, 1.3125rem)` (~21px)
  - Body: `1.0625rem` (17px)
  - Small: `0.875rem` (14px)

## 5. Movimiento
- Capa discreta con GSAP + ScrollTrigger (sin Lenis invasivo para no interferir con formularios ni navegación directa por anclas; transiciones suaves nativas + reveals escalonados de 16–24px en `transform`/`opacity` una sola vez, con soporte total para `prefers-reduced-motion`).
