'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:1337/api'

interface Category {
  id: number
  documentId: string
  name: string
  color: string
}

interface Expense {
  id: number
  documentId: string
  title: string
  amount: number
  date: string
  type: string
  category: Category | null
}

const today = () => new Date().toISOString().split('T')[0]

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filterCategory, setFilterCategory] = useState('All')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '',
    amount: '',
    categoryDocumentId: '',
    date: today(),
  })

  useEffect(() => {
    fetchCategories()
    fetchExpenses()
  }, [])

  const fetchCategories = async () => {
    const res = await axios.get(`${API}/categories`)
    setCategories(res.data.data)
  }

  const fetchExpenses = async () => {
    const res = await axios.get(`${API}/expenses?populate=category&sort=date:desc`)
    setExpenses(res.data.data)
  }

  const resetForm = () => {
    setForm({ title: '', amount: '', categoryDocumentId: '', date: today() })
    setEditingId(null)
  }

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.amount) return
    setLoading(true)
    try {
      const payload = {
        data: {
          title: form.title.trim(),
          amount: parseFloat(form.amount),
          date: form.date,
          category: form.categoryDocumentId || null,
        },
      }
      if (editingId) {
        await axios.put(`${API}/expenses/${editingId}`, payload)
      } else {
        await axios.post(`${API}/expenses`, payload)
      }
      resetForm()
      fetchExpenses()
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (expense: Expense) => {
    setEditingId(expense.documentId)
    setForm({
      title: expense.title,
      amount: String(expense.amount),
      categoryDocumentId: expense.category?.documentId || '',
      date: expense.date,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (documentId: string) => {
    if (!confirm('Delete this expense?')) return
    await axios.delete(`${API}/expenses/${documentId}`)
    fetchExpenses()
  }

  const filtered =
    filterCategory === 'All'
      ? expenses
      : expenses.filter((e) => e.category?.name === filterCategory)

  const total = filtered.reduce((sum, e) => sum + (e.amount || 0), 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* Header */}
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
          Expense Tracker
        </h1>

        {/* Form Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
            {editingId ? 'Edit Expense' : 'Add New Expense'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Expense Name"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-black  lg:col-span-1"
            />
            <input
              type="number"
              placeholder="Amount"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-black"
            />
            <select
              value={form.categoryDocumentId}
              onChange={(e) => setForm({ ...form, categoryDocumentId: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-black"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.documentId} value={c.documentId}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-black"
            />
            <div className="flex gap-2">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-semibold text-sm rounded-lg px-4 py-2 transition-colors"
              >
                {loading ? 'Saving...' : editingId ? 'Update' : 'Add Expense'}
              </button>
              {editingId && (
                <button
                  onClick={resetForm}
                  className="bg-gray-400 hover:bg-gray-500 text-white text-sm font-medium rounded-lg px-3 py-2 transition-colors"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

          {/* Mobile view */}
          <div className="block sm:hidden">
            {filtered.length === 0 ? (
              <p className="text-center text-gray-400 py-10">No expenses found</p>
            ) : (
              filtered.map((expense) => (
                <div
                  key={expense.documentId}
                  className="border-b border-gray-100 p-4"
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium text-gray-800">{expense.title}</span>
                    <span className="font-bold text-gray-900">${expense.amount?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-500">
                      <span className="mr-3">{expense.category?.name || '-'}</span>
                      <span>{expense.date}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(expense)}
                        className="text-xs border border-gray-300 text-black px-2 py-1 rounded "
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(expense.documentId)}
                        className="text-xs border border-red-200 text-red-500 px-2 py-1 rounded hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table */}
          <table className="hidden sm:table w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Expense Name</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Amount</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Category</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Date</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-400">
                    No expenses found. Add your first expense above!
                  </td>
                </tr>
              ) : (
                filtered.map((expense) => (
                  <tr key={expense.documentId} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3 text-sm text-gray-800 font-medium">{expense.title}</td>
                    <td className="px-5 py-3 text-sm text-gray-800">${expense.amount?.toFixed(2)}</td>
                    <td className="px-5 py-3 text-sm">
                      {expense.category ? (
                        <span className="inline-block bg-blue-50 text-blue-700 text-xs font-medium px-2 py-1 rounded-full">
                          {expense.category.name}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-600">{expense.date}</td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(expense)}
                          className="text-xs border border-gray-300 text-black px-3 py-1 rounded-md hover:bg-gray-100 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(expense.documentId)}
                          className="text-xs border border-red-200 text-red-500 px-3 py-1 rounded-md hover:bg-red-50 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Footer */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-5 py-4 border-t border-gray-100 bg-gray-50">
            <div className="text-base font-bold text-gray-800">
              Total: <span className="text-green-600">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
