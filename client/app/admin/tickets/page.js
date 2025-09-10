'use client'
import { Table } from 'react-bootstrap'
import { useTicket } from '@/hooks/use-ticket.js'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { Spinner, Form, Dropdown } from 'react-bootstrap'
import Pagination from '../../_components/pagination.js'
import styles from '../_style/list-page.module.scss'
import Link from 'next/link.js'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faXmark } from '@fortawesome/free-solid-svg-icons'

export default function TicketsPage() {
  const { tickets, setTickets, getAllTickets, isLoading, pagination } =
    useTicket()
  const searchParams = useSearchParams()
  const search = searchParams.get('search') || ''
  const sort = searchParams.get('sort') || ''
  const page = parseInt(searchParams.get('page') || '1', 10)
  const region = searchParams.getAll('region')
  const city = searchParams.getAll('city')
  const type = searchParams.getAll('maincate')
  const act = searchParams.getAll('subcate')

  const [keyword, setKeyword] = useState('')
  const [selectedSort, setSelectedSort] = useState('排序')
  const router = useRouter()

  const limit = 24

  // URL search 參數變化時，同步更新輸入框的 keyword 狀態
  useEffect(() => {
    setKeyword(search)
  }, [search])

  useEffect(() => {
    if (!page) return // 確保 page 有值再執行
    getAllTickets({
      search,
      sort,
      page,
      region,
      city,
      type,
      act,
    })
  }, [
    search,
    sort,
    page,
    region.join(','),
    city.join(','),
    type.join(','),
    act.join(','),
  ])

  // 搜尋
  const doSearch = () => {
    const params = new URLSearchParams(window.location.search)
    params.set('search', keyword)
    router.push(`/admin/tickets?${params.toString()}`, { scroll: false })
  }

  // 排序下拉式選單(需自行替換需要的網址參數&導向路由)
  const handleSelect = (eventKey, event) => {
    setSelectedSort(event.target.textContent)
    // console.log('選擇排序：', eventKey)
    const params = new URLSearchParams(window.location.search)
    params.set('sort', eventKey)
    params.delete('page')
    router.push(`/admin/tickets?${params.toString()}`)
  }

  // 載入中畫面
  if (isLoading)
    return (
      <>
        <div className="d-flex gap-3 justify-content-center align-items-center p-3">
          <Spinner animation="border" variant="primary" role="status" />
          <span className="text-primary">取得此筆票券中</span>
        </div>
      </>
    )

  // 搜尋不到後的畫面
  if (!isLoading && tickets.length == 0)
    return (
      <>
        {/* 標題+新增按鈕 */}
        <div className={styles.title}>
          <h2>票券列表</h2>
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

          <button className={styles.addBtn}>新增票券</button>
        </div>

        <div className="d-flex gap-3 justify-content-center align-items-center p-3">
          <div className="text-secondary" style={{ fontSize: '24px' }}>
            我們找不到相關的票券，請減少篩選條件或輸入其他關鍵字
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
        <h2>票券列表</h2>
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

        <Link href="/admin/tickets/create">
          <button className={styles.addBtn}>新增票券</button>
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
              <th className="text-center">票券名稱</th>
              <th className="text-center">地區</th>
              <th className="text-center">城市</th>
              <th className="text-center">分類1</th>
              <th className="text-center">分類2</th>
              <th className="text-center">價格 (NT$)</th>
              <th className="text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {tickets.length > 0 ? (
              tickets.map((ticket, i) => (
                <tr key={ticket.id}>
                  <td>{(page - 1) * limit + i + 1}</td>
                  <td>{ticket.name}</td>
                  <td>{ticket.region_name}</td>
                  <td>{ticket.city_name}</td>
                  <td>{ticket.type_name}</td>
                  <td>{ticket.act_name}</td>
                  <td>{ticket.price.toLocaleString()}</td>

                  {/* 要自行替換導向路由 */}
                  <td>
                    <Link href={`/admin/tickets/${ticket.id}`}>
                      <button>編輯</button>
                    </Link>

                    <button className={styles.delBtn}>刪除</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-muted">
                  尚無票券資料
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
