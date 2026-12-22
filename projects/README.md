# Data-driven portfolio projects

Each project's `project.json` is the single source of truth for the homepage card and reusable detail page.

To add a new project:
1. Create `projects/your-project/project.json`. Copy an existing file as the schema.
2. Set the unique lowercase hyphenated `id`, title, description, tags and optional case-study sections. Set `order` to control display order.
3. Add sanitized screenshots to that folder, and reference them using paths starting with `projects/your-project/`.
4. Add the folder ID to `projects/manifest.json`. No HTML or CSS changes are needed. The detail page lives at `projects/?id=your-project`.

Existing project folder URLs redirect to the shared detail page. Site statistics remain in `data/site-data.json`. Empty optional case-study sections are hidden. Employer source code, confidential business data, credentials, internal URLs and unapproved screenshots must not be published. Existing original project repositories remain intact.

## Optional detailed case-study fields

- `metrics`: array of objects with `value` and `label` for established scope metrics.
- `technicalSections`: array of objects with `title` and `bullets` for grouped technical implementation details. When provided, these replace the shorter features section.
- `challenges`: array of engineering challenges.
- `scopeNote`: clarify limitations or development status without implying unverified accomplishments.
- `screenshotNote`: optional description of the screenshot data.

All new details are rendered by the shared case-study template; changes do not require custom HTML.
