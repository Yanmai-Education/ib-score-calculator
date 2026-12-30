#!/usr/bin/env python3
"""Standalone IB Diploma score calculator & 9-condition evaluator (Python 3 stdlib only).

Implements official IB General Regulations awarding conditions:
  - 3 HL + 3 SL: HL sum >= 12, SL sum >= 9
  - 4 HL + 2 SL: best 3 HL sum >= 12, SL sum >= 5
  - EE x TOK A-E matrix (0-3 core points; E in either is a failing condition)
"""
from __future__ import annotations

import argparse
import json
import sys
from typing import Any

EE_TOK_MATRIX: dict[str, dict[str, int | None]] = {
    "A": {"A": 3, "B": 3, "C": 2, "D": 2, "E": None},
    "B": {"A": 3, "B": 2, "C": 2, "D": 1, "E": None},
    "C": {"A": 2, "B": 2, "C": 1, "D": 0, "E": None},
    "D": {"A": 2, "B": 1, "C": 0, "D": 0, "E": None},
    "E": {"A": None, "B": None, "C": None, "D": None, "E": None},
}


def core_points(tok: str, ee: str) -> int | None:
    """Return 0-3 core bonus points from TOK and EE grades (A-E), or None if failing (E)."""
    t = tok.strip().upper()
    e = ee.strip().upper()
    if t not in EE_TOK_MATRIX or e not in EE_TOK_MATRIX[t]:
        raise ValueError(f"Invalid TOK/EE grade(s): TOK={tok!r}, EE={ee!r}. Expected A-E.")
    return EE_TOK_MATRIX[t][e]


def evaluate_diploma(
    hl_grades: list[int],
    sl_grades: list[int],
    ee: str,
    tok: str,
    cas_completed: bool = True,
    no_malpractice: bool = True,
) -> dict[str, Any]:
    """Evaluate total IB score and all 9 diploma awarding conditions."""
    if len(hl_grades) + len(sl_grades) != 6:
        raise ValueError(f"Expected 6 subjects total, got {len(hl_grades)} HL + {len(sl_grades)} SL.")
    for g in (*hl_grades, *sl_grades):
        if not isinstance(g, int) or g < 1 or g > 7:
            raise ValueError(f"Invalid subject grade {g!r}. Expected integer 1-7.")

    core = core_points(tok, ee)
    all_grades = list(hl_grades) + list(sl_grades)
    subjects_total = sum(all_grades)
    total = subjects_total + (0 if core is None else core)

    hl_sorted = sorted(hl_grades, reverse=True)
    hl_top3 = sum(hl_sorted[:3])
    sl_sum = sum(sl_grades)
    sl_min = 5 if len(sl_grades) <= 2 else 9
    valid_structure = len(hl_grades) in (3, 4)

    count_1 = sum(1 for g in all_grades if g == 1)
    count_2 = sum(1 for g in all_grades if g == 2)
    count_low = sum(1 for g in all_grades if g <= 3)

    conditions = {
        "total_ge_24": total >= 24,
        "cas_completed": bool(cas_completed),
        "no_e_in_ee_or_tok": core is not None,
        "no_grade_1": count_1 == 0,
        "max_two_grade_2": count_2 <= 2,
        "max_three_grade_le_3": count_low <= 3,
        "hl_min_12": hl_top3 >= 12,
        "sl_min_met": sl_sum >= sl_min,
        "no_malpractice": bool(no_malpractice),
    }

    passed = valid_structure and all(conditions.values())
    return {
        "passed": passed,
        "valid_structure": valid_structure,
        "subjects_total": subjects_total,
        "core_points": core,
        "total": total,
        "hl_top3_sum": hl_top3,
        "sl_sum": sl_sum,
        "sl_required": sl_min,
        "grade_counts": {"1": count_1, "2": count_2, "le_3": count_low},
        "conditions": conditions,
    }


def _parse_grades(raw: str) -> list[int]:
    if not raw.strip():
        return []
    return [int(x.strip()) for x in raw.split(",") if x.strip()]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Calculate IB Diploma total score and 9 pass conditions.")
    parser.add_argument("--hl", required=True, help="Comma-separated HL grades (3 or 4 values, e.g. 6,6,5)")
    parser.add_argument("--sl", required=True, help="Comma-separated SL grades (2 or 3 values, e.g. 6,5,5)")
    parser.add_argument("--ee", default="B", help="Extended Essay grade (A-E)")
    parser.add_argument("--tok", default="B", help="Theory of Knowledge grade (A-E)")
    parser.add_argument("--no-cas", action="store_true", help="Mark CAS as not completed")
    parser.add_argument("--malpractice", action="store_true", help="Simulate academic misconduct penalty")
    parser.add_argument("--json", action="store_true", help="Output result as JSON")
    args = parser.parse_args(argv)

    result = evaluate_diploma(
        hl_grades=_parse_grades(args.hl),
        sl_grades=_parse_grades(args.sl),
        ee=args.ee,
        tok=args.tok,
        cas_completed=not args.no_cas,
        no_malpractice=not args.malpractice,
    )

    if args.json:
        print(json.dumps(result, indent=2))
        return 0 if result["passed"] else 1

    core_str = "FAIL (E)" if result["core_points"] is None else f"+{result['core_points']}"
    print(f"IB Total: {result['total']} / 45 (Subjects: {result['subjects_total']} | Core EE/TOK: {core_str})")
    print(f"Diploma Status: {'PASS' if result['passed'] else 'NOT AWARDED'}")
    if not result["valid_structure"]:
        print("  [!] Invalid HL/SL count (must be 3 HL + 3 SL or 4 HL + 2 SL)")
    for key, ok in result["conditions"].items():
        print(f"  [{'✓' if ok else '✗'}] {key}")
    return 0 if result["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
