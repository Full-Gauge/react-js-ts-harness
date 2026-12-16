"""Assertion: Valida isolamento de camadas no backend JS/TS (domain e application sem vazamentos)."""

from dataclasses import dataclass, field
from pathlib import Path
import re

from assertions.files import in_layer, iter_files, read


@dataclass
class LayerIsolationResult:
    passed: bool
    violations: list[str] = field(default_factory=list)


RULES = {
    "domain": [
        (re.compile(r"""from\s+['"]\.\.?/infrastructure"""), "Domain importando Infrastructure"),
        (re.compile(r"""from\s+['"]\.\.?/http"""), "Domain importando camada HTTP"),
        (re.compile(r"""from\s+['"]hono\b"""), "Dependência de framework HTTP (Hono) no Domain"),
        (re.compile(r"\bfetch\s*\("), "Chamada de rede fetch() direta no Domain"),
    ],
    "application": [
        (re.compile(r"""from\s+['"]\.\.?/infrastructure"""), "Application importando Infrastructure diretamente (use ports)"),
        (re.compile(r"""from\s+['"]\.\.?/http"""), "Application importando camada HTTP"),
    ],
}


def check_layer_isolation(root_dir: Path) -> LayerIsolationResult:
    violations = []
    for file in iter_files(root_dir, {".ts", ".js", ".mts", ".mjs"}):
        layer = next((name for name in RULES if in_layer(file, root_dir, name)), None)
        content = read(file) if layer else None
        if content is None:
            continue
        for pattern, message in RULES[layer]:
            if pattern.search(content):
                violations.append(f"[{file.name}] {message}")

    return LayerIsolationResult(passed=not violations, violations=violations)
