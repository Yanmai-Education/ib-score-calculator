"""Unit tests for ib_calculator.py covering EE x TOK matrix, 3/4 HL rules, and all 9 conditions."""
import json
import unittest
from io import StringIO
from unittest.mock import patch

import ib_calculator as calc


class TestIBCalculator(unittest.TestCase):
    def test_ee_tok_matrix_corners_and_symmetry(self):
        self.assertEqual(calc.core_points("A", "A"), 3)
        self.assertEqual(calc.core_points("A", "B"), 3)
        self.assertEqual(calc.core_points("B", "A"), 3)
        self.assertEqual(calc.core_points("B", "B"), 2)
        self.assertEqual(calc.core_points("B", "C"), 2)
        self.assertEqual(calc.core_points("C", "C"), 1)
        self.assertEqual(calc.core_points("C", "D"), 0)
        self.assertEqual(calc.core_points("D", "C"), 0)
        self.assertEqual(calc.core_points("D", "D"), 0)
        self.assertEqual(calc.core_points("A", "D"), 2)
        self.assertEqual(calc.core_points("D", "A"), 2)
        for g in ("A", "B", "C", "D", "E"):
            self.assertIsNone(calc.core_points("E", g))
            self.assertIsNone(calc.core_points(g, "E"))
        # Symmetry across entire 5x5 matrix
        for t in ("A", "B", "C", "D", "E"):
            for e in ("A", "B", "C", "D", "E"):
                self.assertEqual(calc.core_points(t, e), calc.core_points(e, t))

    def test_max_score_45(self):
        res = calc.evaluate_diploma([7, 7, 7], [7, 7, 7], ee="A", tok="A")
        self.assertTrue(res["passed"])
        self.assertEqual(res["total"], 45)
        self.assertEqual(res["core_points"], 3)

    def test_minimum_total_24_boundary(self):
        pass_24 = calc.evaluate_diploma([4, 4, 4], [4, 4, 4], ee="D", tok="D")
        self.assertTrue(pass_24["passed"])
        self.assertEqual(pass_24["total"], 24)

        fail_23 = calc.evaluate_diploma([4, 4, 4], [4, 4, 3], ee="D", tok="D")
        self.assertFalse(fail_23["passed"])
        self.assertFalse(fail_23["conditions"]["total_ge_24"])
        self.assertEqual(fail_23["total"], 23)

    def test_3hl_minimums(self):
        # HL 12 passes, 11 fails
        self.assertTrue(calc.evaluate_diploma([4, 4, 4], [4, 4, 4], ee="C", tok="C")["conditions"]["hl_min_12"])
        self.assertFalse(calc.evaluate_diploma([4, 4, 3], [5, 5, 5], ee="C", tok="C")["conditions"]["hl_min_12"])

        # SL 9 passes, 8 fails
        self.assertTrue(calc.evaluate_diploma([5, 5, 5], [3, 3, 3], ee="C", tok="C")["conditions"]["sl_min_met"])
        self.assertFalse(calc.evaluate_diploma([6, 6, 6], [3, 3, 2], ee="C", tok="C")["conditions"]["sl_min_met"])

    def test_4hl_2sl_rules(self):
        # Best 3 HL count toward 12; 2 SL require >= 5
        ok = calc.evaluate_diploma([5, 4, 3, 2], [3, 2], ee="A", tok="A")
        self.assertTrue(ok["valid_structure"])
        self.assertEqual(ok["hl_top3_sum"], 12)
        self.assertEqual(ok["sl_sum"], 5)
        self.assertEqual(ok["sl_required"], 5)
        self.assertTrue(ok["conditions"]["hl_min_12"])
        self.assertTrue(ok["conditions"]["sl_min_met"])
        # Note: 3 grades <= 3 (3, 2, 3, 2 -> four grades <= 3) so max_three_grade_le_3 fails here!
        self.assertFalse(ok["conditions"]["max_three_grade_le_3"])

        # Clean passing 4 HL + 2 SL
        clean = calc.evaluate_diploma([6, 5, 4, 4], [3, 2], ee="C", tok="C")
        self.assertTrue(clean["passed"])
        self.assertEqual(clean["hl_top3_sum"], 15)
        self.assertEqual(clean["sl_sum"], 5)

        # 4 HL where sum is 14 but top 3 is only 11 -> fails HL >= 12
        bad_hl = calc.evaluate_diploma([4, 4, 3, 3], [5, 5], ee="B", tok="B")
        self.assertFalse(bad_hl["passed"])
        self.assertFalse(bad_hl["conditions"]["hl_min_12"])

        # 2 SL sum 4 -> fails SL >= 5
        bad_sl = calc.evaluate_diploma([6, 6, 6, 5], [2, 2], ee="B", tok="B")
        self.assertFalse(bad_sl["passed"])
        self.assertFalse(bad_sl["conditions"]["sl_min_met"])

    def test_no_grade_1(self):
        res = calc.evaluate_diploma([7, 7, 7], [7, 7, 1], ee="A", tok="A")
        self.assertFalse(res["passed"])
        self.assertFalse(res["conditions"]["no_grade_1"])

    def test_max_two_grade_2s(self):
        ok = calc.evaluate_diploma([7, 7, 7], [7, 2, 2], ee="B", tok="B")
        self.assertTrue(ok["passed"])
        bad = calc.evaluate_diploma([7, 7, 7], [2, 2, 2], ee="B", tok="B")
        self.assertFalse(bad["passed"])
        self.assertFalse(bad["conditions"]["max_two_grade_2"])

    def test_max_three_low_grades(self):
        ok = calc.evaluate_diploma([6, 6, 6], [3, 3, 3], ee="C", tok="C")
        self.assertTrue(ok["passed"])
        bad = calc.evaluate_diploma([6, 6, 3], [3, 3, 3], ee="C", tok="C")
        self.assertFalse(bad["passed"])
        self.assertFalse(bad["conditions"]["max_three_grade_le_3"])

    def test_cas_and_malpractice_and_ee_e(self):
        no_cas = calc.evaluate_diploma([7, 7, 7], [7, 7, 7], ee="A", tok="A", cas_completed=False)
        self.assertFalse(no_cas["passed"])
        self.assertFalse(no_cas["conditions"]["cas_completed"])

        mal = calc.evaluate_diploma([7, 7, 7], [7, 7, 7], ee="A", tok="A", no_malpractice=False)
        self.assertFalse(mal["passed"])
        self.assertFalse(mal["conditions"]["no_malpractice"])

        ee_e = calc.evaluate_diploma([7, 7, 7], [7, 7, 7], ee="E", tok="A")
        self.assertFalse(ee_e["passed"])
        self.assertFalse(ee_e["conditions"]["no_e_in_ee_or_tok"])
        self.assertEqual(ee_e["total"], 42)

    def test_invalid_inputs(self):
        with self.assertRaises(ValueError):
            calc.evaluate_diploma([6, 6], [6, 6, 6], ee="A", tok="A")
        with self.assertRaises(ValueError):
            calc.evaluate_diploma([8, 6, 6], [6, 6, 6], ee="A", tok="A")
        with self.assertRaises(ValueError):
            calc.core_points("F", "A")
        # 2 HL + 4 SL invalid structure
        res = calc.evaluate_diploma([6, 6], [6, 6, 6, 6], ee="B", tok="B")
        self.assertFalse(res["valid_structure"])
        self.assertFalse(res["passed"])

    def test_cli_json_output(self):
        buf = StringIO()
        with patch("sys.stdout", buf):
            rc = calc.main(["--hl", "6,6,5", "--sl", "6,5,5", "--ee", "A", "--tok", "B", "--json"])
        self.assertEqual(rc, 0)
        payload = json.loads(buf.getvalue())
        self.assertEqual(payload["total"], 36)
        self.assertTrue(payload["passed"])


if __name__ == "__main__":
    unittest.main()
