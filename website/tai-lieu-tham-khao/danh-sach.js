async function scanServerDirectory(baseFolder = "tai-lieu-tham-khao", relFolder = "") {
    const targetUrl = baseFolder + "/" + (relFolder ? relFolder + "/" : "");
    const res = await fetch(targetUrl);
    if (!res.ok) throw new Error("Không thể đọc thư mục từ server");

    const html = await res.text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    const links = Array.from(doc.querySelectorAll("a"));

    let folders = [];
    let files = [];

    for (const a of links) {
        const href = (a.getAttribute("href") || "").trim();
        if (!href || href === "../" || href === "./" || href.startsWith("?") || href.startsWith("#")) {
            continue;
        }

        const cleanName = decodeURIComponent(href.split("/").filter(Boolean).pop() || "");
        if (!cleanName || cleanName.startsWith(".") || cleanName === "danh-sach.js") {
            continue;
        }

        if (href.endsWith("/")) {
            const nextRel = relFolder ? `${relFolder}/${cleanName}` : cleanName;
            folders.push(nextRel);
            const sub = await scanServerDirectory(baseFolder, nextRel);
            folders = folders.concat(sub.folders);
            files = files.concat(sub.files);
        } else {
            files.push({
                name: cleanName,
                folder: relFolder,
                url: baseFolder + "/" + (relFolder ? `${relFolder}/` : "") + cleanName,
                size: ""
            });
        }
    }

    return { folders, files };
}