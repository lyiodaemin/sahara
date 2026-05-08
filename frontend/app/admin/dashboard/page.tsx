'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

const STATUS_FILTERS = ['all', 'pending', 'processing', 'approved', 'rejected']
const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
}

export default function AdminDashboard() {
  const [apps, setApps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const token = localStorage.getItem('sahara_token')
    if (!token) {
      window.location.href = '/login'
      return
    }
    fetchApps()
  }, [])

  const fetchApps = async () => {
    try {
      const token = localStorage.getItem('sahara_token')
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/applications/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setApps(data)
      }
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  const filtered = filter === 'all' ? apps : apps.filter((a) => a.status === filter)

  const countByStatus = (s: string) => apps.filter((a) => a.status === s).length

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="font-bold text-lg">🏛️ SAHARA Admin</h1>
            <p className="text-xs text-gray-500">Staff Dashboard</p>
          </div>
          <button
            onClick={() => { localStorage.removeItem('sahara_token'); window.location.href = '/login' }}
            className="text-sm text-gray-500 hover:text-red-600"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {['pending', 'processing', 'approved', 'rejected'].map((s) => (
            <div key={s} className="card text-center cursor-pointer hover:shadow-md transition" onClick={() => setFilter(s)}>
              <p className="text-2xl font-bold">{countByStatus(s)}</p>
              <p className="text-sm text-gray-500 capitalize">{s === 'all' ? 'Semua' : s}</p>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-4">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-sm rounded-full transition ${filter === f ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              {f === 'all' ? 'Semua' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Table */}
        {loading ? (
          <div className="text-center py-12 text-gray-500">Memuat...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">Tidak ada permohonan</div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Tracking</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Nama</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Jenis</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Tanggal</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs">{app.tracking_number}</td>
                    <td className="px-4 py-3">{app.applicant_name}</td>
                    <td className="px-4 py-3 uppercase">{app.document_type}</td>
                    <td className="px-4 py-3">{new Date(app.created_at).toLocaleDateString('id-ID')}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[app.status] || 'bg-gray-100'}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/review/${app.id}`} className="text-primary hover:underline">
                        Review →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}