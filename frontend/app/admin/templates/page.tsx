'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

const TEMPLATES = [
  {
    id: 'sktm',
    name: 'SKTM',
    full: 'Surat Keterangan Tidak Mampu',
    icon: '📋',
    description: 'Template SKTM untuk bantuan sosial, sekolah, dan kesehatan',
    fields: ['Nama', 'NIK', 'Alamat', 'Keperluan', 'Penghasilan', 'Tanggungan'],
    lastUpdated: '2026-01-15',
  },
  {
    id: 'domisili',
    name: 'Domisili',
    full: 'Surat Keterangan Domisili',
    icon: '🏠',
    description: 'Template surat keterangan domisili',
    fields: ['Nama', 'NIK', 'Alamat', 'Tujuan', 'Lama Tinggal'],
    lastUpdated: '2026-01-15',
  },
  {
    id: 'ktp',
    name: 'KTP/KK',
    full: 'Surat Pengantar KTP/KK',
    icon: '🪪',
    description: 'Template pengantar KTP dan KK',
    fields: ['Nama', 'NIK', 'Alamat', 'Jenis Permohonan', 'Alasan'],
    lastUpdated: '2026-01-15',
  },
  {
    id: 'sku',
    name: 'SKU',
    full: 'Surat Keterangan Usaha',
    icon: '🏪',
    description: 'Template surat keterangan usaha',
    fields: ['Nama', 'NIK', 'Alamat', 'Nama Usaha', 'Jenis', 'Alamat Usaha', 'Tahun'],
    lastUpdated: '2026-01-15',
  },
]

export default function AdminTemplates() {
  const [selected, setSelected] = useState<string | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [editContent, setEditContent] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('sahara_token')
    if (!token) window.location.href = '/login'
  }, [])

  const t = TEMPLATES.find((t) => t.id === selected)

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="font-bold text-lg">📄 Template Dokumen</h1>
            <p className="text-xs text-gray-500">Kelola template .docx untuk setiap jenis dokumen</p>
          </div>
          <Link href="/admin/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
            ← Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {!selected ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TEMPLATES.map((tmpl) => (
              <div key={tmpl.id} className="card hover:shadow-md transition cursor-pointer" onClick={() => setSelected(tmpl.id)}>
                <div className="flex items-start gap-4">
                  <span className="text-3xl">{tmpl.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold">{tmpl.name}</h3>
                    <p className="text-sm text-gray-600">{tmpl.full}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {tmpl.fields.slice(0, 4).map((f) => (
                        <span key={f} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">{f}</span>
                      ))}
                      {tmpl.fields.length > 4 && <span className="px-2 py-0.5 text-gray-400 text-xs">+{tmpl.fields.length - 4}</span>}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Update: {tmpl.lastUpdated}</p>
                  </div>
                  <button className="text-primary text-sm hover:underline">Edit</button>
                </div>
              </div>
            ))}
          </div>
        ) : t ? (
          <div>
            <button onClick={() => { setSelected(null); setEditMode(false) }} className="mb-4 text-sm text-gray-500 hover:text-gray-700">
              ← Kembali
            </button>
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-xl font-bold">{t.icon} {t.name}</h2>
                  <p className="text-gray-500">{t.full}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditMode(!editMode)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-300"
                  >
                    {editMode ? 'Preview' : '✏️ Edit Template'}
                  </button>
                  <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary-dark">
                    📥 Download .docx
                  </button>
                </div>
              </div>

              {editMode ? (
                <div>
                  <textarea
                    rows={20}
                    value={`[Template ${t.name} — placeholder for .docx content]`}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-primary"
                  />
                  <button className="mt-3 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark">
                    💾 Save Template
                  </button>
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                  <h3 className="font-semibold mb-4">Preview Template</h3>
                  <div className="space-y-3 text-sm">
                    <p><strong>KELURAHAN SEKIP LAMA</strong></p>
                    <p><strong>SURAT KETERANGAN {t.name.toUpperCase()}</strong></p>
                    <p>Nomor: _______ / {new Date().getFullYear()}</p>
                    <br />
                    <p>Yang bertanda tangan di bawah ini, Kelurahan Sekip Lama, dengan ini menetapkan:</p>
                    <div className="pl-6 space-y-2">
                      {t.fields.map((f) => (
                        <p key={f}>- <strong>{f}:</strong> _______________</p>
                      ))}
                    </div>
                    <br />
                    <p>Demikian surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.</p>
                    <br />
                    <div className="flex justify-between mt-8">
                      <div className="text-center">
                        <p>Pemohon</p>
                        <div className="h-12" />
                        <p className="text-sm">( _______________ )</p>
                      </div>
                      <div className="text-center">
                        <p>Singkawang, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                        <p>Lurah</p>
                        <div className="h-12" />
                        <p className="text-sm">( _______________ )</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </main>
    </div>
  )
}