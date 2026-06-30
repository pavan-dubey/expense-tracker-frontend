'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import Link from 'next/link'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:1337/api'

interface Blog {
  id: number
  documentId: string
  category: string
  title: string
  date: string
  author: string
  authorInitial: string
  imgAlt: string
  slug: string
  image: string | null
}

interface Pagination {
  page: number
  pageSize: number
  pageCount: number
  total: number
}

export default function BlogPage() {
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const fetchBlogs = async (currentPage: number) => {
    setLoading(true)
    try {
      const res = await axios.get(
        `${API}/blogs?pagination[page]=${currentPage}&pagination[pageSize]=6`
      )
      setBlogs(res.data.data)
      setPagination(res.data.meta.pagination)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBlogs(page)
  }, [page])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-10">

        <h1 className="text-3xl font-bold text-gray-800 text-center mb-2">Blog</h1>
        <p className="text-center text-gray-500 mb-10">Latest articles and updates</p>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading...</div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-20 text-gray-400">No blogs found.</div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((blog) => (
                <div
                  key={blog.documentId}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col"
                >
                  <div className="w-full h-48 bg-gray-100 overflow-hidden">
                    {blog.image ? (
                      <img
                        src={blog.image}
                        alt={blog.imgAlt || blog.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full w-fit mb-2">
                      {blog.category}
                    </span>

                    <h2 className="text-base font-semibold text-gray-800 mb-3 line-clamp-2 flex-1">
                      {blog.title}
                    </h2>

                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold">
                        {blog.authorInitial || blog.author?.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-700">{blog.author}</p>
                        <p className="text-xs text-gray-400">{blog.date}</p>
                      </div>
                    </div>

                    <Link
                      href={`/blog/${blog.documentId}`}
                      className="inline-block bg-green-500 hover:bg-green-600 text-white text-sm font-semibold text-center px-4 py-2 rounded-lg transition-colors"
                    >
                      Read More
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {pagination && pagination.pageCount > 1 && (
              <div className="flex justify-center items-center gap-3 mt-10">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-600">
                  Page {pagination.page} of {pagination.pageCount}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.pageCount, p + 1))}
                  disabled={page === pagination.pageCount}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}

            <p className="text-center text-xs text-gray-400 mt-4">
              Total: {pagination?.total} blogs
            </p>
          </>
        )}
      </div>
    </div>
  )
}
