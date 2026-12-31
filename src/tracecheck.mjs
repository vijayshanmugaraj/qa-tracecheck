const statuses = new Set(['pass', 'fail', 'blocked', 'not-run']);
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const nonempty = v => typeof v === 'string' && v.trim() !== '';
function indexed(items, label) {
  assert(Array.isArray(items), label + ' must be an array');
  const map = new Map();
  for (const item of items) {
    assert(item && nonempty(item.id) && nonempty(item.title), label + ' entries need nonempty id and title');
    assert(!map.has(item.id), 'Duplicate ' + label + ' ID: ' + item.id);
    map.set(item.id, item);
  }
  return map;
}
export function analyze(project) {
  assert(project && typeof project === 'object', 'Project must be an object');
  const requirements = indexed(project.requirements, 'requirement');
  const tests = indexed(project.tests, 'test');
  const links = new Map([...requirements.keys()].map(id => [id, []]));
  const unlinked = [], counts = { pass: 0, fail: 0, blocked: 0, 'not-run': 0 };
  for (const t of tests.values()) {
    assert(statuses.has(t.status), 'Invalid status for ' + t.id);
    assert(Array.isArray(t.requirements) && t.requirements.every(nonempty), 'Invalid requirement references for ' + t.id);
    assert(new Set(t.requirements).size === t.requirements.length, 'Duplicate reference in ' + t.id);
    counts[t.status]++;
    if (!t.requirements.length) unlinked.push(t.id);
    for (const id of t.requirements) {
      assert(requirements.has(id), 'Unknown requirement ' + id + ' referenced by ' + t.id);
      links.get(id).push({ id: t.id, status: t.status });
    }
  }
  const rows = [...requirements.values()].map(r => {
    const related = links.get(r.id);
    const status = !related.length ? 'uncovered' : related.some(t => t.status === 'fail') ? 'fail' : related.some(t => t.status === 'blocked') ? 'blocked' : related.some(t => t.status === 'not-run') ? 'not-run' : 'pass';
    return { id: r.id, title: r.title, status, tests: related };
  });
  const covered = rows.filter(r => r.tests.length).length;
  const passed = rows.filter(r => r.status === 'pass').length;
  const blockers = rows.filter(r => r.status !== 'pass').map(r => r.id);
  return { requirements: rows, summary: { total: rows.length, covered, passed, coveragePercent: rows.length ? Math.round(10000 * covered / rows.length) / 100 : null, testCounts: counts, unlinkedTests: unlinked, blockers } };
}
const cell = value => String(value).replaceAll('|', '\\|').replace(/[\r\n]+/g, ' ');
export function markdown(report) {
  const s = report.summary;
  const rows = report.requirements.map(r => [r.id, r.title, r.status, r.tests.map(t => t.id + ' (' + t.status + ')').join(', ') || '—'].map(cell).join(' | '));
  return [
    '# QA traceability report', '', 'Requirements: ' + s.total, 'Covered: ' + s.covered + ' (' + (s.coveragePercent === null ? 'N/A' : s.coveragePercent + '%') + ')', 'Passing requirements: ' + s.passed,
    'Tests: ' + Object.entries(s.testCounts).map(([k,v]) => k + '=' + v).join(', '), 'Unlinked tests: ' + (s.unlinkedTests.join(', ') || 'None'), '',
    '| Requirement | Title | Status | Tests |', '|---|---|---|---|', ...rows.map(r => '| ' + r + ' |'), '',
    'This report summarizes supplied evidence; it does not certify regulatory compliance.', ''
  ].join('\n');
}
