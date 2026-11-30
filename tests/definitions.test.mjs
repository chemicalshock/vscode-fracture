import assert from 'node:assert/strict';
import test from 'node:test';
import definitions from '../definitions.cjs';

const { findFunctionDefinition } = definitions;

test('navigates from array-first calls, chain targets, and function references', () => {
  const source = [
    '#!/usr/bin/env fracture',
    '/* f::total [] {} */',
    'let message = "f::total [] {}";',
    'let due = [subtotal, discount, tax] total;',
    'let callback = ref total;',
    'let next_due = [subtotal, discount, tax]',
    '    total;',
    'let result = [subtotal] calculate >> total;',
    'f:: total [subtotal, discount, tax] -> float {',
    '    ret subtotal decrease discount increase tax;',
    '}',
  ].join('\n');
  const start = source.indexOf('total [subtotal');
  const expected = { start, end: start + 'total'.length };

  for (const usage of ['] total;', 'ref total;', '>> total;', ']\n    total;']) {
    const offset = source.indexOf(usage) + usage.indexOf('total');
    assert.deepEqual(findFunctionDefinition(source, offset), expected);
  }
});

test('ignores comments, strings, methods, qualified calls, and non-call identifiers', () => {
  const source = [
    'f::total {}',
    '// [] total;',
    '/* [] total; */',
    '["[] total;"] print;',
    '[] checkout::total;',
    '[] receipt:total;',
    'let value = total;',
    '[] missing;',
  ].join('\n');

  for (const usage of ['// [] total', '/* [] total', '"[] total', 'checkout::total', 'receipt:total', '= total', 'missing']) {
    const offset = source.indexOf(usage) + (usage.endsWith('total') ? usage.indexOf('total') : 0);
    assert.equal(findFunctionDefinition(source, offset), undefined);
  }
});
