#!/usr/bin/env bash
set -euo pipefail

usage() {
    printf 'Usage: %s [--extensions-dir PATH]\n' "${0##*/}"
}

case $# in
    0)
        extensions_dir="$HOME/.vscode/extensions"
        ;;
    1)
        if [[ "$1" == --help || "$1" == -h ]]; then
            usage
            exit 0
        fi
        usage >&2
        exit 2
        ;;
    2)
        if [[ "$1" != --extensions-dir || -z "$2" ]]; then
            usage >&2
            exit 2
        fi
        extensions_dir="$2"
        ;;
    *)
        usage >&2
        exit 2
        ;;
esac

if ! command -v node >/dev/null 2>&1; then
    printf 'Node.js is required to read the extension manifest.\n' >&2
    exit 1
fi

source_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
folder="$(node -e '
    const fs = require("node:fs");
    const { publisher, name, version } = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
    if (![publisher, name, version].every(value => typeof value === "string" && /^[\w.-]+$/.test(value))) {
        throw new Error("Invalid extension identity in package.json");
    }
    process.stdout.write(publisher + "." + name + "-" + version);
' "$source_dir/package.json")"

destination="$extensions_dir/$folder"
mkdir -p -- "$destination"
cp -R -- "$source_dir"/{package.json,language-configuration.json,extension.cjs,definitions.cjs,syntaxes,snippets} "$destination/"
printf 'Installed Fracture Language Support in %s\n' "$destination"
printf 'Reload the VS Code window to load the extension.\n'
