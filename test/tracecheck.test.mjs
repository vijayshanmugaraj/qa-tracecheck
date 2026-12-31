import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, markdown } from '../src/tracecheck.mjs';
const req = (id,title=id)=>({id,title});
const tc = (id,status,requirements)=>({id,title:id,status,requirements});

test('maps one test to multiple requirements and surfaces uncovered', () => {
  const result=analyze({requirements:[req('A'),req('B'),req('C')],tests:[tc('T1','pass',['A','B'])]});
  assert.equal(result.summary.coveragePercent,66.67);
  assert.deepEqual(result.requirements.map(r=>r.status),['pass','pass','uncovered']);
});
test('failure wins over pass and blocked', () => {
  const r=analyze({requirements:[req('A')],tests:[tc('T1','pass',['A']),tc('T2','blocked',['A']),tc('T3','fail',['A'])]});
  assert.equal(r.requirements[0].status,'fail');
});
test('blocked and not-run are not passing', () => {
  const r=analyze({requirements:[req('A'),req('B')],tests:[tc('T1','blocked',['A']),tc('T2','not-run',['B'])]});
  assert.deepEqual(r.summary.blockers,['A','B']);
});
test('flags unlinked tests',()=>assert.deepEqual(analyze({requirements:[],tests:[tc('T','pass',[])]}).summary.unlinkedTests,['T']));
test('rejects unknown requirement',()=>assert.throws(()=>analyze({requirements:[req('A')],tests:[tc('T','pass',['X'])]}),/Unknown requirement/));
test('rejects duplicate IDs',()=>assert.throws(()=>analyze({requirements:[req('A'),req('A')],tests:[]}),/Duplicate requirement/));
test('rejects duplicate links',()=>assert.throws(()=>analyze({requirements:[req('A')],tests:[tc('T','pass',['A','A'])]}),/Duplicate reference/));
test('rejects invalid status',()=>assert.throws(()=>analyze({requirements:[],tests:[tc('T','ok',[])]}),/Invalid status/));
test('reports empty scope as N/A',()=>assert.equal(analyze({requirements:[],tests:[]}).summary.coveragePercent,null));
test('escapes markdown table delimiter',()=>assert.match(markdown(analyze({requirements:[req('A','a|b')],tests:[]})),/a\\\|b/));
