import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MatchBreakdownCard } from '../components/MatchBreakdownCard'
import type { MatchExplanation } from '../types/api'

const sampleMatch: MatchExplanation = {
  overallScore: 81.5,
  skillScore: 75,
  interestScore: 90,
  experienceScore: 100,
  availabilityScore: 60,
  weights: {
    skillWeight: 0.5,
    interestWeight: 0.2,
    experienceWeight: 0.2,
    availabilityWeight: 0.1,
  },
  matchingSkills: [
    { skillName: 'Java', userLevel: 'INTERMEDIATE', requiredLevel: 'INTERMEDIATE', metRequirement: true },
    { skillName: 'React', userLevel: 'INTERMEDIATE', requiredLevel: 'BEGINNER', metRequirement: true },
  ],
  missingSkills: [
    { skillName: 'Machine Learning', requiredLevel: 'INTERMEDIATE', priority: 'REQUIRED' },
  ],
  sharedInterests: ['FinTech', 'Artificial Intelligence'],
  experienceSummary: 'Your Intermediate level matches the preferred Intermediate level.',
  availabilitySummary: 'Your 6 hrs/wk covers part of the project expectation.',
  summaryText: 'Compatibility score 81.5/100 (weighted criteria index, not a probability): Matches 2 of 3 required skills.',
  isProbability: false,
}

describe('MatchBreakdownCard', () => {
  it('renders overall score, matching/missing skills, shared interests, and non-probability notice', () => {
    render(<MatchBreakdownCard match={sampleMatch} compact />)

    expect(screen.getByText('81.5')).toBeInTheDocument()
    expect(screen.getByText(/Java · Intermediate/i)).toBeInTheDocument()
    expect(screen.getByText(/Machine Learning \(Intermediate\)/i)).toBeInTheDocument()
    expect(screen.getByText(/FinTech, Artificial Intelligence/)).toBeInTheDocument()
    expect(screen.getByText(/not a statistical probability of success/i)).toBeInTheDocument()
  })
})
