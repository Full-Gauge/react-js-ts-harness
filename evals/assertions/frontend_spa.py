"""Assertion: Valida conformidade do Frontend React SPA."""

from dataclasses import dataclass, field
from pathlib import Path
import re

from assertions.files import iter_files, read


@dataclass
class FrontendSpaResult:
    passed: bool
    violations: list[str] = field(default_factory=list)


NEXT_PATTERN = re.compile(r"""from\s+['"]next/|^\s*['"]use (client|server)['"]""", re.MULTILINE)
DERIVED_EFFECT = re.compile(r"useEffect\s*\(\s*\(\)\s*=>\s*\{?\s*set[A-Z]\w*\s*\(")
DIRECT_FETCH_IN_COMPONENT = re.compile(r"\bfetch\s*\(")


def check_frontend_spa(root_dir: Path) -> FrontendSpaResult:
    violations = []
    for file in iter_files(root_dir, {".tsx", ".jsx"}):
        content = read(file)
        if content is None:
            continue
        if NEXT_PATTERN.search(content):
            violations.append(f"[{file.name}] Inclusão indevida de Next.js / Server Components em SPA")
        if DERIVED_EFFECT.search(content):
            violations.append(f"[{file.name}] useEffect usado para sincronizar estado derivado")
        if DIRECT_FETCH_IN_COMPONENT.search(content) and not file.name.endswith((".test.tsx", ".test.jsx")):
            violations.append(f"[{file.name}] Chamada fetch() direta em componente UI (mova para api/)")

    return FrontendSpaResult(passed=not violations, violations=violations)
