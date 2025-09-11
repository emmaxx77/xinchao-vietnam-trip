'use client'
import { useState, useEffect } from 'react'
import { Form, Button, Row, Col } from 'react-bootstrap'
import { useTrip } from '@/hooks/use-trip.js'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import dynamic from 'next/dynamic'

import {
  faCircle,
  faHeart,
  faAlarmClock,
  faCircleCheck,
  faTree,
  faUtensils,
  faBus,
  faFaceSmileWink,
  faLandmark,
} from '@fortawesome/free-solid-svg-icons'

export default function AddTripPage() {
  // 圖示選單使用
  const Select = dynamic(() => import('react-select'), { ssr: false })

  // 我API和hook原本就有寫可以抓地區+城市和主分類+子分類
  // 所以可以直接在下拉式選單套值
  const { regions, categories, getRegions, getCategories } = useTrip()
  const [regionId, setRegionId] = useState('')
  const [cityId, setCityId] = useState('')
  const [mainCateId, setMainCateId] = useState('')
  const [subCateId, setSubCateId] = useState('')

  // 行程對應天數的區塊數量改變(二維陣列，一併保存多個時段)
  const [days, setDays] = useState([
    {
      day: 1,
      schedules: [
        {
          start_time: '',
          end_time: '',
          icon_type: 1,
          subtitle: '',
          description: '',
        },
      ],
    },
  ])

  const [notices, setNotices] = useState([{ text: '' }])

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

  useEffect(() => {
    const days = Number(formData.duration) || 1
    setDays((prev) => {
      const newDays = [...prev]
      if (days > prev.length) {
        // 多出來的天數 → 補空物件
        for (let i = prev.length; i < days; i++) {
          newDays.push({
            day: i + 1,
            schedules: [
              {
                start_time: '',
                end_time: '',
                icon_type: 1,
                subtitle: '',
                description: '',
              },
            ],
          })
        }
      } else if (days < prev.length) {
        // 減少天數 → 刪掉多餘的
        newDays.length = days
      }
      return newDays
    })
  }, [formData.duration])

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

  // 新增某一天的時段
  const addSchedule = (dayIndex) => {
    const newDays = [...days]
    newDays[dayIndex].schedules.push({
      start_time: '',
      end_time: '',
      icon_type: 1,
      subtitle: '',
      description: '',
    })
    setDays(newDays)
  }

  // 更新某一天的某個欄位(之後在欄位補上onChange)
  const handleScheduleChange = (dayIndex, scheduleIndex, field, value) => {
    const newDays = [...days]
    newDays[dayIndex].schedules[scheduleIndex][field] = value
    setDays(newDays)
  }

  // 行程 icon 對照表
  const iconMap = {
    1: faAlarmClock,
    2: faCircleCheck,
    3: faTree,
    4: faUtensils,
    5: faBus,
    6: faFaceSmileWink,
    7: faLandmark,
  }

  const options = Object.entries(iconMap).map(([key, icon]) => ({
    value: key,
    label: (
      <>
        <FontAwesomeIcon icon={icon} className="me-2 text-primary" />
      </>
    ),
  }))

  // 增減注意事項
  const addNotice = () => {
    const newNotices = [...notices]
    newNotices.push({
      text: '',
    })
    setNotices(newNotices)
  }

  const delNotice = (index) => {
    setNotices(notices.filter((_, i) => i !== index))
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
    const payload = { ...formData, days }
    console.log('送出的行程：', payload)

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
            <Form.Label className="text-primary">行程介紹</Form.Label>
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
            <Col md={4}>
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
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">庫存</Form.Label>
                <Form.Control
                  type="number"
                  name="stock"
                  min={0}
                  value={formData.stock}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={4}>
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

          <hr />

          {days.map((day, i) => {
            return (
              <div
                key={i}
                className="m-3 p-3"
                style={{ backgroundColor: '#f3ebdfff' }}
              >
                <Row className="d-flex justify-content-center bg-info rounded-pill m-3 p-1 text-primary fw-bold mb-3">
                  第 {i + 1} 天
                </Row>
                {day.schedules.map((schedule, i) => (
                  <div key={i} className="mb-3 p-2 border rounded bg-light">
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-primary">
                            開始時間
                          </Form.Label>
                          <Form.Control
                            type="time"
                            name="start_time"
                            value={formData.start_time}
                            onChange={handleChange}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-primary">
                            結束時間
                          </Form.Label>
                          <Form.Control
                            type="time"
                            name="end_time"
                            value={formData.end_time}
                            onChange={handleChange}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}></Col>
                    </Row>
                    <Row>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-primary">圖示</Form.Label>
                          {options.length > 0 && (
                            <Select
                              options={options}
                              value={options.find(
                                (opt) => opt.value === formData.icon_type
                              )}
                              onChange={(selected) =>
                                setFormData({
                                  ...formData,
                                  icon_type: selected.value,
                                })
                              }
                            />
                          )}
                        </Form.Group>
                      </Col>
                      <Col md={8}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-primary">標題</Form.Label>
                          <Form.Control
                            type="text"
                            name="subtitle"
                            value={formData.subtitle}
                            onChange={handleChange}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-primary">介紹</Form.Label>
                          <Form.Control
                            type="text"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-primary">
                            行程圖片
                          </Form.Label>
                          <Form.Control
                            type="file"
                            name="cover-file"
                            className="form-control"
                            id="cover-formFile"
                          ></Form.Control>
                        </Form.Group>
                      </Col>
                    </Row>
                  </div>
                ))}

                <button
                  type="button"
                  className="btn btn-outline-success d-flex align-items-center justify-content-center"
                  style={{ width: '40px', height: '40px', borderRadius: '50%' }}
                  onClick={() => addSchedule(i)}
                >
                  +
                </button>
              </div>
            )
          })}

          <hr />
          <Row>
            <Form.Label className="text-primary d-flex align-items-center gap-3">
              注意事項{' '}
              <button
                type="button"
                className="btn btn-outline-success d-flex align-items-center justify-content-center"
                style={{ width: '30px', height: '30px', borderRadius: '30%' }}
                onClick={() => {
                  addNotice()
                }}
              >
                +
              </button>
            </Form.Label>
            {notices.map((notice, i) => {
              return (
                <div key={i} className="d-flex gap-3 align-items-center mb-2">
                  <Col md={10}>
                    <Form.Control
                      type="text"
                      name="notice"
                      value={notice.text}
                      onChange={(e) => {
                        const newNotices = [...notices]
                        newNotices[i].text = e.target.value
                        setNotices(newNotices)
                      }}
                      required
                    />
                  </Col>

                  <Col md={2}>
                    <button
                      type="button"
                      className="btn btn-outline-success d-flex align-items-center justify-content-center"
                      style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '30%',
                      }}
                      onClick={() => {
                        delNotice(i)
                      }}
                    >
                      -
                    </button>
                  </Col>
                </div>
              )
            })}
          </Row>

          <hr />
          <Row>
            <Col md={4}>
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
            <Col md={4}>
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
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">上架日期</Form.Label>
                <Form.Control
                  type="date"
                  name="booking_start_at"
                  value={formData.pulished_at}
                  onChange={handleChange}
                  min={minDate} // 👈 最小值 = 今天
                />
              </Form.Group>
            </Col>
          </Row>
          <hr />
          <Row>
            <Col>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">
                  封面圖片(請選1~10張)
                </Form.Label>
                <Form.Control
                  type="file"
                  name="cover-file"
                  className="form-control"
                  id="cover-formFile"
                ></Form.Control>
              </Form.Group>
            </Col>
          </Row>

          {/* 按鈕區 */}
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
