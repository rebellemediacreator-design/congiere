import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "RE:BELLE™ Media"

interface ConciergeNotificationProps {
  name?: string
  email?: string
  company?: string
  type?: string
  message?: string
  aiResponse?: string
}

const ConciergeNotificationEmail = ({
  name = 'Unbekannt',
  email = '',
  company = '',
  type = '',
  message = '',
  aiResponse = '',
}: ConciergeNotificationProps) => (
  <Html lang="de" dir="ltr">
    <Head />
    <Preview>Neue Concierge-Anfrage von {name} ({company})</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>🖤 {SITE_NAME}</Text>
        <Heading style={h1}>Neue Concierge-Anfrage</Heading>
        <Hr style={hr} />
        <Section style={section}>
          <Text style={label}>Name</Text>
          <Text style={value}>{name}</Text>
          <Text style={label}>E-Mail</Text>
          <Text style={value}>{email}</Text>
          <Text style={label}>Unternehmen</Text>
          <Text style={value}>{company || '—'}</Text>
          <Text style={label}>Art der Anfrage</Text>
          <Text style={value}>{type || '—'}</Text>
        </Section>
        <Hr style={hr} />
        <Text style={label}>Nachricht</Text>
        <Text style={messageStyle}>{message}</Text>
        {aiResponse && (
          <>
            <Hr style={hr} />
            <Text style={label}>KI-Antwort (gesendet)</Text>
            <Text style={aiStyle}>{aiResponse}</Text>
          </>
        )}
        <Hr style={hr} />
        <Text style={label}>Schnellantwort</Text>
        <Text style={value}>
          <a href={`https://wa.me/491629471865?text=${encodeURIComponent(`Hallo ${name}, hier ist RE:BELLE Media. Danke für deine Anfrage bezüglich "${type}". `)}`} style={whatsappLink}>
            💬 Via WhatsApp antworten
          </a>
          {' · '}
          <a href={`mailto:${email}?subject=${encodeURIComponent(`RE:BELLE™ — ${type || 'Ihre Anfrage'}`)}`} style={emailLink}>
            ✉️ Via E-Mail antworten
          </a>
        </Text>
        <Hr style={hr} />
        <Text style={footer}>
          Diese Nachricht wurde automatisch vom {SITE_NAME} Concierge gesendet.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: ConciergeNotificationEmail,
  subject: (data: Record<string, any>) => `Concierge: ${data.type || 'Anfrage'} von ${data.name || 'Unbekannt'}`,
  displayName: 'Concierge Notification',
  previewData: {
    name: 'Max Mustermann',
    email: 'max@example.com',
    company: 'Musterfirma GmbH',
    type: 'Kooperation',
    message: 'Wir möchten eine Zusammenarbeit im Bereich Brand Strategy besprechen.',
    aiResponse: 'Max, das klingt nach einem klaren Vorhaben. Ich schaue mir das persönlich an.',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '32px 28px', maxWidth: '520px', margin: '0 auto' }
const brand = { fontSize: '11px', letterSpacing: '0.3em', color: '#999999', margin: '0 0 24px', textTransform: 'uppercase' as const }
const h1 = { fontSize: '20px', fontWeight: '600', color: '#1a1a1a', margin: '0 0 8px' }
const hr = { borderColor: '#e8e8e8', margin: '20px 0' }
const section = { margin: '0' }
const label = { fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: '#999999', margin: '12px 0 2px', fontWeight: '500' }
const value = { fontSize: '14px', color: '#333333', margin: '0 0 8px', lineHeight: '1.4' }
const messageStyle = { fontSize: '14px', color: '#333333', lineHeight: '1.6', margin: '4px 0 0', whiteSpace: 'pre-wrap' as const }
const aiStyle = { fontSize: '13px', color: '#666666', lineHeight: '1.5', fontStyle: 'italic' as const, margin: '4px 0 0' }
const whatsappLink = { color: '#25D366', fontWeight: '600' as const, textDecoration: 'none' as const, fontSize: '13px' }
const emailLink = { color: '#333333', fontWeight: '500' as const, textDecoration: 'underline' as const, fontSize: '13px' }
const footer = { fontSize: '11px', color: '#aaaaaa', margin: '24px 0 0' }
