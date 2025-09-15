'use client'

import { Container, Row, Col, Spinner } from 'react-bootstrap'
import { useAuth } from '@/hooks/use-auth'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import MemberSidebar from '../_components/member-sidebar'
import MemberOrdersForm from '../_components/member-orders-form'
import Header from '@/app/_components/header'

export default function MemberOrdersPage() {
  const searchParams = useSearchParams()
  const page = Number(searchParams.get('page') ?? '1')

  const { user, isLoading } = useAuth()
  const router = useRouter()

  // 檢查用戶登入狀態
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/')
    }
  }, [user, isLoading, router])

  // 會員資料載入中
  if (isLoading) {
    return (
      <>
        <Header variant="light" />
        <Container className="d-flex justify-content-center align-items-center vh-100">
          <div className="text-center">
            <Spinner animation="border" role="status" className="mb-3">
              <span className="visually-hidden">載入中...</span>
            </Spinner>
            <p className="text-muted">正在載入會員資料...</p>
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
          minHeight: '100vh',
        }}
      >
        <Header variant="light" />
        <Container className="py-4">
          <Row>
            {/* 左側邊欄 */}
            <Col lg={3} md={4} className="mb-4">
              <MemberSidebar user={user} activeKey="orders" />
            </Col>

            {/* 右側主內容 */}
            <Col lg={9} md={8}>
              <MemberOrdersForm user={user} page={page} />
            </Col>
          </Row>
        </Container>
      </div>
    </>
  )
}
