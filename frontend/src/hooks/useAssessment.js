import { useState, useCallback } from 'react'

const INITIAL_FORM = {
  // Step 1 — Personal & Vital
  age: '',
  sex: '',
  trestbps: '',
  chol: '',
  fbs: '',

  // Step 2 — Cardiac Parameters
  cp: '',
  restecg: '',
  thalach: '',
  exang: '',
  oldpeak: '',

  // Step 3 — Advanced
  slope: '',
  ca: '',
  thal: '',
}

const STEP_FIELDS = {
  1: ['age', 'sex', 'trestbps', 'chol', 'fbs'],
  2: ['cp', 'restecg', 'thalach', 'exang', 'oldpeak'],
  3: ['slope', 'ca', 'thal'],
}

const FIELD_RULES = {
  age:      { required: true, min: 1,   max: 120, label: 'Age' },
  sex:      { required: true, label: 'Sex' },
  trestbps: { required: true, min: 80,  max: 250, label: 'Resting Blood Pressure' },
  chol:     { required: true, min: 100, max: 600, label: 'Serum Cholesterol' },
  fbs:      { required: true, label: 'Fasting Blood Sugar' },
  cp:       { required: true, label: 'Chest Pain Type' },
  restecg:  { required: true, label: 'Resting ECG' },
  thalach:  { required: true, min: 60,  max: 250, label: 'Max Heart Rate' },
  exang:    { required: true, label: 'Exercise-induced Angina' },
  oldpeak:  { required: true, min: 0,   max: 10,  label: 'ST Depression' },
  slope:    { required: true, label: 'ST Slope' },
  ca:       { required: true, label: 'Major Vessels' },
  thal:     { required: true, label: 'Thalassemia' },
}

function validateField(name, value) {
  const rule = FIELD_RULES[name]
  if (!rule) return null
  if (rule.required && (value === '' || value === null || value === undefined)) {
    return `${rule.label} is required.`
  }
  if (rule.min !== undefined && rule.max !== undefined) {
    const num = parseFloat(value)
    if (isNaN(num)) return `${rule.label} must be a number.`
    if (num < rule.min || num > rule.max) return `${rule.label} must be between ${rule.min} and ${rule.max}.`
  }
  return null
}

function validateStep(step, form) {
  const fields = STEP_FIELDS[step] || []
  const errors = {}
  fields.forEach(f => {
    const err = validateField(f, form[f])
    if (err) errors[f] = err
  })
  return errors
}

export function useAssessment() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const totalSteps = 3

  const setField = useCallback((name, value) => {
    setForm(prev => ({ ...prev, [name]: value }))
    // Clear error on change
    setErrors(prev => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }, [])

  const goNext = useCallback(() => {
    const errs = validateStep(step, form)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return false
    }
    setErrors({})
    setStep(s => Math.min(s + 1, totalSteps + 1)) // +1 for review step
    return true
  }, [step, form])

  const goBack = useCallback(() => {
    setErrors({})
    setStep(s => Math.max(s - 1, 1))
  }, [])

  const goToStep = useCallback((n) => {
    setErrors({})
    setStep(n)
  }, [])

  const resetForm = useCallback(() => {
    setForm(INITIAL_FORM)
    setErrors({})
    setStep(1)
    setLoading(false)
    setSubmitted(false)
  }, [])

  const prefillForm = useCallback((data) => {
    setForm(prev => ({ ...prev, ...data }))
  }, [])

  // Build the API payload (numeric conversions)
  const buildPayload = useCallback(() => {
    return {
      age:      parseInt(form.age),
      sex:      parseInt(form.sex),
      cp:       parseInt(form.cp),
      trestbps: parseInt(form.trestbps),
      chol:     parseInt(form.chol),
      fbs:      parseInt(form.fbs),
      restecg:  parseInt(form.restecg),
      thalach:  parseInt(form.thalach),
      exang:    parseInt(form.exang),
      oldpeak:  parseFloat(form.oldpeak),
      slope:    parseInt(form.slope),
      ca:       parseInt(form.ca),
      thal:     parseInt(form.thal),
    }
  }, [form])

  return {
    step,
    form,
    errors,
    loading,
    submitted,
    totalSteps,
    setField,
    goNext,
    goBack,
    goToStep,
    resetForm,
    prefillForm,
    buildPayload,
    setLoading,
    setSubmitted,
  }
}

export default useAssessment
