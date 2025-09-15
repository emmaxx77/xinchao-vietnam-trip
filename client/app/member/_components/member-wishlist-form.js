'use client'

import { Row, Col, Spinner, Alert, Button } from 'react-bootstrap'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useFavorites } from '@/hooks/use-favorites'
import styles from './member-wishlist-form.module.scss'
import FavoriteButton from '@/app/_components/favoritebutton'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLocationDot } from '@fortawesome/free-solid-svg-icons'

import Pagination from '@/app/_components/pagination.js'

export default function MemberWishlistForm() {
  // useFavorites hook 已處理過 token 判斷
  const { favorites, pagination, loading, error } = useFavorites()
  const searchParams = useSearchParams()
  const page = parseInt(searchParams.get('page') || '1')

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" />
        <p className="text-muted mt-2">載入收藏中...</p>
      </div>
    )
  }

  if (error) {
    return <Alert variant="danger">載入失敗：{error.message}</Alert>
  }

  return (
    <>
      <div className={styles.container}>
        <div className={styles.head}>
          <h4 className={styles.title}>我的收藏</h4>
          <div className={styles.title}>目前共{pagination.total}筆收藏</div>
        </div>

        {/* 清單 */}
        <div className="d-flex flex-column justify-content-between flex-grow-1">
          <div>
            {favorites && favorites.length > 0 ? (
              favorites.map((fa) => (
                <div key={fa.favorite_id} className={styles.card}>
                  <Link
                    href={
                      fa.type === 'ticket'
                        ? `/ticket/${fa.ticket_id}`
                        : `/trip/${fa.trip_id}`
                    }
                  >
                    <Row className="g-3">
                      <Col sm={4}>
                        <div
                          style={{
                            width: '100%',
                            height: '188px',
                            position: 'relative',
                          }}
                        >
                          <Image
                            src={fa.image}
                            alt={fa.name}
                            fill
                            style={{ objectFit: 'cover' }}
                          />
                        </div>
                      </Col>

                      <Col sm={8} className={styles.content}>
                        <div className="d-flex flex-column justify-content-between h-100 w-100">
                          <div>
                            <div className="d-flex justify-content-between align-items-start w-100">
                              <h5 className={styles.pdName}>{fa.name}</h5>
                              <div style={{ zIndex: 2 }}>
                                <FavoriteButton
                                  ticketId={fa.ticket_id}
                                  tripId={fa.trip_id}
                                  width={22}
                                  height="100%"
                                />
                              </div>
                            </div>
                            <p className={styles.pdDesc}>{fa.desc}</p>
                            <div className="text-muted small mb-1">
                              <FontAwesomeIcon
                                icon={faLocationDot}
                                className="me-2"
                              />
                              {fa.region_name}｜{fa.city_name}｜
                              {fa.act_name || fa.sub_cate_name}
                            </div>
                          </div>

                          <div className={styles.pdPrice}>
                            NT${fa.price.toLocaleString()}
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </Link>
                </div>
              ))
            ) : (
              <div className="text-center py-5">
                <p className="text-muted mb-4">您還沒有任何收藏</p>
                <Button variant="primary" href="/trip">
                  開始探索
                </Button>
              </div>
            )}
          </div>
          <div className="d-flex justify-content-center mt-4">
            <Pagination
              totalPages={pagination.totalPages}
              page={pagination.page}
            />
          </div>
        </div>
      </div>
    </>
  )
}
