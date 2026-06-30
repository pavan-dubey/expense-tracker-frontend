'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useParams } from 'next/navigation'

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

export default function BlogDetailPage() {
  const params = useParams()
  const slug = params.slug as string
  const [blog, setBlog] = useState<Blog | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await axios.get(`${API}/blogs?filters[slug][$eq]=${slug}&pagination[pageSize]=1`)
        const data = res.data.data
        if (!data || data.length === 0) {
          setNotFound(true)
        } else {
          setBlog(data[0])
        }
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }
    fetchBlog()
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400">
        Loading...
      </div>
    )
  }

  if (notFound || !blog) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <p className="text-gray-500 text-lg">Blog not found.</p>
        <Link href="/blog" className="text-green-500 hover:underline text-sm">Back to Blogs</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-10">

        <Link
          href="/blog"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors"
        >
          ← Back to Blogs
        </Link>

        <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
          {blog.category}
        </span>

        <h1 className="text-3xl font-bold text-gray-800 mt-3 mb-4">{blog.title}</h1>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-full bg-green-500 flex items-center justify-center text-white text-sm font-bold">
            {blog.authorInitial || blog.author?.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">{blog.author}</p>
            <p className="text-xs text-gray-400">{blog.date}</p>
          </div>
        </div>

        {blog.image && (
          <div className="w-full h-72 rounded-xl overflow-hidden mb-8 bg-gray-100">
            <img
              src={blog.image}
              alt={blog.imgAlt || blog.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <p className="text-gray-500 text-sm text-center mt-8">
          Full content coming soon.
        </p>
      </div>
    </div>
  )
}
