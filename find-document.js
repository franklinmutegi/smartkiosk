// find-document.js
const fs = require("fs");
const path = require("path");

const projectRoot = process.cwd();

function searchForDocumentCurrentScript(dir) {
  const results = [];

  function scan(folder) {
    const entries = fs.readdirSync(folder, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(folder, entry.name);

      if (entry.isDirectory()) {
        // Skip node_modules/.cache or build dirs for speed
        if (!fullPath.includes(".cache")) {
          scan(fullPath);
        }
      } else if (
        entry.name.endsWith(".js") ||
        entry.name.endsWith(".cjs") ||
        entry.name.endsWith(".mjs")
      ) {
        try {
          const content = fs.readFileSync(fullPath, "utf8");
          if (content.includes("document.currentScript")) {
            results.push(fullPath);
          }
        } catch (err) {
          // ignore unreadable files
        }
      }
    }
  }

  scan(dir);
  return results;
}

const matches = searchForDocumentCurrentScript(projectRoot);

if (matches.length > 0) {
  console.log("⚠️ Found 'document.currentScript' in these files:");
  matches.forEach((file) => console.log("  -", file));
} else {
  console.log("✅ No references to document.currentScript found.");
}
