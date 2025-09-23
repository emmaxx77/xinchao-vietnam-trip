'use client'
import { useState, useEffect, useMemo } from 'react'
import { Form, Button, Row, Col } from 'react-bootstrap'
import { useTrip } from '@/hooks/use-trip.js'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { Alert } from '../../../_components/alert.js'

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
  const {
    updateTrip,
    getOneTrip,
    regions,
    categories,
    getRegions,
    getCategories,
  } = useTrip()

  const { id } = useParams()

  // 圖示選單使用
  const Select = dynamic(() => import('react-select'), { ssr: false })

  const [regionId, setRegionId] = useState('')
  const [cityId, setCityId] = useState('')
  const [mainCateId, setMainCateId] = useState('')
  const [subCateId, setSubCateId] = useState('')
  const [info, setInfo] = useState({
    name: '',
    info: '',
    description: '',
    price: 0,
    stock: 0,
    duration: 1,
    booking_start_at: '',
    booking_end_at: '',
    published_at: '',
  })

  // 封面圖片
  const [files, setFiles] = useState([]) // 新上傳的封面圖
  const [existFiles, setExistFiles] = useState([]) // 已存在的封面圖

  // 取得封面圖片
  const getImageUrl = (path) => {
    if (path.length > 25) {
      return `http://localhost:3005/uploads/trip_img/cover_images/${path}`
    } else {
      return `/trip_img/cover_images/${path}`
    }
  }

  // 行程對應天數的區塊數量改變(二維陣列，一併保存多個時段)
  const [days, setDays] = useState([
    {
      day_no: 1,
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

  // 取得行程圖片
  const getScheduleImageUrl = (path) => {
    if (path.length > 25) {
      return `http://localhost:3005/${path}`
    } else {
      return `/trip_img/schedule_images/${path}`
    }
  }

  const [notices, setNotices] = useState([{ text: '' }])

  const router = useRouter()

  useEffect(() => {
    const days = Number(info.duration) || 1
    setDays((prev) => {
      if (prev.length === days) return prev

      const newDays = [...prev]
      if (days > prev.length) {
        // 多出來的天數 → 補空物件
        for (let i = prev.length; i < days; i++) {
          newDays.push({
            day_no: i + 1,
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
  }, [info.duration])

  // 初始化抓地區和分類資料()
  useEffect(() => {
    getRegions()
    getCategories()
    const fetchTrip = async () => {
      const res = await getOneTrip(id)
      if (res.success) {
        const t = res.data

        // --- 將schedule轉物件格式 ---
        const grouped = {}
        res.schedule.forEach((s) => {
          if (!grouped[s.day_no]) grouped[s.day_no] = []
          grouped[s.day_no].push({
            start_time: s.start_time?.slice(0, 5) || '',
            end_time: s.end_time?.slice(0, 5) || '',
            icon_type: s.icon_type,
            subtitle: s.subtitle,
            description: s.description,
            file: null, // 新上傳檔案用
            exist_file: s.file_name, // 已存在的檔案路徑
          })
        })

        const daysArr = Object.keys(grouped).map((dayNo) => ({
          day_no: Number(dayNo),
          schedules: grouped[dayNo],
        }))

        // 轉換日期
        const toLocalDate = (isoString) => {
          if (!isoString) return ''
          const d = new Date(isoString)
          // 轉換成 yyyy-mm-dd，本地時區
          return d.toLocaleDateString('sv-SE')
        }

        // --- notices ---
        const noticesArr = res.notices.map((n) => ({ text: n.text }))

        // --- images ---
        const imgArr = res.img.map((img) => ({
          id: img.id,
          file_name: img.file_name,
        }))

        setInfo({
          name: t.name,
          info: t.info,
          description: t.description,
          price: t.price,
          stock: t.stock,
          duration: t.duration,
          booking_start_at: toLocalDate(t.booking_start_at),
          booking_end_at: toLocalDate(t.booking_end_at),
          published_at: toLocalDate(t.published_at),
        })
        setRegionId(String(t.region_id))
        setCityId(String(t.city_id))
        setMainCateId(String(t.main_cate_id))
        setSubCateId(String(t.sub_cate_id))
        setDays(daysArr || [])
        setNotices(noticesArr || [])
        setExistFiles(imgArr || [])
      }
    }
    fetchTrip()
  }, [id])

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
      file: null,
    })
    setDays(newDays)
  }

  // 刪減某一時段
  const delSchedule = (dayIndex, scheduleIndex) => {
    const newDays = [...days]
    newDays[dayIndex].schedules = newDays[dayIndex].schedules.filter(
      (_, i) => i !== scheduleIndex
    )
    setDays(newDays)
  }

  // 更新某一天的某個欄位(之後在欄位補上onChange)
  const handleScheduleChange = (dayIndex, scheduleIndex, field, value) => {
    const newDays = [...days]
    newDays[dayIndex].schedules[scheduleIndex][field] = value
    setDays(newDays)
  }

  // 行程 icon 對照表
  const iconMap = [
    { value: 1, label: '⏰ 集合時間' },
    { value: 2, label: '✅ 入住飯店' },
    { value: 3, label: '🌳 自然景觀' },
    { value: 4, label: '🍴 用餐時間' },
    { value: 5, label: '🚌 交通時間' },
    { value: 6, label: '😊 休閒娛樂' },
    { value: 7, label: '🏛️ 歷史景點' },
  ]

  // 上傳行程圖片
  // const handleScheduleFileChange = (e) => {
  //   setScheduleFiles([...e.target.files])
  // }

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
  const todayDate = today.toISOString().split('T')[0]
  today.setDate(today.getDate() + 7)
  const minDate = today.toISOString().split('T')[0]

  // 上傳封面圖片
  const handleFileChange = (e) => {
    setFiles([...e.target.files])
  }

  // e.target.name 需要對應到 formData 的 key
  // 每次輸入會即時更新 formData
  // 用來抓下拉式選單的值到 formData
  const handleChange = (e) => {
    setInfo({ ...info, [e.target.name]: e.target.value })
  }

  // 送出function請依自己需求修改
  // 並加上新增的API
  const handleSubmit = async (e) => {
    try {
      e.preventDefault()
      const formData = new FormData()

      const payload = {
        ...info,
        regionId,
        cityId,
        mainCateId,
        subCateId,
        days,
        notices,
        files,
        // scheduleFiles,
      }
      console.log('送出的行程：', payload)

      // 攤平成後端需要的格式
      const flatSchedules = []
      payload.days.forEach((d) => {
        d.schedules.forEach((s, scheduleIndex) => {
          const { file, ...rest } = s
          flatSchedules.push({
            day_no: d.day_no,
            ...rest,
          })
          // 如果有新檔案，就加上對應名稱
          if (file) {
            formData.append(
              `schedule_images_${d.day_no}_${scheduleIndex}`,
              file
            )
          }
        })
      })

      // 傳 trip_id
      formData.append('trip_id', id)

      // append 一般欄位
      formData.append('name', payload.name)
      formData.append('main_cate_id', payload.mainCateId)
      formData.append('sub_cate_id', payload.subCateId)
      formData.append('region_id', payload.regionId)
      formData.append('city_id', payload.cityId)
      formData.append('info', payload.info)
      formData.append('price', payload.price)
      formData.append('stock', payload.stock)
      formData.append('duration', payload.duration)
      formData.append('booking_start_at', payload.booking_start_at)
      formData.append('booking_end_at', payload.booking_end_at)
      formData.append('published_at', payload.published_at)

      // 處理多個封面圖片
      payload.files.forEach((file) => {
        formData.append('cover_images', file)
      })

      // 陣列物件就轉 JSON 給後端
      formData.append('schedules', JSON.stringify(flatSchedules))
      formData.append('notices', JSON.stringify(payload.notices))

      const result = await updateTrip(id, formData)
      console.log('後端回應:', result)

      if (result.success && result.data.status === 'success') {
        Alert.success('成功編輯一筆行程!')
        router.push('/admin/trips')
        return
      } else {
        Alert.error('新增失敗：' + result.message)
        return
      }
    } catch (err) {
      console.error('新增失敗', err)
    }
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
        <h2 style={{ color: 'var(--primary-800)' }}>編輯行程</h2>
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
              value={info.name}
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
                  value={regionId}
                  onChange={handleRegionChange}
                >
                  <option value="">請選擇</option>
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
                  value={mainCateId}
                  onChange={handleCategoryChange}
                >
                  <option value="">請選擇</option>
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
              name="info"
              value={info.info}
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
                  value={info.price}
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
                  value={info.stock}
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
                  value={info.duration}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <hr />

          {days.map((day, dayIndex) => {
            return (
              <div
                key={dayIndex}
                className="m-3 p-3"
                style={{ backgroundColor: '#f3ebdfff' }}
              >
                <Row className="d-flex justify-content-center align-items-center gap-3 bg-info rounded-pill m-3 p-2 text-primary fw-bold mb-3">
                  第 {dayIndex + 1} 天
                  <button
                    type="button"
                    className="btn btn-warning d-flex align-items-center justify-content-center text-light"
                    style={{
                      width: '20px',
                      height: '25px',
                      borderRadius: '50%',
                    }}
                    onClick={() => addSchedule(dayIndex)}
                  >
                    +
                  </button>
                </Row>
                {day.schedules.map((schedule, scheduleIndex) => (
                  <div
                    key={scheduleIndex}
                    className="mb-3 p-3 border rounded bg-light"
                  >
                    <Row>
                      <Col md={5}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-primary">
                            開始時間
                          </Form.Label>
                          <Form.Control
                            type="time"
                            name="start_time"
                            value={schedule.start_time}
                            onChange={(e) => {
                              handleScheduleChange(
                                dayIndex,
                                scheduleIndex,
                                'start_time',
                                e.target.value
                              )
                            }}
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
                            value={schedule.end_time}
                            min={schedule.start_time || undefined}
                            onChange={(e) =>
                              handleScheduleChange(
                                dayIndex,
                                scheduleIndex,
                                'end_time',
                                e.target.value
                              )
                            }
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={1}>
                        <button
                          type="button"
                          className="btn btn-outline-success d-flex align-items-center justify-content-center"
                          style={{
                            width: '20px',
                            height: '25px',
                            borderRadius: '50%',
                          }}
                          onClick={() => delSchedule(dayIndex, scheduleIndex)}
                          disabled={day.schedules.length <= 1}
                        >
                          -
                        </button>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-primary">圖示</Form.Label>
                          <Form.Select
                            value={schedule.icon_type}
                            onChange={(e) =>
                              handleScheduleChange(
                                dayIndex,
                                scheduleIndex,
                                'icon_type',
                                Number(e.target.value)
                              )
                            }
                          >
                            {iconMap.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col md={8}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-primary">標題</Form.Label>
                          <Form.Control
                            type="text"
                            name="subtitle"
                            value={schedule.subtitle}
                            onChange={(e) =>
                              handleScheduleChange(
                                dayIndex,
                                scheduleIndex,
                                'subtitle',
                                e.target.value
                              )
                            }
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
                            value={schedule.description}
                            onChange={(e) =>
                              handleScheduleChange(
                                dayIndex,
                                scheduleIndex,
                                'description',
                                e.target.value
                              )
                            }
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
                            name={`schedule_images_${dayIndex}_${scheduleIndex}`}
                            className="form-control"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files[0] || null
                              handleScheduleChange(
                                dayIndex,
                                scheduleIndex,
                                'file',
                                file
                              )
                            }}
                          ></Form.Control>
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      {/* 圖片預覽區塊 */}
                      {schedule.exist_file && !schedule.file && (
                        <Image
                          src={getScheduleImageUrl(schedule.exist_file)}
                          alt="已存在的行程圖片"
                          width={300}
                          height={350}
                          style={{ objectFit: 'contain' }}
                        />
                      )}

                      {schedule.file && (
                        <Image
                          src={URL.createObjectURL(schedule.file)}
                          alt="預覽"
                          width={300}
                          height={350}
                          style={{
                            objectFit: 'contain',
                          }}
                        />
                      )}
                    </Row>
                  </div>
                ))}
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
                  <Col md={11}>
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

                  <Col md={1}>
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
                  value={info.booking_start_at}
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
                  value={info.booking_end_at}
                  onChange={handleChange}
                  min={
                    info.booking_start_at ||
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
                  name="published_at"
                  value={info.published_at}
                  onChange={handleChange}
                  min={todayDate}
                  max={info.booking_start_at}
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
                  name="cover_images"
                  className="form-control"
                  id="cover-formFile"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                ></Form.Control>
              </Form.Group>
            </Col>
            <Row>
              {/* 圖片預覽區塊 */}
              {files && files.length > 0 ? (
                // 有重新選檔案就只顯示新的
                <div className="mt-2 d-flex gap-4 justify-content-center flex-wrap">
                  {files.map((file, i) => (
                    <Image
                      key={i}
                      src={URL.createObjectURL(file)}
                      alt={`預覽-${i}`}
                      width={200}
                      height={150}
                      style={{ objectFit: 'cover', borderRadius: '4px' }}
                    />
                  ))}
                </div>
              ) : (
                // 沒有新檔案就顯示舊的
                existFiles &&
                existFiles.length > 0 && (
                  <div className="mt-2 d-flex gap-4 justify-content-center flex-wrap">
                    {existFiles.map((img, i) => (
                      <Image
                        key={`exist-${i}`}
                        src={getImageUrl(img.file_name)}
                        alt={`已存在封面-${i}`}
                        width={200}
                        height={150}
                        style={{ objectFit: 'cover', borderRadius: '4px' }}
                      />
                    ))}
                  </div>
                )
              )}
            </Row>
          </Row>

          {/* 按鈕區 */}
          <div className="d-flex justify-content-end">
            <Link href="/admin/trips">
              <Button variant="secondary" type="reset" className="me-2">
                取消
              </Button>
            </Link>
            <Button variant="primary" type="submit">
              確認編輯
            </Button>
          </div>
        </Form>
      </div>
    </>
  )
}
