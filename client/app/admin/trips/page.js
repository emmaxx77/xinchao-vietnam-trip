'use client'
import { Table } from 'react-bootstrap'
import { useTrip } from '@/hooks/use-trip.js'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { Row, Col, Card, Spinner, Form, Dropdown } from 'react-bootstrap'
import Pagination from '../../_components/pagination.js'
import styles from '../_style/list-page.module.scss'
import Link from 'next/link.js'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faXmark } from '@fortawesome/free-solid-svg-icons'

export default function TripsPage() {
  const { trips, setTrips, getAllTrips, isLoading, pagination, deleteTrip } =
    useTrip()
  const searchParams = useSearchParams()
  const search = searchParams.get('search') || ''
  const sort = searchParams.get('sort') || ''
  const page = parseInt(searchParams.get('page') || '1')
  const region = searchParams.getAll('region') || []
  const city = searchParams.getAll('city') || []
  const maincate = searchParams.getAll('maincate') || []
  const subcate = searchParams.getAll('subcate') || []
  const date = searchParams.get('date') || ''
  const minprice = searchParams.get('minprice') || ''
  const maxprice = searchParams.get('maxprice') || ''

  const [keyword, setKeyword] = useState('')
  const [selectedSort, setSelectedSort] = useState('排序')
  const router = useRouter()

  // 這邊要自己調整當初分頁設定一頁有幾筆唷
  const limit = 24

  useEffect(() => {
    if (!page) return // 確保 page 有值再執行
    getAllTrips({
      search,
      sort,
      page,
      region,
      city,
      maincate,
      subcate,
      date,
      minprice,
      maxprice,
    })
  }, [
    search,
    sort,
    page,
    region,
    city,
    maincate,
    subcate,
    date,
    minprice,
    maxprice,
  ])

  // 搜尋
  const doSearch = () => {
    const params = new URLSearchParams(window.location.search)
    params.set('search', keyword)
    router.push(`/admin/trips?${params.toString()}`, { scroll: false })
  }

  // 排序下拉式選單(需自行替換需要的網址參數&導向路由)
  const handleSelect = (eventKey, event) => {
    setSelectedSort(event.target.textContent)
    // console.log('選擇排序：', eventKey)
    const params = new URLSearchParams(window.location.search)
    params.set('sort', eventKey)
    params.delete('page')
    router.push(`/admin/trips?${params.toString()}`)
  }

  const handleDelete = async (id) => {
    if (!confirm('確定要刪除嗎？')) return
    const res = await deleteTrip(id)
    if (res.success) {
      alert('刪除成功')
      setTrips(trips.filter((t) => t.id !== id))
    } else {
      alert('刪除失敗：' + res.message)
    }
  }

  // 載入中畫面
  if (isLoading)
    return (
      <>
        <div className="d-flex gap-3 justify-content-center align-items-center p-3">
          <Spinner animation="border" variant="primary" role="status" />
          <span className="text-primary">取得此筆行程中</span>
        </div>
      </>
    )

  // 搜尋不到後的畫面
  if (!isLoading && trips.length == 0)
    return (
      <>
        {/* 標題+新增按鈕 */}
        <div className={styles.title}>
          <h2>行程列表</h2>
        </div>

        {/* 篩選區 */}
        <hr />
        <div className="d-flex gap-3 mb-3 justify-content-between">
          <div className="d-flex gap-3 mb-3">
            <Form
              onSubmit={(e) => {
                e.preventDefault()
                doSearch()
              }}
            >
              <Form.Control
                type="text"
                placeholder="請輸入關鍵字"
                value={keyword}
                className={styles.input}
                onChange={(e) => {
                  setKeyword(e.target.value)
                }}
              />
            </Form>

            <Dropdown onSelect={handleSelect}>
              <Dropdown.Toggle id="sortDropdown" className={styles.select}>
                {selectedSort}
              </Dropdown.Toggle>

              <Dropdown.Menu className="w-100">
                <Dropdown.Item eventKey="newest">最新上架</Dropdown.Item>
                <Dropdown.Item eventKey="price-asc">價格由低到高</Dropdown.Item>
                <Dropdown.Item eventKey="price-desc">
                  價格由高到低
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
            <button
              className="d-flex align-items-center gap-1 text-secondary"
              onClick={() => {
                const params = new URLSearchParams(window.location.search)
                params.delete('search')
                params.delete('sort')
                router.push(
                  `${window.location.pathname}?${params.toString()}`,
                  {
                    scroll: false,
                  }
                )
              }}
              style={{ border: 'none', backgroundColor: 'transparent' }}
            >
              清除搜尋
              <FontAwesomeIcon
                role="button"
                icon={faXmark}
                style={{
                  color: '#616161ff',
                  zIndex: 10,
                  width: '10px',
                  marginTop: '2px',
                }}
              />
            </button>
          </div>

          <button className={styles.addBtn}>新增行程</button>
        </div>

        <div className="d-flex gap-3 justify-content-center align-items-center p-3">
          <div className="text-secondary" style={{ fontSize: '24px' }}>
            我們找不到相關的行程，請減少篩選條件或輸入其他關鍵字
            <Image
              src={'/querydog.png'}
              width={164}
              height={48}
              alt="無篩選條件"
              style={{ marginLeft: '8px' }}
            />
          </div>
        </div>

        <div className="d-flex justify-content-end mt-4">
          <Pagination
            totalPages={pagination.totalPages}
            page={pagination.page}
          />
        </div>
      </>
    )
  return (
    <>
      {/* 標題 */}
      <div className={styles.title}>
        <h2>行程列表</h2>
      </div>

      {/* 篩選區 */}
      <hr />
      <div className="d-flex gap-3 mb-3 justify-content-between">
        <div className="d-flex gap-3 mb-3">
          <Form
            onSubmit={(e) => {
              e.preventDefault()
              doSearch()
            }}
          >
            <Form.Control
              type="text"
              placeholder="請輸入關鍵字"
              value={keyword}
              className={styles.input}
              onChange={(e) => {
                setKeyword(e.target.value)
              }}
            />
          </Form>

          <Dropdown onSelect={handleSelect}>
            <Dropdown.Toggle id="sortDropdown" className={styles.select}>
              {selectedSort}
            </Dropdown.Toggle>

            <Dropdown.Menu className="w-100">
              <Dropdown.Item eventKey="newest">最新上架</Dropdown.Item>
              <Dropdown.Item eventKey="price-asc">價格由低到高</Dropdown.Item>
              <Dropdown.Item eventKey="price-desc">價格由高到低</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
          <button
            className="d-flex align-items-center gap-1 text-secondary"
            onClick={() => {
              const params = new URLSearchParams(window.location.search)
              params.delete('search')
              params.delete('sort')
              router.push(`${window.location.pathname}?${params.toString()}`, {
                scroll: false,
              })
            }}
            style={{ border: 'none', backgroundColor: 'transparent' }}
          >
            清除搜尋與篩選
            <FontAwesomeIcon
              role="button"
              icon={faXmark}
              style={{
                color: '#616161ff',
                zIndex: 10,
                width: '10px',
                marginTop: '2px',
              }}
            />
          </button>
        </div>

        <Link href="/admin/trips/create">
          <button className={styles.addBtn}>新增行程</button>
        </Link>
      </div>

      {/* 列表區 */}
      <div className={styles.tableWrapper}>
        <Table
          striped
          hover
          responsive
          className={`${styles.table} align-middle text-center`}
        >
          <thead className="table">
            <tr>
              <th className="text-center">#</th>
              <th className="text-center">行程名稱</th>
              <th className="text-center">地區</th>
              <th className="text-center">城市</th>
              <th className="text-center">分類</th>
              <th className="text-center">價格 (NT$)</th>
              <th className="text-center">天數</th>
              <th className="text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {trips.length > 0 ? (
              trips.map((trip, i) => (
                <tr key={trip.id}>
                  <td>{(page - 1) * limit + i + 1}</td>
                  <td>{trip.name}</td>
                  <td>{trip.region}</td>
                  <td>{trip.city}</td>
                  <td>{trip.main_cate}</td>
                  <td>{trip.price.toLocaleString()}</td>
                  <td>{trip.duration}</td>

                  {/* 要自行替換導向路由 */}
                  <td>
                    <Link href={`/admin/trips/${trip.id}`}>
                      <button>編輯</button>
                    </Link>

                    <button
                      className={styles.delBtn}
                      onClick={() => {
                        handleDelete(trip.id)
                      }}
                    >
                      刪除
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-muted">
                  尚無行程資料
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>

      <div className="d-flex justify-content-end mt-4">
        <Pagination totalPages={pagination.totalPages} page={pagination.page} />
      </div>
    </>
  )
}
