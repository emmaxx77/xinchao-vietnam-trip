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
  const [isMobile, setIsMobile] = useState(false)

  const router = useRouter()

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 576)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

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
    <Row id="ticket-list-navbar">
      <Col className={styles.col}>
        <Dropdown onSelect={handleSelect} className={styles.filterWrapper}>
          <Image
            src={isMobile ? '/filter-arrow-dark.png' : '/filter-arrow.png'}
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
    </Row>
  )
}
