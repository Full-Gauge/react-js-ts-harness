#!/bin/sh
set -eu

harness=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
root=$(git -C "$harness" rev-parse --show-superproject-working-tree)
if [ -z "$root" ]; then
    echo "Execute este script com o harness montado como submodulo de outro repositorio." >&2
    exit 1
fi
rel=${harness#"$root"/}

git -C "$root" config --local core.hooksPath "$rel/.githooks"
git -C "$root" config --local submodule.recurse true

if [ ! -f "$root/AGENTS.md" ]; then
    sed "s|{{HARNESS_PATH}}|$rel|g" "$harness/templates/AGENTS.md" > "$root/AGENTS.md"
fi

mkdir -p "$root/.githooks.local"
for hook in pre-commit pre-push; do
    if [ -f "$harness/templates/.githooks.local/$hook.sample" ]; then
        cp "$harness/templates/.githooks.local/$hook.sample" "$root/.githooks.local/$hook.sample"
        if [ ! -f "$root/.githooks.local/$hook" ]; then
            cp "$harness/templates/.githooks.local/$hook.sample" "$root/.githooks.local/$hook"
            chmod +x "$root/.githooks.local/$hook"
        fi
    fi
done

if [ ! -f "$root/mcp.json" ] && [ -f "$harness/templates/mcp.json" ]; then
    cp "$harness/templates/mcp.json" "$root/mcp.json"
fi

mkdir -p "$root/.agents/skills"
for skill_dir in "$harness/.agents/skills"/*; do
    [ -d "$skill_dir" ] || continue
    skill_name=$(basename "$skill_dir")
    if [ ! -e "$root/.agents/skills/$skill_name" ]; then
        ln -s "../../$rel/.agents/skills/$skill_name" "$root/.agents/skills/$skill_name"
    fi
done

echo "Harness configurado com sucesso em $root."
