import { MemoryRouter } from 'react-router-dom'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ProjectCardItem } from '../components/ProjectCardItem'
import type { ProjectCard } from '../types/api'

const sampleProject: ProjectCard = {
  id: 1,
  title: 'AI-Powered Personal Finance Application',
  description: 'Smart budgeting and cash-flow coach for students.',
  category: 'ARTIFICIAL_INTELLIGENCE',
  stage: 'PROTOTYPE',
  collaborationType: 'REMOTE',
  status: 'TEAM_FORMING',
  preferredExperienceLevel: 'INTERMEDIATE',
  teamSizeLimit: 4,
  currentMemberCount: 2,
  expectedDuration: '12 weeks',
  weeklyHoursExpected: 10,
  owner: {
    id: 1,
    fullName: 'Alex Chen (Demo)',
    headline: 'CS Student',
    backgroundType: 'STUDENT',
    experienceLevel: 'INTERMEDIATE',
    availabilityStatus: 'AVAILABLE',
    weeklyAvailabilityHours: 15,
    skills: [],
  },
  requiredSkills: [
    { id: 1, skillId: 1, skillName: 'Java', skillCategory: 'Backend', minimumExperience: 'INTERMEDIATE', priority: 'REQUIRED' },
    { id: 2, skillId: 3, skillName: 'React', skillCategory: 'Frontend', minimumExperience: 'INTERMEDIATE', priority: 'REQUIRED' },
  ],
  interests: ['FinTech'],
  isSaved: false,
  isMember: false,
  createdAt: '2026-12-13T10:00:00Z',
}

describe('ProjectCardItem', () => {
  it('renders project details and triggers save toggle', async () => {
    const onToggleSave = vi.fn()
    render(
      <MemoryRouter>
        <ProjectCardItem project={sampleProject} onToggleSave={onToggleSave} />
      </MemoryRouter>
    )

    expect(screen.getByText('AI-Powered Personal Finance Application')).toBeInTheDocument()
    expect(screen.getByText('Java')).toBeInTheDocument()
    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.getByText('2/4')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /save project/i }))
    expect(onToggleSave).toHaveBeenCalledWith(sampleProject)
  })
})
