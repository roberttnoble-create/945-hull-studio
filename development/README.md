# 945 Hull Studio development

This directory imports the v0.5.3 candidate development kit. Start with [current state](CURRENT_STATE.md), the [specification](docs/945HullStudio_v0.5.3_Specification.md), and the [validation notes](docs/945HullStudio_v0.5.3_Validation.md).

Run these commands from this directory with Node.js 24.

```sh
node build.cjs
node recovery/945HullStudio_v0.4.1_validation.cjs dist/945HullStudio_v0.5.3.html recovery/945HullStudio_v0.3_Recovery.html
node tests/construction-workspace.cjs
node tests/equivalence.cjs
node tests/migration.cjs
```

Open the generated dist/945HullStudio_v0.5.3.html in a browser. Edit src/ for development. The archived HTML in dist/ and recovery/ supports the regression tests. The original kit contains the recovery archives and recorded validation results.

The browser scripts are carried over from the kit. The Python v0.5.3 script requires Playwright and uses Linux-specific browser and screenshot paths. The Node browser smoke test targets the archived v0.5.2 release.
