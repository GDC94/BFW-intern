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

## Tasks

| ID | Specs | Route | Status | Commit |
|----|-------|-------|--------|--------|
| T1 | S7 | inline (parallel with T2, disjoint surfaces) | done | b9fc35c |
| T2 | S1-S6 | delegated writer (parallel units + standing user delegation rule) | done | 471af35 |

## Log

- L1 (2026-12-14, user): "Necesito crear dentro de este directorio, una replica de /Documents/BITO/artbo-intern. Luego, como es para otro evento, haremos modificaciones." -> copied without node_modules/.next/.git/.vercel; baseline commit `2f177eb`.
- L2 (2026-12-14, user): "primero vamos a hacer algunos cambios: Revisalos aca/Users/gdc/Downloads/AREA\ PRIVADA\ BFW.docx" (doc text quoted in S1-S6).
- L3 (2026-12-14, user): "por ahora son solo dos. Quiza luego agregamos otra. En cuanto al logo de BFW, aqui esta /Users/gdc/Desktop/Group\ 163261.svg"
- L4: Deferred, not in scope yet: localStorage keys keep the `artbo:*` prefix; admin event values ("ARTBO Feria", "Fin de Semana ARTBO"), favicons, info-page copy and image are ARTBO content pending BFW material. Engram mirror pending (Engram tools unavailable this session).
- L5 (2026-12-14): T1+T2 verified: `tsc --noEmit` exit 0; `vitest run` 40 files / 299 tests passed; eslint clean; `next build` exit 0 (writer). Browser check on dev: nav "Inscripciones"/"Documentos de BFW", in-page Compradores/Invitados options, empty list + "Agregar una nueva inscripción" -> `.../nueva`, guest form shows "Tipo de invitado". Known cosmetic gap: guest forms reuse buyer placeholder labels ("Nombre completo del comprador"), pending real fields (S6). Risk: none (new storage key `bfw:registrations:v1`, no existing BFW data). Next: real form fields, BFW info copy/image, favicons, admin event names.
- L6 (2026-12-14): Deployed to Vercel project `poc-bfw-manager` (team `gdc94s-projects`), production https://poc-bfw-manager.vercel.app from `3a5b3d5`. GitHub repo `GDC94/BFW-intern` (public); `main` fast-forwarded to the feature branch and both pushed; repo connected to the Vercel project, so pushes to `main` deploy to production.
