"""Assertion: Valida tipagem estrita TypeScript (sem any explícito ou supressões @ts-ignore)."""

from dataclasses import dataclass, field
from pathlib import Path
import re

from assertions.files import iter_files, read


@dataclass
class TypeSafetyResult:
    passed: bool
    violations: list[str] = field(default_factory=list)


PATTERNS = [
    (re.compile(r":\s*any\b"), "Uso de tipo ': any' explícito"),
    (re.compile(r"\bas\s+any\b"), "Cast inseguro 'as any'"),
    (re.compile(r"@ts-ignore\b"), "Supressão '@ts-ignore' proibida"),
    (re.compile(r"@ts-nocheck\b"), "Supressão '@ts-nocheck' proibida"),
]


def check_type_safety(root_dir: Path) -> TypeSafetyResult:
    violations = []
    for file in iter_files(root_dir, {".ts", ".tsx"}):
        if file.name.endswith(".d.ts"):
            continue
        content = read(file)
        if content is None:
            continue
        for pattern, message in PATTERNS:
            if pattern.search(content):
                violations.append(f"[{file.name}] {message}")

    return TypeSafetyResult(passed=not violations, violations=violations)
