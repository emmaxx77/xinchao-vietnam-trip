'use client'

import { useAuth } from '@/hooks/use-auth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Container, Row, Col, Spinner } from 'react-bootstrap'
import MemberSidebar from '../_components/member-sidebar'
import MemberWishlistList from '../_components/member-wishlist-form'
import Header from '@/app/_components/header'
import { useTicket } from '@/hooks/use-ticket'
import Pagination from '@/app/_components/pagination.js'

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
              <MemberWishlistList />
            </Col>
          </Row>
        </Container>
      </div>
    </>
  )
}
