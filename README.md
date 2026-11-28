# Celestial Architecture

The Art of Conscious Becoming begins with the [permanent V0.6 product specification](Celestial-Architecture-V0.6.md). Follow the [development workflow](AGENTS.md) for every change.

## Run locally

Use Node.js 22 or later. No package installation is required.

```sh
npm run check
npm test
npm run dev
```

Open http://localhost:3000. The entrance offers a local review of birth date, local birth time (or an explicit unknown choice), and birthplace. Birth details live only in the current page and are cleared on reload or close. Visitors can open the illustrative Forge and the Garden without entering details. The Forge requests a single editorial illustration from `GET /api/reading`. The Garden keeps entries in the current browser profile, with editing, deletion and JSON export. Exported files contain the entries in plain text.

## First implementation slice

The server reads the original specification for its interpretation instructions and gate questions. The synthesis orchestrator validates structured themes against a trusted source catalog, excludes facts that depend on unavailable birth time, and accepts a result only after a separate critique returns all six gates. The public route uses the fixed illustration and its editorial review. The test chart is synthetic.

The repository baseline contained the specification and an introductory README. Verified natal calculations, live model generation and critique, account-backed journals, and the previously specified chart, artwork and relationship experiences still need implementation or integration with earlier source. Birthplace is entered as text and awaits geocoding and historical time-zone resolution before chart calculation. The app has no sharing routes or server storage for Garden entries.
