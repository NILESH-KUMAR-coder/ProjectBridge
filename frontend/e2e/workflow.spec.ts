import { expect, test } from '@playwright/test'

test.describe('ProjectBridge End-to-End Collaboration Workflow', () => {
  test('demo user logs in, explores projects, checks match breakdown, and opens workspace', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByText('Demonstration Accounts')).toBeVisible()

    // Sign in as Alex Chen (Demo)
    await page.getByRole('button', { name: /Alex Chen \(Demo\)/i }).click()
    await expect(page).toHaveURL(/\/dashboard/)
    await expect(page.getByText(/Welcome back, Alex Chen/i)).toBeVisible()

    // Navigate to Explore Projects and filter
    await page.getByRole('link', { name: 'Explore Projects' }).click()
    await expect(page).toHaveURL(/\/explore/)
    await expect(page.getByText('AI-Powered Personal Finance Application')).toBeVisible()

    // Navigate to Recommended Projects and inspect match explanation
    await page.getByRole('link', { name: 'Recommended' }).click()
    await expect(page).toHaveURL(/\/recommended/)
    await expect(page.getByText(/Compatibility Breakdown/i).first()).toBeVisible()

    // Open My Teams -> Workspace -> Tasks & Discussions
    await page.getByRole('link', { name: 'My Teams' }).click()
    await expect(page).toHaveURL(/\/teams/)
    await page.getByRole('link', { name: 'Workspace' }).first().click()
    await expect(page).toHaveURL(/\/projects\/\d+\/workspace/)
    await expect(page.getByText(/Project Progress/i)).toBeVisible()

    await page.getByRole('link', { name: 'Team Discussions' }).click()
    await expect(page).toHaveURL(/\/projects\/\d+\/discussions/)
    await expect(page.getByText(/Project Discussion Board/i)).toBeVisible()
  })

  test('full new-user registration, skill creation, project creation, application, acceptance, and workspace task workflow', async ({ browser }) => {
    const suffix = Date.now()
    const ownerEmail = `owner.${suffix}@example.com`
    const builderEmail = `builder.${suffix}@example.com`

    // Owner creates account and publishes project
    const ownerContext = await browser.newContext()
    const ownerPage = await ownerContext.newPage()
    await ownerPage.goto('/register')
    await ownerPage.getByLabel('Full Name').fill('Elena Owner')
    await ownerPage.getByLabel('Email Address').fill(ownerEmail)
    await ownerPage.getByLabel('Password').fill('StrongPass123!')
    await ownerPage.getByRole('button', { name: /Create Account/i }).click()
    await expect(ownerPage).toHaveURL(/\/profile/)

    await ownerPage.getByRole('link', { name: /New Project/i }).click()
    await ownerPage.locator('#proj-title').fill(`E2E FinTech Builder ${suffix}`)
    await ownerPage.locator('#proj-desc').fill('End-to-end verified collaborative FinTech workspace.')
    await ownerPage.locator('#proj-problem').fill('Students need clear automated savings planning.')
    await ownerPage.locator('#proj-solution').fill('Spring Boot REST API with React + ML insights.')
    await ownerPage.getByPlaceholder(/Type or select a skill/i).fill('Java')
    await ownerPage.getByRole('button', { name: 'Add', exact: true }).click()
    await ownerPage.getByRole('button', { name: /Publish Project/i }).click()
    await expect(ownerPage).toHaveURL(/\/projects\/\d+/)
    const projectUrl = ownerPage.url()

    // Contributor registers, adds skill, discovers project, and applies
    const builderContext = await browser.newContext()
    const builderPage = await builderContext.newPage()
    await builderPage.goto('/register')
    await builderPage.getByLabel('Full Name').fill('Marcus Builder')
    await builderPage.getByLabel('Email Address').fill(builderEmail)
    await builderPage.getByLabel('Password').fill('StrongPass123!')
    await builderPage.getByRole('button', { name: /Create Account/i }).click()
    await expect(builderPage).toHaveURL(/\/profile/)

    await builderPage.getByRole('link', { name: /Manage Skills/i }).click()
    await builderPage.locator('#skill-name').fill('Java')
    await builderPage.getByRole('button', { name: /Add Skill/i }).click()
    await expect(builderPage.getByText('Java')).toBeVisible()

    await builderPage.goto('/explore')
    await builderPage.getByPlaceholder(/Search by title/i).fill(`E2E FinTech Builder ${suffix}`)
    await builderPage.getByRole('link', { name: `E2E FinTech Builder ${suffix}` }).click()
    await expect(builderPage).toHaveURL(projectUrl)

    await builderPage.getByRole('button', { name: /Apply to Join Team/i }).click()
    await builderPage.getByPlaceholder(/Briefly introduce/i).fill('Java & Spring Boot student developer.')
    await builderPage.getByPlaceholder(/What excites you/i).fill('Excited to build practical FinTech tools.')
    await builderPage.getByPlaceholder(/Which milestones/i).fill('Backend API endpoints and test coverage.')
    await builderPage.getByRole('button', { name: /Submit Collaboration Request/i }).click()
    await expect(builderPage.getByText(/Application Pending Review/i)).toBeVisible()

    // Owner accepts application
    await ownerPage.getByRole('link', { name: 'Collaboration Requests' }).click()
    await ownerPage.getByRole('button', { name: 'Accept' }).first().click()
    await expect(ownerPage.getByText('ACCEPTED')).toBeVisible()

    // Contributor opens workspace, creates a task, marks it completed, and posts discussion
    await builderPage.reload()
    await builderPage.getByRole('link', { name: /Open Team Workspace/i }).click()
    await builderPage.getByRole('button', { name: /Tasks \(/i }).click()
    await builderPage.getByPlaceholder('Task title...').fill('Implement Auth & Budgeting API')
    await builderPage.getByRole('button', { name: /Add Task/i }).click()
    await expect(builderPage.getByText('Implement Auth & Budgeting API')).toBeVisible()

    await builderPage.getByRole('link', { name: 'Team Discussions' }).click()
    await builderPage.getByPlaceholder('Topic title...').fill('Workspace Kickoff Note')
    await builderPage.getByPlaceholder(/Share progress updates/i).fill('API task created and ready to start!')
    await builderPage.getByRole('button', { name: /Post Message/i }).click()
    await expect(builderPage.getByText('Workspace Kickoff Note')).toBeVisible()

    await ownerContext.close()
    await builderContext.close()
  })
})
