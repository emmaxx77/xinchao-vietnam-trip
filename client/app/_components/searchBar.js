'use client'

import styles from './searchBar.module.scss'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Dropdown, Form, InputGroup, Button } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons'
import { faTrashCan } from '@fortawesome/free-regular-svg-icons'

export default function SearchBar({
  placeholder = '',
  width = '330px',
  height = '32px',
  iconTop = '50%',
  iconRight = '12px',
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [category, setCategory] = useState('trip')
  const [keyword, setKeyword] = useState('')

  const [showSuggest, setShowSuggest] = useState(false)
  const [tripRecent, setTripRecent] = useState([])
  const tripHot = ['美食', '一日遊', '跳島', '浮潛', '夜市']
  const [ticketRecent, setTicketRecent] = useState([])

  const ticketHot = ['美食', '樂園', '富國島', '展覽', '動物園', '太陽世界']

  useEffect(() => {
    const savedTrip = localStorage.getItem('recentTripSearch')
    if (savedTrip) setTripRecent(JSON.parse(savedTrip))

    const savedTicket = localStorage.getItem('recentTicketSearch')
    if (savedTicket) setTicketRecent(JSON.parse(savedTicket))
  }, [pathname])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const searchValue = params.get('search') || '' // 沒有就給空字串

    setKeyword(searchValue)
    if (pathname.startsWith('/ticket')) {
      setCategory('ticket')
    } else {
      setCategory('trip')
    }
  }, [pathname])

  const doSearch = (word) => {
    if (!word.trim()) return

    const basePath = category === 'trip' ? '/trip' : '/ticket'

    // 取得目前的路徑
    const currentPath = window.location.pathname

    if (currentPath.startsWith(basePath)) {
      const params = new URLSearchParams(window.location.search)

      params.set('search', word)
      router.push(`${basePath}?${params.toString()}`, { scroll: false })
      window.scrollTo({ top: 535, behavior: 'smooth' })
    } else {
      router.push(`${basePath}?search=${word}`)
    }
  }

  // 儲存紀錄到 localStorage
  const setItem = (keyword) => {
    const newTripList = [
      keyword,
      ...tripRecent.filter((k) => k !== keyword),
    ].slice(0, 10)

    const newTicketList = [
      keyword,
      ...ticketRecent.filter((k) => k !== keyword),
    ].slice(0, 10)

    if (category === 'trip') {
      setTripRecent(newTripList)
      localStorage.setItem('recentTripSearch', JSON.stringify(newTripList))
    } else {
      setTicketRecent(newTicketList)
      localStorage.setItem('recentTicketSearch', JSON.stringify(newTicketList))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // 如果輸入為空就不送出
    if (!keyword.trim()) return
    setItem(keyword)
    setShowSuggest(false)
    doSearch(keyword)
    setKeyword(keyword)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      const basePath = category === 'trip' ? '/trip' : '/ticket'
      const query = keyword.trim() || placeholder
      console.log('搜尋關鍵字：', query)
      router.push(`${basePath}?search=${query}`)
    }
  }

  // 刪一個搜尋紀錄
  const delOneQuery = () => {
    setTimeout(() => {
      if (category === 'trip') {
        const newList = tripRecent.slice(1)
        setTripRecent(newList)
        localStorage.setItem('recentTripSearch', JSON.stringify(newList))
      } else if (category === 'ticket') {
        const newList = ticketRecent.slice(1)
        setTicketRecent(newList)
        localStorage.setItem('recentTicketSearch', JSON.stringify(newList))
      }
    }, 300)
  }

  return (
    <div className={styles.searchSec}>
      <form
        onSubmit={handleSubmit}
        className={styles.searchbar}
        style={{ height, width }}
      >
        <InputGroup>
          {/* 下拉式選單 */}
          <Dropdown onSelect={(ek) => setCategory(ek)}>
            <Dropdown.Toggle className={styles.select}>
              {category === 'trip' ? '行程' : '票券'}
            </Dropdown.Toggle>
            <Dropdown.Menu className={styles.menu}>
              <Dropdown.Item eventKey="trip" className={styles.item}>
                行程
              </Dropdown.Item>
              <Dropdown.Item eventKey="ticket" className={styles.item}>
                票券
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
          {/* 搜尋框 */}
          <Form.Control
            type="text"
            placeholder={placeholder}
            value={keyword}
            className={styles.input}
            onKeyDown={handleKeyDown}
            onChange={(e) => setKeyword(e.target.value)}
            onFocus={() => setShowSuggest(true)}
            // 延遲，避免影響button輸入key值
            onBlur={() => setTimeout(() => setShowSuggest(false), 200)}
          />
        </InputGroup>

        {!keyword ? (
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            style={{
              position: 'absolute',
              right: iconRight,
              top: iconTop,
              transform: iconTop === '50%' ? 'translateY(-50%)' : 'none',
              color: 'var(--warning-500)',
              zIndex: 10,
            }}
          />
        ) : (
          <FontAwesomeIcon
            role="button"
            icon={faXmark}
            style={{
              position: 'absolute',
              right: iconRight,
              top: iconTop,
              transform: iconTop === '50%' ? 'translateY(-50%)' : 'none',
              color: '#616161ff',
              zIndex: 10,
            }}
            onClick={() => {
              const params = new URLSearchParams(window.location.search)
              params.delete('search')
              router.push(`${window.location.pathname}?${params.toString()}`, {
                scroll: false,
              })
              setKeyword('')
            }}
          />
        )}
      </form>

      {showSuggest && (
        <div className={styles.suggestBox}>
          {tripRecent.length > 0 && (
            <div className="d-flex flex-column align-items-start w-100">
              <h4>搜尋紀錄</h4>
              <div className={`${styles.searchText} ${styles.recentSearch}`}>
                <div>
                  {category === 'trip'
                    ? tripRecent.map((r, i) => (
                        <button
                          key={`${r}-${i}`}
                          onClick={() => {
                            setKeyword(r)
                            setShowSuggest(false)
                            doSearch(r)
                          }}
                        >
                          {r}
                        </button>
                      ))
                    : ticketRecent.map((r, i) => (
                        <button
                          key={`${r}-${i}`}
                          onClick={() => {
                            setKeyword(r)
                            setShowSuggest(false)
                            doSearch(r)
                          }}
                        >
                          {r}
                        </button>
                      ))}
                </div>
                <FontAwesomeIcon
                  icon={faTrashCan}
                  className={styles.delBtn}
                  onClick={() => {
                    delOneQuery()
                  }}
                />
              </div>
            </div>
          )}

          <h4>熱門搜尋</h4>

          <div className={styles.searchText}>
            {category === 'trip'
              ? tripHot.map((h, i) => (
                  <button
                    key={`${h}-${i}`}
                    onClick={() => {
                      setKeyword(h)
                      setShowSuggest(false)
                      doSearch(h)
                      setItem(h)
                    }}
                  >
                    {h}
                  </button>
                ))
              : ticketHot.map((h, i) => (
                  <button
                    key={`${h}-${i}`}
                    onClick={() => {
                      setKeyword(h)
                      setShowSuggest(false)
                      doSearch(h)
                      setItem(h)
                    }}
                  >
                    {h}
                  </button>
                ))}
          </div>
        </div>
      )}
    </div>
  )
}
