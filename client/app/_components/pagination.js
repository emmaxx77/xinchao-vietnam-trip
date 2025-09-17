'use client'

import { Pagination } from 'react-bootstrap'
import { useRouter, usePathname } from 'next/navigation' // 導入next提供的路由勾子來進行導航
import styles from './pagination.module.scss'

export default function BsPagination({ page = 1, totalPages = 0 }) {
  // 定義路由器
  const router = useRouter()
  // 獲得目前的路徑
  const pathname = usePathname()
  // 確保總頁數至少為 1，即使沒有商品也顯示第 1 頁
  const displayTotalPages = totalPages > 0 ? totalPages : 1
  // 導航到特定頁碼
  const handleChangePage = (newPage) => {
    // 獲得目前的搜尋字串
    const params = new URLSearchParams(window.location.search)
    params.set('page', newPage)
    // 導向新頁數(用replace取代目前網址的方式，用push可以在瀏覽器上用前進後退按鈕切換)
    router.replace(`${pathname}?${params.toString()}`)
  }

  return (
    <>
      <Pagination className={styles.pagiContainer}>
        <Pagination.First
          onClick={() => {
            handleChangePage(1)
          }}
        />
        <Pagination.Prev
          onClick={() => {
            const newPage = page > 1 ? page - 1 : 1
            handleChangePage(newPage)
          }}
        />
        {(() => {
          // 顯示當前頁前後各2頁
          if (displayTotalPages <= 5) {
            // 總頁數 ≤ 5，顯示所有頁碼
            return Array(displayTotalPages)
              .fill(1)
              .map((v, i) => {
                const pageNum = i + 1
                return (
                  <Pagination.Item
                    active={page === pageNum}
                    key={pageNum}
                    onClick={() => handleChangePage(pageNum)}
                  >
                    {pageNum}
                  </Pagination.Item>
                )
              })
          }

          // 總頁數 > 5，只顯示當前頁前後各2頁
          const pages = []
          const start = Math.max(1, page - 2)
          const end = Math.min(displayTotalPages, page + 2)

          // 顯示當前範圍的頁碼
          for (let i = start; i <= end; i++) {
            pages.push(
              <Pagination.Item
                active={page === i}
                key={i}
                onClick={() => handleChangePage(i)}
              >
                {i}
              </Pagination.Item>
            )
          }

          return pages
        })()}

        <Pagination.Next
          onClick={() => {
            const newPage =
              page < displayTotalPages ? page + 1 : displayTotalPages
            handleChangePage(newPage)
          }}
        />
        <Pagination.Last
          onClick={() => {
            handleChangePage(displayTotalPages)
          }}
        />
      </Pagination>
    </>
  )
}
