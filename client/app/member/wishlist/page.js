'use client'

import { useAuth } from '@/hooks/use-auth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Container, Row, Col, Spinner } from 'react-bootstrap'
import MemberSidebar from '../_components/member-sidebar'
import MemberWishlistList from '../_components/member-wishlist-form'
import Header from '@/app/_components/header'

// 模擬會員資料（之後會從 API 或 Context 取得）
const mockWishlist = [
  {
    id: 101,
    type: 'trip',
    title: '越南｜下龍灣世界奇景一日遊',
    desc: '從河內北方出發，搭乘遊船欣賞壯麗的喀斯特地形與碧綠海灣。',
    price: 1543,
    image: '/images/sample/halong-1.jpg',
    city: '河內',
    region: '北越',
    liked: true,
  },
  {
    id: 102,
    type: 'trip',
    title: '越南｜下龍灣夕陽遊船',
    desc: '傍晚時分出航，欣賞日落倒映海面，含小點心與飲品。',
    price: 1543,
    image: '/images/sample/halong-2.jpg',
    city: '河內',
    region: '北越',
    liked: true,
  },
  {
    id: 103,
    type: 'ticket',
    title: '河內歌劇院導覽門票',
    desc: '經典地標室內導覽，含中文語音解說與指定時段入場。',
    price: 420,
    image: '/images/sample/opera.jpg',
    city: '河內',
    region: '北越',
    liked: true,
  },
]

export default function MemberWishlistPage(token) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/') // 導頁
    }
  }, [user, isLoading])
  /* eslint-enable react-hooks/exhaustive-deps */

  // Loading Rendering 狀態
  if (isLoading) {
    return (
      <>
        <Header variant="light" />
        <Container className="d-flex justify-content-center align-items-center vh-100">
          <div className="text-center">
            <Spinner animation="border" role="status" className="mb-3">
              <span className="visually-hidden">載入中...</span>
            </Spinner>
            <p className="text-muted">正在載入收藏列表...</p>
          </div>
        </Container>
      </>
    )
  }

  return (
    <>
      <div
        style={{
          paddingTop: '100px',
          backgroundImage: "url('/user-img/memberbgc.png')",
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
          height: 'cover',
        }}
      >
        <Header variant="light" />
        <Container className="py-4">
          <Row>
            <Col lg={3} md={4} className="mb-4">
              <MemberSidebar user={user} activeKey="wishlist" />
            </Col>

            <Col lg={9} md={8}>
              <MemberWishlistList initialItems={mockWishlist} />
            </Col>
          </Row>
        </Container>
      </div>
    </>
  )
}
