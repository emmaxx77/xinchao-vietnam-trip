'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Row, Col, Card, Spinner } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar } from '@fortawesome/free-solid-svg-icons'
import { useTicket } from '@/hooks/use-ticket'
import FavoriteButton from '@/app/_components/favoritebutton'
import Pagination from '@/app/_components/pagination.js'
import styles from './navbar.module.scss'

export default function TicketList() {
  const {
    tickets,
    setTickets,
    getAllTickets,
    isLoadingList,
    pagination,
    error,
  } = useTicket()
  const searchParams = useSearchParams()
  const search = searchParams.get('search') || ''
  const page = parseInt(searchParams.get('page') || '1')

  //admin上架的圖片儲存在後端，先建立的假資料圖片存在前端
  const getImageUrl = (path) => {
    if (!path) {
      return '/ticket_img/default.png' // 預設圖片
    }
    // 判斷：新上傳的圖片檔名因包含 timestamp 而較長，以此區分新舊圖片來源
    if (path.length > 15) {
      // 新圖片，來源為後端 server
      return `http://localhost:3005/uploads/ticket_img/${path}`
    } else {
      // 舊圖片，來源為前端 client/public 資料夾
      return `/ticket_img/${path}`
    }
  }

  // 載入中畫面
  if (isLoadingList)
    return (
      <>
        <div className="d-flex gap-3 justify-content-start align-items-center">
          <Spinner animation="border" variant="primary" role="status" />
          <span className="text-primary">票券搜尋中~</span>
        </div>
      </>
    )

  // 錯誤畫面
  if (error) {
    return (
      <div className="d-flex gap-3 justify-content-start align-items-center">
        <span className="text-danger">資料載入失敗: {error.message}</span>
      </div>
    )
  }

  // 查無資料畫面
  if (!tickets.length)
    return (
      <>
        <div className="d-flex gap-3 justify-content-center align-items-center p-3">
          <div className="text-secondary" style={{ fontSize: '24px' }}>
            我們找不到相關的票券，請減少篩選條件或輸入其他關鍵字
            <Image
              src={'/querydog.png'}
              width={164}
              height={48}
              alt="無篩選條件"
              style={{ marginLeft: '8px' }}
            />
          </div>
        </div>
      </>
    )
  // 取得資料後畫面
  return (
    <>
      <Row className={styles.top}>
        <div className="d-flex justify-content-between align-items-end">
          <div className={styles.breadcrumb}>
            <Link href="/" className={styles.breadcrumbItem}>
              首頁
            </Link>
            <div>&nbsp;/&nbsp;精選票券</div>
          </div>
          <div className={styles.total}>共{pagination.total}項商品</div>
        </div>
      </Row>
      <Row className="g-4">
        {tickets.map((ticket) => (
          <Col key={ticket.id} md={4} className="mb-4">
            <div style={{ position: 'relative' }} className="h-100">
              {/* 收藏愛心按鈕 */}
              <div
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  zIndex: 1,
                }}
              >
                <FavoriteButton ticketId={ticket.id} />
              </div>

              <Link
                href={`/ticket/${ticket.id}`}
                style={{ textDecoration: 'none' }}
                className="d-block h-100"
              >
                <Card className="bg-transparent border-0 rounded-0 h-100">
                  <div
                    style={{
                      width: '100%',
                      height: '470px',
                      position: 'relative',
                    }}
                  >
                    <Card.Img
                      as={Image}
                      src={getImageUrl(ticket.img_path)}
                      alt={ticket.name}
                      className="rounded-0"
                      fill
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                  <Card.Body className="d-flex flex-column gap-2 ps-0 pe-0">
                    <Card.Title
                      style={{ textAlign: 'justify' }}
                      className="fs-6"
                    >
                      {ticket.name}
                    </Card.Title>
                    <Card.Text className="text-muted">
                      {ticket.region_name} - {ticket.city_name} -{' '}
                      {ticket.act_name}
                    </Card.Text>
                    <div className="mt-auto d-flex justify-content-between align-items-end">
                      <div>
                        <FontAwesomeIcon
                          icon={faStar}
                          className="text-warning"
                        />
                        <span
                          className="ms-1"
                          style={{
                            color: 'var(--primary-800)',
                            fontWeight: '600',
                          }}
                        >
                          {ticket.review_count > 0
                            ? `${Number(ticket.avg_rating || 0).toFixed(1)} (${ticket.review_count})`
                            : '尚無評分'}
                        </span>
                      </div>
                      <div className="text-end">
                        <span>NTD </span>
                        <span
                          className="h5 fw-bold"
                          style={{ color: 'var(--warning-500)' }}
                        >
                          {Number(ticket.price).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Link>
            </div>
          </Col>
        ))}
        <div className="d-flex justify-content-end mt-4">
          <Pagination
            totalPages={pagination.totalPages}
            page={pagination.page}
          />
        </div>
      </Row>
    </>
  )
}
