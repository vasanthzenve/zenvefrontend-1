import jsPDF from 'jspdf'

export function buildPrescriptionText({ clinic, patient, diagnosis, medicines, complaint, advice, notes, fee, followUpDays, date }) {
  const lines = [
    `${clinic.vetName} — ${clinic.clinicNameLong}`,
    `Patient: ${patient.name} · ${patient.breed} · Owner: ${patient.owner}`,
    `Date: ${date}`,
    '',
    `Complaint: ${complaint}`,
    `Diagnosis: ${diagnosis}`,
    '',
    'Medicines:',
    ...medicines.map((m, i) => `${i + 1}. ${m.name || 'Untitled'}${m.dose ? ' — ' + m.dose : ''}${m.freq ? ' · ' + m.freq : ''}${m.duration ? ' · ' + m.duration : ''}`),
    '',
    notes ? `Notes: ${notes}` : null,
    advice ? `Advice / Diet: ${advice}` : null,
    `Consultation fee: ₹${fee || '0'}`,
    followUpDays ? `Follow-up: after ${followUpDays} days` : null,
  ].filter(Boolean)

  return lines.join('\n')
}

export function downloadPrescriptionPdf(data) {
  const { clinic, patient, diagnosis, medicines, complaint, advice, notes, fee, followUpDays, date, visitType, vitals } = data
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const marginX = 48
  let y = 56

  const heading = (text, size = 12, gap = 20) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(size)
    doc.text(text, marginX, y)
    y += gap
  }
  const body = (text, gap = 16) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    const wrapped = doc.splitTextToSize(text, 500)
    doc.text(wrapped, marginX, y)
    y += gap * wrapped.length
  }
  const rule = () => {
    doc.setDrawColor(220, 230, 224)
    doc.line(marginX, y, 547, y)
    y += 16
  }

  heading(clinic.vetName, 15, 18)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(clinic.vetCreds, marginX, y)
  y += 13
  doc.text(clinic.vetReg, marginX, y)
  y += 20
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text(clinic.clinicNameLong, marginX, y)
  y += 22
  rule()

  body(`Patient: ${patient.name} · ${patient.breed} · Owner: ${patient.owner}`)
  body(`Weight: ${patient.weight}   Date: ${date}`)
  body(`Visit type: ${visitType}   Vitals: ${vitals}`)
  y += 6
  rule()

  heading('Complaint', 11, 16)
  body(complaint || '—')
  heading('Diagnosis', 11, 16)
  body(diagnosis || '—')

  heading('℞ Medicines', 11, 16)
  medicines.forEach((m, i) => {
    body(`${i + 1}. ${m.name || 'Untitled'}${m.dose ? ' — ' + m.dose : ''}${m.freq ? ' · ' + m.freq : ''}${m.duration ? ' · ' + m.duration : ''}`)
  })

  if (notes) {
    heading('Notes', 11, 16)
    body(notes)
  }
  if (advice) {
    heading('Advice / Diet', 11, 16)
    body(advice)
  }

  y += 6
  rule()
  body(`Consultation fee: ₹${fee || '0'}`)
  body(followUpDays ? `Follow-up: after ${followUpDays} days` : 'Follow-up: —')
  y += 10
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(9)
  doc.text(`Digitally signed by ${clinic.vetName}`, marginX, y)

  const filename = `prescription-${patient.name.toLowerCase()}-${date.replace(/\s+/g, '-').toLowerCase()}.pdf`
  doc.save(filename)
}

function digitsOnly(phone) {
  return (phone || '').replace(/[^\d]/g, '')
}

export function whatsappUrl(phone, text) {
  const number = digitsOnly(phone)
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
}

export function smsUrl(phone, text) {
  return `sms:${phone}?body=${encodeURIComponent(text)}`
}

export function mailtoUrl(email, subject, text) {
  return `mailto:${email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`
}
