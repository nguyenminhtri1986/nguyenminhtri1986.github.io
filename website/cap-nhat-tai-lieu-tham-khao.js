const fs = require("fs");
const path = require("path");

const TARGET_DIR = path.join(__dirname, "tai-lieu-tham-khao");
const OUTPUT_JS = path.join(TARGET_DIR, "danh-sach.js");

fs.mkdirSync(TARGET_DIR, { recursive: true });

const folders = [];
const files = [];

function formatSize(bytes) {
    const kb = Math.max(1, Math.round(bytes / 1024));
    return kb >= 1024 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB";
}

function scanDir(currentAbs, relFolder) {
    const entries = fs.readdirSync(currentAbs, { withFileTypes: true })
        .filter(d => !d.name.startsWith(".") && d.name !== "danh-sach.js")
        .sort((a, b) => a.name.localeCompare(b.name, "vi"));

    for (const entry of entries) {
        const entryAbs = path.join(currentAbs, entry.name);
        const entryRelFolder = relFolder ? `${relFolder}/${entry.name}` : entry.name;

        if (entry.isDirectory()) {
            folders.push(entryRelFolder);
            scanDir(entryAbs, entryRelFolder);
        } else if (entry.isFile()) {
            const stat = fs.statSync(entryAbs);
            files.push({
                name: entry.name,
                folder: relFolder,
                url: "tai-lieu-tham-khao/" + (relFolder ? `${relFolder}/` : "") + entry.name,
                size: formatSize(stat.size)
            });
        }
    }
}

scanDir(TARGET_DIR, "");

const jsContent = "window.TAI_LIEU_THAM_KHAO_DATA = " + JSON.stringify({ folders, files }, null, 2) + ";\n";
fs.writeFileSync(OUTPUT_JS, jsContent, "utf8");

console.log(`Da quet ${folders.length} thu muc va ${files.length} tep vao tai-lieu-tham-khao/danh-sach.js`);