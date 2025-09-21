'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useTicket } from '@/hooks/use-ticket'
import {
  Form,
  Button,
  Row,
  Col,
  InputGroup,
  Image,
  Spinner,
} from 'react-bootstrap'

export default function EditTicketPage() {
  const {
    ticket,
    regions,
    types,
    getRegions,
    getTypes,
    getOneTicket,
    updateTicket,
  } = useTicket()
  const [regionId, setRegionId] = useState('')
  const [typeId, setTypeId] = useState('')
  const [files, setFiles] = useState([]) // 新增 state 來管理選擇的檔案
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [existingImages, setExistingImages] = useState([]) // 管理已存在的圖片
  const [formData, setFormData] = useState({
    name: '',
    stock: '',
    region_id: '',
    city_id: '',
    type_id: '',
    act_id: '',
    points: [{ text: '' }], //一對多，故設定物件陣列
    specs: [{ text: '', price: '' }], // 一個規格配一個價格，一對多，將規格改為物件陣列
    intro: '',
    notices: [{ text: '' }], //一對多，故設定為物件陣列
    published_at: '',
    unpublished_at: '',
    images: [], //一開始只顯示圖片選擇一個欄位
  })

  const { id } = useParams()

  // ===取得單一票券===
  useEffect(() => {
    if (!id) return //防止用 undefined 去請求 API
    getRegions()
    getTypes()

    // 建立一個 async function 來獲取資料
    const fetchTicketData = async () => {
      // 呼叫 hook 中的 getOneTicket 方法
      const res = await getOneTicket(id)

      if (res.success) {
        const ticketData = res.data

        // 輔助函數：將日期字串格式化為 YYYY-MM-DD
        const formatDate = (dateString) => {
          if (!dateString) return ''
          try {
            return new Date(dateString).toISOString().split('T')[0]
          } catch (e) {
            return ''
          }
        }

        // 將從 API 取得的資料填入表單狀態
        setFormData({
          name: ticketData.name || '',
          stock: ticketData.stock || '',
          region_id: ticketData.region_id || '',
          city_id: ticketData.city_id || '',
          type_id: ticketData.type_id || '',
          act_id: ticketData.act_id || '',
          points: ticketData.points?.length ? ticketData.points : [{ text: '' }],
          specs: ticketData.specs?.length ? ticketData.specs : [{ text: '', price: '' }],
          intro: ticketData.intro || '',
          notices: ticketData.notices?.length ? ticketData.notices : [{ text: '' }],
          published_at: formatDate(ticketData.published_at),
          unpublished_at: formatDate(ticketData.unpublished_at),
          images: [], // 用於處理新上傳圖片的描述
        })

        // 將已存在的圖片資料存入另一個 state
        setExistingImages(ticketData.images || [])

        // 更新連動下拉選單的狀態
        if (ticketData.region_id) setRegionId(String(ticketData.region_id))
        if (ticketData.type_id) setTypeId(String(ticketData.type_id))
      }
    }
    fetchTicketData()
  }, [id])

  const router = useRouter()

  // 當 region 改變，清空 city
  const handleRegionChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value, // 更新 region_id
      city_id: '', // 清空 city_id
    }))
    setRegionId(value)
  }

  // 當type分類改變，清空act分類
  const handleTypeChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value, // 更新 type_id
      act_id: '', // 清空 act_id
    }))
    setTypeId(value)
  }

  // ====亮點介紹新增
  const handlePointChange = (index, e) => {
    const { value } = e.target
    const newPoints = [...formData.points]
    newPoints[index].text = value
    setFormData({ ...formData, points: newPoints })
  }

  // 新增一組亮點輸入框
  const addPoint = () => {
    setFormData((prev) => ({
      ...prev,
      points: [...prev.points, { text: '' }],
    }))
  }

  // 移除一組亮點輸入框
  const removePoint = (index) => {
    const newPoints = formData.points.filter((_, i) => i !== index)
    setFormData({ ...formData, points: newPoints })
  }

  // ====規格與價格新增
  const handleSpecChange = (index, e) => {
    const { name, value } = e.target
    const newSpecs = [...formData.specs]
    newSpecs[index][name] = value
    setFormData({ ...formData, specs: newSpecs })
  }

  // 新增一組規格輸入框
  const addSpec = () => {
    setFormData({
      ...formData,
      specs: [...formData.specs, { text: '', price: '' }],
    })
  }

  // 移除一組規格輸入框
  const removeSpec = (index) => {
    const newSpecs = formData.specs.filter((_, i) => i !== index)
    setFormData({ ...formData, specs: newSpecs })
  }

  // ====注意事項新增
  const handleNoticeChange = (index, e) => {
    const { value } = e.target
    const newNotices = [...formData.notices]
    newNotices[index].text = value
    setFormData({ ...formData, notices: newNotices })
  }

  // 新增一組注意事項輸入框
  const addNotice = () => {
    setFormData((prev) => ({
      ...prev,
      notices: [...prev.notices, { text: '' }],
    }))
  }

  // 移除一組注意事項輸入框
  const removeNotice = (index) => {
    const newNotices = formData.notices.filter((_, i) => i !== index)
    setFormData({ ...formData, notices: newNotices })
  }

  // 預計上架日期限制今天後
  // 取得今天的 YYYY-MM-DD 格式字串
  const minDate = new Date().toISOString().split('T')[0]

  // 計算下架日期的最小可選日期
  const minUnpublishedDate = (() => {
    // 如果有選擇上架日期，最小下架日為上架日隔天
    // 否則，因為上架日最早是今天，所以下架日最早是明天
    const baseDate = formData.published_at
      ? new Date(formData.published_at)
      : new Date()
    baseDate.setDate(baseDate.getDate() + 1)
    return baseDate.toISOString().split('T')[0]
  })()

  // e.target.name 需要對應到 formData 的 key
  // 每次輸入會即時更新 formData
  // 用來抓下拉式選單的值到 formData
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  // 新增圖片
  const handleFileChange = (e) => {
    const selectedFiles = [...e.target.files]
    setFiles(selectedFiles)
    // 同步更新 formData 中的 images 陣列，為每張圖片建立一個文字說明的物件
    setFormData((prev) => ({
      ...prev,
      images: selectedFiles.map(() => ({ text: '' })),
    }))
  }

  // 新增圖片描述
  const handleImgTextChange = (index, e) => {
    const newImages = [...formData.images]
    newImages[index].text = e.target.value
    setFormData((prev) => ({ ...prev, images: newImages }))
  }

  // 更新"已存在"圖片的描述
  const handleExistingImgTextChange = (index, e) => {
    const newImages = [...existingImages]
    newImages[index].text = e.target.value
    setExistingImages(newImages)
  }

  // 刪除原有圖片與描述
  const deleteImg = (index) => {
    const newImages = existingImages.filter((_, i) => i !== index)
    setExistingImages(newImages)
  }

  //判斷圖片存後端還是前端
  const getImageUrl = (path) => {
    if (!path) {
      return '/ticket_img/default.png' // 預設圖片
    }
    // 判斷：新上傳的圖片檔名因包含 timestamp 而較長，以此區分新舊圖片來源
    if (path.startsWith('tk_') && path.length > 25) {
      // 新圖片，來源為後端 server
      return `http://localhost:3005/uploads/ticket_img/${path}`
    } else {
      // 舊圖片，來源為前端 client/public 資料夾
      return `/ticket_img/${path}`
    }
  }

  // 送出表單!!!
  const handleSubmit = async (e) => {
    e.preventDefault()
    console.log('更新票券：', formData)
    setIsSubmitting(true)

    // 建立 FormData 物件來傳送包含檔案的資料
    const dataToSend = new FormData()

    // 1. 將 formData 中的文字欄位加入 FormData
    Object.keys(formData).forEach((key) => {
      if (
        key === 'specs' ||
        key === 'points' ||
        key === 'notices' ||
        key === 'images'
      ) {
        // 陣列/物件需要轉換成 JSON 字串才能透過 FormData 傳送
        dataToSend.append(key, JSON.stringify(formData[key]))
      } else {
        dataToSend.append(key, formData[key])
      }
    })

    // 2. 將選擇的檔案加入 FormData
    if (files.length > 0) {
      files.forEach((file) => {
        // 'images' 這個 key 要對應到後端 multer 處理的欄位名稱
        dataToSend.append('images', file)
      })
    }

    // 3. 將"已存在"的圖片資訊(包含更新後的描述)加入
    dataToSend.append('existingImages', JSON.stringify(existingImages))

    try {
      const result = await updateTicket(id, dataToSend) // 改為呼叫更新 API
      if (result.status === 'success') {
        alert('成功更新票券!')
        router.push('/admin/tickets')
      } else {
        alert(`更新失敗: ${result.message || '未知錯誤'}`)
      }
    } catch (error) {
      console.error('更新票券時發生錯誤:', error)
      alert('更新票券時發生錯誤，請稍後再試。')
    } finally {
      setIsSubmitting(false)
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
        <h2 style={{ color: 'var(--primary-800)' }}>編輯票券</h2>
      </div>
      <hr />

      {/* 表單區 */}
      <div className="container">
        <Form
          onSubmit={handleSubmit}
          className="p-4 border rounded shadow-sm bg-white"
        >
          <Form.Group className="mb-3">
            <Form.Label className="text-primary">票券名稱</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </Form.Group>
          <Row className="mt-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">地區</Form.Label>
                <Form.Select
                  name="region_id"
                  value={formData.region_id}
                  onChange={handleRegionChange}
                >
                  <option value="">請選地區</option>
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
                  name="city_id"
                  value={formData.city_id}
                  onChange={handleChange}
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
                <Form.Label className="text-primary">分類1</Form.Label>
                <Form.Select
                  name="type_id"
                  value={formData.type_id}
                  onChange={handleTypeChange}
                >
                  <option value="">請選門票或票券</option>
                  {types.map((ty) => (
                    <option key={ty.id} value={ty.id}>
                      {ty.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">分類2</Form.Label>
                <Form.Select
                  name="act_id"
                  value={formData.act_id}
                  onChange={handleChange}
                  disabled={!typeId}
                >
                  <option value="">請先選分類1</option>
                  {typeId &&
                    types
                      .find((ty) => String(ty.id) === String(typeId))
                      ?.acts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          {/* --- 動態新增亮點介紹 --- */}
          {formData.points.map((point, index) => (
            <Row key={index} className="align-items-end mb-3 mt-3">
              <Col md={11}>
                <Form.Group>
                  <Form.Label className="text-primary">{`亮點 ${index + 1}`}</Form.Label>
                  <Form.Control
                    type="text"
                    name="text"
                    placeholder="例如：電子票證、快速入場"
                    value={point.text}
                    onChange={(e) => handlePointChange(index, e)}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={1} className="d-flex">
                {formData.points.length > 1 && (
                  <Button variant="success" onClick={() => removePoint(index)}>
                    －
                  </Button>
                )}
              </Col>
            </Row>
          ))}
          <Button variant="info" onClick={addPoint} className="mb-3">
            + 新增亮點
          </Button>

          {/* --- 動態新增規格與價格區塊 --- */}
          {formData.specs.map((spec, index) => (
            <Row key={index} className="align-items-end mb-3 mt-3">
              <Col md={7}>
                <Form.Group>
                  <Form.Label className="text-primary">{`規格 ${index + 1}`}</Form.Label>
                  <Form.Control
                    type="text"
                    name="text"
                    placeholder="例如：成人票、兒童票"
                    value={spec.text}
                    onChange={(e) => handleSpecChange(index, e)}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="text-primary">價格 (NT$)</Form.Label>
                  <Form.Control
                    type="number"
                    name="price"
                    min={0}
                    value={spec.price}
                    onChange={(e) => handleSpecChange(index, e)}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={1} className="d-flex">
                {formData.specs.length > 1 && (
                  <Button
                    variant="success"
                    onClick={() => removeSpec(index)}
                    style={{ color: 'white' }}
                  >
                    －
                  </Button>
                )}
              </Col>
            </Row>
          ))}
          <Button variant="info" onClick={addSpec} className="mb-3">
            + 新增規格
          </Button>

          {/* 商品介紹 */}
          <Form.Group className="mb-4 mt-3">
            <Form.Label className="text-primary">商品介紹</Form.Label>
            <Form.Control
              as="textarea"
              rows={15}
              name="intro"
              value={formData.intro}
              onChange={handleChange}
              required
            />
          </Form.Group>

          {/* --- 動態新增注意事項 --- */}
          {formData.notices.map((notice, index) => (
            <Row key={index} className="align-items-end mb-3 mt-3">
              <Col md={11}>
                <Form.Group>
                  <Form.Label className="text-primary">{`注意事項 ${index + 1}`}</Form.Label>
                  <Form.Control
                    type="text"
                    name="text"
                    placeholder="例如：請注意營運時間、退款規定"
                    value={notice.text}
                    onChange={(e) => handleNoticeChange(index, e)}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={1} className="d-flex">
                {formData.notices.length > 1 && (
                  <Button variant="success" onClick={() => removeNotice(index)}>
                    －
                  </Button>
                )}
              </Col>
            </Row>
          ))}
          <Button variant="info" onClick={addNotice} className="mb-3">
            + 新增注意事項
          </Button>

          <Row className="mt-3">
            <Col md={5}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">預計上架日期</Form.Label>
                <Form.Control
                  type="date"
                  name="published_at"
                  value={formData.published_at}
                  onChange={handleChange}
                  min={minDate} // 最小值 = 今天
                />
              </Form.Group>
            </Col>
            <Col md={5}>
              <Form.Group className="mb-3">
                <Form.Label className="text-primary">預計下架日期</Form.Label>
                <Form.Control
                  type="date"
                  name="unpublished_at"
                  value={formData.unpublished_at}
                  onChange={handleChange}
                  // 結束日期的最小值為上架日期的隔天
                  min={minUnpublishedDate}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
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
          </Row>
          <Form.Label className="text-primary mt-3">選擇圖片</Form.Label>
          <InputGroup className="mb-3">
            <Form.Control
              type="file"
              name="images"
              accept="image/*"
              onChange={handleFileChange}
              multiple
            />
          </InputGroup>

          {/* 原有圖片區 */}
          {existingImages.length > 0 && (
            <div className="mb-4 p-3 border rounded bg-light">
              <h5 className="text-primary">原有圖片：</h5>
              {existingImages.map((img, index) => (
                <Row key={img.id || index}>
                  <Col md={4}>
                    <div className="position-relative mb-2">
                      <Image
                        src={getImageUrl(img.path)}
                        alt={img.text || '現有圖片'}
                        fluid
                        thumbnail
                      />
                      <Button
                        variant="danger"
                        size="sm"
                        className="position-absolute top-0 end-0 m-1"
                        onClick={() => deleteImg(index)}
                      >
                        &times;
                      </Button>
                    </div>
                  </Col>
                  <Col md={8} className="align-self-center">
                    <Form.Control
                      as="textarea"
                      rows={5}
                      placeholder="圖片描述"
                      value={img.text || ''}
                      onChange={(e) => handleExistingImgTextChange(index, e)}
                    />
                  </Col>
                </Row>
              ))}
            </div>
          )}

          {/* 新增的圖片區 */}
          {files.length > 0 && (
            <div className="mb-4 p-3 border rounded bg-light">
              <h5 className="text-primary">新增圖片預覽：</h5>

              {files.map((file, index) => (
                <Row key={index}>
                  <Col md={4}>
                    <div className="position-relative mb-2">
                      <Image
                        src={URL.createObjectURL(file)}
                        alt={`預覽 ${index + 1}`}
                        fluid
                        thumbnail
                      />
                    </div>
                  </Col>
                  <Col md={8} className="align-self-center">
                    <Form.Control
                      as="textarea"
                      rows={5}
                      name="text"
                      placeholder="圖片描述 (選填)"
                      value={formData.images[index]?.text || ''}
                      onChange={(e) => handleImgTextChange(index, e)}
                    />
                  </Col>
                </Row>
              ))}
            </div>
          )}

          <div className="d-flex justify-content-end">
            <Link href="/admin/tickets">
              <Button variant="secondary" type="reset" className="me-2">
                取消
              </Button>
            </Link>
            <Button variant="primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                  />
                  &nbsp;更新中...
                </>
              ) : (
                '確認更新'
              )}
            </Button>
          </div>
        </Form>
      </div>
    </>
  )
}
