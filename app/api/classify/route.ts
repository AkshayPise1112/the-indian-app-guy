import { NextRequest, NextResponse } from 'next/server'
import { ChatOpenAI } from '@langchain/openai'
import { PromptTemplate } from '@langchain/core/prompts'
import { StringOutputParser } from '@langchain/core/output_parsers'

const CLASSIFICATION_PROMPT = `You are an email classification assistant. Analyze the following email and classify it into exactly ONE of these categories:

Categories:
- Important: Personal or work-related emails that require immediate attention, emails from known contacts, important notifications
- Promotions: Sales, discounts, offers, deals, shopping-related emails
- Social: Emails from social networks, friends, family, community updates
- Marketing: Marketing emails, newsletters, product announcements, company updates
- Spam: Unwanted or unsolicited emails, suspicious emails
- General: Everything else that doesn't fit the above categories

Email Details:
From: {from}
Subject: {subject}
Preview: {snippet}

Respond with ONLY the category name (Important, Promotions, Social, Marketing, Spam, or General). No explanation needed.`

interface Email {
  id: string
  from: string
  subject: string
  snippet: string
  timestamp: string
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { emails, apiKey } = body

    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key is required. Please configure it in settings.' },
        { status: 400 }
      )
    }

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json(
        { error: 'No emails provided for classification' },
        { status: 400 }
      )
    }

    // Initialize ChatOpenAI with Langchain
    const model = new ChatOpenAI({
      modelName: 'gpt-4o',
      temperature: 0,
      openAIApiKey: apiKey,
    })

    const prompt = PromptTemplate.fromTemplate(CLASSIFICATION_PROMPT)
    const outputParser = new StringOutputParser()
    const chain = prompt.pipe(model).pipe(outputParser)

    // Classify each email
    let quotaError = null
    const classifiedEmails = await Promise.all(
      emails.map(async (email: Email) => {
        try {
          const result = await chain.invoke({
            from: email.from,
            subject: email.subject,
            snippet: email.snippet,
          })

          // Clean and validate category
          const category = result.trim()
          const validCategories = ['Important', 'Promotions', 'Social', 'Marketing', 'Spam', 'General']
          const finalCategory = validCategories.includes(category) ? category : 'General'

          return {
            ...email,
            category: finalCategory,
          }
        } catch (error: any) {
          console.error(`Error classifying email ${email.id}:`, error)
          
          // Check for quota errors
          if (error.message?.includes('quota') || error.message?.includes('429')) {
            quotaError = error.message
          }
          
          // If classification fails for an email, default to General
          return {
            ...email,
            category: 'General',
          }
        }
      })
    )

    // If all emails failed due to quota, return an error
    if (quotaError && classifiedEmails.every(email => email.category === 'General')) {
      return NextResponse.json(
        { error: 'OpenAI API quota exceeded. Please check your plan and billing details, or try again later.' },
        { status: 429 }
      )
    }

    return NextResponse.json({ classifiedEmails })
  } catch (error: any) {
    console.error('Error in classification:', error)

    if (error.status === 401 || error.message?.includes('Incorrect API key')) {
      return NextResponse.json(
        { error: 'Invalid OpenAI API key. Please check your API key and try again.' },
        { status: 401 }
      )
    }

    if (error.status === 429 || error.message?.includes('Rate limit')) {
      return NextResponse.json(
        { error: 'OpenAI API rate limit exceeded. Please try again later or check your quota.' },
        { status: 429 }
      )
    }

    if (error.status === 500 || error.message?.includes('overloaded')) {
      return NextResponse.json(
        { error: 'OpenAI service is currently overloaded. Please try again in a moment.' },
        { status: 503 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to classify emails. Please check your OpenAI API key and try again.' },
      { status: 500 }
    )
  }
}
