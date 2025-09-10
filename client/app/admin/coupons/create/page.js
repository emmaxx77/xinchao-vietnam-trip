'use client'
import { useState } from 'react'
import { Form, Button, Row, Col } from 'react-bootstrap'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function CreateCouponPage() {
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: '',
    value: '',
    applicable_to: '',
    valid_from: '',
    valid_until: '',
    is_active: '',
  })

  const router = useRouter()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const base = process.env.NEXT_PUBLIC_API ?? 'http://localhost:3005'
      const res = await fetch(`${base}/api/coupons`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      alert('成功新增一筆優惠券!')
      router.push('/admin/coupons') // 回列表
    } catch (err) {
      console.error(err)
      alert('新增失敗，請檢查伺服器或欄位內容')
    }
  }

  return (
    <div className="container">
      <h2 className="my-3 text-primary">新增優惠券</h2>
      <Form
        onSubmit={handleSubmit}
        className="p-4 border rounded shadow-sm bg-white"
      >
        {/* 代碼 */}
        <Form.Group className="mb-3">
          <Form.Label className="text-primary">代碼</Form.Label>
          <Form.Control
            type="text"
            name="code"
            value={formData.code}
            onChange={handleChange}
            placeholder="請輸入代碼"
            required
          />
        </Form.Group>

        {/* 優惠券名稱 */}
        <Form.Group className="mb-3">
          <Form.Label className="text-primary">優惠券名稱</Form.Label>
          <Form.Control
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="請輸入名稱"
            required
          />
        </Form.Group>

        <Row>
          {/* 分類 */}
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label className="text-primary">分類</Form.Label>
              <Form.Select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="" disabled>
                  折扣類型
                </option>
                <option value="1">百分比</option>
                <option value="2">固定金額</option>
              </Form.Select>
            </Form.Group>
          </Col>

          {/* 面額 */}
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label className="text-primary">面額</Form.Label>
              <Form.Control
                type="number"
                name="value"
                value={formData.value}
                onChange={handleChange}
                placeholder="0"
                min="0"
                inputMode="numeric"
                required
              />
            </Form.Group>
          </Col>
        </Row>

        {/* 適用 */}
        <Form.Group className="mb-3">
          <Form.Label className="text-primary">適用</Form.Label>
          <Form.Select
            name="applicable_to"
            value={formData.applicable_to}
            onChange={handleChange}
            required
          >
            <option value="" disabled>
              使用範圍
            </option>
            <option value="0">全站使用</option>
            <option value="1">行程活動</option>
            <option value="2">各式票券</option>
          </Form.Select>
        </Form.Group>

        <Row>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label className="text-primary">開始日期</Form.Label>
              <Form.Control
                type="date"
                name="valid_from"
                value={formData.valid_from}
                onChange={handleChange}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label className="text-primary">結束日期</Form.Label>
              <Form.Control
                type="date"
                name="valid_until"
                value={formData.valid_until}
                onChange={handleChange}
              />
            </Form.Group>
          </Col>
        </Row>

        {/* 狀態 */}
        <Form.Group className="mb-3">
          <Form.Label className="text-primary">狀態</Form.Label>
          <Form.Select
            name="is_active"
            value={formData.is_active}
            onChange={handleChange}
            required
          >
            <option value="" disabled>
              請選擇
            </option>
            <option value="1">是</option>
            <option value="0">否</option>
          </Form.Select>
        </Form.Group>

        <div className="d-flex justify-content-end">
          <Link href="/admin/coupons">
            <Button variant="secondary" type="reset" className="me-2">
              取消
            </Button>
          </Link>
          <Button variant="primary" type="submit">
            確認新增
          </Button>
        </div>
      </Form>
    </div>
  )
}
