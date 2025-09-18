const fs = require("fs");
const path = require("path");
const MarkdownIt = require("markdown-it");

const markdownItTaskLists = require("markdown-it-task-lists");
const markdownItDeflist   = require("markdown-it-deflist");
const markdownItEmoji     = require("markdown-it-emoji").full;
const markdownItIns       = require("markdown-it-ins");
const markdownItMark      = require("markdown-it-mark");
const markdownItSub       = require("markdown-it-sub");
const markdownItSup       = require("markdown-it-sup");

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
})
  .use(markdownItTaskLists, { enabled: true })
  .use(markdownItDeflist)
  .use(markdownItEmoji)
  .use(markdownItIns)
  .use(markdownItMark)
  .use(markdownItSub)
  .use(markdownItSup);

const args = process.argv.slice(2);

if (args.length < 2) {
  console.error("⚠ Usage: node index.js <input.md> <output.html> [--skip <string>]");
  process.exit(1);
}

const inputFile = path.resolve(args[0]);
const outputFile = path.resolve(args[1]);

let skipStr = null;
const skipIndex = args.indexOf("--skip");
if (skipIndex !== -1 && args[skipIndex + 1]) {
  skipStr = args[skipIndex + 1];
}

fs.readFile(inputFile, "utf8", (err, data) => {
  if (err) {
    console.error("Error reading file:", err);
    return;
  }

  if (skipStr) {
    const escaped = skipStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "g");
    data = data.replace(regex, "");
  }

  const result = md.render(data);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Markdown Output</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 20px; }
    pre { background: #f6f8fa; padding: 10px; border-radius: 6px; overflow-x: auto; }
    code { background: #f6f8fa; padding: 2px 4px; border-radius: 4px; }
    table { border-collapse: collapse; margin: 1em 0; }
    table, th, td { border: 1px solid #d0d7de; padding: 6px 13px; }
    input[type=checkbox] { transform: scale(1.2); margin-right: 6px; }
    mark { background: #ffeb3b; }
  </style>
</head>
<body>
${result}
</body>
</html>`;

  fs.writeFile(outputFile, html, (err) => {
    if (err) {
      console.error("Error writing file:", err);
    } else {
      console.log(`✅ Converted ${inputFile} -> ${outputFile}` + (skipStr ? ` (skipped "${skipStr}")` : ""));
    }
  });
});
