// 會員中心個人資料頁面

'use client'

import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap'
import { useAuth } from '@/hooks/use-auth'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import MemberSidebar from '../_components/member-sidebar'
import MemberProfileForm from '../_components/member-profile-form'
import Header from '@/app/_components/header'

// // 模擬會員資料（之後會從 API 或 Context 取得）
// const mockUser = {
//   id: 1,
//   name: '盧建亨',
//   nickname: '多多',
//   email: 'example@gmail.com',
//   phone: '0912345678',
//   gender: 'female',
//   birthday: '1999-01-22',
//   address: '桃園市中壢區新生路二段421號',
//   avatar_url: null,
//   created_at: '2024-01-01',
// }

export default function MemberProfilePage() {
  // 使用 AuthContext 獲取用戶資料
  const { user, isLoading } = useAuth()
  const router = useRouter()

  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/') // 導頁
    }
  }, [user, isLoading])
  /* eslint-enable react-hooks/exhaustive-deps */

  // // 還沒寫loading rendering 待續
  // if (isLoading || !user) return null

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
            <p className="text-muted">正在載入會員資料...</p>
          </div>
        </Container>
      </>
    )
  }

  // // 未登入狀態（理論上不會發生，因為有路由保護）怕出錯 in case
  // // 登出時會 refresh 導致重新 rendering 而 AuthContext 判斷出沒有access該路由的權限 (註解掉)
  // if (!user) {
  //   return (
  //     <>
  //       <Header variant="light" />
  //       <Container className="py-5">
  //         <Alert variant="warning" className="text-center">
  //           <h4>請先登入</h4>
  //           <p>您需要登入才能查看會員資料</p>
  //         </Alert>
  //       </Container>
  //     </>
  //   )
  // }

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
        <Container className="py-4" style={{ height: '100vh' }}>
          <Row>
            {/* 左側邊欄 */}
            <Col lg={3} md={4} className="mb-4">
              {/* 把mockUser 更換成 user */}
              <MemberSidebar user={user} activeKey="profile" />
            </Col>

            {/* 右側主內容 */}
            <Col lg={9} md={8}>
              {/* 把mockUser 更換成 user */}
              <MemberProfileForm user={user} />
            </Col>
          </Row>
        </Container>
      </div>
    </>
  )
}
