const RAW_REF_DATA = window.TAI_LIEU_THAM_KHAO_DATA || { files: [] };

const REF_FILES = (Array.isArray(RAW_REF_DATA.files) ? RAW_REF_DATA.files : [])
    .filter(f => f && f.name)
    .map(f => {
        const folder = (f.folder || "").replace(/^\/+|\/+$/g, "");
        return {
            name: f.name,
            folder,
            url: f.url || ("tai-lieu-tham-khao/" + (folder ? folder + "/" : "") + f.name),
            size: f.size || ""
        };
    });

const REF_FOLDERS = (() => {
    const set = new Set();

    if (Array.isArray(RAW_REF_DATA.folders)) {
        RAW_REF_DATA.folders.forEach(dir => {
            if (!dir) return;
            const parts = dir.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);
            let acc = "";
            parts.forEach(p => {
                acc = acc ? `${acc}/${p}` : p;
                set.add(acc);
            });
        });
    }

    REF_FILES.forEach(f => {
        if (!f.folder) return;
        const parts = f.folder.split("/").filter(Boolean);
        let acc = "";
        parts.forEach(p => {
            acc = acc ? `${acc}/${p}` : p;
            set.add(acc);
        });
    });

    return Array.from(set).sort((a, b) => a.localeCompare(b, "vi"));
})();

let currentRefFolder = "";

function toggleMenu() {
    document.getElementById("sidebar")?.classList.toggle("-translate-x-full");
}

document.addEventListener("change", (e) => {
    if (e.target.id === "folderInput" && e.target.files.length) {
        window.location.href = "index.html#docs";
    }
});

function openRefFolder(path) {
    currentRefFolder = path;
    renderRefContent();
}

function goParentRefFolder() {
    if (!currentRefFolder) return;
    const parts = currentRefFolder.split("/");
    parts.pop();
    currentRefFolder = parts.join("/");
    renderRefContent();
}

function renderRefContent() {
    const grid = document.getElementById("refGrid");
    const bc = document.getElementById("refBreadcrumb");
    const btnUp = document.getElementById("btnRefUp");
    const keyword = (document.getElementById("refSearch")?.value || "").trim().toLowerCase();

    const parts = currentRefFolder ? currentRefFolder.split("/") : [];
    let bcHtml = `<button onclick="openRefFolder('')" class="font-semibold text-purple-900 hover:underline flex items-center gap-1"><i class="fa-solid fa-folder text-amber-500"></i> tai-lieu-tham-khao</button>`;
    let acc = "";
    parts.forEach(p => {
        acc = acc ? `${acc}/${p}` : p;
        bcHtml += ` <span class="text-gray-400">/</span> <button onclick="openRefFolder('${acc}')" class="font-medium text-purple-900 hover:underline">${p}</button>`;
    });
    bc.innerHTML = bcHtml;
    btnUp.classList.toggle("hidden", !currentRefFolder);

    grid.innerHTML = "";

    if (keyword) {
        const matchedFolders = REF_FOLDERS.filter(dir => dir.toLowerCase().includes(keyword));
        const matchedFiles = REF_FILES.filter(f =>
            f.name.toLowerCase().includes(keyword) || (f.folder || "").toLowerCase().includes(keyword)
        );

        matchedFolders.forEach(dir => {
            const count = REF_FILES.filter(f => f.folder === dir || (f.folder || "").startsWith(dir + "/")).length;
            grid.innerHTML += renderFolderCard(dir.split("/").pop(), dir, count);
        });
        renderRefCards(matchedFiles, grid);

        if (!matchedFolders.length && !matchedFiles.length) {
            grid.innerHTML = `<div class="col-span-full bg-white p-8 rounded-2xl text-center text-gray-500 border border-dashed">Không tìm thấy thư mục hoặc tệp phù hợp.</div>`;
        }
        return;
    }

    const subFolders = new Set();
    REF_FOLDERS.forEach(dir => {
        if (!dir) return;
        if (!currentRefFolder && !dir.includes("/")) {
            subFolders.add(dir);
        } else if (currentRefFolder && dir.startsWith(currentRefFolder + "/")) {
            const rest = dir.slice(currentRefFolder.length + 1);
            if (rest && !rest.includes("/")) subFolders.add(rest);
        }
    });

    const directFiles = REF_FILES.filter(f => (f.folder || "") === currentRefFolder);

    Array.from(subFolders).sort((a, b) => a.localeCompare(b, "vi")).forEach(folderName => {
        const nextPath = currentRefFolder ? `${currentRefFolder}/${folderName}` : folderName;
        const count = REF_FILES.filter(f => f.folder === nextPath || (f.folder || "").startsWith(nextPath + "/")).length;
        grid.innerHTML += renderFolderCard(folderName, nextPath, count);
    });

    renderRefCards(directFiles, grid);

    if (!subFolders.size && !directFiles.length) {
        grid.innerHTML = `<div class="col-span-full bg-white p-8 rounded-2xl text-center text-gray-500 border border-dashed">
            Chưa có nội dung trong <strong>tai-lieu-tham-khao${currentRefFolder ? "/" + currentRefFolder : ""}</strong>.
        </div>`;
    }
}

function renderFolderCard(displayName, fullPath, count) {
    return `
        <div onclick="openRefFolder('${fullPath}')" class="cursor-pointer bg-white hover:bg-purple-50 border border-gray-200 hover:border-amber-400 rounded-xl p-4 flex items-center gap-3.5 shadow-sm transition">
            <div class="w-11 h-11 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center text-xl flex-shrink-0">
                <i class="fa-solid fa-folder"></i>
            </div>
            <div class="min-w-0">
                <div class="font-bold text-gray-900 truncate">${displayName}</div>
                <div class="text-xs text-gray-500">${count} tệp</div>
            </div>
        </div>
    `;
}

function renderRefCards(files, container) {
    files.forEach(f => {
        const ext = f.name.split(".").pop().toLowerCase();
        let icon = "fa-file-lines text-purple-700 bg-purple-100";
        if (ext === "pdf") icon = "fa-file-pdf text-red-600 bg-red-100";
        else if (["doc", "docx"].includes(ext)) icon = "fa-file-word text-blue-700 bg-blue-100";
        else if (["xls", "xlsx"].includes(ext)) icon = "fa-file-excel text-emerald-700 bg-emerald-100";
        else if (["ppt", "pptx"].includes(ext)) icon = "fa-file-powerpoint text-orange-600 bg-orange-100";
        else if (["zip", "rar", "7z"].includes(ext)) icon = "fa-file-zipper text-amber-700 bg-amber-100";

        const safeUrl = encodeURI(f.url);

        container.innerHTML += `
            <div class="bg-white border border-gray-200 hover:border-purple-400 rounded-xl p-4 flex flex-col justify-between shadow-sm transition">
                <div class="flex items-start gap-3">
                    <div class="w-10 h-10 rounded-lg ${icon} flex items-center justify-center text-lg flex-shrink-0">
                        <i class="fa-solid ${icon.split(" ")[0]}"></i>
                    </div>
                    <div class="min-w-0 flex-1">
                        <div class="font-semibold text-sm text-gray-900 break-words">${f.name}</div>
                        <div class="text-[11px] text-gray-500 mt-1">${f.folder || "tai-lieu-tham-khao"} ${f.size ? "• " + f.size : ""}</div>
                    </div>
                </div>
                <div class="mt-4 pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                    <button onclick="previewFile('${encodeURIComponent(f.name)}', '${safeUrl}', '${ext}')" class="text-xs font-semibold bg-purple-900 text-white hover:bg-purple-800 px-3 py-1.5 rounded-lg transition">
                        <i class="fa-solid fa-eye"></i> Xem nội dung
                    </button>
                    <a href="${safeUrl}" download="${f.name}" class="text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 px-2.5 py-1.5 rounded-lg transition">
                        <i class="fa-solid fa-download"></i>
                    </a>
                </div>
            </div>
        `;
    });
}

function previewFile(encodedName, url, ext) {
    const name = decodeURIComponent(encodedName);
    document.getElementById("viewerTitle").textContent = name;
    const dl = document.getElementById("viewerDownload");
    dl.href = url;
    dl.download = name;

    const body = document.getElementById("viewerBody");
    if (ext === "pdf") {
        body.innerHTML = `<iframe src="${url}" class="w-full h-full rounded bg-white"></iframe>`;
    } else if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) {
        body.innerHTML = `<img src="${url}" class="max-h-full max-w-full rounded shadow-lg">`;
    } else if (["txt", "py", "html", "css", "js", "cs", "md", "json", "csv"].includes(ext)) {
        fetch(url).then(r => r.text()).then(t => {
            body.innerHTML = `<pre class="w-full h-full bg-gray-950 text-emerald-300 p-4 rounded-lg overflow-auto text-sm font-mono">${t.replace(/</g, "&lt;")}</pre>`;
        }).catch(() => {
            body.innerHTML = `<div class="text-white text-center">Không thể đọc trực tiếp nội dung tệp này trên trình duyệt. Hãy nhấn <strong>Tải về</strong> ở góc trên.</div>`;
        });
    } else {
        body.innerHTML = `<div class="text-white text-center space-y-3">
            <p>Định dạng <strong>.${ext}</strong> chưa hỗ trợ xem trực tiếp trên trình duyệt.</p>
            <a href="${url}" download="${name}" class="inline-block bg-amber-400 text-purple-950 font-bold px-4 py-2 rounded-lg">Tải tệp về máy</a>
        </div>`;
    }

    const modal = document.getElementById("viewerModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeViewer() {
    const modal = document.getElementById("viewerModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.getElementById("viewerBody").innerHTML = "";
}

document.getElementById("header").innerHTML = window.PART_HEADER || "";
document.getElementById("left").innerHTML = window.PART_LEFT || "";
document.getElementById("footer").innerHTML = window.PART_FOOTER || "";
document.getElementById("nav-refs")?.classList.add("active");

document.getElementById("sourceInfo").innerHTML =
    `Tự động tải từ <strong class="text-amber-300">tai-lieu-tham-khao/danh-sach.js</strong>: <strong>${REF_FOLDERS.length}</strong> thư mục, <strong>${REF_FILES.length}</strong> tệp`;

renderRefContent();
