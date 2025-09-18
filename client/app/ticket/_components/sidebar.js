'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useTicket } from '@/hooks/use-ticket'
import styles from './sidebar.module.scss'
import Slider from '@mui/material/Slider' //預算拉選元件
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFilter } from '@fortawesome/free-solid-svg-icons'
import Navbar from './navbar'
import { Offcanvas } from 'react-bootstrap'

export default function Sidebar() {
  const [openSections, setOpenSections] = useState({})
  const { regions, getRegions, types, getTypes } = useTicket()
  const searchParams = useSearchParams()
  const router = useRouter() //導頁
  const [selectedItem, setSelectedItem] = useState({
    region: [],
    city: [],
    type: [],
    act: [],
    price: [0, 10000],
  })
  const [tempPrice, setTempPrice] = useState([0, 10000]) //單純控制預算拉桿UI，避免拉動滑桿時就觸發 API 避免一直讀取滑動時的每個金額
  const timeoutRef = useRef(null) //控制預算拉桿延遲讀取
  const userInteractedRef = useRef(false)
  const [sidebarOpen, setSidebarOpen] = useState(false) //控制手機板Sidebar選單開關

  // 控制各區塊 + - 展開收合
  const toggleSection = (sectionId) => {
    setOpenSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }))
  }
  // ====checkbox篩選====
  //全選按鈕
  const handleAllchecked = (group, items, checked) => {
    userInteractedRef.current = true //點擊篩選時 觸發跳回sidebar的高度

    setSelectedItem((prev) => {
      const ids = items.map((i) => i.id)
      const updated = checked
        ? [...new Set([...prev[group], ...ids])] // 加入所有
        : prev[group].filter((id) => !ids.includes(id)) // 移除所有
      return { ...prev, [group]: updated }
    })
  }

  //city act 單選按鈕
  const handleItemchecked = (group, id, checked) => {
    userInteractedRef.current = true

    setSelectedItem((prev) => {
      const updated = checked
        ? [...prev[group], id]
        : prev[group].filter((v) => v !== id)

      return { ...prev, [group]: updated }
    })
  }

  // ====預算篩選====
  // 拉動時，只先改變拉動位子，先不讀取資料，以免滑動過程會產生多個金額，不然會導致要讀取很多遍，造成延遲渲染
  const handlePriceChange = (e, newValue) => {
    userInteractedRef.current = true

    setTempPrice(newValue)

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      setSelectedItem((prev) => ({
        ...prev,
        price: newValue,
      }))
    }, 500)
  }

  // 清除價格
  const clearPrice = () => {
    userInteractedRef.current = true

    const reset = [0, 10000]
    setTempPrice(reset)
    setSelectedItem((prev) => ({
      ...prev,
      price: reset,
    }))
  }

  //呼叫API 取得渲染資料
  useEffect(() => {
    getRegions()
    getTypes()
  }, [])

  // 監聽 URL 變化，更新 selectedItem（保持同步）
  //只要監聽篩選字串，不用監聽整個URL，以免換頁時也是URL變化，換頁也會再跳回第1頁
  const getIdsFromParams = (param) =>
    param ? param.split(',').map(Number) : []

  useEffect(() => {
    const priceParam = searchParams.get('price')
    const priceRange = priceParam
      ? priceParam.split('-').map(Number)
      : [0, 10000]

    setSelectedItem((prev) => ({
      ...prev,
      region: getIdsFromParams(searchParams.get('region')),
      city: getIdsFromParams(searchParams.get('city')),
      type: getIdsFromParams(searchParams.get('type')),
      act: getIdsFromParams(searchParams.get('act')),
      price: priceRange,
    }))
  }, [searchParams])

  // 勾選時，更新 URL 觸發 getAllTickets
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())

    // 當篩選條件改變時，跳回第1頁
    if (userInteractedRef.current) {
      params.set('page', '1')
    }

    if (selectedItem.city.length > 0) {
      params.set('city', selectedItem.city.join(','))
    } else {
      params.delete('city')
    }

    if (selectedItem.act.length > 0) {
      params.set('act', selectedItem.act.join(','))
    } else {
      params.delete('act')
    }

    //在價格不是預設值時才加入 URL
    if (
      selectedItem.price &&
      (selectedItem.price[0] !== 0 || selectedItem.price[1] !== 10000)
    ) {
      const [min, max] = selectedItem.price
      params.set('price', `${min}-${max}`)
    } else {
      params.delete('price')
    }

    // 點選篩選時 阻止跳回頂部
    router.replace(`?${params.toString()}`, { scroll: false })

    // 點選篩選時，跳回list高度就好 不用跳回最上面
    if (userInteractedRef.current) {
      const target = document.getElementById('ticket-list-navbar')
      if (target) {
        const headerOffset = 100 // 預留給 Header 的高度，可依實際情況微調
        const elementPosition =
          target.getBoundingClientRect().top + window.scrollY
        window.scrollTo({
          top: elementPosition - headerOffset,
          behavior: 'smooth',
        })
      }
      userInteractedRef.current = false
    }
  }, [selectedItem, router])

  useEffect(() => {
    if (selectedItem.price) {
      setTempPrice(selectedItem.price)
    }
  }, [selectedItem.price])

  // ✅ 清除 timeout（元件卸載時）
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  // RWD 手機板menu開關
  const handleClose = () => setSidebarOpen(false)
  const handleShow = () => setSidebarOpen(true)

  return (
    <>
      <div className={styles.buttonGroup}>
        <div className={styles.navBar}>
          <Navbar />
        </div>
        {/* 篩選區 offcanvas按鈕 只在手機板顯示 */}
        <button className={styles.sidebarButton} onClick={handleShow}>
          篩選
        </button>
      </div>
      <div className={styles.sidebarPc}>
        {/* (1)Region篩選區 */}
        <div className={styles.secstyle1} id="sidebar">
          {regions.map((region) => (
            <div key={region.id}>
              {/* 區塊標題 */}
              <div className={styles.title}>
                <span className={styles.titlename}>{region.name}</span>
                <div className={styles.line}></div>
                <button
                  className={styles.btnPlus}
                  onClick={() => toggleSection(`region-${region.id}`)}
                >
                  {openSections[`region-${region.id}`] ? '－' : '+'}
                </button>
              </div>

              {openSections[`region-${region.id}`] && (
                <div className={styles.checkboxes}>
                  <div className="fw-bold">
                    <input
                      type="checkbox"
                      id={`region-all-${region.id}`}
                      checked={region.cities.every((c) =>
                        selectedItem.city.includes(c.id)
                      )}
                      onChange={(e) =>
                        handleAllchecked(
                          'city',
                          region.cities,
                          e.target.checked
                        )
                      }
                    />
                    <label htmlFor={`region-all-${region.id}`}>全選</label>
                  </div>

                  {/* 單選 - 城市 */}
                  {region.cities.map((city) => (
                    <div key={city.id}>
                      <input
                        type="checkbox"
                        id={`city-${city.id}`}
                        checked={selectedItem.city.includes(city.id)}
                        onChange={(e) =>
                          handleItemchecked('city', city.id, e.target.checked)
                        }
                      />
                      <label htmlFor={`city-${city.id}`}>{city.name}</label>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* (2)type篩選區 */}
        <div className={styles.secstyle2}>
          {types.map((type) => (
            <div key={type.id}>
              {/* 區塊標題 */}
              <div className={styles.title}>
                <span className={styles.titlename}>{type.name}</span>
                <div className={styles.line}></div>
                <button
                  className={styles.btnPlus}
                  onClick={() => toggleSection(`type-${type.id}`)}
                >
                  {openSections[`type-${type.id}`] ? '－' : '+'}
                </button>
              </div>

              {openSections[`type-${type.id}`] && (
                <div className={styles.checkboxes}>
                  <div className="fw-bold">
                    <input
                      type="checkbox"
                      id={`type-all-${type.id}`}
                      checked={type.acts.every((c) =>
                        selectedItem.act.includes(c.id)
                      )}
                      onChange={(e) =>
                        handleAllchecked('act', type.acts, e.target.checked)
                      }
                    />
                    <label htmlFor={`type-all-${type.id}`}>全選</label>
                  </div>

                  {/* 單選 - 城市 */}
                  {type.acts.map((act) => (
                    <div key={act.id}>
                      <input
                        type="checkbox"
                        id={`act-${act.id}`}
                        checked={selectedItem.act.includes(act.id)}
                        onChange={(e) =>
                          handleItemchecked('act', act.id, e.target.checked)
                        }
                      />
                      <label htmlFor={`act-${act.id}`}>{act.name}</label>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        {/* (3)預算篩選區 */}
        <div className={styles.secstyle2}>
          <div className={styles.title}>
            <span className={styles.titlename}>預算</span>
            <button className={styles.btnClear} onClick={clearPrice}>
              Clear
            </button>
          </div>
          <div className={styles.priceContainer}>
            <div className={styles.inputWrapper}>
              <input
                type="number"
                className={styles.priceInput}
                value={tempPrice[0]}
                onChange={(e) =>
                  handlePriceChange(e, [Number(e.target.value), tempPrice[1]])
                }
              />
            </div>
            <span style={{ color: 'var(--primary-800)' }}>一</span>
            <div className={styles.inputWrapper}>
              <input
                type="number"
                className={styles.priceInput}
                value={tempPrice[1]}
                onChange={(e) =>
                  handlePriceChange(e, [tempPrice[0], Number(e.target.value)])
                }
              />
            </div>
          </div>
          <div className={styles.sliderWrapper}>
            <div className={styles.diamond}></div>
            <Slider
              getAriaLabel={() => 'Price range'}
              valueLabelDisplay="off"
              min={0}
              max={10000}
              value={tempPrice}
              onChange={handlePriceChange}
              className={styles.slider}
              sx={{
                color: 'var(--primary-800)',
                '& .MuiSlider-thumb': {
                  width: 18,
                  height: 10,
                  backgroundColor: 'var(--primary-800)',
                  border: '13px solid var(--primary-800)',
                  '&:hover, &.Mui-focusVisible, &:active': {
                    boxShadow: '0px 0px 0px 8px rgba(174, 67, 30, 0.16)',
                  },
                },
                '& .MuiSlider-track': {
                  backgroundColor: 'var(--primary-800)',
                },
                '& .MuiSlider-rail': {
                  backgroundColor: 'var(--primary-800)',
                  opacity: 1,
                },
                '& .MuiSlider-valueLabel': {
                  backgroundColor: 'var(--primary-800)',
                  color: '#fff',
                },
              }}
            />
            <div className={styles.diamond}></div>
          </div>
        </div>
      </div>

      {/* 手機板 sidebar 菜單 */}
      <Offcanvas
        show={sidebarOpen}
        onHide={handleClose}
        placement="end"
        className={styles.mobileMenu}
      >
        <Offcanvas.Body>
          {/* (1)Region篩選區 */}
          <div className={styles.secstyle1} id="sidebar">
            {regions.map((region) => (
              <div key={region.id}>
                {/* 區塊標題 */}
                <div className={styles.title}>
                  <span className={styles.titlename}>{region.name}</span>
                  <div className={styles.line}></div>
                  <button
                    className={styles.btnPlus}
                    onClick={() => toggleSection(`region-${region.id}`)}
                  >
                    {openSections[`region-${region.id}`] ? '－' : '+'}
                  </button>
                </div>

                {openSections[`region-${region.id}`] && (
                  <div className={styles.checkboxes}>
                    <div className="fw-bold">
                      <input
                        type="checkbox"
                        id={`region-all-${region.id}`}
                        checked={region.cities.every((c) =>
                          selectedItem.city.includes(c.id)
                        )}
                        onChange={(e) =>
                          handleAllchecked(
                            'city',
                            region.cities,
                            e.target.checked
                          )
                        }
                      />
                      <label htmlFor={`region-all-${region.id}`}>全選</label>
                    </div>

                    {/* 單選 - 城市 */}
                    {region.cities.map((city) => (
                      <div key={city.id}>
                        <input
                          type="checkbox"
                          id={`city-${city.id}`}
                          checked={selectedItem.city.includes(city.id)}
                          onChange={(e) =>
                            handleItemchecked('city', city.id, e.target.checked)
                          }
                        />
                        <label htmlFor={`city-${city.id}`}>{city.name}</label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* (2)type篩選區 */}
          <div className={styles.secstyle2}>
            {types.map((type) => (
              <div key={type.id}>
                {/* 區塊標題 */}
                <div className={styles.title}>
                  <span className={styles.titlename}>{type.name}</span>
                  <div className={styles.line}></div>
                  <button
                    className={styles.btnPlus}
                    onClick={() => toggleSection(`type-${type.id}`)}
                  >
                    {openSections[`type-${type.id}`] ? '－' : '+'}
                  </button>
                </div>

                {openSections[`type-${type.id}`] && (
                  <div className={styles.checkboxes}>
                    <div className="fw-bold">
                      <input
                        type="checkbox"
                        id={`type-all-${type.id}`}
                        checked={type.acts.every((c) =>
                          selectedItem.act.includes(c.id)
                        )}
                        onChange={(e) =>
                          handleAllchecked('act', type.acts, e.target.checked)
                        }
                      />
                      <label htmlFor={`type-all-${type.id}`}>全選</label>
                    </div>

                    {/* 單選 - 城市 */}
                    {type.acts.map((act) => (
                      <div key={act.id}>
                        <input
                          type="checkbox"
                          id={`act-${act.id}`}
                          checked={selectedItem.act.includes(act.id)}
                          onChange={(e) =>
                            handleItemchecked('act', act.id, e.target.checked)
                          }
                        />
                        <label htmlFor={`act-${act.id}`}>{act.name}</label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          {/* (3)預算篩選區 */}
          <div className={styles.secstyle2}>
            <div className={styles.title}>
              <span className={styles.titlename}>預算</span>
              <button className={styles.btnClear} onClick={clearPrice}>
                Clear
              </button>
            </div>
            <div className={styles.priceContainer}>
              <div className={styles.inputWrapper}>
                <input
                  type="number"
                  className={styles.priceInput}
                  value={tempPrice[0]}
                  onChange={(e) =>
                    handlePriceChange(e, [Number(e.target.value), tempPrice[1]])
                  }
                />
              </div>
              <span style={{ color: '#FFF' }}>一</span>
              <div className={styles.inputWrapper}>
                <input
                  type="number"
                  className={styles.priceInput}
                  value={tempPrice[1]}
                  onChange={(e) =>
                    handlePriceChange(e, [tempPrice[0], Number(e.target.value)])
                  }
                />
              </div>
            </div>
            <div className={styles.sliderWrapper}>
              <div className={styles.diamond}></div>
              <Slider
                getAriaLabel={() => 'Price range'}
                valueLabelDisplay="off"
                min={0}
                max={10000}
                value={tempPrice}
                onChange={handlePriceChange}
                className={styles.slider}
                sx={{
                  color: '#FFF',
                  '& .MuiSlider-thumb': {
                    width: 18,
                    height: 10,
                    backgroundColor: '#FFF',
                    border: '13px solid #FFF',
                    '&:hover, &.Mui-focusVisible, &:active': {
                      boxShadow: '0px 0px 0px 8px #FFF',
                    },
                  },
                  '& .MuiSlider-track': {
                    backgroundColor: '#FFF',
                  },
                  '& .MuiSlider-rail': {
                    backgroundColor: '#FFF',
                    opacity: 1,
                  },
                  '& .MuiSlider-valueLabel': {
                    backgroundColor: '#FFF',
                    color: '#fff',
                  },
                }}
              />
              <div className={styles.diamond}></div>
            </div>
          </div>
          <button className={styles.filterBTN} onClick={handleClose}>
            確認篩選
          </button>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  )
}
