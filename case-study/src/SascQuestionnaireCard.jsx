import { useMemo, useState } from 'react'
import './sascQuestionnaireCard.css'

const QUESTIONS = [
  { id: 'safe', label: 'Are they safe right now?' },
  { id: 'medical', label: 'Do they need medical attention?' },
  { id: 'reporting', label: 'Are they open to reporting to authorities?' },
  { id: 'shelter', label: 'Do they need a place to stay in?' },
]

const OPTIONS = [
  { id: 'yes', label: 'Yes' },
  { id: 'no', label: 'No' },
  { id: 'unsure', label: 'Not Sure' },
]

const SUGGESTIONS = {
  medical: {
    name: 'Grand River Hospital',
    detail: 'Emergency · Urgent care · 1 km',
    reason: 'Prioritized for medical attention.',
  },
  shelter: {
    name: 'The Salvation Army KW_CFS',
    detail: 'Shelter · Emergency support · 0.4 km',
    reason: 'Prioritized when a place to stay is needed.',
  },
  reporting: {
    name: 'Waterloo Police Station',
    detail: 'Police · Emergency · 0.1 km',
    reason: 'Prioritized when reporting may be an option.',
  },
  default: {
    name: 'Waterloo Police Station',
    detail: 'Police · Emergency · 0.1 km',
    reason: 'Best nearby starting point from the current answers.',
  },
}

const INITIAL = {
  safe: 'yes',
  medical: 'yes',
  reporting: 'yes',
  shelter: 'unsure',
}

export function SascQuestionnaireCard() {
  const [answers, setAnswers] = useState(INITIAL)
  const [shown, setShown] = useState(false)

  const suggestion = useMemo(() => {
    if (answers.medical === 'yes') return SUGGESTIONS.medical
    if (answers.shelter === 'yes') return SUGGESTIONS.shelter
    if (answers.reporting === 'yes') return SUGGESTIONS.reporting
    return SUGGESTIONS.default
  }, [answers])

  const allAnswered = QUESTIONS.every((question) => answers[question.id])

  return (
    <div className="sasc-qcard" aria-label="Guided support questionnaire">
      <div className="sasc-qcard-head">
        <h3>Lets find the right support</h3>
        <p>Answer the following questions</p>
      </div>

      <div className="sasc-qcard-list">
        {QUESTIONS.map((question) => (
          <fieldset key={question.id} className="sasc-qcard-item">
            <legend>{question.label}</legend>
            <div className="sasc-qcard-options" role="group" aria-label={question.label}>
              {OPTIONS.map((option) => {
                const selected = answers[question.id] === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={`sasc-qcard-option${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => {
                      setAnswers((current) => ({ ...current, [question.id]: option.id }))
                      setShown(false)
                    }}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <button
        type="button"
        className="sasc-qcard-submit"
        disabled={!allAnswered}
        onClick={() => setShown(true)}
      >
        Show Suggestions
      </button>

      {shown ? (
        <div className="sasc-qcard-result" role="status" aria-live="polite">
          <p className="sasc-qcard-best">Best option for survivor based off of filters</p>
          <p className="sasc-qcard-result-name">{suggestion.name}</p>
          <p className="sasc-qcard-result-detail">{suggestion.detail}</p>
          <p className="sasc-qcard-result-reason">{suggestion.reason}</p>
        </div>
      ) : null}
    </div>
  )
}
