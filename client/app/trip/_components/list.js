'use client'

import { useEffect } from 'react'
import { useTrip } from '@/hooks/use-trip.js'
import { useSearchParams } from 'next/navigation'

import Link from 'next/link'
import Image from 'next/image'
import { Row, Col, Card, Spinner } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar } from '@fortawesome/free-solid-svg-icons'
import HeartSolid from '@/public/heart-solid.png'
import HeartOutline from '@/public/heart-outline.png'
import Pagination from '../../_components/pagination.js'
import FavoriteButton from '@/app/_components/favoritebutton'
import styles from './navbar.module.scss'

export default function TripList() {
  const { trips, setTrips, getAllTrips, isLoading, pagination } = useTrip()
  const searchParams = useSearchParams()
  const search = searchParams.get('search') || ''
  const sort = searchParams.get('sort') || ''
  const page = parseInt(searchParams.get('page') || '1')
  const region = searchParams.getAll('region') || []
  const city = searchParams.getAll('city') || []
  const maincate = searchParams.getAll('maincate') || []
  const subcate = searchParams.getAll('subcate') || []
  const date = searchParams.get('date') || ''
  const minprice = searchParams.get('minprice') || ''
  const maxprice = searchParams.get('maxprice') || ''

  useEffect(() => {
    if (!page) return // 確保 page 有值再執行
    getAllTrips({
      search,
      sort,
      page,
      region,
      city,
      maincate,
      subcate,
      date,
      minprice,
      maxprice,
    })
  }, [
    search,
    sort,
    page,
    region,
    city,
    maincate,
    subcate,
    date,
    minprice,
    maxprice,
  ])

  const getImageUrl = (path) => {
    if (!path) {
      return '/ticket_img/default.png' // 預設圖片
    }
    // 判斷：新上傳的圖片檔名因包含 timestamp 而較長，以此區分新舊圖片來源
    if (path.length > 25) {
      // 新圖片，來源為後端 server
      return `http://localhost:3005/uploads/trip_img/cover_images/${path}`
    } else {
      // 舊圖片，來源為前端 client/public 資料夾
      return `/trip_img/cover_images/${path}`
    }
  }

  // 載入中畫面
  if (isLoading)
    return (
      <>
        <div className="d-flex gap-3 justify-content-center align-items-center p-3">
          <Spinner animation="border" variant="primary" role="status" />
          <span className="text-primary">行程搜尋中...</span>
        </div>
      </>
    )

  // 搜尋不到後的畫面
  if (!isLoading && trips.length == 0)
    return (
      <>
        <div className="d-flex gap-3 justify-content-center align-items-center p-3">
          <div className="text-secondary" style={{ fontSize: '24px' }}>
            我們找不到相關的行程，請減少篩選條件或輸入其他關鍵字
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
  if (!isLoading)
    return (
      <>
        <Row className={styles.top}>
          <div className="d-flex justify-content-between align-items-end">
            <div className={styles.breadcrumb}>
              <Link href="/" className={styles.breadcrumbItem}>
                首頁
              </Link>
              <div>&nbsp;/&nbsp;越南探索</div>
            </div>
            <div className={styles.total}>共{pagination.total}項商品</div>
          </div>
        </Row>
        <Row className="g-4">
          {trips.map((v) => {
            return (
              <Col key={v.id} md={4} className="mb-4">
                <div style={{ position: 'relative' }}>
                  {/* 收藏愛心按鈕 */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '1rem',
                      right: '1rem',
                      zIndex: 1,
                    }}
                  >
                    <FavoriteButton tripId={v.id} />
                  </div>
                  <Link
                    href={`/trip/${v.id}`}
                    style={{ textDecoration: 'none' }}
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
                          variant="top"
                          className="rounded-0"
                          src={getImageUrl(v.file_name)}
                          alt={v.name}
                          fill
                          style={{ objectFit: 'cover' }}
                        />
                      </div>

                      <Card.Body className="d-flex flex-column gap-2 ps-0 pe-0">
                        <Card.Title
                          style={{ textAlign: 'justify' }}
                          className="fs-6"
                        >
                          {v.name}
                        </Card.Title>
                        <Card.Text className="text-muted">
                          {v.region} - {v.city} - {v.sub_cate}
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
                              {v.review_count > 0
                                ? `${Number(v.avg_rating || 0).toFixed(1)} (${v.review_count})`
                                : '尚無評分'}
                            </span>
                          </div>
                          <div className="text-end">
                            <span>NTD </span>
                            <span
                              className="h5 fw-bold"
                              style={{ color: 'var(--warning-500)' }}
                            >
                              {v.price.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </Card.Body>
                    </Card>
                  </Link>
                </div>
              </Col>
            )
          })}
          <div className="d-flex justify-content-center justify-content-md-end mt-4">
            <Pagination
              totalPages={pagination.totalPages}
              page={pagination.page}
            />
          </div>
        </Row>
      </>
    )
}
