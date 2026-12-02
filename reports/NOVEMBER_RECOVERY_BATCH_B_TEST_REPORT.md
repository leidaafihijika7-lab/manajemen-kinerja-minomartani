# Batch B RC2 — Code Review & Pre-deployment validation
## Findings in RC1, corrections in RC2
1. HIGH: active Draft eligible for normal workflow. Dedicated non-payable sandbox status; verify exclusions against current production source. No production path.
2. HIGH: backup snapshot configuration was read from the active script, not independent backup properties. Separate data-only backup fingerprint (full values of captured ranges), verify timezone; explicitly record backup properties not verified. Source config fingerprint and raw old metadata retained.
3. HIGH: mocked active rows/projection could hide integration mismatch. Tests run actual Batch A parsers, hash, comparison, active-row validator and projection; mock GAS I/O, preview, diagnostics and tariff/policy dependencies. Use canonical text dates, explicit staged number formats, normalized six-decimal metrics and readback.
4. MEDIUM: entire plan in one JSON cell can exceed Sheets limit. Manifest and separate row-pair REGISTER events, manifest hash and phase transition validation. Verify terminal states against actual flags/metadata.
5. MEDIUM: strengthen distinct production script identity, enforce existing pre-deploy guard, check staging range empty, bind actor and fault stage to confirmation, cooperative forward time budget, explicit sandbox-only fault drills.
## Evidence and limitations
- RC1 CI: 24/24 pass. RC2 local self-check and native Node CI results to be attached to PR after actual execution. Runtime acceptance, fault drills, backup completeness and production anti-duplicate-payment design remain pending.
- Script lock does not serialize all legacy writers; no active deployment, shared editor or trigger in the disposable sandbox. Trigger listing is user-scoped. External backup remains separately managed. Hard termination cannot be made atomic across Sheets and PropertiesService.
- No production writes, secrets, private amounts, employee/report IDs or raw logs. Do not merge or deploy until sandbox acceptance and explicit review.
