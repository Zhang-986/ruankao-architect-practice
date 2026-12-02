#!/usr/bin/env python3
"""从已核对的原始 PDF 裁出配图。用法：python scripts/export_question_images.py 原资料仓库路径"""
import json
import sys
from pathlib import Path

import fitz  # 仅重新导出图片时需要：pip install pymupdf

root = Path(__file__).resolve().parent.parent
manifest = json.loads((root / "data/question-images.json").read_text())
source = Path(sys.argv[1])
for figure in manifest["figures"]:
    with fitz.open(source / figure["sourceFile"]) as document:
        page = document[figure["page"] - 1]
        output = root / figure["src"]
        output.parent.mkdir(parents=True, exist_ok=True)
        page.get_pixmap(matrix=fitz.Matrix(2, 2), clip=fitz.Rect(figure["clip"]), alpha=False).save(output)
print(f"已导出 {len(manifest['figures'])} 张原题配图")
