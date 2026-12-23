# GitHub release checklist

This checklist is for the separate Silent Atlas Space Center development repository. It does not replace or modify the submitted NASA Space Apps release.

## Before the first push

- [ ] Create `afqx23/silent-atlas-space-center` as a new public repository.
- [ ] Keep the repository root as the source project; do not upload `node_modules/` or `dist/`.
- [ ] Confirm the repository description: `A source-grounded cinematic space center built with vanilla JavaScript and NASA evidence.`
- [ ] Add the live Netlify URL and the latest release ZIP links to the repository About section or README.
- [ ] Confirm no API keys, personal tokens, `.env` files, browser profiles or temporary archives are present.
- [ ] Confirm the submitted NASA Space Apps project is not a remote, submodule or copied release artifact.

## Verification gate

Run these commands from the repository root:

```text
npm ci
npm test
npm run build
npm run qa:accessibility
npm run qa:surfaces
npm run qa:performance
```

The performance report is a local smoke measurement, not hosted Lighthouse certification. The accessibility report is a local audit, not formal WCAG certification.

## Suggested repository settings

- Default branch: `main`
- Visibility: public
- Issues: enabled for source and accessibility feedback
- Discussions: optional; useful for educator feedback
- GitHub Pages: disabled (Netlify is the deployment target)
- Secret scanning and push protection: enabled if available

## First release note

Use the version and SHA-256 values from the matching release manifest in `outputs/`. Never describe simulated trajectories, teaching routes or assigned scientific colors as raw NASA telemetry or natural-eye photographs.

## Provenance

NASA, JPL, PDS, STScI, CelesTrak and other source credits live in `data/source_registry.json`, `EVIDENCE_MANIFEST.md` and `LICENSES.md`. Keep those files with every public release. AI assistance is disclosed in the project documentation; generated text or code is not scientific evidence.
