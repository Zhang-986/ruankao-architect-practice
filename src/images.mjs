function escapeAttribute(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function renderQuestionImages(question) {
  // 配图只读取随站点发布的文件，防止导入的地址执行脚本或向外站发送请求。
  const images = (question.images || []).filter((image) => /^data\/images\/[a-zA-Z0-9_-]+\.png$/.test(image.src));
  const figures = images.map((image, index) => {
    const alt = escapeAttribute(image.alt || `题目配图 ${index + 1}`);
    return `<figure class="question-figure"><a href="${image.src}" target="_blank" rel="noopener noreferrer" aria-label="${alt}，打开原图"><img src="${image.src}" alt="${alt}" loading="lazy"></a><figcaption>配图 ${index + 1} · 点击查看原图</figcaption></figure>`;
  }).join("");
  return figures + (question.imageNote ? `<p class="image-note">${escapeAttribute(question.imageNote)}</p>` : "");
}
