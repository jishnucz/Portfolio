# Archived: the first 3D world (v1)

The original React + three.js world (auto-rickshaw rover, districts, in-world demos:
neural playground, TrueGlyph lab, crop-decision game). Replaced by `game/`, the port
of Bruno Simon's folio-2025. Kept here only so the work isn't lost; nothing imports it,
and its unit tests (`tests/`) are outside the Vitest glob.

To bring it back: move `src-world/` to `src/world/`, the tests to `tests/unit/`, and
restore the `/world` lazy route in `src/App.jsx`.
