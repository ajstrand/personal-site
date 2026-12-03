import fse from "fs-extra";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { intro, outro } from "@clack/prompts"
import { log } from "@clack/prompts";


const dir = dirname(fileURLToPath(import.meta.url));

const toAbsolute = (p) => resolve(dir, p);

const template = fse.readFileSync(
  resolve(dir, "dist/static/index.html"),
  "utf-8"
);

const list = ["math-in-mdx.mdx"];

const doWork = async (url) => {
  const render = (await import("./dist/server/entry-server.js")).render;

  // for (const url of test) {
  //   let shouldBeStatic = list.includes(url);
  //   if (shouldBeStatic) {
  //     let staticHtmlPath = "src/nojs/index.html";
  //     transformedTemplate = fse.readFileSync(
  //       resolve(dir, staticHtmlPath),
  //       "utf-8"
  //     );
  // }

  // const localFilePath = url
  //   .replace(/^\.\/pages/, "/")
  //   .replace(/(\.jsx|\.mdx)$/, "");

  const localFilePath = url
    .replace(/src\/pages/, "")
    .replace(/pages\//, "")
    .replace(/(\.jsx|\.mdx)$/, "");

  // const urlPath = localFilePath.includes("index")
  //   ? localFilePath.replace(/index$/, "")
  //   : `/${localFilePath}/`;

  const urlPath = localFilePath.endsWith("/index")
    ? localFilePath.replace(/index$/, "")
    : `${localFilePath}/`;

  const page = render(urlPath);
  const { html } = page;
  let head = ""
  const fullPage = template
    .replace("<!--css-outlet-->", head)
    .replace("<!--body-outlet-->", html ?? "");

  const fullFilePath = `dist/static${localFilePath}.html`;
  fse.outputFileSync(resolve(dir, fullFilePath), fullPage);
  log.info("🖨   Prerendered", fullFilePath);
};

async function prerender() {
  intro("Starting prerendering...");
  try {
    //let allFiles = fse.readdirSync(toAbsolute("src/pages")).map((file) => file);
    const pages = ["src/pages/index.mdx", "src/pages/404.jsx"];
    await Promise.all(
      pages.map(async (page) => {
        log.info(`Processing page: ${page}`);
        await doWork(page);

      })
    )
    outro("Prerendering complete.");
  } catch (e) {
    log.error(`Error: ${e.toString()}`);
    process.exitCode = 1;
  }
}

prerender();
