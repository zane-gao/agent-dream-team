"""用样例 Markdown 笔记生成可单独打开的静态手册。"""

from argparse import ArgumentParser
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def render_note(path: Path) -> tuple[str, int]:
    lines = path.read_text(encoding="utf-8").splitlines()
    if not lines or not lines[0].startswith("# "):
        raise ValueError(f"{path.name} 缺少一级标题")
    entries = "\n".join(lines[1:]).strip().split("\n## ")
    if not entries[0].startswith("## "):
        raise ValueError(f"{path.name} 缺少条目标题")
    entries[0] = entries[0].removeprefix("## ")
    cards = []
    for entry in entries:
        title, *body = entry.strip().splitlines()
        if not title or len(body) < 2 or not body[-1].startswith("标签："):
            raise ValueError(f"{path.name} 的条目须包含标题、正文和末行标签")
        paragraphs = "\n".join(f"      <p>{escape(line)}</p>" for line in body[:-1] if line.strip())
        tags = escape(body[-1])
        cards.append(
            f'    <article>\n      <h3>{escape(title)}</h3>\n'
            f'{paragraphs}\n      <p class="tags">{tags}</p>\n    </article>'
        )
    source, delimiter, translation = lines[0][2:].partition(" | ")
    heading = f'<span>{escape(source)}</span>'
    if delimiter:
        heading += f' | <span lang="en">{escape(translation)}</span>'
    return (
        f'  <section class="note">\n    <h2>{heading}</h2>\n'
        + "\n".join(cards)
        + "\n  </section>",
        len(cards),
    )


def main() -> None:
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "index.html")
    args = parser.parse_args()
    template = (ROOT / "template.html").read_text(encoding="utf-8")
    notes = [render_note(path) for path in sorted((ROOT / "source").glob("*.md"))]
    guide = template.replace("<!-- ENTRY_COUNT -->", str(sum(count for _, count in notes)))
    guide = guide.replace("<!-- NOTE_SECTIONS -->", "\n".join(html for html, _ in notes))
    args.output.write_text(guide, encoding="utf-8")


if __name__ == "__main__":
    main()
