import { useState, useEffect, useCallback } from 'react'
import { Mic, Plus, X, FileDown, MessageCircle, Mail, MessageSquareText, Send, ArrowLeft, Search, Loader2 } from 'lucide-react'
import { SpeciesDot } from '../components/SpeciesTag'
import Modal from '../components/Modal'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'
import { buildPrescriptionText, downloadPrescriptionPdf, whatsappUrl, smsUrl, mailtoUrl } from '../lib/prescriptionShare'

const QUICK_ADD = ['Meloxicam', 'Amoxicillin-Clavulanate', 'Apoquel', 'Pyrantel']

function emptyMedicine(name = '') {
  return { id: crypto.randomUUID(), name, dose: '', freq: 'Once daily', duration: '' }
}

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

function todayDisplay() {
  return new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
}

function clinicFromDoctor(doctor) {
  return {
    vetName: doctor?.fullName || 'Doctor',
    vetCreds: doctor?.qualification || '',
    vetReg: doctor?.councilRegistration || '',
    clinicName: doctor?.clinicName || '',
    clinicNameLong: doctor?.clinicName || '',
  }
}

function PrescriptionDetail({ rx, patients, onClose }) {
  const { doctor } = useAuth()
  const clinic = clinicFromDoctor(doctor)
  const pet = patients.find((p) => String(p.id) === String(rx.patientId)) || patients.find((p) => p.name === rx.petName)
  const shareData = {
    clinic,
    patient: pet || { name: rx.petName, breed: '', owner: '', weight: '', phone: '', ownerEmail: '' },
    diagnosis: rx.diagnosis,
    medicines: rx.medicines || [],
    complaint: '',
    advice: '',
    notes: '',
    fee: '',
    followUpDays: '',
    date: rx.date,
    visitType: '',
    vitals: '',
  }

  return (
    <Modal open={!!rx} onClose={onClose} title={rx.rxCode} subtitle={`${rx.petName} · ${rx.date}`}
      footer={
        <>
          <button onClick={() => downloadPrescriptionPdf(shareData)} className="btn-secondary text-sm">
            <FileDown className="h-4 w-4" /> PDF
          </button>
          <button
            onClick={() => window.open(whatsappUrl(pet?.phone, buildPrescriptionText(shareData)), '_blank', 'noopener,noreferrer')}
            className="btn-secondary text-sm"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </button>
          <button
            onClick={() => (window.location.href = mailtoUrl(pet?.ownerEmail, `Prescription ${rx.rxCode}`, buildPrescriptionText(shareData)))}
            className="btn-primary text-sm"
          >
            <Mail className="h-4 w-4" /> Email
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <SpeciesDot species={pet?.species} />
          <div>
            <p className="text-sm font-semibold text-ink">{rx.petName} · {pet?.owner || '—'}</p>
            <p className="text-xs text-ink-faint">Weight {pet?.weight || '—'} · {rx.date}</p>
          </div>
        </div>
        <div>
          <p className="eyebrow">Diagnosis</p>
          <p className="text-sm text-ink-soft">{rx.diagnosis}</p>
        </div>
        <div>
          <p className="eyebrow mb-1.5">℞ Medicines</p>
          <div className="space-y-2">
            {(rx.medicines || []).map((m, i) => (
              <div key={i} className="rounded-lg border border-line px-3 py-2.5 text-sm">
                <p className="font-medium text-ink">{m.name}</p>
                <p className="text-xs text-ink-faint">{m.dose} · {m.freq} · {m.duration}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  )
}

function PrescriptionList({ prescriptions, patients, loading, error, onNew }) {
  const [query, setQuery] = useState('')
  const [detail, setDetail] = useState(null)
  const filtered = prescriptions.filter((rx) => {
    const q = query.toLowerCase()
    return (
      (rx.petName || '').toLowerCase().includes(q) ||
      (rx.diagnosis || '').toLowerCase().includes(q) ||
      (rx.rxCode || '').toLowerCase().includes(q)
    )
  })

  const patientFor = (rx) => patients.find((p) => String(p.id) === String(rx.patientId)) || patients.find((p) => p.name === rx.petName)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-faint" />
          <input
            className="input pl-9"
            placeholder="Search prescription, pet or diagnosis"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button onClick={onNew} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> New prescription
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-danger-light border border-danger/20 px-4 py-3 text-sm text-danger">{error}</div>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-ink-faint">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading prescriptions from the database…
          </div>
        ) : (
          <div className="divide-y divide-line">
            {filtered.map((rx) => {
              const pet = patientFor(rx)
              return (
                <div
                  key={rx.id}
                  onClick={() => setDetail(rx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setDetail(rx)}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 hover:bg-white/5 cursor-pointer"
                >
                  <div className="sm:w-28 shrink-0">
                    <span className="font-mono text-xs font-semibold text-brand">{rx.rxCode}</span>
                  </div>
                  <div className="flex items-center gap-2 sm:w-44 shrink-0">
                    <SpeciesDot species={pet?.species} />
                    <span className="text-sm font-medium text-ink">{rx.petName}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-soft truncate">{rx.diagnosis}</p>
                    <p className="text-xs text-ink-faint truncate">
                      {(rx.medicines || []).map((m) => m.name).join(', ')}
                    </p>
                  </div>
                  <div className="sm:w-28 shrink-0 text-sm text-ink-faint sm:text-right">{rx.date}</div>
                </div>
              )
            })}
            {filtered.length === 0 && (
              <div className="px-5 py-10 text-center text-sm text-ink-faint">
                {prescriptions.length === 0 ? 'No prescriptions in the database yet.' : `No prescriptions match "${query}".`}
              </div>
            )}
          </div>
        )}
      </div>

      {detail && <PrescriptionDetail rx={detail} patients={patients} onClose={() => setDetail(null)} />}
    </div>
  )
}

function NewPrescription({ patients, onBack, onCreated }) {
  const { token, doctor } = useAuth()
  const clinic = clinicFromDoctor(doctor)
  const [patientId, setPatientId] = useState(patients[0]?.id ? String(patients[0].id) : '')
  const patient = patients.find((p) => String(p.id) === patientId)

  const [diagnosis, setDiagnosis] = useState('')
  const [medicines, setMedicines] = useState([emptyMedicine()])
  const [visitType, setVisitType] = useState('In Clinic')
  const [complaint, setComplaint] = useState('')
  const [temp, setTemp] = useState('')
  const [pulse, setPulse] = useState('')
  const [resp, setResp] = useState('')
  const [fee, setFee] = useState('')
  const [advice, setAdvice] = useState('')
  const [nextVisit, setNextVisit] = useState('')
  const [followUpDays, setFollowUpDays] = useState('')
  const [notes, setNotes] = useState('')
  const [date, setDate] = useState(todayIso())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const addMedicine = (name) => setMedicines((m) => [...m, emptyMedicine(name)])
  const updateMedicine = (id, field, value) =>
    setMedicines((m) => m.map((row) => (row.id === id ? { ...row, [field]: value } : row)))
  const removeMedicine = (id) => setMedicines((m) => m.filter((row) => row.id !== id))

  const dateDisplay = date ? new Date(date + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : todayDisplay()

  const shareData = {
    clinic,
    patient: patient || { name: '', breed: '', owner: '', weight: '', phone: '', ownerEmail: '' },
    diagnosis,
    medicines,
    complaint,
    advice,
    notes,
    fee,
    followUpDays,
    date: dateDisplay,
    visitType,
    vitals: `${temp || '—'}°C · ${pulse || '—'} bpm · ${resp || '—'}/min`,
  }

  const handleDownloadPdf = () => downloadPrescriptionPdf(shareData)
  const handleWhatsApp = () => window.open(whatsappUrl(patient?.phone, buildPrescriptionText(shareData)), '_blank', 'noopener,noreferrer')
  const handleSms = () => { window.location.href = smsUrl(patient?.phone, buildPrescriptionText(shareData)) }
  const handleEmail = () => {
    window.location.href = mailtoUrl(patient?.ownerEmail, `Prescription for ${patient?.name || ''} — ${diagnosis}`, buildPrescriptionText(shareData))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!patient || medicines.every((m) => !m.name)) {
      setError('Select a patient and at least one medicine.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await api.createPrescription(token, {
        patientId: patient.id,
        petName: patient.name,
        date,
        diagnosis,
        medicines: medicines
          .filter((m) => m.name)
          .map((m) => ({ name: m.name, dose: m.dose, freq: m.freq, duration: m.duration })),
      })
      setSent(true)
      onCreated()
    } catch (err) {
      setError(err.message || 'Could not save this prescription to the database.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="btn-ghost text-sm -ml-3">
        <ArrowLeft className="h-4 w-4" /> Back to prescriptions
      </button>

      {error && (
        <div className="rounded-lg bg-danger-light border border-danger/20 px-4 py-3 text-sm text-danger">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: form */}
        <div className="card p-5 space-y-5">
          <div>
            <label className="label">Patient</label>
            {patients.length === 0 ? (
              <p className="text-sm text-ink-faint">No patients in the database yet. Add one from the Patients page first.</p>
            ) : (
              <select className="input" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.owner}
                  </option>
                ))}
              </select>
            )}
            {patient && (
              <div className="flex items-center gap-2 mt-2.5">
                <SpeciesDot species={patient.species} />
                <p className="text-xs text-ink-faint">Weight {patient.weight} · {dateDisplay}</p>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-dashed border-brand/40 bg-brand-light/50 px-4 py-3.5">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                <Mic className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Voice → Prescription</p>
                <p className="text-xs text-ink-soft mt-0.5">
                  Tap the mic and dictate naturally — e.g. "Mometamax 4 drops in left ear once a day for 10 days,
                  follow-up in 10 days." AI fills the form below.
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="label">Diagnosis</label>
            <input className="input" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
          </div>

          <div>
            <label className="label">Medicines</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {QUICK_ADD.map((name) => (
                <button
                  key={name}
                  onClick={() => addMedicine(name)}
                  className="rounded-full border border-line px-3 py-1 text-xs font-medium text-ink-soft hover:border-brand hover:text-brand transition-colors"
                >
                  + {name}
                </button>
              ))}
              <button
                onClick={() => addMedicine('')}
                className="rounded-full border border-line px-3 py-1 text-xs font-medium text-ink-soft hover:border-brand hover:text-brand transition-colors"
              >
                + Blank
              </button>
            </div>

            <div className="space-y-2.5">
              {medicines.map((med) => (
                <div key={med.id} className="rounded-lg border border-line p-3">
                  <div className="grid grid-cols-[1fr_auto] gap-2 items-start">
                    <input
                      className="input font-medium"
                      placeholder="Medicine name"
                      value={med.name}
                      onChange={(e) => updateMedicine(med.id, 'name', e.target.value)}
                    />
                    <button
                      onClick={() => removeMedicine(med.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-faint hover:bg-danger-light hover:text-danger transition-colors"
                      aria-label={`Remove ${med.name || 'medicine'}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    <input
                      className="input text-sm"
                      placeholder="Dose"
                      value={med.dose}
                      onChange={(e) => updateMedicine(med.id, 'dose', e.target.value)}
                    />
                    <input
                      className="input text-sm"
                      placeholder="Frequency"
                      value={med.freq}
                      onChange={(e) => updateMedicine(med.id, 'freq', e.target.value)}
                    />
                    <input
                      className="input text-sm"
                      placeholder="Duration"
                      value={med.duration}
                      onChange={(e) => updateMedicine(med.id, 'duration', e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Visit type</label>
              <select className="input" value={visitType} onChange={(e) => setVisitType(e.target.value)}>
                <option>In Clinic</option>
                <option>Video</option>
                <option>Home Visit</option>
                <option>Emergency</option>
              </select>
            </div>
            <div>
              <label className="label">Fee (₹)</label>
              <input className="input" value={fee} onChange={(e) => setFee(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="label">Presenting complaint</label>
            <input className="input" value={complaint} onChange={(e) => setComplaint(e.target.value)} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Temp (°C)</label>
              <input className="input font-mono" value={temp} onChange={(e) => setTemp(e.target.value)} />
            </div>
            <div>
              <label className="label">Pulse (BPM)</label>
              <input className="input font-mono" value={pulse} onChange={(e) => setPulse(e.target.value)} />
            </div>
            <div>
              <label className="label">Resp (/min)</label>
              <input className="input font-mono" value={resp} onChange={(e) => setResp(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="label">Advice / Diet</label>
            <textarea className="input" rows={2} value={advice} onChange={(e) => setAdvice(e.target.value)} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Prescription date</label>
              <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className="label">Next visit</label>
              <input type="date" className="input" value={nextVisit} onChange={(e) => setNextVisit(e.target.value)} />
            </div>
            <div>
              <label className="label">Follow-up (days)</label>
              <input className="input" value={followUpDays} onChange={(e) => setFollowUpDays(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <p className="text-xs text-ink-faint italic pt-1">Digitally signed by {clinic.vetName}</p>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-line">
            <button onClick={handleDownloadPdf} className="btn-secondary text-sm"><FileDown className="h-4 w-4" /> PDF</button>
            <button onClick={handleWhatsApp} className="btn-secondary text-sm"><MessageCircle className="h-4 w-4" /> WhatsApp</button>
            <button onClick={handleSms} className="btn-secondary text-sm"><MessageSquareText className="h-4 w-4" /> SMS</button>
            <button onClick={handleEmail} className="btn-secondary text-sm"><Mail className="h-4 w-4" /> Email</button>
            <button onClick={handleSubmit} disabled={saving} className="btn-primary text-sm ml-auto disabled:opacity-60">
              <Send className="h-4 w-4" /> {saving ? 'Saving…' : 'Send & dispense'}
            </button>
          </div>
          {sent && patient && (
            <p className="text-xs font-medium text-brand">Prescription saved to the database for {patient.owner}.</p>
          )}
        </div>

        {/* Right: live preview */}
        <div className="lg:sticky lg:top-24">
          <div className="card p-6 font-sans">
            <div className="flex items-start justify-between border-b border-line pb-4 mb-4">
              <div>
                <p className="font-display text-lg font-semibold text-ink">{clinic.vetName}</p>
                <p className="text-xs text-ink-soft">{clinic.vetCreds}</p>
                <p className="text-xs text-ink-faint">{clinic.vetReg}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-brand">Zenve Doctors</p>
                <p className="text-xs text-ink-faint">{clinic.clinicNameLong}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-y-2 text-sm mb-4">
              <div>
                <span className="text-ink-faint">Patient </span>
                <span className="font-medium text-ink">{patient ? `${patient.name} · ${patient.breed}` : '—'}</span>
              </div>
              <div className="text-right">
                <span className="text-ink-faint">Owner </span>
                <span className="font-medium text-ink">{patient?.owner || '—'}</span>
              </div>
              <div>
                <span className="text-ink-faint">Weight </span>
                <span className="font-mono text-ink">{patient?.weight || '—'}</span>
              </div>
              <div className="text-right">
                <span className="text-ink-faint">Date </span>
                <span className="text-ink">{dateDisplay}</span>
              </div>
              <div>
                <span className="text-ink-faint">Visit type </span>
                <span className="text-ink">{visitType}</span>
              </div>
              <div className="text-right">
                <span className="text-ink-faint">Vitals </span>
                <span className="font-mono text-ink">{temp || '—'}°C · {pulse || '—'} bpm · {resp || '—'}/min</span>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="eyebrow">Complaint</p>
                <p className="text-ink-soft">{complaint || '—'}</p>
              </div>
              <div>
                <p className="eyebrow">Diagnosis</p>
                <p className="text-ink-soft">{diagnosis || '—'}</p>
              </div>
              <div>
                <p className="eyebrow mb-1.5">℞ Medicines</p>
                <ol className="space-y-1">
                  {medicines.map((m, i) => (
                    <li key={m.id} className="flex gap-2 text-ink-soft">
                      <span className="font-mono text-ink-faint">{i + 1}.</span>
                      <span>
                        <span className="font-medium text-ink">{m.name || 'Untitled medicine'}</span>
                        {m.dose && ` — ${m.dose}`}
                        {m.freq && ` · ${m.freq}`}
                        {m.duration && ` · ${m.duration}`}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <p className="eyebrow">Notes</p>
                <p className="text-ink-soft">{notes || '—'}</p>
              </div>
              <div>
                <p className="eyebrow">Advice / Diet</p>
                <p className="text-ink-soft">{advice || '—'}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-line">
                <span className="text-ink-faint">Consultation fee</span>
                <span className="font-mono font-semibold text-ink">₹{fee || '0'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-faint">Follow-up</span>
                <span className="text-ink">{followUpDays ? `After ${followUpDays} days` : '—'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Prescriptions() {
  const { token } = useAuth()
  const [view, setView] = useState('list')
  const [patients, setPatients] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [pts, rx] = await Promise.all([api.listPatients(token), api.listPrescriptions(token)])
      setPatients(pts || [])
      setPrescriptions(rx || [])
    } catch (err) {
      setError(err.message || 'Could not load prescriptions from the database.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  return view === 'list' ? (
    <PrescriptionList
      prescriptions={prescriptions}
      patients={patients}
      loading={loading}
      error={error}
      onNew={() => setView('new')}
    />
  ) : (
    <NewPrescription
      patients={patients}
      onBack={() => setView('list')}
      onCreated={() => {
        load()
        setView('list')
      }}
    />
  )
}
