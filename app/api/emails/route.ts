import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { google } from 'googleapis'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.accessToken) {
      return NextResponse.json(
        { error: 'Unauthorized: Please login with Google' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const count = parseInt(searchParams.get('count') || '15')

    // Initialize Gmail API
    const oauth2Client = new google.auth.OAuth2()
    oauth2Client.setCredentials({
      access_token: session.accessToken,
    })

    const gmail = google.gmail({ version: 'v1', auth: oauth2Client })

    // Fetch email list
    const listResponse = await gmail.users.messages.list({
      userId: 'me',
      maxResults: count,
    })

    if (!listResponse.data.messages) {
      return NextResponse.json({ emails: [] })
    }

    // Fetch full email details
    const emails = await Promise.all(
      listResponse.data.messages.map(async (message) => {
        const emailData = await gmail.users.messages.get({
          userId: 'me',
          id: message.id!,
          format: 'full',
        })

        const headers = emailData.data.payload?.headers || []
        const fromHeader = headers.find((h) => h.name === 'From')
        const subjectHeader = headers.find((h) => h.name === 'Subject')
        const dateHeader = headers.find((h) => h.name === 'Date')

        // Extract from name and email
        let fromName = fromHeader?.value || 'Unknown'
        const fromMatch = fromName.match(/^(.+?)\s*<.+>$/)
        if (fromMatch) {
          fromName = fromMatch[1].replace(/"/g, '').trim()
        }

        return {
          id: emailData.data.id!,
          from: fromName,
          subject: subjectHeader?.value || '(No subject)',
          snippet: emailData.data.snippet || '',
          timestamp: dateHeader?.value || new Date().toISOString(),
        }
      })
    )

    return NextResponse.json({ emails })
  } catch (error: any) {
    console.error('Error fetching emails:', error)
    
    if (error.code === 401 || error.message?.includes('invalid_grant')) {
      return NextResponse.json(
        { error: 'Gmail authorization expired. Please logout and login again.' },
        { status: 401 }
      )
    }

    if (error.code === 403) {
      return NextResponse.json(
        { error: 'Gmail API access denied. Please ensure the app has proper permissions.' },
        { status: 403 }
      )
    }

    if (error.code === 429) {
      return NextResponse.json(
        { error: 'Gmail API rate limit exceeded. Please try again later.' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to fetch emails from Gmail' },
      { status: 500 }
    )
  }
}
