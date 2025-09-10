'use client'
import { useState, useEffect } from 'react'
import { Form, Button, Row, Col } from 'react-bootstrap'
import { useTrip } from '@/hooks/use-trip.js'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function AddTripPage() {
  // 我API和hook原本就有寫可以抓地區+城市和主分類+子分類
  // 所以可以直接在下拉式選單套值
  const { regions, categories, getRegions, getCategories } = useTrip()
  const [regionId, setRegionId] = useState('')
  const [cityId, setCityId] = useState('')
  const [mainCateId, setMainCateId] = useState('')
  const [subCateId, setSubCateId] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    info: '',
    description: '',
    price: 0,
    duration: 1,
    region_id: '',
    city_id: '',
    main_cate_id: '',
    sub_cate_id: '',
    booking_start_at: '',
    booking_end_at: '',
  })

  const router = useRouter()

  // 初始化抓地區和分類資料()
  useEffect(() => {
    getRegions()
    getCategories()
  }, [])

  // 當 region 改變，清空 city
  const handleRegionChange = (e) => {
    const value = e.target.value
    setRegionId(value)
    setCityId('')
  }

  // 當主分類改變，清空子分類
  const handleCategoryChange = (e) => {
    const value = e.target.value
    setMainCateId(value)
    setSubCateId('')
  }

  // 預定開始日期限制七天後
  const today = new Date()
  today.setDate(today.getDate() + 7)
  const minDate = today.toISOString().split('T')[0]

  // e.target.name 需要對應到 formData 的 key
  // 每次輸入會即時更新 formData
  // 用來抓下拉式選單的值到 formData
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  // 送出function請依自己需求修改
  // 並加上新增的API
  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('新增行程：', formData)
    // 請呼叫自己的新增api

    // 新增完提示並回列表頁
    alert('成功新增一筆行程!')
    router.push('/admin/trips')
  }

  return (
    <>
      {/* 標題 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.5rem 1rem',
        }}
      >
        <h2 style={{ color: 'var(--primary-800)' }}>新增行程</h2>
      </div>
      <hr />

      {/* 表單區 */}
      <div className="container">
        <Form
          onSubmit={handleSubmit}
          className="p-4 border rounded shadow-sm bg-white"
        >
          <Form.Group className="mb-3">
            <Form.Label className="text-primary">行程名稱</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </Form.Group>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">地區</Form.Label>
                <Form.Select
                  name="region_id"
                  value={formData.region_id}
                  onChange={handleRegionChange}
                >
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">城市</Form.Label>
                <Form.Select
                  value={cityId}
                  onChange={(e) => setCityId(e.target.value)}
                  disabled={!regionId} // 沒選地區時禁用
                >
                  <option value="">請先選地區</option>
                  {regionId &&
                    regions
                      .find((r) => String(r.id) === String(regionId))
                      ?.cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">主分類</Form.Label>
                <Form.Select
                  name="main_cate_id"
                  value={formData.main_cate_id}
                  onChange={handleCategoryChange}
                >
                  {categories.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">子分類</Form.Label>
                <Form.Select
                  value={subCateId}
                  onChange={(e) => setSubCateId(e.target.value)}
                  disabled={!mainCateId}
                >
                  <option value="">請先選主分類</option>
                  {mainCateId &&
                    categories
                      .find((m) => String(m.id) === String(mainCateId))
                      ?.subCate.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label className="text-primary">簡短介紹</Form.Label>
            <Form.Control
              type="text"
              name="info"
              value={formData.info}
              onChange={handleChange}
              required
            />
            <Form.Text className="text-muted">
              20–50 字，結尾需標點符號
            </Form.Text>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="text-primary">詳細描述</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">價格 (NT$)</Form.Label>
                <Form.Control
                  type="number"
                  name="price"
                  min={0}
                  value={formData.price}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">天數</Form.Label>
                <Form.Control
                  type="number"
                  name="duration"
                  min={1}
                  value={formData.duration}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">可預訂開始日期</Form.Label>
                <Form.Control
                  type="date"
                  name="booking_start_at"
                  value={formData.booking_start_at}
                  onChange={handleChange}
                  min={minDate} // 👈 最小值 = 今天
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">可預訂結束日期</Form.Label>
                <Form.Control
                  type="date"
                  name="booking_end_at"
                  value={formData.booking_end_at}
                  onChange={handleChange}
                  min={
                    formData.booking_start_at ||
                    new Date().toISOString().split('T')[0]
                  } // 結束日期 >= 開始日期
                />
              </Form.Group>
            </Col>
          </Row>

          <div className="d-flex justify-content-end">
            <Link href="/admin/trips">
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
    </>
  )
}
