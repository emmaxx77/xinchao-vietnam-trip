'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Container, Spinner } from 'react-bootstrap'
import Header from '../_components/header'

export default function MemberPage() {
  const router = useRouter()

  useEffect(() => {
    // 延遲 2 秒後再跳轉
    const timer = setTimeout(() => {
      // 重新導向到個人資料頁面
      router.replace('/member/profile')
    }, 1000) // 2000 毫秒 = 2 秒

    // 清理 timer
    return () => clearTimeout(timer)
  }, [router])

  return (
    <>
      <Header variant="light" />
      <Container className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3">
            <span className="visually-hidden">載入中...</span>
          </Spinner>
          <p className="text-muted">正在載入會員中心...</p>
        </div>
      </Container>
    </>
  )
}
