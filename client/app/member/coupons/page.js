'use client'

import { Container, Row, Col } from 'react-bootstrap'
import { useAuth } from '@/hooks/use-auth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import MemberSidebar from '../_components/member-sidebar'
import MemberCouponsForm from '../_components/member-coupons-form'
import Header from '@/app/_components/header'
import { Card } from 'react-bootstrap'
import styles from '../_components/member-coupons-form.module.scss'
import { useSearchParams } from 'next/navigation'

export default function MemberCouponsPage() {
  const searchParams = useSearchParams()
  const page = Number(searchParams.get('page') ?? '1')

  const { user, isLoading } = useAuth()
  const router = useRouter()

  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/') // 導頁
    }
  }, [user, isLoading])
  /* eslint-enable react-hooks/exhaustive-deps */

  if (isLoading || !user) return null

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
        <Container className="py-4" style={{ marginTop: '0px' }}>
          <Row>
            {/* 左側 Sidebar */}
            <Col lg={3} md={4} className="mb-4">
              <MemberSidebar user={user} activeKey="coupons" />
            </Col>
            {/* 右側內容：優惠券清單外框固定 */}
            <Col lg={9} md={8}>
              <Card className={styles.cardCoupons}>
                <Card.Header className={styles.cardCouponsHeader}>
                  <h4 className="mb-0">我的優惠券</h4>
                </Card.Header>
                <Card.Body className="p-4">
                  {/* 表單內容（有資料/無資料都在裡面） */}
                  <MemberCouponsForm userId={user.id} page={page} />
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </>
  )
}
