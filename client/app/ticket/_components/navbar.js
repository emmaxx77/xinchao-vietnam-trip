'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useTicket } from '@/hooks/use-ticket'
import { Row, Col, Dropdown } from 'react-bootstrap'
import Image from 'next/image'
import styles from './navbar.module.scss'
import Link from 'next/link'

export default function Navbar() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [selectedSort, setSelectedSort] = useState('排序')
  const { pagination } = useTicket()

  const handleSelect = (eventKey, event) => {
    setSelectedSort(event.target.textContent)

    // sort 放到 URL 參數，換頁時才能維持排序狀態
    const params = new URLSearchParams(searchParams.toString())
    params.set('sort', eventKey)
    params.set('page', '1') // 排序改變時回到第1頁
    router.replace(`?${params.toString()}`)
  }

  const sort = searchParams.get('sort') || ''

  // 監聽 URL 變化，自動抓資料
  useEffect(() => {
    // 同步更新下拉選單文字
    if (sort) {
      const textMap = {
        newest: '最新上架',
        'price-asc': '價格由低到高',
        'price-desc': '價格由高到低',
      }
      setSelectedSort(textMap[sort] || '排序')
    }
  }, [sort])

  return (
    <Row className="mb-4" id="ticket-list-navbar">
      <Col md={3} className={styles.col}>
        <Dropdown onSelect={handleSelect} className={styles.filterWrapper}>
          <Image
            src="/ticket_img/filter-arrow.png"
            alt="排序圖示"
            width={18}
            height={18}
            className={styles.filterIcon}
          />
          <Dropdown.Toggle id="sortDropdown" className={styles.filter}>
            {selectedSort}
          </Dropdown.Toggle>

          <Dropdown.Menu className="w-100">
            <Dropdown.Item eventKey="newest">最新上架</Dropdown.Item>
            <Dropdown.Item eventKey="price-asc">價格由低到高</Dropdown.Item>
            <Dropdown.Item eventKey="price-desc">價格由高到低</Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </Col>
      <Col md={9} className="d-flex justify-content-between align-items-center">
        <div className={styles.breadcrumb}>
          <Link href="/" className={styles.breadcrumbItem}>
            首頁
          </Link>
          <div>&nbsp;/&nbsp;精選票券</div>
        </div>
        <div className={styles.total}>共{pagination.total}項商品</div>
      </Col>
    </Row>
  )
}
