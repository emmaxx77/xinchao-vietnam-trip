'use client'

import React, { useState, useEffect } from 'react'
import { useTrip } from '@/hooks/use-trip.js'
import { useRouter } from 'next/navigation'

import { Row, Col, Dropdown } from 'react-bootstrap'
import Image from 'next/image'
import styles from './navbar.module.scss'
import Link from 'next/link'

export default function Navbar() {
  const { getAllTrips, pagination } = useTrip()

  const [selectedSort, setSelectedSort] = useState('排序')

  const router = useRouter()

  useEffect(() => {
    getAllTrips()
  }, [])

  const handleSelect = (eventKey, event) => {
    setSelectedSort(event.target.textContent)
    // console.log('選擇排序：', eventKey)
    const params = new URLSearchParams(window.location.search)
    params.set('sort', eventKey)
    params.delete('page')
    router.push(`/trip?${params.toString()}`, { scroll: false })
    window.scrollTo({ top: 535, behavior: 'smooth' })
  }

  return (
    <Row className="mb-4">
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
          <div>&nbsp;/&nbsp;越南探索</div>
        </div>
        <div className={styles.total}>共{pagination.total}項商品</div>
      </Col>
    </Row>
  )
}
