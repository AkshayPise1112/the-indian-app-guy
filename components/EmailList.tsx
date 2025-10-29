'use client'

import { ClassifiedEmail } from '@/app/page'

interface EmailListProps {
  emails: ClassifiedEmail[]
}

const categoryColors = {
  Important: 'bg-green-100 text-green-800 border-green-200',
  Promotions: 'bg-purple-100 text-purple-800 border-purple-200',
  Social: 'bg-blue-100 text-blue-800 border-blue-200',
  Marketing: 'bg-orange-100 text-orange-800 border-orange-200',
  Spam: 'bg-red-100 text-red-800 border-red-200',
  General: 'bg-gray-100 text-gray-800 border-gray-200',
}

export default function EmailList({ emails }: EmailListProps) {
  const formatTimestamp = (timestamp: string) => {
    try {
      const date = new Date(timestamp)
      const now = new Date()
      const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

      if (diffInHours < 1) {
        return 'Just now'
      } else if (diffInHours < 24) {
        return `${diffInHours}h ago`
      } else if (diffInHours < 48) {
        return 'Yesterday'
      } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      }
    } catch {
      return timestamp
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm divide-y">
      {emails.map((email) => (
        <div
          key={email.id}
          className="p-4 hover:bg-gray-50 transition duration-150"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-semibold text-sm">
                    {email.from.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900 truncate">
                      {email.from}
                    </p>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded border ${
                        categoryColors[email.category]
                      }`}
                    >
                      {email.category}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {formatTimestamp(email.timestamp)}
                  </p>
                </div>
              </div>
              <h3 className="font-medium text-gray-900 mb-1 truncate">
                {email.subject}
              </h3>
              <p className="text-sm text-gray-600 line-clamp-2">
                {email.snippet}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
