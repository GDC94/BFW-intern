# BFW private area: Inscripciones + rebrand

Objective: adapt the ARTBO private-area copy to BFW: replace "Tus Nominados" with an unlimited "Inscripciones" flow and rebrand ARTBO -> BFW.
Branch: `feat/bfw-inscripciones` (baseline `2f177eb`). Delivery: ask-on-risk. Test runner: `pnpm exec vitest run` + `pnpm exec tsc --noEmit` (after `pnpm exec next typegen`).

## Specs

- S1. "Tus Nominados debe cambiar por “Inscripciones”" (sidebar, titles, breadcrumbs, routes).
- S2. "Al darle clic, nos manda a esta página. Sin embnargo , debemos ahora tener un apartado de información y 3 opciones visibles para poder generar las inscripciones dentro de esta pantalla". User clarified (L3): "por ahora son solo dos. Quiza luego agregamos otra." -> two options visible in the page: Compradores, Invitados. Adding a third later should be a data change.
- S3. "Compradores (al dar clic, debo tener otra pantalla para inscribir tipo de comprador Nacional o Internacional)"
- S4. "Invitados (Nacionales o internacionales, y tipo: speaker, influencer, medios, etc. Aún por confirmar)". Assumption: guest flow mirrors buyers (Nacional/Internacional screen) and the guest type is a required select in the form with tentative options Speaker, Influencer, Medios, Otro.
- S5. "Es importante que no tengan límite como en ARTBO que solo se podían 3 y 3. Aquí deberíamos tener un botón de “Agregar una nueva inscripción” el cual habilita otro módulo de inscripción."
- S6. "Los campos de los formularios aún están pendientes por confirmar." Assumption: keep the existing ARTBO nominee fields as placeholders until the BFW fields arrive.
- S7. BFW logo from `/Users/gdc/Desktop/Group 163261.svg` replaces the ARTBO logo; user-visible "ARTBO" copy becomes "BFW".
- S8. Source: `/Users/gdc/Desktop/Formularios sitio privado.docx` (L7). Buyer forms, national and international: "Agregar: - Cargo (ej. Head Buyer, Comprador Senior Joyería, Dueño) - Su relación con este comprador: (selección múltiple): - Ya tienen una relación comercial activa – Tienen conversaciones en curso – Tienen negociaciones en curso – No tienen ningún tipo de relación". User (L8): "el input de cargo debe ser un select"; options accepted (L9): Dueño/a, Director/a de compras, Head Buyer, Comprador/a Senior, Comprador/a, Asistente de compras, Otro.
- S9. Buyer forms: "Nombre de la galería: Pasar a Nombre de la cuenta (ej: Dover Street Market)"; "Correo electrónico: Agregar: (personal, no genérico)"; "Solo los siguientes campos son obligatorios: 1. Nombre de la cuenta 2. Nombre completo del comprador 3. Cargo 4. Correo electrónico 5. Número de celular (personal, no genérico). 6. Su relación con este comprador". Every other buyer field becomes optional.
- S10. New form "INVITADO ESPECIAL" (replaces the tentative Invitados category of S4; one form, no Nacional/Internacional split — assumption): "Tipo de invitado* (selección múltiple): Creador de contenido / Líder de opinión / Periodista especializado / Consumidor de moda especializado"; "Nombre completo del invitado *"; "Perfil del invitado (pertinencia)*"; "Página web*"; "Cuenta de Instagram*"; "Tipo de documento (lista desplegable)"; "Número de documento"; "País y ciudad de residencia"; "Dirección de residencia"; "Correo electrónico * (personal, no genérico)"; "Número de celular con código del país * (personal, no genérico)"; "Idioma preferido para la comunicación (lista desplegable)"; "Su relación con este invitado * (selección múltiple): Tiene una relación activa con su marca / Acercamientos en curso / No tienen ningún tipo de relación". "* Campo obligatorio".
- S11. New form "EQUIPO DE TRABAJO ACREDITACIONES": "Perfil de la persona*: Diseñador (hasta 3) / Servicios (hasta 2)"; "Nombre completo de la persona*"; "Cargo*"; "Tipo de documento (lista desplegable)"; "Número de documento"; "País y ciudad de residencia"; "Dirección de residencia"; "Correo electrónico * (personal, no genérico)"; "Número de celular * (personal, no genérico)". User (L10): "si, un perfil por persona y con límite de cupos" -> single-select profile; at most 3 Diseñador and 2 Servicios per participant. This quota supersedes S5 for this form only. Assumption: staff "Cargo" is free text (the S8 select lists buyer roles).
- S12. Información y fechas: "A BFW no le sirve: - Logística y transporte de obras. El resto, funciona, adaptando los textos. Agregar: Concept Store: todo lo que necesitas saber para tu participación / Inmersión: postula tu marca en el espacio conceptual de BFW / Diálogos de industria: conoce los pasos que debes seguir para postularte". User (L8): "El contenido de las cards de informacion y fechas claves lo tenes que generar vos de manera creativa, pero que sea relacionado con el titulo."

## Tasks

| ID | Specs | Route | Status | Commit |
|----|-------|-------|--------|--------|
| T1 | S7 | inline (parallel with T2, disjoint surfaces) | done | b9fc35c |
| T2 | S1-S6 | delegated writer (parallel units + standing user delegation rule) | done | 471af35 |
| T3 | S8-S11 | delegated writer (parallel with T4, disjoint surfaces) | done | 7a4edc8, tests in next commit |
| T4 | S12 | delegated writer (parallel with T3, disjoint surfaces) | done | 16bf5b2 |

## Log

- L1 (2026-12-14, user): "Necesito crear dentro de este directorio, una replica de /Documents/BITO/artbo-intern. Luego, como es para otro evento, haremos modificaciones." -> copied without node_modules/.next/.git/.vercel; baseline commit `2f177eb`.
- L2 (2026-12-14, user): "primero vamos a hacer algunos cambios: Revisalos aca/Users/gdc/Downloads/AREA\ PRIVADA\ BFW.docx" (doc text quoted in S1-S6).
- L3 (2026-12-14, user): "por ahora son solo dos. Quiza luego agregamos otra. En cuanto al logo de BFW, aqui esta /Users/gdc/Desktop/Group\ 163261.svg"
- L4: Deferred, not in scope yet: localStorage keys keep the `artbo:*` prefix; admin event values ("ARTBO Feria", "Fin de Semana ARTBO"), favicons, info-page copy and image are ARTBO content pending BFW material. Engram mirror pending (Engram tools unavailable this session).
- L5 (2026-12-14): T1+T2 verified: `tsc --noEmit` exit 0; `vitest run` 40 files / 299 tests passed; eslint clean; `next build` exit 0 (writer). Browser check on dev: nav "Inscripciones"/"Documentos de BFW", in-page Compradores/Invitados options, empty list + "Agregar una nueva inscripción" -> `.../nueva`, guest form shows "Tipo de invitado". Known cosmetic gap: guest forms reuse buyer placeholder labels ("Nombre completo del comprador"), pending real fields (S6). Risk: none (new storage key `bfw:registrations:v1`, no existing BFW data). Next: real form fields, BFW info copy/image, favicons, admin event names.
- L6 (2026-12-14): Deployed to Vercel project `poc-bfw-manager` (team `gdc94s-projects`), production https://poc-bfw-manager.vercel.app from `3a5b3d5`. GitHub repo `GDC94/BFW-intern` (public); `main` fast-forwarded to the feature branch and both pushed; repo connected to the Vercel project, so pushes to `main` deploy to production.
- L7 (2026-12-14, user): "Tenemos que hacer modificaciones en el sitio: '/Users/gdc/Desktop/Formularios sitio privado.docx' analiza el documento y decime que entendiste" (doc text quoted in S8-S12).
- L8 (2026-12-14, user): "el input de cargo debe ser un select. El contenido de las cards de informacion y fechas claves lo tenes que generar vos de manera  creativa, pero que sea relacionado con el titulo."
- L9 (2026-12-14, user): "si" (accepts Cargo options listed in S8).
- L10 (2026-12-14, user): "si, un perfil por persona y con límite de cupos"
- L11: T3/T4 launched as two parallel writers (Writer trigger (a): independent units, disjoint surfaces: inscriptions vs articles). Engram mirror pending (Engram tools unavailable).
- L12 (2026-12-14): T4 done: logistics article + cover removed; new concept-store, inmersion, dialogos-de-industria articles with SVG covers; fechas-clave gains a convocatorias section. `vitest run src/lib/mock` 9/9 (parent re-ran). Risk: none (static mock content).
- L13 (2026-12-14): T3 written: catch-all route `inscripciones/[...path]`, scope-based API, multi-select as string[], `STAFF_PROFILE_QUOTAS`, legacy guest records skipped and galleryName mapped on read. Writer: vitest 41/330, tsc 0, eslint 0 errors, next build ok. Parent re-ran vitest: 41 files / 330 passed. Risk: item 1 (stored-data read path changes) -> independent verifier launched. RDD off (global).
- L14 (2026-12-14): Independent verifier on 7a4edc8: S8-S11 PASS, data risk PASS (old buyers keep every field; guests purged at next write; malformed records isolated, an improvement over the previous whole-list wipe). Probes P3 and P7 (edit into a full profile) added as regression tests in storage.test.ts (28/28), tsc 0. Open for the user: legacy guest records are deleted silently at the first write after deploy; old buyer records lack Cargo/relationship and count as incomplete; old `/inscripciones/invitados/...` URLs 404. Not pushed.
- L15 (2026-12-15, user): "si pushea" -> pushed feat/bfw-inscripciones and fast-forwarded main to bbace7a; Vercel production deploy Ready.
