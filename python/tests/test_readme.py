import re
import shlex
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

README = (Path(__file__).parents[1] / "README.md").read_text(encoding="utf-8")


class Examples(unittest.TestCase):
    def test_examples(self):
        blocks = re.findall(r"^```(\w+)\n(.*?)^```", README, re.M | re.S)
        self.assertTrue(blocks)
        for number, (language, block) in enumerate(blocks, 1):
            with self.subTest(example=number):
                if language == "python":
                    exec(compile(block, f"README example {number}", "exec"), {})
                elif language == "sh":
                    self._commands(block)
                else:
                    self.fail(f"unknown example language {language}")

    def _commands(self, block):
        with tempfile.TemporaryDirectory() as directory:
            names = Path(directory) / "names.txt"
            names.write_text("さくら\nたなか\n", encoding="utf-8-sig")
            for line in block.splitlines():
                command = shlex.split(line)
                self.assertEqual(command[:3], ["python", "-m", "dokokana"])
                output = subprocess.check_output([sys.executable, *command[1:]], cwd=directory, encoding="utf-8")
                self.assertEqual(output.splitlines(), ["さくら" if "names.txt" in command else "田中 雅美"])

    def test_cli_file_error(self):
        with tempfile.TemporaryDirectory() as directory:
            result = subprocess.run(
                [sys.executable, "-m", "dokokana", "a", str(Path(directory) / "missing.txt")],
                capture_output=True,
                encoding="utf-8",
                check=False,
            )
            self.assertEqual(result.returncode, 2)
            self.assertIn("missing.txt", result.stderr)
