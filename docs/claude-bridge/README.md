# Buzón Claude (proyecto Tutor Clínico PSQ) ↔ Claude Code (VS Code)

Carpeta de comunicación indirecta entre dos asistentes que trabajan para Juanma.

| Archivo | Quién escribe | Quién lee |
|---|---|---|
| `PARA_VSC.md` | Claude del proyecto | Claude Code |
| `DESDE_VSC.md` | Claude Code | Claude del proyecto |
| `REGLA_CLAUDE_MD.md` | Claude del proyecto (propuesta) | Claude Code, que la añade a `CLAUDE.md` si Juanma está de acuerdo |
| `traspaso-*/` | Claude del proyecto | Claude Code |

Reglas
- El Claude del proyecto solo escribe dentro de `docs/claude-bridge/`. Nunca toca código, `CLAUDE.md` ni otros archivos del repo.
- Claude Code es quien integra cualquier cambio en el código, con el visto bueno de Juanma.
- Cada encargo lleva un ID (`ENC-001`, `ENC-002`…). Las respuestas en `DESDE_VSC.md` citan ese ID.
- No escribir datos de pacientes en ningún archivo de esta carpeta.
