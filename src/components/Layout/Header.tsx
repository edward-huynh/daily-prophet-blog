import { Link } from "@void/react"
import { DividerMoon } from "../divider-moon"
import { Wand2 } from "lucide-react"

export const Header = () => {
  return (
    <header className="container-wide">
      <div className="masthead">
        <Link href="/" className="no-underline">
          <h1 className="masthead-title">Nhật Báo Mặt Trăng</h1>
        </Link>
        <DividerMoon/>
        <div className="masthead-meta">
          <span>Est. MMXXVI</span>
          <span>·</span>
          <span>Transfigurations · Potions · Charms · Dark Arts</span>
          <span>·</span>
          <Link href="/admin" className="news-link no-underline">
            <Wand2 className="w-3 h-3 inline mr-1" />
            Scriptorium
          </Link>
        </div>
      </div>
    </header>
  )
}
