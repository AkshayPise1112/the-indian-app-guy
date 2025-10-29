'use client'

import { useSession, signIn, signOut } from 'next-auth/react'
import { useState, useEffect } from 'react'
import { RefreshCw, LogOut, Settings } from 'lucide-react'
import EmailList from '@/components/EmailList'
import ApiKeyModal from '@/components/ApiKeyModal'

export interface ClassifiedEmail {
  id: string
  from: string
  subject: string
  snippet: string
  timestamp: string
  category: 'Important' | 'Promotions' | 'Social' | 'Marketing' | 'Spam' | 'General'
}

export default function Home() {
  const { data: session, status } = useSession()
  const [emails, setEmails] = useState<ClassifiedEmail[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [openApiKey, setOpenApiKey] = useState('')
  const [showApiModal, setShowApiModal] = useState(false)
  const [emailCount, setEmailCount] = useState(15)

  useEffect(() => {
    // Load OpenAI key from localStorage
    const savedKey = localStorage.getItem('openai_api_key')
    if (savedKey) {
      setOpenApiKey(savedKey)
    }

    // Load emails from localStorage
    const savedEmails = localStorage.getItem('classified_emails')
    if (savedEmails) {
      setEmails(JSON.parse(savedEmails))
    }

    // Load email count preference
    const savedCount = localStorage.getItem('email_count')
    if (savedCount) {
      setEmailCount(parseInt(savedCount))
    }
  }, [])

  const saveApiKey = (key: string) => {
    localStorage.setItem('openai_api_key', key)
    setOpenApiKey(key)
    setShowApiModal(false)
  }

  const fetchAndClassifyEmails = async () => {
    if (!openApiKey) {
      setShowApiModal(true)
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Fetch emails from Gmail
      const emailsResponse = await fetch(`/api/emails?count=${emailCount}`)
      
      if (!emailsResponse.ok) {
        const errorData = await emailsResponse.json()
        throw new Error(errorData.error || 'Failed to fetch emails')
      }

      const emailsData = await emailsResponse.json()

      if (!emailsData.emails || emailsData.emails.length === 0) {
        setError('No emails found')
        setLoading(false)
        return
      }

      // Classify emails using OpenAI
      const classifyResponse = await fetch('/api/classify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emails: emailsData.emails,
          apiKey: openApiKey,
        }),
      })

      if (!classifyResponse.ok) {
        const errorData = await classifyResponse.json()
        throw new Error(errorData.error || 'Failed to classify emails')
      }

      const classifiedData = await classifyResponse.json()

      // Save to localStorage and state
      localStorage.setItem('classified_emails', JSON.stringify(classifiedData.classifiedEmails))
      setEmails(classifiedData.classifiedEmails)
    } catch (err: any) {
      setError(err.message || 'An error occurred while processing emails')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleEmailCountChange = (newCount: number) => {
    setEmailCount(newCount)
    localStorage.setItem('email_count', newCount.toString())
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full">
          <h1 className="text-3xl font-bold text-center mb-6 text-gray-800">
            Email Classifier
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Classify your emails intelligently using AI
          </p>
          <button
            onClick={() => signIn('google')}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition duration-200 font-medium flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Login with Google
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-gray-900">ClassifyEmails.com</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">
                  {session.user?.email}
                </span>
                <button
                  onClick={() => signOut()}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Info and Controls */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="text-xl font-semibold text-gray-600">
                  {session.user?.name?.charAt(0) || session.user?.email?.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  {session.user?.name || 'User'}
                </p>
                <p className="text-sm text-gray-500">{session.user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="emailCount" className="text-sm text-gray-600">
                  Fetch:
                </label>
                <select
                  id="emailCount"
                  value={emailCount}
                  onChange={(e) => handleEmailCountChange(parseInt(e.target.value))}
                  className="border border-gray-300 rounded px-3 py-1 text-sm"
                >
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={20}>20</option>
                  <option value={30}>30</option>
                  <option value={50}>50</option>
                </select>
              </div>
              <button
                onClick={() => setShowApiModal(true)}
                className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-2 transition"
                title="Configure OpenAI API Key"
              >
                <Settings size={16} />
                API Key
              </button>
              <button
                onClick={fetchAndClassifyEmails}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                {loading ? 'Processing...' : 'Classify Emails'}
              </button>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800 font-medium">Error:</p>
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Emails Display */}
        {emails.length > 0 ? (
          <EmailList emails={emails} />
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <p className="text-gray-500 text-lg">
              Click &quot;Classify Emails&quot; to fetch and categorize your emails
            </p>
          </div>
        )}
      </main>

      {/* API Key Modal */}
      {showApiModal && (
        <ApiKeyModal
          currentKey={openApiKey}
          onSave={saveApiKey}
          onClose={() => setShowApiModal(false)}
        />
      )}
    </div>
  )
}
