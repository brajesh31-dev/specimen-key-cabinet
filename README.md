# Specimen Key Cabinet

![Original indexed specimen drawers](site/art/cover.svg)

A fictional editorial print specimen archive and a real native datalist suggestion study. [Visit the site](https://brajesh31-dev.github.io/specimen-key-cabinet/) once hosted verification and deployment are complete. Explore exact normalized keys, optional native suggestions, ambiguous aliases, out-of-scope known keys and local custom labels without any real search or submission.

## Contents

- [The cabinet](#the-cabinet)
- [Native suggestions](#native-suggestions)
- [Exact matching rules](#exact-matching-rules)
- [Transactions and applied geometry](#transactions-and-applied-geometry)
- [Run and verify](#run-and-verify)
- [Accessibility and privacy](#accessibility-and-privacy)
- [Provenance and documents](#provenance-and-documents)

## The cabinet

Original charcoal, jade-green and warm brass editorial identity. Four canonical documents provide cover, illustrated index, live bench and method notes. A separate custom404 is excluded from sitemap. Five original local SVG artwork files accompany the fictional catalogue.

| Family | Full keys |
|---|---|
| Paper | P01 CHALK, P02 MOSS, P03 AMBER |
| Cloth | C01 MOSS, C02 INDIGO, C03 SIENNA |
| Glaze | G01 AMBER, G02 SLATE |

These are invented print labels, not real inventory, orders, people or products. Initial applied specimen P01 CHALK and All family scope. Enter only fictional specimen labels.

## Native suggestions

The visible labelled text input has a real list attribute linking to a datalist element. The native suggestion options are actual option values and labels derived from current category scope. All has eight; Paper and Cloth three each; Glaze two. The plain-text visible key list repeats the same values without implementing any custom popup. Native datalist is a suggestion mechanism, not a finite forced selector. Popup display and keyboard selection behavior vary by browser, platform and assistive technology; the user can always type a full key conventionally. The hosted fixture checks actual association, option values, typing and native form submission via Enter rather than making unsupported claims about OS popup rendering or accessibility.

Required, maxlength24 and an ASCII pattern are native constraints. The shared pure model also rejects empty/all-space, overlong and any non-ASCII-letter/digit/space string. Text is not sent to a remote lookup. Matching is a small deterministic local array lookup, not a network search or fuzzy search.

## Exact matching rules

1. Raw text must contain 1–24 ASCII letters, digits or spaces; all-space is invalid.
2. Trim outside spaces, collapse repeated internal spaces, uppercase ASCII letters.
3. Match exact normalized ID (P02), full key (P02 MOSS), or unqualified name (MOSS).
4. Scope matching is applied over the visible category. Exactly one in scope yields a known canonical key. More than one yields ambiguity with both matched IDs. A globally known key with no in-scope match yields outside. A valid unknown key yields custom.
5. Known/custom may Apply; invalid, ambiguous and outside reject and focus the field with explanatory text.

Example: ` moss ` under All is ambiguous / MOSS / P02, C01. Switching family to Cloth keeps raw draft and resolves known / C01 MOSS / C01; suggestions become C01 MOSS, C02 INDIGO, C03 SIENNA. Applying changes the plate. `P02 MOSS` under Cloth is outside and blocked. `g02` under Glaze selects G02 SLATE. `study 9` becomes custom / STUDY 9 regardless of current family and can Apply. Native validity and model classification work together, with model messages provided through setCustomValidity and aria-invalid. Invalid drafts never overwrite applied state.

## Transactions and applied geometry

```mermaid
flowchart TD
  Start[Initial applied key]
  Start --> Edit[Type or change filter]
  Edit --> Classify[Normalize and classify draft]
  Classify -->|Known or custom| Apply[Native form submit locally]
  Classify -->|Invalid ambiguous outside| Explain[Explain and retain applied]
  Explain --> Edit
  Apply -->|Changed| Save[Store previous applied key and filter]
  Apply -->|Same| Edit
  Save --> Geometry[Render applied specimen and receipt]
  Geometry --> Edit
  Geometry --> Undo[Restore previous applied key and scope]
  Geometry --> Reset[Initial key and scope clear history]
```

Draft and current family scope remain separate from applied state. Filtering updates datalist options and classification only. Applying the same canonical key is a no-op even when a different draft scope is selected. Undo restores the previous committed key and its committed filter; Reset restores P01 CHALK / All / empty history. No storage is persisted.

Applied known specimens draw an SVG plate: paper rectangle (82,76) 136×64; cloth path M80 76h140l-25 64H55z; glaze circle at (150,108) radius35. The exact known record color drives the band and shape. Custom keys draw a neutral outlined plate with dashed stroke. SVG text uses textContent and contains canonical applied key. This is an artistic state receipt, not a physical making guide.

## Run and verify

Current Node is suitable for the model fixture:

```sh
npm test
```

The static source has no runtime dependencies. Serve site/ through a local HTTP static server for module loading and enter the bench normally from the homepage.

Independent finite query oracle uses explicit catalogue tuples, ASCII alphabet validation and split/filter/join normalization instead of the production regex. It checks each ID/name/full-key with upper/lower/padded variants, all strings of length0–4 over A,a,B,b,0,space,underscore, special malformed and 24/25 length bounds, across four scopes, with classification and apply receipts. Exact ambiguous and outside results, suggested values, bounds and no-op semantics are also tested.

Pinned GitHub Pages workflow runs Node then the real browser fixture on existing Chromium with pinned Playwright. Eight journeys cover viewport1280/768/390/320 × both motion preferences. It verifies native input list association/options, required/maxlength/pattern, actual validity, ambiguous blocked apply, scoped lookup, outside rejection, native keyboard Enter/custom entry, max-length typing, invalid blank/pattern, actual SVG rect/path/circle/custom text, Undo/Reset and previous filter, strict width, all routes/custom404, browser errors and first-party GET only. Native popup styling and OS picker interaction are not asserted. Hosted results must be recorded only after execution. CodeQL scans JS/TS and Actions with documented full extraction.

## Accessibility and privacy

Native input and filter select have visible labels. Plain-text list ensures suggestions are visible separately from platform popup. Error references and aria-invalid state describe corrections. Focus is restored to invalid field on attempted Apply. Status reflects result; visual receipt also has plain text. No custom fake popup or keyboard interception. Keyboard-native Enter and conventional typing remain possible. No personal entries requested; use only made-up keys. No tracking, accounts, upload, application storage, external submission or lookup. Standard static-host access logs might exist. Client validation is for usability, not a server security boundary.

## Provenance and documents

- [WHATWG HTML datalist](https://html.spec.whatwg.org/multipage/form-elements.html#the-datalist-element) primary native suggestion semantics.
- [W3C WAI validation guidance](https://www.w3.org/WAI/tutorials/forms/validation/) required and accessible input feedback.
- [Framer Halden official listing](https://www.framer.com/marketplace/templates/halden/) broad editorial hierarchy inspiration only. All source, art, text and catalogue original; no copied template assets/layout or affiliation.

[Model](docs/MODEL.md) · [Design](docs/DESIGN.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md)

## Verified deployment — 30 December 2026 IST

- [Live key bench](https://brajesh31-dev.github.io/specimen-key-cabinet/bench.html); exact initial source [2513953](https://github.com/brajesh31-dev/specimen-key-cabinet/commit/2513953ade130716037bce7b84c7af9872fbf5f7) contained 33 verified files.
- [Pages workflow](https://github.com/brajesh31-dev/specimen-key-cabinet/actions/runs/52604671470) verify/deploy succeeded. Logs confirm two Node tests and successful Chromium command. Exact fixture runs each of four widths with both motion preferences; native input and real data-list association, options and form validity are tested without asserting OS popup behavior.
- Independent verification of the actual published model tested 11,620 query/scope cases using a separate ASCII alphabet, split/join normalization, explicit catalogue tuples and outcome oracle. Confirmed actual counts 8/3/3/2, ambiguous MOSS, scoped C01 MOSS, outside P02 and custom results; Apply eligibility and unchanged states independently compared.
- Direct browser verified actual input list association to suggestions and eight opening options, initial P01 CHALK. Typed MOSS returned ambiguous P02/C01 and aria-invalid true; Apply did not change history or applied plate. Cloth scope changed native options to C01 MOSS/C02 INDIGO/C03 SIENNA, resolved MOSS to C01 and Apply produced exact cloth path M80 76h140l-25 64H55z. P02 MOSS outside Cloth remained blocked. Glaze scope showed two native suggestions; keyboard Enter of g02 yielded G02 SLATE and a circle r35. Local custom STUDY 9 applied; Undo restored G02/Glaze and Reset all/P01/history0 with eight native options.
- [CodeQL](https://github.com/brajesh31-dev/specimen-key-cabinet/actions/runs/52604671770) both jobs passed, extracted all four JS runtime/test and both workflow files, summary 4/4 JavaScript and 2/2 Actions; uploaded results. CodeQL, Dependabot, Malware and Secret scanning showed zero open alerts at inspection. Main only, zero open PRs/issues, 16 topics and Discussions enabled. Point-in-time result, not a security guarantee.
- No package, license, release or registry distribution is asserted; all specimen labels and art are fictional and local, not a real catalogue search service.
