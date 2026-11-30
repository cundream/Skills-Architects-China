const fs = require("node:fs/promises");
const path = require("node:path");

const mermaidConfig = {
  startOnLoad: false,
  theme: "base",
  securityLevel: "strict",
  deterministicIds: true,
  htmlLabels: false,
  themeVariables: {
    fontFamily: '"Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
    fontSize: "16px",
    primaryColor: "#f5efe6",
    primaryTextColor: "#29251f",
    primaryBorderColor: "#a58973",
    lineColor: "#6a6256",
    edgeLabelBackground: "#fffcf7",
  },
  flowchart: { useMaxWidth: false, nodeSpacing: 26, rankSpacing: 38 },
};

async function render(toolDirectory, executablePath, workingDirectory) {
  const packages = path.join(toolDirectory, "node_modules");
  const { chromium } = require(path.join(packages, "playwright"));
  const mermaid = path.join(packages, "mermaid");
  const { version } = require(path.join(mermaid, "package.json"));
  if (version !== "11.17.2") throw new Error("Install mermaid@11.17.2 to regenerate the SVGs");
  const browser = await chromium.launch({ executablePath });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ path: path.join(mermaid, "dist", "mermaid.min.js") });
    await page.evaluate(config => window.mermaid.initialize(config), mermaidConfig);
    for (const name of (await fs.readdir(workingDirectory)).sort()) {
      if (path.extname(name) !== ".mmd") continue;
      const id = path.basename(name, ".mmd");
      const source = await fs.readFile(path.join(workingDirectory, name), "utf8");
      const svg = await page.evaluate(async ({ id, source }) => {
        const { svg } = await window.mermaid.render(id, source);
        return svg;
      }, { id, source });
      await fs.writeFile(path.join(workingDirectory, id + ".svg"), svg, "utf8");
    }
  } finally {
    await browser.close();
  }
}

render(...process.argv.slice(2)).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
