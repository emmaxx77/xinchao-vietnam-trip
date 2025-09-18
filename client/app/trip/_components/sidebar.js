'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useRef } from 'react'

import styles from './sidebar.module.scss'
import { useTrip } from '@/hooks/use-trip.js'
import Slider from '@mui/material/Slider'
import Navbar from './navbar'
import { Offcanvas } from 'react-bootstrap'

export default function Sidebar() {
  const [sidebarOpen, setSidebarOpen] = useState(false) //控制手機板Sidebar選單開關

  const { regions, getRegions, categories, getCategories } = useTrip()

  const [isFilterAction, setIsFilterAction] = useState(false)

  const [selectedDate, setSelectedDate] = useState('')
  const router = useRouter()
  // 展開列表的狀態改變
  const [openSections, setOpenSections] = useState({})
  const [value, setValue] = useState([0, 10000])
  // 判斷slider有沒有被動過
  const [touched, setTouched] = useState(false)

  // 轉成 YYYY-MM-DD 格式
  const today = new Date().toISOString().split('T')[0]
  const timeoutRef = useRef(null)

  // 地區和主題勾選的狀態改變(用來傳網址參數)
  const [filters, setFilters] = useState({
    region: [],
    city: [],
    maincate: [],
    subcate: [],
  })

  const [search, setSearch] = useState('')

  useEffect(() => {
    getRegions()
    getCategories()
  }, [])

  // 可以直接從用網址參數去導向路徑
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const initFilters = {
      region: [],
      city: [],
      maincate: [],
      subcate: [],
    }

    params.forEach((value, key) => {
      if (initFilters[key]) {
        initFilters[key].push(value)
      }
    })

    setFilters(initFilters)

    const searchParams = params.get('search')
    if (searchParams) {
      setSearch(searchParams) // 只取第一個
    }
  }, [])

  useEffect(() => {
    // 第一次渲染不push，避免清空
    if (!isFilterAction) return

    const params = new URLSearchParams()

    Object.keys(filters).forEach((type) => {
      params.delete(type) // 先清掉舊的
      if (filters[type].length > 0) {
        filters[type].forEach((v) => params.append(type, v))
      }
    })
    router.replace(`/trip?${params.toString()}`, { scroll: false })
    window.scrollTo({ top: 535, behavior: 'smooth' })
  }, [filters, isFilterAction])

  // 價格篩選，統一有延遲幾秒再傳網址參數
  useEffect(() => {
    if (touched) {
      debounceUpdate(value[0], value[1])
    }
  }, [value, touched])

  // 展開選單:使用region.id來改變狀態
  const toggleSection = (id) => {
    setOpenSections((prev) => ({
      ...prev,
      // 反轉該區塊的布林值
      [id]: !prev[id],
    }))
  }

  // 勾選處理
  const handleFilterChange = (type, value, checked) => {
    setFilters((prev) => {
      let updated = checked
        ? [...prev[type], value] // 加入新值
        : prev[type].filter((v) => v !== value) // 移除值
      setIsFilterAction(true)

      // 用 Set 去重
      updated = Array.from(new Set(updated))

      return { ...prev, [type]: updated }
    })
  }

  // 全選處理
  const handleSelectAll = (type, values, checked) => {
    setFilters((prev) => {
      let updated = [...prev[type]]

      if (checked) {
        // 加進所有值
        const newIds = values.map((v) => v.id)
        updated = [...updated, ...newIds]
      } else {
        // 移除這些值
        const removeIds = values.map((v) => v.id)
        updated = updated.filter((id) => !removeIds.includes(id))
      }
      setIsFilterAction(true)

      // 用 Set 去重
      updated = Array.from(new Set(updated))

      return { ...prev, [type]: updated }
    })
  }

  // 日期篩選處理
  const handleDateChange = (e) => {
    const value = e.target.value
    setSelectedDate(value)
    const params = new URLSearchParams(window.location.search)
    if (value) {
      params.set('date', value)
    } else {
      params.delete('date')
    }
    router.push(`/trip?${params.toString()}`, { scroll: false })
    window.scrollTo({ top: 535, behavior: 'smooth' })
  }

  const clearDate = () => {
    setSelectedDate('')
    const params = new URLSearchParams(window.location.search)
    params.delete('date')
    router.push(`/trip?${params.toString()}`, { scroll: false })
    window.scrollTo({ top: 535, behavior: 'smooth' })
  }

  // Input 對應 slider 改數字
  const handleMinInput = (e) => {
    const newMin = Number(e.target.value)
    setValue([newMin, value[1]])
  }

  const handleMaxInput = (e) => {
    const newMax = Number(e.target.value)
    setValue([value[0], newMax])
  }

  // 價格篩選處理
  const debounceUpdate = (min, max) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      updateQuery(min, max)
    }, 800)
  }

  const updateQuery = (min, max) => {
    const params = new URLSearchParams(window.location.search)
    if (min) {
      params.set('minprice', min)
    } else {
      params.delete('minprice')
    }

    if (max) {
      params.set('maxprice', max)
    } else {
      params.delete('maxprice')
    }

    router.push(`/trip?${params.toString()}`, { scroll: false })
    window.scrollTo({ top: 535, behavior: 'smooth' })
  }

  const handleChange = (event, newValue) => {
    setValue(newValue)
    setTouched(true)
  }

  // 清空價格
  const clearPrice = () => {
    setValue([0, 10000])

    const params = new URLSearchParams(window.location.search)
    params.delete('minprice')
    params.delete('maxprice')

    router.push(`/trip?${params.toString()}`, { scroll: false })
    window.scrollTo({ top: 535, behavior: 'smooth' })
  }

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
        {/* reging篩選區 */}
        <div className={styles.secstyle1}>
          {/* 地區渲染 */}
          {regions.map((region) => {
            return (
              <div key={region.id}>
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
                {/* 該地區的城市渲染 */}
                {openSections[`region-${region.id}`] && (
                  <div className={styles.checkboxes}>
                    <div>
                      <input
                        type="checkbox"
                        id={`region-${region.id}`}
                        checked={region.cities.every((city) =>
                          filters.city.includes(city.id)
                        )}
                        onChange={(e) => {
                          handleSelectAll(
                            'city',
                            region.cities,
                            e.target.checked
                          )
                        }}
                      />
                      <label
                        htmlFor={`region-${region.id}`}
                        style={{ fontWeight: 'bold' }}
                      >
                        全選
                      </label>
                    </div>
                    {region.cities.map((city) => (
                      <div key={city.id}>
                        <input
                          type="checkbox"
                          id={`city-${city.id}`}
                          checked={filters.city.includes(city.id)} // 判斷是否在已選陣列裡
                          onChange={(e) =>
                            handleFilterChange(
                              'city',
                              city.id,
                              e.target.checked
                            )
                          }
                        />
                        <label htmlFor={`city-${city.id}`}>{city.name}</label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        {/* 主題篩選區 */}
        <div className={styles.secstyle2}>
          {/* 主題渲染 */}
          {categories.map((mainCate) => {
            return (
              <div key={mainCate.id}>
                <div className={styles.title}>
                  <span className={styles.titlename}>{mainCate.name}</span>
                  <div className={styles.line}></div>
                  <button
                    className={styles.btnPlus}
                    onClick={() => toggleSection(`main-${mainCate.id}`)}
                  >
                    {openSections[`main-${mainCate.id}`] ? '－' : '+'}
                  </button>
                </div>
                {/* 子分類渲染 */}
                {openSections[`main-${mainCate.id}`] && (
                  <div className={styles.checkboxes}>
                    <div>
                      <input
                        type="checkbox"
                        id={`mainCate-${mainCate.id}`}
                        checked={mainCate.subCate.every((s) =>
                          filters.subcate.includes(s.id)
                        )}
                        onChange={(e) =>
                          handleSelectAll(
                            'subcate',
                            mainCate.subCate,
                            e.target.checked
                          )
                        }
                      />
                      <label
                        htmlFor={`mainCate-${mainCate.id}`}
                        style={{ fontWeight: 'bold' }}
                      >
                        全選
                      </label>
                    </div>
                    {mainCate.subCate.map((s) => (
                      <div key={s.id}>
                        <input
                          type="checkbox"
                          id={`subCate-${s.id}`}
                          checked={filters.subcate.includes(s.id)} // 判斷是否在已選陣列裡
                          onChange={(e) =>
                            handleFilterChange(
                              'subcate',
                              s.id,
                              e.target.checked
                            )
                          }
                        />
                        <label htmlFor={`subCate-${s.id}`}>{s.name}</label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        {/* (3)出發區間篩選區 */}
        <div className={styles.secstyle2}>
          <div className={styles.title}>
            <span className={styles.titlename}>出發日期</span>
            <button className={styles.btnClear} onClick={clearDate}>
              Clear
            </button>
          </div>
          <div className={styles.dateContainer}>
            <input
              type="date"
              className={styles.dateInput}
              value={selectedDate}
              onChange={handleDateChange}
              min={today}
            />
          </div>
        </div>
        {/* (4)預算篩選區 */}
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
                value={value[0]}
                onChange={handleMinInput}
              />
            </div>
            一
            <div className={styles.inputWrapper}>
              <input
                type="number"
                className={styles.priceInput}
                value={value[1]}
                onChange={handleMaxInput}
              />
            </div>
          </div>
          <div className={styles.sliderWrapper}>
            <div className={styles.diamond}></div>
            <Slider
              getAriaLabel={() => 'Price range'}
              value={value}
              onChange={handleChange}
              valueLabelDisplay="off"
              min={0}
              max={10000}
              className={styles.slider}
              sx={{
                color: 'var(--primary-800)',
                '& .MuiSlider-thumb': {
                  width: 18,
                  height: 10,
                  backgroundColor: 'var(--primary-800)',
                  border: '10px solid var(--primary-800)',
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
          {/* reging篩選區 */}
          <div className={styles.secstyle1}>
            {/* 地區渲染 */}
            {regions.map((region) => {
              return (
                <div key={region.id}>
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
                  {/* 該地區的城市渲染 */}
                  {openSections[`region-${region.id}`] && (
                    <div className={styles.checkboxes}>
                      <div>
                        <input
                          type="checkbox"
                          id={`region-${region.id}`}
                          checked={region.cities.every((city) =>
                            filters.city.includes(city.id)
                          )}
                          onChange={(e) => {
                            handleSelectAll(
                              'city',
                              region.cities,
                              e.target.checked
                            )
                          }}
                        />
                        <label
                          htmlFor={`region-${region.id}`}
                          style={{ fontWeight: 'bold' }}
                        >
                          全選
                        </label>
                      </div>
                      {region.cities.map((city) => (
                        <div key={city.id}>
                          <input
                            type="checkbox"
                            id={`city-${city.id}`}
                            checked={filters.city.includes(city.id)} // 判斷是否在已選陣列裡
                            onChange={(e) =>
                              handleFilterChange(
                                'city',
                                city.id,
                                e.target.checked
                              )
                            }
                          />
                          <label htmlFor={`city-${city.id}`}>{city.name}</label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          {/* 主題篩選區 */}
          <div className={styles.secstyle2}>
            {/* 主題渲染 */}
            {categories.map((mainCate) => {
              return (
                <div key={mainCate.id}>
                  <div className={styles.title}>
                    <span className={styles.titlename}>{mainCate.name}</span>
                    <div className={styles.line}></div>
                    <button
                      className={styles.btnPlus}
                      onClick={() => toggleSection(`main-${mainCate.id}`)}
                    >
                      {openSections[`main-${mainCate.id}`] ? '－' : '+'}
                    </button>
                  </div>
                  {/* 子分類渲染 */}
                  {openSections[`main-${mainCate.id}`] && (
                    <div className={styles.checkboxes}>
                      <div>
                        <input
                          type="checkbox"
                          id={`mainCate-${mainCate.id}`}
                          checked={mainCate.subCate.every((s) =>
                            filters.subcate.includes(s.id)
                          )}
                          onChange={(e) =>
                            handleSelectAll(
                              'subcate',
                              mainCate.subCate,
                              e.target.checked
                            )
                          }
                        />
                        <label
                          htmlFor={`mainCate-${mainCate.id}`}
                          style={{ fontWeight: 'bold' }}
                        >
                          全選
                        </label>
                      </div>
                      {mainCate.subCate.map((s) => (
                        <div key={s.id}>
                          <input
                            type="checkbox"
                            id={`subCate-${s.id}`}
                            checked={filters.subcate.includes(s.id)} // 判斷是否在已選陣列裡
                            onChange={(e) =>
                              handleFilterChange(
                                'subcate',
                                s.id,
                                e.target.checked
                              )
                            }
                          />
                          <label htmlFor={`subCate-${s.id}`}>{s.name}</label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          {/* (3)出發區間篩選區 */}
          <div className={styles.secstyle2}>
            <div className={styles.title}>
              <span className={styles.titlename}>出發日期</span>
              <button className={styles.btnClear} onClick={clearDate}>
                Clear
              </button>
            </div>
            <div className={styles.dateContainer}>
              <input
                type="date"
                className={styles.dateInput}
                value={selectedDate}
                onChange={handleDateChange}
                min={today}
              />
            </div>
          </div>
          {/* (4)預算篩選區 */}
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
                  value={value[0]}
                  onChange={handleMinInput}
                />
              </div>
              一
              <div className={styles.inputWrapper}>
                <input
                  type="number"
                  className={styles.priceInput}
                  value={value[1]}
                  onChange={handleMaxInput}
                />
              </div>
            </div>
            <div className={styles.sliderWrapper}>
              <div className={styles.diamond}></div>
              <Slider
                getAriaLabel={() => 'Price range'}
                value={value}
                onChange={handleChange}
                valueLabelDisplay="off"
                min={0}
                max={10000}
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
