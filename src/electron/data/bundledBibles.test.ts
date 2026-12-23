import fs from "fs"
import os from "os"
import path from "path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const mockState = {
    isPackaged: false,
    appPath: "",
    dataRoot: ""
}

vi.mock("electron", () => ({
    app: {
        get isPackaged() {
            return mockState.isPackaged
        },
        getAppPath: () => mockState.appPath
    }
}))

vi.mock("../utils/files", () => ({
    getDataFolderPath: (id: string) => {
        const folder = path.join(mockState.dataRoot, id === "scriptures" ? "Bibles" : id)
        fs.mkdirSync(folder, { recursive: true })
        return folder
    }
}))

import { seedBundledBibles } from "./bundledBibles"

describe("seedBundledBibles", () => {
    let tmpRoot: string
    let resourcesDir: string
    const originalResourcesPath = Object.getOwnPropertyDescriptor(process, "resourcesPath")

    beforeEach(() => {
        tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "freeshow-bundled-bibles-"))
        mockState.isPackaged = false
        mockState.appPath = path.join(tmpRoot, "app")
        mockState.dataRoot = path.join(tmpRoot, "data")
        resourcesDir = path.join(tmpRoot, "resources")
        Object.defineProperty(process, "resourcesPath", { value: resourcesDir, configurable: true })
    })

    afterEach(() => {
        if (originalResourcesPath) Object.defineProperty(process, "resourcesPath", originalResourcesPath)
        fs.rmSync(tmpRoot, { recursive: true, force: true })
    })

    it("copies only .fsb files from assets/bibles in dev mode", () => {
        const sourceDir = path.join(mockState.appPath, "assets", "bibles")
        fs.mkdirSync(sourceDir, { recursive: true })
        fs.writeFileSync(path.join(sourceDir, "Sample.fsb"), JSON.stringify(["tb1", { name: "Sample", books: [] }]))
        fs.writeFileSync(path.join(sourceDir, "UPPER.FSB"), JSON.stringify(["upper", { name: "Upper", books: [] }]))
        fs.writeFileSync(path.join(sourceDir, "README.txt"), "ignore")

        seedBundledBibles()

        const targetDir = path.join(mockState.dataRoot, "Bibles")
        expect(fs.existsSync(path.join(targetDir, "Sample.fsb"))).toBe(true)
        expect(fs.existsSync(path.join(targetDir, "UPPER.FSB"))).toBe(true)
        expect(fs.existsSync(path.join(targetDir, "README.txt"))).toBe(false)
    })

    it("copies .fsb files from process.resourcesPath/bibles when packaged", () => {
        mockState.isPackaged = true
        const sourceDir = path.join(resourcesDir, "bibles")
        fs.mkdirSync(sourceDir, { recursive: true })
        fs.writeFileSync(path.join(sourceDir, "Sample.fsb"), "PACKAGED_DATA")

        seedBundledBibles()

        const targetFile = path.join(mockState.dataRoot, "Bibles", "Sample.fsb")
        expect(fs.readFileSync(targetFile, "utf8")).toBe("PACKAGED_DATA")
    })

    it("does not overwrite existing user files", () => {
        const sourceDir = path.join(mockState.appPath, "assets", "bibles")
        const targetDir = path.join(mockState.dataRoot, "Bibles")
        fs.mkdirSync(sourceDir, { recursive: true })
        fs.mkdirSync(targetDir, { recursive: true })
        fs.writeFileSync(path.join(sourceDir, "Sample.fsb"), "NEW_DATA")
        fs.writeFileSync(path.join(targetDir, "Sample.fsb"), "USER_DATA")

        seedBundledBibles()

        expect(fs.readFileSync(path.join(targetDir, "Sample.fsb"), "utf8")).toBe("USER_DATA")
    })

    it("silently returns when the source folder does not exist", () => {
        expect(() => seedBundledBibles()).not.toThrow()
        expect(fs.existsSync(path.join(mockState.dataRoot, "Bibles"))).toBe(false)
    })
})
