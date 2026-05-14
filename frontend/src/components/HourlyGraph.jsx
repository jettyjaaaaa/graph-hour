import React, { useEffect, useRef, useState } from 'react'
import {
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  Area,
  Line,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

const API_BASE = import.meta.env.VITE_API_BASE || ''

// Custom Tooltip Component with glassmorphism
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-lg border border-white/30 p-3 min-w-max" style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)' }}>
        <div className="flex items-center gap-3 mb-1.5 text-xs">
          <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
          <span className="text-gray-600">Green</span>
          <span className="font-semibold text-gray-800 ml-2">{Math.round(data.valueA)}</span>
        </div>
        <div className="flex items-center gap-3 mb-1.5 text-xs">
          <span className="inline-block w-2 h-2 rounded-full bg-yellow-500"></span>
          <span className="text-gray-600">Yellow</span>
          <span className="font-semibold text-gray-800 ml-2">{Math.round(data.valueB)}</span>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="inline-block w-2 h-2 rounded-full bg-blue-500"></span>
          <span className="text-gray-600">Blue</span>
          <span className="font-semibold text-gray-800 ml-2">{Math.round(data.valueC * 10) / 10}</span>
        </div>
      </div>
    )
  }
  return null
}

// Custom Y-Axis Labels Component (positioned absolutely)
const YAxisLabels = () => (
  <div className="absolute left-0 top-0 h-full flex flex-col justify-between pointer-events-none" style={{ width: '60px', paddingTop: '20px', paddingBottom: '80px' }}>
    {/* Top labels */}
    <div className="flex flex-row gap-0.5">
      <div className="text-xs font-light text-blue-500" style={{ opacity: 0.8 }}>10</div>
      <div className="text-xs font-light text-yellow-500" style={{ opacity: 0.8 }}>100</div>
      <div className="text-xs font-light text-green-500" style={{ opacity: 0.8 }}>100</div>
    </div>
    {/* Bottom labels */}
    <div className="flex flex-row gap-0.5">
      <div className="text-xs font-light text-blue-500" style={{ opacity: 0.8 }}>0</div>
      <div className="text-xs font-light text-yellow-500" style={{ opacity: 0.8 }}>-100</div>
      <div className="text-xs font-light text-green-500" style={{ opacity: 0.8 }}>0</div>
    </div>
  </div>
)

export default function HourlyGraph() {
  const [data, setData] = useState([])
  const [error, setError] = useState(null)
  const chartRef = useRef(null)
  const containerRef = useRef(null)
  const chartOnlyRef = useRef(null)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const url = (API_BASE || '') + '/api/graph-data'
      console.log('Fetching from:', url)
      const res = await fetch(url)
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`)
      }
      const json = await res.json()
      console.log('Data received:', json)
      setData(json)
    } catch (e) {
      console.error('Fetch error:', e)
      setError(e.message)
    }
  }

  async function exportPDF() {
    if (!chartOnlyRef.current) return
    const canvas = await html2canvas(chartOnlyRef.current, { 
      scale: 1.5,
      backgroundColor: '#ffffff',
      useCORS: true
    })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
    const imgProps = pdf.getImageProperties(imgData)
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width
    const margin = 10
    const availableWidth = pdfWidth - (margin * 2)
    const availableHeight = pdfHeight * (availableWidth / pdfWidth)
    pdf.addImage(imgData, 'PNG', margin, margin, availableWidth, availableHeight)
    pdf.save('hourly-graph.pdf')
  }

  return (
    <div className="w-full" ref={containerRef}>
      {error && (
        <div className="p-3 mb-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          Error: {error}
        </div>
      )}
      
      {/* Header - Button Only */}
      <div className="flex justify-end mb-4">
        <button 
          onClick={exportPDF}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-purple-500 text-purple-600 hover:bg-purple-50/50 transition-colors font-medium text-xs"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path fillRule="evenodd" d="M5.5 2a1.5 1.5 0 00-1.5 1.5v17A1.5 1.5 0 005.5 22h13a1.5 1.5 0 001.5-1.5V9.236a1.5 1.5 0 00-.44-1.061l-5.25-5.25A1.5 1.5 0 0013.086 2H5.5zM9 11a1 1 0 100 2h6a1 1 0 100-2H9zm0 4a1 1 0 100 2h6a1 1 0 100-2H9z" clipRule="evenodd"/>
          </svg>
          Export PDF
        </button>
      </div>

      {data.length === 0 && !error && (
        <div className="text-center py-12 text-gray-400 text-sm">
          Loading chart data...
        </div>
      )}

      {data.length > 0 && (
        <div ref={chartOnlyRef} className="w-full bg-white">
          {/* Title for PDF export */}
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Daily Graph</h2>
          </div>
          
          {/* Chart Container with Custom Y-Axis Labels */}
          <div className="relative" style={{ height: '340px' }}>
            <YAxisLabels />
            <div ref={chartRef} className="w-full h-full" style={{ marginLeft: '0px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart 
                  data={data} 
                  margin={{ top: 20, right: 30, left: 70, bottom: 50 }}
                >
                  {/* Grid Lines - Minimal */}
                  <CartesianGrid 
                    strokeDasharray="0" 
                    stroke="#f3f4f6" 
                    vertical={true}
                    horizontalPoints={[]}
                  />

                  {/* X-Axis */}
                  <XAxis 
                    dataKey="label" 
                    stroke="#d1d5db"
                    style={{ fontSize: '11px' }}
                    tick={{ fill: '#9ca3af', fontSize: 11 }}
                    tickLine={{ stroke: '#e5e7eb' }}
                    axisLine={{ stroke: '#e5e7eb', strokeWidth: 1 }}
                    angle={0}
                  />

                  {/* Y-Axes - Hidden (using custom labels instead) */}
                  <YAxis 
                    yAxisId="leftA"
                    orientation="left" 
                    domain={[0, 100]}
                    hide={true}
                  />

                  <YAxis 
                    yAxisId="rightB"
                    orientation="right" 
                    domain={[-100, 100]}
                    hide={true}
                  />

                  <YAxis 
                    yAxisId="leftC"
                    orientation="left" 
                    domain={[0, 10]}
                    hide={true}
                  />

                  {/* Custom Tooltip */}
                  <Tooltip 
                    content={<CustomTooltip />}
                    cursor={{ stroke: '#d1d5db', strokeDasharray: '4 4', strokeWidth: 1 }}
                  />

                  {/* Gradient Definitions */}
                  <defs>
                    <linearGradient id="colorGreen" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22C55E" stopOpacity={0.12}/>
                      <stop offset="95%" stopColor="#22C55E" stopOpacity={0.02}/>
                    </linearGradient>
                    <linearGradient id="colorYellow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.01}/>
                    </linearGradient>
                    <linearGradient id="colorBlue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.12}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02}/>
                    </linearGradient>
                  </defs>

                  {/* Green Area (Back Layer) */}
                  <Area 
                    yAxisId="leftA"
                    type="monotone" 
                    dataKey="valueA" 
                    stroke="#22C55E"
                    strokeWidth={2}
                    fill="url(#colorGreen)"
                    fillOpacity={1}
                    isAnimationActive={true}
                    dot={{ r: 3, fill: '#22C55E' }}
                  />

                  {/* Yellow Area (Middle Layer) */}
                  <Area 
                    yAxisId="rightB"
                    type="monotone" 
                    dataKey="valueB" 
                    stroke="#F59E0B"
                    strokeWidth={2}
                    fill="url(#colorYellow)"
                    fillOpacity={1}
                    isAnimationActive={true}
                    dot={{ r: 3, fill: '#F59E0B' }}
                  />

                  {/* Blue Area (Front Layer) */}
                  <Area 
                    yAxisId="leftC"
                    type="monotone" 
                    dataKey="valueC" 
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    fill="url(#colorBlue)"
                    fillOpacity={1}
                    isAnimationActive={true}
                    dot={{ r: 3, fill: '#3B82F6' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Legend - Centered Below */}
          <div className="flex items-center justify-center gap-6 mt-6 pt-4 pb-2 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-green-500"></span>
              <span className="text-xs text-gray-600">Green — Value A</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              <span className="text-xs text-gray-600">Blue — Value B</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-yellow-500"></span>
              <span className="text-xs text-gray-600">Yellow — Value C</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
