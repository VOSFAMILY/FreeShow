// Alkitab yang ikut terbundel di build internal gereja.
// File .fsb di assets/bibles disalin ke folder Bibles pengguna saat pertama
// kali aplikasi jalan, supaya langsung muncul di drawer Scriptures tanpa
// import manual. File yang sudah ada tidak pernah ditimpa, jadi perubahan
// atau penghapusan oleh pengguna tetap dihormati pada jalan berikutnya.

import { app } from "electron"
import fs from "fs"
import path from "path"
import { getDataFolderPath } from "../utils/files"

function bundledBiblesFolder() {
    if (app.isPackaged) return path.join(process.resourcesPath, "bibles")
    return path.join(app.getAppPath(), "assets", "bibles")
}

export function seedBundledBibles() {
    try {
        const sourceFolder = bundledBiblesFolder()
        if (!fs.existsSync(sourceFolder)) return

        const targetFolder = getDataFolderPath("scriptures")
        for (const fileName of fs.readdirSync(sourceFolder)) {
            if (!fileName.toLowerCase().endsWith(".fsb")) continue
            const targetPath = path.join(targetFolder, fileName)
            if (fs.existsSync(targetPath)) continue
            fs.copyFileSync(path.join(sourceFolder, fileName), targetPath)
        }
    } catch (err) {
        console.error("Failed to seed bundled bibles:", err)
    }
}
