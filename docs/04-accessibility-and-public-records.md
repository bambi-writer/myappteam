# 04 · Accessibility and Florida Public Records

**Scope:** Legal and policy requirements for a public university's booking app. This is not legal advice. Confirm with university counsel and the accessibility office.

## Accessibility

- **[Fact]** The US Department of Justice's 2024 ADA Title II rule requires state and local government web content, including public colleges and universities, to meet **WCAG 2.1 Level AA**. ([UNC School of Government](https://www.sog.unc.edu/blogs/coates-canons/understanding-new-ada-web-accessibility-requirements-state-and-local-governments-2); [SBA Office of Advocacy, 2024-04-25](https://advocacy.sba.gov/2024/04/25/justice-department-finalizes-rule-requiring-state-and-local-governments-to-make-their-websites-accessible/))
- **[Fact]** On 2026-04-20, DOJ extended the compliance dates by one year: to **April 26, 2027** for public entities with a population of 50,000 or more, and April 26, 2028 for smaller ones. The technical standard (WCAG 2.1 AA) did not change, and the general duty to be accessible continues. ([Federal Register, 2026-04-20](https://www.federalregister.gov/documents/2026/04/20/2026-07663/extension-of-compliance-dates-for-nondiscrimination-on-the-basis-of-disability-accessibility-of-web); [UNC SOG, 2026-04-20](https://canons.sog.unc.edu/blog/2026/04/20/deadlines-to-comply-with-ada-web-accessibility-requirements-extended-by-one-year/)) **[Unverified]**: which date applies to a given university. Confirm with the university.
- **[Fact]** WCAG form guidance: labels, instructions, grouping, and clear error messages. ([W3C WAI Forms Tutorial](https://www.w3.org/WAI/tutorials/forms/))

**Requirements [Rec]: build to WCAG 2.1 AA now.**
- Every input has a visible `<label>`. Required fields are marked in text, not by color alone.
- Errors are announced to screen readers, sit next to the field, and say how to fix the problem.
- Full keyboard use, with a visible focus outline and logical tab order. The time-slot picker uses real buttons or radio inputs.
- Color contrast of at least 4.5:1 for text.
- Works at 320px wide and at 200% zoom, with no horizontal scrolling.
- The page language is set, and headings are in order.
- Emails are real text with descriptive links.

## Florida public records

- **[Fact]** Florida's public records law is Chapter 119, Florida Statutes. Records made or received in connection with official business are generally public. ([Fla. Stat. ch. 119](https://flsenate.gov/Laws/Statutes/2025/Chapter119/All); [UCF General Counsel summary](https://generalcounsel.ucf.edu/document/florida-public-records-law-summary))
- **[Fact]** Fla. Stat. § 668.6076 requires an agency that operates a website and uses email to post a notice that email addresses are public records, along the lines of: "Under Florida law, e-mail addresses are public records. If you do not want your e-mail address released in response to a public records request, do not send electronic mail to this entity. Instead, contact this office by phone or in writing." ([Fla. Stat. § 668.6076](https://www.flsenate.gov/Laws/Statutes/2013/668.6076); [FindLaw copy](https://codes.findlaw.com/fl/title-xxxix-commercial-relations/fl-st-sect-668-6076/)) **[Unverified]**: confirm the current wording with general counsel.

**Requirements [Rec]:**
- Show the § 668.6076 notice next to the email field and in every email footer.
- Collect only what's needed (see 02). Don't collect students' FERPA-protected information. This form is for alumni, business leaders and partners.
- Add a short privacy line on the form: what's collected, why, who sees it, and that it may be a public record.
- Provide a way to **export** all bookings (CSV) so the office can answer records requests and follow retention schedules.
- Don't store anything sensitive that isn't needed: no dates of birth, no ID numbers.

## Failure modes, ranked
1. **An inaccessible form blocks a guest with a disability** (medium × high). Mitigation: QA runs an accessibility check on every screen.
2. **Missing public-records notice** (high if forgotten × medium). Mitigation: it's in the requirements and tests.
3. **Over-collection of personal data** (medium × medium). Mitigation: the field list is locked in `docs/requirements.md`.

## What an agent should do with this
- The UX designer and front-end developer treat WCAG 2.1 AA as a requirement, not a nice-to-have.
- The security reviewer checks that the notice appears on the form and in emails, and that the export exists.
