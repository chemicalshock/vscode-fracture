'use strict';

const vscode = require('vscode');
const { findFunctionDefinition } = require('./definitions.cjs');

function activate(context) {
  context.subscriptions.push(vscode.languages.registerDefinitionProvider('fracture', {
    provideDefinition(document, position, cancellation) {
      if (cancellation.isCancellationRequested) {
        return undefined;
      }

      const definition = findFunctionDefinition(document.getText(), document.offsetAt(position));
      if (definition) {
        const range = new vscode.Range(document.positionAt(definition.start), document.positionAt(definition.end));
        return new vscode.Location(document.uri, range);
      }
      return undefined;
    },
  }));
}

module.exports = { activate };
