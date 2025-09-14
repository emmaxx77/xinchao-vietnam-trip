'use client'
import { useRef, useState, useEffect } from 'react'
import Image from 'next/image'
import style from './horizontal-scroller.module.scss'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faAngleLeft, faAngleRight } from '@fortawesome/free-solid-svg-icons'

export default function HorizontalScroller({
  title = '',
  items = [],
  renderItem,
  step = 320,
}) {
  // { current: null }
  const ref = useRef(null)
  // 設定是否在最前面/最後面(布林值)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  // 宣告函式: 確認現在的位置在哪，來判斷是否是最前還是最後
  const updateEdge = () => {
    const element = ref.current
    if (!element) return //沒有值就中止
    setAtStart(element.scrollLeft <= 0) //已經在最左邊
    setAtEnd(element.scrollLeft + element.clientWidth > element.scrollWidth - 1) //已經在最右邊
  }

  // 設定要捲動的像素(位移量)
  const scrollBy = (offsetX) => {
    if (ref.current) {
      ref.current.scrollBy({ left: offsetX, behavior: 'smooth' })
    }
  }

  // 目前不會一開始就渲染出現(待debug)
  useEffect(() => {
    updateEdge() //判斷現在位置在最前還是最後
    const element = ref.current
    if (!element) return

    updateEdge()
    setTimeout(updateEdge, 100)

    // 每次的渲染都要重新確認位置(updateEdge)
    // 監聽滾動位置和視窗改變後的位置
    element.addEventListener('scroll', updateEdge, { passive: true })
    window.addEventListener('resize', updateEdge)
    return () => {
      element.removeEventListener('scroll', updateEdge)
      window.removeEventListener('resize', updateEdge)
    }
  }, [])

  return (
    <section className={style.scrollBar}>
      <h2>{title}</h2>
      {/* 左箭頭 */}
      <button
        type="button"
        className={`${style.btnArrow} btn text-light d-none d-md-inline ${atStart ? 'invisible' : ''}`}
        aria-label="向左捲動"
        onClick={() => scrollBy(-step)}
      >
        <FontAwesomeIcon icon={faAngleLeft} className={style.arrowIcon} />
      </button>

      {/* 滾動列 */}
      <div ref={ref} className={style.scrollContainer}>
        {/* 把陣列轉為元件 */}
        {/* renderItem元件在page指定屬性 */}
        {items.map((item, i) => renderItem(item, i))}
      </div>

      {/* 右箭頭 */}
      <button
        type="button"
        className={`${style.btnArrow} btn text-light d-md-inline ${atEnd ? 'invisible' : ''}`}
        aria-label="向右捲動"
        onClick={() => scrollBy(step)}
      >
        <FontAwesomeIcon icon={faAngleRight} className={style.arrowIcon} />
      </button>
    </section>
  )
}
