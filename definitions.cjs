'use strict';

const identifier = /^[A-Za-z_][A-Za-z0-9_]*$/;
const tokenPattern = /^(?:#!)[^\r\n]*|\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[\s\S]|[^"\\])*(?:"|$)|[A-Za-z_][A-Za-z0-9_]*|::|>>|->|[^\s]/g;

function findFunctionDefinition(source, offset) {
  const tokens = Array.from(source.matchAll(tokenPattern), match => ({
    text: match[0],
    start: match.index,
    end: match.index + match[0].length,
  })).filter(token => !/^(?:#!|\/\/|\/\*)/.test(token.text));

  const index = tokens.findIndex(token => token.start <= offset && offset < token.end);
  const token = tokens[index];
  if (!token || !identifier.test(token.text)) {
    return undefined;
  }

  const previous = tokens[index - 1];
  const next = tokens[index + 1];
  if (!previous || ![']', '>>', 'ref'].includes(previous.text) ||
      [':', '::', '.'].includes(next?.text)) {
    return undefined;
  }

  // The parser requires a reference name on the same line as `ref`.
  if (previous.text === 'ref' && /[\r\n]/.test(source.slice(previous.end, token.start))) {
    return undefined;
  }

  for (let position = 0; position + 3 < tokens.length; position++) {
    const [prefix, separator, name, signature] = tokens.slice(position, position + 4);
    if (prefix.text === 'f' && separator.text === '::' && prefix.end === separator.start &&
        name.text === token.text && ['[', '{', '->'].includes(signature.text)) {
      return { start: name.start, end: name.end };
    }
  }

  return undefined;
}

module.exports = { findFunctionDefinition };
