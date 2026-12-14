# Tus Nominados

Objective: replace the "Participantes" registration with the Programa Nominados ARTBO flow (info post, nominee slots, per-slot registration and editing).
Branch: `feat/tus-nominados` · Delivery: `ask-on-risk` · Test runner: `pnpm vitest run` (vitest + Testing Library, jsdom per file).

## Specs

- **S1** Sidebar tab: "La tab no debe decir Participantes sino "Tus Nominados"". Route: `/tus-nominados`.
- **S2** `/tus-nominados` must not show the two artist cards; instead "una entrada como la de los posts http://localhost:3001/articulos/montaje-del-stand que contenga una tabla de contenidos con: 1) Información del Programa Nominados ARTBO. 2) Beneficios para las personas nominadas y 3) Perfil de las personas nominadas." Section texts, verbatim:
  - S2.1 Información del Programa Nominados ARTBO:
    > El Programa Nominados ARTBO invita a las galerías participantes a sugerir compradores clave que contribuyan al desarrollo comercial de su galería.
    >
    > Cada galería podrá nominar hasta seis personas, quienes serán contactadas directamente por el equipo de Invitados Especiales de ARTBO. Se recomienda informar previamente a cada persona sobre su nominación y participación en el programa.
    >
    > Cada galería podrá nominar:
    > Tres compradores internacionales. Si la galería no cuenta con compradores internacionales para estos cupos, podrá nominar en su lugar a compradores residentes en otras ciudades de Colombia, excepto Bogotá.
    > Tres compradores nacionales en Colombia, con una relación activa con la galería.
  - S2.2 Beneficios para las personas nominadas:
    > Compradores internacionales:
    > Tres noches de hospedaje cubiertas por ARTBO.
    > Ingreso a First Choice.
    > Acceso a eventos de la agenda VIP.
    > Acceso al Lounge VIP, ubicado en el quinto piso de Ágora Bogotá.
    > Servicio de minivans VIP desde Ágora Bogotá hacia los hoteles oficiales de ARTBO.
    >
    > Compradores nacionales en Colombia:
    > Ingreso a First Choice.
    > Acceso a eventos de la agenda nacional VIP.
    > Acceso al Lounge VIP, ubicado en el quinto piso de Ágora Bogotá.
    > Servicio de minivans VIP desde Ágora Bogotá hacia el hotel oficial de ARTBO.
    >
    > Importante: El grupo de compradores nacionales no incluye cortesía de hospedaje.
  - S2.3 Perfil de las personas nominadas:
    > Las personas nominadas deben ser compradores activos de la galería, apoyar de manera constante a artistas y proyectos, y participar activamente en el ecosistema artístico.
    >
    > No podrán ser nominados:
    > Artistas.
    > Curadores vinculados directamente con la galería.
    > Profesionales de otras galerías.
    > Familiares directos de la galería.
- **S3** Right column card styled like "¿Tienes dudas?" with title "Inscribe a tus nominados", description "Puedes postular e inscribir a nominados nacionales o internacionales, recuerda que tienes 3 cupos para cada uno y tu galería, debe tener una relación activa con cada uno de ellos." and two buttons: "Nacionales" and "Internacionales" (see L6; originally "Inscribe a tus nominados nacionales" / "Inscribe a tus nominados internacionales"). Assumption: shown on `/tus-nominados`; below `xl` (rail hidden) the same card renders inline in the page.
- **S4** Each button leads to "una ruta donde se van a ver tres cards, una al lado de la otra. cada una correspondera a uno de los [invitados] que la galeria puede inscribir." Routes: `/tus-nominados/nacionales`, `/tus-nominados/internacionales`.
- **S5** "al presionar cualquiera de esas cards, nos llevara a la pagina con el formulario de inscripcion". Routes: `/tus-nominados/{nacionales|internacionales}/{1|2|3}`. International "Deberia replicarse como invitado 1, invitado 2 e invitado 3." (applied to both kinds).
- **S6** National form fields, verbatim:
  > Datos de la galería:
  > Nombre de la galería — obligatorio.
  >
  > Compradores nacionales en Colombia:
  > Nombre completo del comprador — obligatorio.
  > Tipo de documento — obligatorio.
  > Número de documento — obligatorio.
  > Ciudad de residencia — obligatoria.
  > Dirección de residencia — obligatoria.
  > Correo electrónico — obligatorio.
  > Número de celular — obligatorio.
- **S7** International form fields, verbatim:
  > Datos de la galería:
  > Nombre de la galería — obligatorio.
  >
  > Compradores internacionales:
  > Nombre completo del comprador — obligatorio.
  > Tipo de documento — opcional.
  > Número de documento — opcional.
  > País y ciudad de residencia — obligatorio.
  > Dirección de residencia — opcional.
  > Correo electrónico — obligatorio.
  > Número de celular con código del país — obligatorio.
  > Idioma preferido para la comunicación: español o inglés — obligatorio.
- **S8** Buttons on both forms: "BUTTON: Inscribir invitado" / "BUTTON 2: Editar datos del invitado (una vez inscrito, debería poder editar los datos)". Kept from the earlier rule: required fields cannot stay empty and the submit button stays disabled until they are complete. Assumption: while editing, the save button reads "Guardar cambios" next to "Cancelar".
- **S9** Admin "Descargar" xlsx exports every registered nominee (national and international) with all form fields. (Follows from the earlier admin download request.)
- Assumptions: document type is a select (national: Cédula de ciudadanía, Cédula de extranjería, Pasaporte, Permiso por Protección Temporal; international: Pasaporte, Documento nacional de identidad, Otro); data stays in localStorage like the rest of the demo; the old `/participantes` routes are removed.

## Tasks

| ID | Specs | Route | Status | Evidence |
|----|-------|-------|--------|----------|
| T0 | — | inline | done | prior session work committed: efeef46, 899534e, 02c8225 |
| T1 | S1, S2, S3 | inline (parent) | done | RED→GREEN nav/content/card tests; browser check of /tus-nominados; commit below |
| T2 | S4–S9 | delegated writer (parallel unit, disjoint surface; user standing request) | done | writer RED→GREEN (storage 9, form 11, slot list 3, download card); parent browser E2E: register intl slot 1 → read-only → edit → list shows name, single record |
| T3 | all | inline seam check + independent verifier | done | 40 files / 269 tests; tsc clean; lint 0 errors; build OK with all /tus-nominados routes; verifier: S1–S9 met, SupportCard/ArticleBody unchanged for existing callers, 6/6 storage probes |

## Log

- L1 (2026-12-03, user request, verbatim): "Bien ya tengo textos y cambios en el flujo que tenemos que hacer: 1) La tab no debe decir Participantes sino "Tus Nominados" 2) al llega ra http://localhost:3001/tus-nominados no debemos mostrar [Image #8] sino una entrada como la de los posts http://localhost:3001/articulos/montaje-del-stand que contenga una tabla de contenidos con: 1) Información del Programa Nominados ARTBO. 2)  Beneficios para las personas nominadas y 3) Perfil de las personas nominadas. El texto para cada item sera 1) [S2.1] 2) [S2.2] y 3) [S2.3]. Luego, en la columna derecha deberiamos tener una card [Image #12] pero que tenga el siguiente ttitulo: "Inscribe a tus nominados", la siguiente descripcion "Puedes postular e inscribir a nominados nacionales o internacionales, recuerda que tienes 3 cupos para cada uno y tu galería, debe tener una relación activa con cada uno de ellos." y dos buttons: 1) nscribe a tus nominados nacionales y 2) Inscribe a tus nominados internacionales. Al presionar esos buttons, cada uno deberia llevar a una ruta donde se van a ver tres cards, una al lado de la otra. cada una correspondera a uno de los artistas que la galeria puede inscribir. Y al presionar cualquiera de esas cards, nos llevara a la pagina con el formulario de inscripcion, que tendra los siguientes campos: [S6] y 2) [S7]"
- L2: Route decision — T1 inline (article page, nav, rail card are small and already understood); T2 delegated as an independent unit with a disjoint edit surface, run in parallel.
- L3: T2 writer choices accepted: export has one column per distinct field label (national and international residence/phone labels are separate columns), selects only valid with a listed option, "Cancelar" uses `variant="neutral"`, storage error toast "No se pudieron guardar los datos del invitado en este navegador". Nominee values are stored under `values` in `artbo:nominees:v1`; the old `artbo:registrations:v1` data is no longer read (demo data).
- L4: Running count ~1.9k changed lines; PR slicing strategy still to ask the user before any PR.
- L5 (2026-12-03, user, verbatim): "no me gusta esto [Image #15], pero no tenemos mas espacio a lo ancho, como lo podemos resolver" — the two rail buttons wrap to two lines. Measured: 147px of text room; "Inscribe a tus nominados internacionales" needs 238px, "Nominados internacionales" 158px, "Inscribir internacionales" 138px, "Internacionales" 88px. Awaiting the user's choice of labels.
- L6 (2026-12-03, user, verbatim): "si" — accepted shortening the rail buttons to "Nacionales" / "Internacionales"; both now render on one line (36px, same as "Enviar Mail").
- L7 (2026-12-03, user, verbatim): "en los forms, no hace falta poner el texto Completa este campo, solamente que el outline se ponga rojo" — empty required fields (inputs and selects) now get a red outline only; "Ingresa un correo válido" stays as text. S8 rule updated accordingly. Browser-checked on /tus-nominados/nacionales/2.
- L8 (2026-12-03, user, verbatim): "en esta card [Image #16] el nombre de la persona debe estar capitalizado: German Derbes sin importar como se carfgo. Y el tag de inscripto debe ser bg blanco y texto negro. Y colocale dos icons buttons: Uno con el lapiz de editar y uno con el de eliminar. Si lo quiere eliminar, debe aparecer el modal de confirmacion primero. Si no hay invitado creado, esos buttons estan disabled" — done: display-only toNameCase on the card (stored value unchanged), white "Inscrito" tag, pencil links to the form with #editar (opens in edit mode), trash opens a confirmation modal before deleteNominee; both disabled on free slots. Browser-checked: capitalization, tag, disabled state, modal + delete, pencil opens edit mode via client navigation.
- L9 (2026-12-03, user, verbatim): "estos elementos [Image #17] deben estar alineados. Dale mas padding x al tag de inscripto" — bottom row centered (name and icons share center Y), icons pulled -mr-2 so the trash glyph ends at the tag edge, tag px-2 → px-3. Measured in browser.
- L10 (2026-12-03): feature closed. Final check on 18ede5c: 40 files / 279 tests, tsc clean, lint 0 errors (3 pre-existing warnings). Branch not pushed; open: official document-type lists, PR strategy (single vs chained), push.
- L11 (2026-12-03, user, verbatim): "estos elementos deben estar alineados tambien [Image #18]" — title row centered (items-start → items-center); title and tag share center Y in all three cards, measured in browser.
- L12 (2026-12-03, user, verbatim): "a la card de Descargar información de los participantes en perfil admin, dale fondo blanco texto negro, button negro. Para diferenciarla de la de arriba" — ParticipantsDownloadCard uses the SupportCard light variant (same as "¿Tienes dudas?": #eee bg, black text, black button). Browser-checked on /admin.
