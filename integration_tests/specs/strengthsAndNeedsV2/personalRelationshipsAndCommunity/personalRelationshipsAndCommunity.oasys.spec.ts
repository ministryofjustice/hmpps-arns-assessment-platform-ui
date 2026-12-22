import { Option } from '@server/forms/strengths-and-needs/versions/v2.0/journeys/personal-relationships-and-community/constants/option'
import { expect } from '@playwright/test'
import PersonalRelationshipsAndCommunityPage from 'pages/strengthsAndNeedsV2/personalRelationshipsAndCommunityPage'
import { CommonOption } from '@server/forms/strengths-and-needs/versions/v2.0/constants/commonOption'
import { test, TargetService } from '../../../support/fixtures'

test.describe('OASys prepopulation', () => {
  test('preserves the prefilled partner answer when OASys o6-9 is YES and children live with them', async ({
    page,
    createSession,
    strengthsAndNeedsBuilder,
    baseURL,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
      oasysData: { 'o6-8': '1', 'o6-9': 'YES' },
    })
    await strengthsAndNeedsBuilder.extend(sanAssessmentId).save()

    await PersonalRelationshipsAndCommunityPage.navigateTo(page, handoverLink, baseURL, sanAssessmentId)
    const personalPage = new PersonalRelationshipsAndCommunityPage(page)

    const { questions } = personalPage
    await questions.community_personal_relationships_community_children_details
      .option(Option.yes_children_living_with_pop)
      .check()
    await questions.community_personal_relationships_community_children_details_yes_children_living_with_details.input.fill(
      'test',
    )
    await personalPage.saveAndContinue.click()
    await questions.community_personal_relationships_community_parental_responsibilities
      .option(CommonOption.yes).check()
    await personalPage.saveAndContinue.click()

    await expect(page.getByRole('group', { name: 'Does Test currently have a' })).toMatchAriaSnapshot(`
      - group "Does Test currently have a partner?":
        - text: Does Test currently have a partner?
        - radio "Yes, living together" [checked]
        - text: Yes, living together
        - radio "Yes, not living together"
        - text: Yes, not living together
        - radio "No"
        - text: "No"
      `)
  })

  test('shows community questions directly when OASys o6-8 is 1 and children live with them', async ({
    page,
    createSession,
    strengthsAndNeedsBuilder,
    baseURL,
  }) => {
    const { handoverLink, sanAssessmentId } = await createSession({
      targetService: TargetService.STRENGTHS_AND_NEEDS,
      oasysData: { 'o6-8': '1' },
    })
    await strengthsAndNeedsBuilder.extend(sanAssessmentId).save()

    await PersonalRelationshipsAndCommunityPage.navigateTo(page, handoverLink, baseURL, sanAssessmentId)
    const personalPage = new PersonalRelationshipsAndCommunityPage(page)

    const { questions } = personalPage
    await questions.community_personal_relationships_community_children_details
      .option(Option.yes_children_living_with_pop)
      .check()
    await questions.community_personal_relationships_community_children_details_yes_children_living_with_details.input.fill(
      'test',
    )
    await personalPage.saveAndContinue.click()
    await questions.community_personal_relationships_community_parental_responsibilities
      .option(CommonOption.yes).check()
    await personalPage.saveAndContinue.click()

    await expect(personalPage.page.getByRole('group', { name: 'Does Test currently have a' })).toMatchAriaSnapshot(`
      - group "Does Test currently have a partner?":
        - text: Does Test currently have a partner?
        - radio "Yes, living together" [checked]
        - text: Yes, living together
        - radio "Yes, not living together"
        - text: Yes, not living together
        - radio "No"
        - text: "No"
      `)
  })
})
