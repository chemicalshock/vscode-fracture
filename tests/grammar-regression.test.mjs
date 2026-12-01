import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const grammarPath = join(__dirname, '..', 'syntaxes', 'fracture.tmLanguage.json');
const grammar = JSON.parse(readFileSync(grammarPath, 'utf8'));
const repo = grammar.repository;

function re(pattern) {
  return new RegExp(pattern);
}

test('function signature forms are matched', () => {
  const rx = re(repo.functionSignature.match);
  assert.match('f::hello {', rx);
  assert.match('f::sum [a, b] {', rx);
  assert.match('f::typed [] -> int {', rx);
});

test('array-first and chain call forms are matched', () => {
  const arrayFirst = re(repo.arrayFirstCall.match);
  const chain = re(repo.chainCall.match);

  assert.match('[1, 2] fn;', arrayFirst);
  assert.match('[x] math::add;', arrayFirst);
  assert.match('[arr] data:size;', arrayFirst);

  assert.match('>> print;', chain);
  assert.match('>> math::add;', chain);
  assert.match('>> data:size;', chain);
});

test('qualified call captures give the namespace and member distinct scopes', () => {
  const cases = [
    [repo.arrayFirstCall, '[1] format::currency;', 2, 6],
    [repo.chainCall, '>> format::currency;', 2, 6],
    [repo.scopedFunction, 'percentage::of [75, 300]', 1, 3],
  ];
  for (const [rule, input, namespace, member] of cases) {
    const match = input.match(re(rule.match));
    const [qualifier, name] = input.includes('format') ? ['format', 'currency'] : ['percentage', 'of'];
    assert.equal(match[namespace], qualifier);
    assert.equal(match[member], name);
    assert.equal(rule.captures[namespace].name, 'entity.name.namespace.fracture');
    assert.match(rule.captures[member].name, /\.function\./);
  }
});

test('keywords, constants, and types include agreed tokens', () => {
  const keywords = re(repo.keywords.match);
  const constants = re(repo.constants.match);
  const types = re(repo.types.match);

  assert.match('const', keywords);
  assert.match('import', keywords);
  assert.match('let', keywords);
  assert.match('break', keywords);
  assert.match('continue', keywords);

  assert.match('yes', constants);
  assert.match('no', constants);
  assert.match('null', constants);

  assert.match('int', types);
  assert.match('string', types);
  assert.match('object', types);
});

test('comment and string rules include configured syntax', () => {
  const commentPatterns = repo.comments.patterns;
  const lineComment = re(commentPatterns[0].match);
  const blockCommentBegin = re(commentPatterns[1].begin);

  assert.match('// comment', lineComment);
  assert.match('/*', blockCommentBegin);

  assert.equal(repo.doubleQuotedString.begin, '"');
  assert.equal(repo.singleQuotedString.begin, "'");
});

test('core operators are covered', () => {
  const operators = re(repo.operators.match);

  assert.match('>>', operators);
  assert.match('..', operators);
  assert.match('==', operators);
  assert.match('!=', operators);
  assert.match('<=', operators);
  assert.match('>=', operators);
  assert.match('&&', operators);
  assert.match('||', operators);
});

test('word operators are matched in percentage and ordinary expressions', () => {
  assert.equal(repo.wordOperators.name, 'keyword.operator.wordlike.fracture');
  const operators = new RegExp(repo.wordOperators.match, 'g');
  assert.deepEqual('subtotal decrease discount increase tax'.match(operators), ['decrease', 'increase']);
  assert.deepEqual('15% of 200'.match(operators), ['of']);
  assert.deepEqual('15% of(200)'.match(operators), ['of']);
  assert.deepEqual('left and right or index mod size in values'.match(operators), ['and', 'or', 'mod', 'in']);

  const operator = re(repo.wordOperators.match);
  assert.doesNotMatch('let increase = 10;', operator);
  assert.doesNotMatch('increase_total', operator);
  assert.doesNotMatch('percentage::of [75, 300]', operator);
  assert.doesNotMatch('record.decrease + 10', operator);
  assert.doesNotMatch('20 % of[0]', operator);
});

test('contextual declarations, references, and benchmarks are matched', () => {
  const [benchmark, reference, type] = repo.contextualKeywords.patterns.map(rule => re(rule.match));
  assert.match('let timing = benchmark ["Checkout", 10] do {', benchmark);
  assert.doesNotMatch('[timing] benchmark::report;', benchmark);
  assert.match('let output = ref print;', reference);
  assert.match('let sine = ref math::sin;', reference);
  assert.doesNotMatch('let ref = 42;', reference);
  assert.match('type Point {', type);
  assert.doesNotMatch('value:type;', type);
});

test('numeric literals cover decimal, exponent, and radix forms', () => {
  const numbers = re(repo.numbers.match);

  assert.match('42', numbers);
  assert.match('-3.14', numbers);
  assert.match('6.02e23', numbers);
  assert.match('0xff', numbers);
  assert.match('0b1010', numbers);
  assert.match('0o755', numbers);
  assert.match('1_000_000', numbers);
});

test('anonymous functions and repeat loops have contextual rules', () => {
  assert.match('callback = f::[] {', re(repo.anonymousFunction.begin));
  assert.match('callback = f::[value] -> int {', re(repo.anonymousFunction.begin));
  assert.doesNotMatch('f::named [] {', re(repo.anonymousFunction.begin));
  const [repeat, until] = repo.repeatUntil.patterns.map(rule => re(rule.match));
  assert.match('repeat {', repeat);
  assert.doesNotMatch('text:repeat', repeat);
  assert.match('} until [done];', until);
  assert.match('until [done];', until);
});

test('string byte escapes, calls, and nested properties are matched', () => {
  const escapes = new RegExp(repo.doubleQuotedString.patterns[0].match, 'g');
  assert.deepEqual('\\0\\xFF\\x0G'.match(escapes), ['\\0', '\\xFF']);
  assert.match('[text] string::from_value,', re(repo.arrayFirstCall.match));
  assert.match('[] coroutine::yield;', re(repo.arrayFirstCall.match));
  assert.equal('outer.inner.count'.match(re(repo.propertyAccess.match))[2], 'inner');
  assert.equal('outer.inner.count'.match(new RegExp(repo.propertyAccess.match, 'g')).length, 2);
  assert.match('outer.inner:resume', re(repo.methodSuffix.match));
  assert.equal('import string;'.match(re(repo.importStatement.match))[2], 'string');
});

test('goto targets and colon-terminated label declarations are matched', () => {
  const label = re(repo.labelDeclaration.match);
  const jump = re(repo.gotoStatement.match);
  assert.deepEqual('  label from_one:'.match(label).slice(1), ['label', 'from_one', ':']);
  assert.deepEqual('  goto from_one;'.match(jump).slice(1), ['goto', 'from_one']);
  assert.doesNotMatch('label from_one;', label);
  assert.doesNotMatch('label from_one::', label);
  assert.doesNotMatch('object:goto target;', jump);
});

test('block is highlighted only in the contextual block do form', () => {
  const rule = repo.contextualKeywords.patterns.find(({ match }) => match.includes('block'));
  const block = re(rule.match);
  assert.match('let result = block do {', block);
  assert.match('ret block\tdo {', block);
  assert.doesNotMatch('let block = 1;', block);
  assert.doesNotMatch('[] block;', block);
  assert.doesNotMatch('thing.block do', block);
  assert.doesNotMatch('thing:block do', block);
  assert.doesNotMatch('&block do', block);
  assert.doesNotMatch('block done', block);
});
