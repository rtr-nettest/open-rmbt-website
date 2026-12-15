import fs from "fs"
import path from "path"
import { execSync } from "child_process"

async function main() {
  // `npm ls` exits non-zero when the installed tree has extraneous or invalid
  // packages (harmless here — e.g. deps hoisted from the rmbtws submodule) but
  // still prints the full JSON tree to stdout, so fall back to that on throw.
  let lsJson: string
  try {
    lsJson = execSync("npm ls --json --all", {
      encoding: "utf-8",
      maxBuffer: 64 * 1024 * 1024,
    })
  } catch (e: any) {
    lsJson = e.stdout
  }
  const packagesTree = JSON.parse(lsJson)
  const packagesInfo = await getPackageInfo(packagesTree)
  fs.writeFileSync(
    path.resolve(__dirname, "../dependencies.json"),
    JSON.stringify(packagesInfo, null, 2)
  )
  console.log("Packages total:", packagesInfo.length)
}

async function getPackageInfo(pack: any, name?: string): Promise<any[]> {
  // Derive the registry metadata URL from the tarball URL
  // (".../<name>/-/<file>.tgz" -> ".../<name>"). The previous split("-")[0]
  // broke on any hyphenated package name (e.g. glob-parent -> glob).
  const url = pack.resolved?.replace(/\/-\/[^/]+$/, "")
  console.log("Processing package:", pack.name || name, ". Resolved URL:", url)
  const { dependencies } = pack
  let result
  try {
    const { name, author, license, repository, homepage } = await fetch(
      url
    ).then((res) => res.json())
    result = { name, author, license, repository, homepage }
    if (Object.values(result).every((v) => !v)) {
      result = null
    }
  } catch (e) {
    result = null
  }
  if (!dependencies) {
    return [result]
  }
  let packagesInfo = []
  for (const [name, pack] of Object.entries(dependencies)) {
    const info = await getPackageInfo(pack, name)
    packagesInfo.push(...info)
  }
  return [result, ...packagesInfo].filter(Boolean)
}

main()
