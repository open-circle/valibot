import type { MdElement, MdNode, MdRoot } from "hamur/markdown"

export interface ContentMenu {
  text: string
  href?: string
  items?: ContentMenu[]
}

const menus = import.meta.glob<MdRoot>("../content/menus/**/*.md", { eager: true, import: "ast" })

const children = (node: MdElement): MdNode[] => node.slice(2) as MdNode[]
const isList = (node: MdNode): node is MdElement => typeof node !== "string" && (node[0] === "ul" || node[0] === "ol")

function textOf(node: MdNode): string {
  return typeof node === "string" ? node : children(node).map(textOf).join("")
}

function linkIn(node: MdNode): MdElement | undefined {
  if (typeof node === "string") return undefined
  if (node[0] === "a") return node
  for (const child of children(node)) {
    const found = linkIn(child)
    if (found) return found
  }
  return undefined
}

function itemOf(node: MdElement): ContentMenu {
  const own = children(node).filter((child) => !isList(child))
  const link = own.map(linkIn).find((found) => found !== undefined)
  const item: ContentMenu = { text: (link ? textOf(link) : own.map(textOf).join("")).trim() }
  const href = link?.[1].href
  if (typeof href === "string") item.href = href
  const nested = children(node).filter(isList)
  if (nested.length) item.items = nested.flatMap(itemsOf)
  return item
}

function itemsOf(list: MdElement): ContentMenu[] {
  return children(list).flatMap((child) => (typeof child !== "string" && child[0] === "li" ? [itemOf(child)] : []))
}

function parse(ast: MdRoot): ContentMenu {
  const items: ContentMenu[] = []
  const menu: ContentMenu = { text: "", items }
  let into = items
  for (const node of ast.slice(2) as MdNode[]) {
    if (typeof node === "string") continue
    if (node[0] === "h1") menu.text = itemOf(node).text
    else if (node[0] === "h2") {
      const list: ContentMenu[] = []
      items.push({ ...itemOf(node), items: list })
      into = list
    } else if (isList(node)) into.push(...itemsOf(node))
  }
  return menu
}

export function menuOf(path: string): ContentMenu | undefined {
  const folders = path.split("/").filter(Boolean)
  for (let depth = folders.length; depth >= 0; depth--) {
    const name = depth === 0 ? "index" : folders.slice(0, depth).join("/")
    const ast = menus["../content/menus/" + name + ".md"]
    if (ast) return parse(ast)
  }
  return undefined
}
