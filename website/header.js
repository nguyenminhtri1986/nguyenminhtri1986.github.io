window.PART_HEADER = `
<header class="bg-[#12071f] text-white h-14 px-4 flex items-center justify-between sticky top-0 z-40 shadow-md border-b border-purple-900/50">
    <div class="flex items-center gap-3">
        <button onclick="toggleMenu()" class="lg:hidden text-amber-400 text-xl p-1" aria-label="Menu">
            <i class="fa-solid fa-bars"></i>
        </button>
        <i class="fa-solid fa-laptop-code text-amber-400 text-lg"></i>
        <a href="index.html" class="font-bold tracking-wide text-sm sm:text-base uppercase hover:text-amber-300 transition text-left">
            Hệ Thống Dữ Liệu Môn Học
        </a>
    </div>
    <label class="cursor-pointer bg-amber-400 hover:bg-amber-300 text-purple-950 font-semibold text-xs sm:text-sm px-3 py-1.5 rounded-lg transition flex items-center gap-2 shadow">
        <i class="fa-solid fa-folder-open"></i>
        <span>Mở thư mục</span>
        <input type="file" id="folderInput" webkitdirectory directory multiple class="hidden">
    </label>
</header>
`;