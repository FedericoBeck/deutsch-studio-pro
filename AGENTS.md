# AGENTS.md — Deutsch-Studio Pro (`deutsch-studio-pro`)

## Alcance estricto del workspace
- Este proyecto corresponde **EXCLUSIVAMENTE** a la plataforma personal de alemán **B2 → C2** (con hub de repaso **A1 → C2**) de **Federico** (`FedericoBeck/deutsch-studio-pro`).
- **No leer ni modificar** otros proyectos como `deutsch-maite` o `english-studio`.

## URL viva (PWA)
- `https://federicobeck.github.io/deutsch-studio-pro/`

## Arquitectura
- **Editar siempre los fuentes en `src/`**, nunca editar `index.html` a mano:
  - `src/data_modules.js`
  - `src/data_advanced.js`
  - `src/data_fundamente.js`
  - `src/otto_and_engine.js`
- Compilar con `node scripts/build.cjs`, que realiza además una auditoría estricta de clases CSS contra `UTILS`.
- Todas las rutas en `scripts/` son relativas a la raíz del repositorio (sin dependencias de artefactos externos ni chats previos).

## Mascota y reglas pedagógicas
- **Otto 🦉** es el coach socrático: **nunca** incluir la respuesta exacta dentro de `ottoHint` (tener cuidado incluso con coincidencias de palabras en español, por ejemplo `"es"` cuando la respuesta alemana es `"es"`).
- Mantener los **6 módulos B2→C2**, el hub independiente **`⚡ Tages-Mix (∞)`**, el hub independiente **`🧱 A1→C2 (∞)`**, las **20 medallas**, las **30 Sprachperlen** y **`Sprech-Labor`** (18 pistas Shadowing + grabadora local `90s-Monolog`).

## Audio neural dual
- Generar MP3s faltantes con:
  - `uv run --with edge-tts python3 scripts/gen_audio.py`
- Alterna automáticamente entre `de-DE-TanjaNeural` y `de-DE-ConradNeural`.

## PWA
- Si se modifican `index.html`, `manifest.webmanifest` o archivos en `icons/`, incrementar `CACHE_NAME` en `sw.js` (actualmente `deutsch-studio-pro-v2`).

## Verificación y despliegue
```bash
node scripts/build.cjs && node scripts/verify.cjs
git push origin main
```
