import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { renderQuestionImages } from "../src/images.mjs";

const bank = JSON.parse(readFileSync(new URL("../data/bank.json", import.meta.url)));

test("2009 年第 1 题包含随站点发布的原始配图", () => {
  const question = bank.choices.find((item) => item.id === "real-2009年下半年-001");
  assert.ok(question.images?.length, "题干引用下图，但题库缺少配图");
  for (const image of question.images) {
    assert.ok(existsSync(new URL(`../${image.src}`, import.meta.url)));
  }
});

test("原图有可访问的说明，并支持在 GitHub Pages 子路径打开", () => {
  const question = bank.choices.find((q) => q.id === "real-2009年下半年-001");
  const html = renderQuestionImages(question);
  assert.match(html, /<img src="data\/images\/2009-001.png"/);
  assert.match(html, /alt="2009年下半年原题配图"/);
  assert.match(html, /<a href="data\/images\/2009-001.png" target="_blank"/);
  assert.equal(new URL(question.images[0].src, "https://example.com/ruankao-architect-practice/").pathname,
    "/ruankao-architect-practice/data/images/2009-001.png");
});

test("纯文字题不增加占位图，缺图题明确提示，图片地址与文本不执行 HTML", () => {
  assert.equal(renderQuestionImages({}), "");
  const html = renderQuestionImages({ images: [{ src: 'javascript:alert(1)' }, { src: 'https://example.com/a.png' }], imageNote: '<script>alert(1)</script>' });
  assert.doesNotMatch(html, /<img|<script/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(renderQuestionImages({ images: [{ src: "data/images/test.png", alt: '" onerror="alert(1)' }] }), /alt="&quot; onerror=&quot;/);
});

test("每张配图均有原 PDF 页码、裁切范围和有效题目映射", () => {
  const manifest = JSON.parse(readFileSync(new URL("../data/question-images.json", import.meta.url)));
  const questions = new Map(bank.choices.map((q) => [q.id, q]));
  for (const figure of manifest.figures) {
    assert.ok(figure.sourceFile.endsWith(".pdf"));
    assert.ok(figure.page > 0);
    assert.equal(figure.clip.length, 4);
    const bytes = readFileSync(new URL(`../${figure.src}`, import.meta.url));
    assert.equal(bytes.subarray(1, 4).toString(), "PNG");
    for (const id of figure.questionIds) assert.ok(questions.get(id)?.images.some((image) => image.src === figure.src), id);
  }
});

test("共用前驱图的第 2—4 题保留同一张图", () => {
  const questions = [2, 3, 4].map((no) => bank.choices.find((q) => q.id === `real-2009年下半年-${String(no).padStart(3, "0")}`));
  assert.ok(questions[0].images?.length, "共用题干的图未导出");
  assert.deepEqual(questions[0].images, questions[1].images);
  assert.deepEqual(questions[1].images, questions[2].images);
});
