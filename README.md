# QA Tracecheck

A small, dependency-free Node.js command-line utility for linking software requirements to test cases, identifying coverage gaps and failures, and producing a Markdown or JSON evidence report. It is designed for QA engineers who need a portable traceability report without a commercial test-management subscription.

## Quick start

Requires Node.js 20 or later. No dependencies need to be installed.

```sh
node src/cli.mjs examples/project.json
node src/cli.mjs examples/project.json --json
node src/cli.mjs examples/project.json --strict
npm test
```

The sample uses fictional task-management requirements. It intentionally includes a failed test and an uncovered requirement, so strict mode exits 1. Successful evidence exits 0; invalid input exits 2.

## Input

Supply a JSON object with `requirements` (unique `id` and `title`) and `tests` (unique `id`, `title`, `status`, and `requirements` array of requirement IDs). Supported test statuses: `pass`, `fail`, `blocked`, `not-run`.

A requirement passes only when at least one test is linked and every linked test passes. Failure takes precedence over blocked and not-run. Coverage indicates links, not pass rate. A missing link yields uncovered; an empty requirements list yields N/A. Duplicate IDs, unknown links and invalid statuses are rejected.

## Use in CI

Run tests, then run strict mode on your project's evidence file. Markdown can be attached to a release review and JSON can be parsed in another tool. Avoid placing credentials, personal data, medical records, proprietary code, or internal test evidence in public repositories. This utility is not a regulatory compliance or patient-safety certification tool.

## Contributing

Issues, reproducible bug reports, documentation improvements, and test cases using synthetic data are welcome. Run `npm test` before sending a pull request. Keep changes small and document changes in report behavior.

## Roadmap

- Import simple CSV exports from test-management tools.
- Add JSON Schema validation for input files.
- Support optional requirements risk labels and filtered reports.

## License

MIT. See LICENSE.
