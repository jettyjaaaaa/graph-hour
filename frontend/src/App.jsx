import React from 'react'
import HourlyGraph from './components/HourlyGraph'

export default function App() {
  return (
    <div className="min-h-screen bg-white p-6 md:p-8">
      <div className="w-full max-w-7xl mx-auto">
        <div className="rounded-xl bg-white border border-gray-100 shadow-sm overflow-hidden">
          {/* Chart Container - Compact */}
          <div className="p-6">
            <HourlyGraph />
          </div>
        </div>
      </div>
    </div>
  )
}
