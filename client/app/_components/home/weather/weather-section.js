'use client'
import { useState } from 'react'
import CityTabs from './city-tabs.js'
import WeekRow from './week-row.js'

// 假資料格式：你之後可用 API 換掉
const MOCK = {
  河內: [
    {
      dow: 'Today(Sun)',
      date: 'Mar 6',
      icon: '☀️',
      label: 'Sunny',
      temp: '15–20°C',
    },
    { dow: 'Mon', date: 'Mar 7', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Tue', date: 'Mar 8', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Wed', date: 'Mar 9', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Thu', date: 'Mar 10', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Fri', date: 'Mar 11', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Sat', date: 'Mar 12', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
  ],
  會安: [
    {
      dow: 'Today(Sun)',
      date: 'Mar 6',
      icon: '☀️',
      label: 'Sunny',
      temp: '15–20°C',
    },
    { dow: 'Mon', date: 'Mar 7', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Tue', date: 'Mar 8', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Wed', date: 'Mar 9', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Thu', date: 'Mar 10', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Fri', date: 'Mar 11', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Sat', date: 'Mar 12', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
  ],
  胡志明市: [
    {
      dow: 'Today(Sun)',
      date: 'Mar 6',
      icon: '☀️',
      label: 'Sunny',
      temp: '15–20°C',
    },
    { dow: 'Mon', date: 'Mar 7', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Tue', date: 'Mar 8', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Wed', date: 'Mar 9', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Thu', date: 'Mar 10', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Fri', date: 'Mar 11', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Sat', date: 'Mar 12', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
  ],
  富國島: [
    {
      dow: 'Today(Sun)',
      date: 'Mar 6',
      icon: '☀️',
      label: 'Sunny',
      temp: '15–20°C',
    },
    { dow: 'Mon', date: 'Mar 7', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Tue', date: 'Mar 8', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Wed', date: 'Mar 9', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Thu', date: 'Mar 10', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Fri', date: 'Mar 11', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
    { dow: 'Sat', date: 'Mar 12', icon: '☀️', label: 'Sunny', temp: '15–20°C' },
  ],
}

export default function WeatherSection({
  data = MOCK,
  cities = Object.keys(MOCK),
}) {
  const [active, setActive] = useState(cities[0] ?? '')

  return (
    <div className="container my-4">
      <div
        className="rounded-4 p-3 p-md-4 shadow"
        style={{ background: '#53a8b6' }}
      >
        <CityTabs cities={cities} active={active} onChange={setActive} />
        <WeekRow days={data[active] ?? []} />
      </div>
    </div>
  )
}
