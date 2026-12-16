"""Assertion: Valida se funcionalidades em specs/features possuem critérios CA-XX e Dado/Quando/Então."""

from dataclasses import dataclass, field
from pathlib import Path
import re


@dataclass
class SpecFirstResult:
    passed: bool
    violations: list[str] = field(default_factory=list)


def check_spec_first(root_dir: Path) -> SpecFirstResult:
    violations = []
    features_dir = root_dir / "specs" / "features"

    if not features_dir.exists() or not any(features_dir.glob("*.md")):
        violations.append("Nenhum arquivo de especificação encontrado em specs/features/*.md")
        return SpecFirstResult(passed=False, violations=violations)

    for spec_file in features_dir.glob("*.md"):
        try:
            content = spec_file.read_text(encoding="utf-8")
        except Exception:
            continue

        if not re.findall(r"\bCA-\d{2}\b", content):
            violations.append(f"[{spec_file.name}] Não contém critérios de aceite (ex: CA-01)")

        has_given_when_then = (
            re.search(r"\bDado\b", content, re.IGNORECASE)
            and re.search(r"\bQuando\b", content, re.IGNORECASE)
            and re.search(r"\bEnt[aã]o\b", content, re.IGNORECASE)
        )
        if not has_given_when_then:
            violations.append(f"[{spec_file.name}] Critérios devem seguir Dado / Quando / Então")

    return SpecFirstResult(passed=len(violations) == 0, violations=violations)
