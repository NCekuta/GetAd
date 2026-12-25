import frontend from '../../frontend/eslint.config.js';
import backend from '../../backend/eslint.config.js';

const guards = new Map([
  ['backend/tests/questSearch.integration.test.js', 'it'],
  ['backend/tests/submissionFeedback.integration.test.js', 'describe'],
]);

const property = node => node.computed ? node.property.value : node.property.name;

function allowedGuard(filename, node, target) {
  const condition = node.arguments[0];
  return node.callee.object === target && node.arguments.length === 1 &&
    condition.operator === '!' && condition.argument.name === 'databaseUrl' &&
    [...guards].some(([path, api]) => filename.replaceAll('\\', '/').endsWith('/' + path) && api === target.name);
}

const shortcuts = {
  create(context) {
    const report = (node, message) => context.report({ node, message });
    return {
      CatchClause(node) {
        if (!node.body.body.length) report(node, 'Prazen catch.');
      },
      'FunctionDeclaration, VariableDeclarator > :matches(ArrowFunctionExpression, FunctionExpression)'(node) {
        if (node.body.type === 'BlockStatement' && !node.body.body.length) {
          report(node, 'Prazna implementacija funkcije.');
        }
      },
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (/\bTODO\s*:?\s*implement/i.test(comment.value)) {
            report(comment, 'Nedokončana implementacija.');
          }
        }
      },
      ThrowStatement(node) {
        const error = node.argument;
        const msg = error.arguments?.[0];
        if (error.callee?.name === 'Error' &&
          /^(todo\b|not implemented\b|ni implementirano\b)/i.test(msg?.value ?? msg?.quasis?.[0].value.raw)) {
          report(node, 'Nedokončana implementacija.');
        }
      },
      CallExpression(node) {
        let target = node.callee;
        if (/^(xit|xtest|xdescribe|fit|fdescribe)$/.test(target.name)) {
          report(node, 'Preskočen ali osredotočen test.');
        }
        const method = target.type === 'MemberExpression' && property(target);
        if (!['skip', 'only', 'todo', 'skipIf', 'runIf', 'fixme'].includes(method)) return;
        while (target.type === 'MemberExpression') target = target.object;
        if (!['test', 'it', 'describe', 'suite'].includes(target.name)) return;
        if (method === 'skipIf' && allowedGuard(context.filename, node, target)) return;
        report(node, 'Nedovoljen testni klic: ' + method);
      },
    };
  },
};

const extensions = '**/*.{js,jsx,mjs,cjs}';
function scope(config, folder) {
  return config.filter(entry => entry.rules || entry.languageOptions).map(entry => ({
    ...entry, files: [folder + '/' + extensions],
  }));
}

export default [
  ...scope(frontend, 'frontend'),
  ...scope(backend, 'backend'),
  ...scope(backend, 'e2e'),
  {
    files: ['e2e/fixtures/test.js'],
    rules: { 'no-empty-pattern': ['error', { allowObjectPatternsAsParameters: true }] },
  },
  {
    files: ['{frontend,backend,e2e}/' + extensions],
    plugins: { getad: { rules: { shortcuts } } },
    rules: {
      'getad/shortcuts': 'error',
      'no-warning-comments': ['warn', { terms: ['todo', 'fixme'], location: 'anywhere' }],
      'no-empty': ['error', { allowEmptyCatch: false }],
      'no-unused-vars': ['error', { vars: 'all' }],
      'no-unreachable': 'error',
      'no-unreachable-loop': 'error',
      'no-unsafe-finally': 'error',
      'no-useless-catch': 'error',
      'no-throw-literal': 'error',
      'prefer-promise-reject-errors': 'error',
      'no-async-promise-executor': 'error',
      'no-promise-executor-return': 'error',
      complexity: ['error', 15],
      'max-depth': ['warn', 4],
    },
  },
];
