# Fracture Language Support (VS Code)

VS Code language extension for the Fracture programming language.

## Features

- Language registration for `.f` and `.frac`
- Syntax highlighting via TextMate grammar
- Ctrl+Click or F12 on a named function call or reference to jump to its definition in the current file
- Line and block comments (`//`, `/* ... */`)
- Bracket/quote auto-closing and basic indentation rules
- Starter snippets for control-flow and common Fracture syntax

The grammar is based on current Fracture tokenizer/parser behavior
- keywords like `if`, `for`, `foreach`, `do`, `ret`, `import`, `let`
- contextual highlighting for `block do` and scoped-return snippets `blockret`, `ifret`, and `foreachret`
- literals `true`, `false`, `yes`, `no`, `null`
- operators including `>>`, `..`, `==`, `!=`, `<=`, `>=`, `&&`, `||`
- Fracture call forms like `f::name`, `f::name [args]`, `f::name [] -> type`, `module::fn`, and `target:method`
- call-site highlighting for array-first calls (`[args] fn;`) and pipeline chains (`... >> fn;`)
- numeric literals including decimal, scientific notation, and radix forms (`0xff`, `0b1010`, `0o755`, `1_000_000`)

## Install locally

From this repository, run:

```bash
./install.sh
```

The script requires Node.js and copies the extension into `~/.vscode/extensions` by default. Pass `--extensions-dir PATH` to use another directory. Run **Developer: Reload Window** in VS Code, then open a `.f` or `.frac` file.

## Development

1. Open this folder in VS Code.
2. Press `F5` to launch an Extension Development Host.
3. Open `examples/smoke.f` (or any `.f`/`.frac`) and verify highlighting/snippets.

## QA

- Manual smoke file: `examples/smoke.f`
- Manual checklist: `docs/QA_CHECKLIST.md`
- Regression tests: `npm test` (see `tests/README.md`)

## Notes

This is a language-support baseline (no LSP yet). A language server could add deeper semantic checks and diagnostics.
