import type { CodingLanguage, CodingTestCase } from '../types';

export interface TestCaseResult {
  index: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  isHidden?: boolean;
  error?: string;
}

export interface ExecutionResult {
  status: 'Accepted' | 'Incorrect' | 'Error';
  passedCount: number;
  totalCount: number;
  executionMs: number;
  results: TestCaseResult[];
  errorMessage?: string;
}

export function prepareSandboxedJs(language: CodingLanguage, code: string): string {
  if (language === 'JavaScript') return code;
  if (language === 'Python') return transpilePythonToJs(code);
  if (language === 'C' || language === 'C++') return transpileCppToJs(code);
  if (language === 'Java') return transpileJavaToJs(code);
  return code;
}

function transpilePythonToJs(src: string): string {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [
    'const __lines = __STDIN__.trim() === "" ? [] : __STDIN__.replace(/\\r\\n/g, "\\n").split("\\n");',
    'let __lineIdx = 0;',
    'function input() { return __lineIdx < __lines.length ? __lines[__lineIdx++] : ""; }',
    'function len(x) { return x.length !== undefined ? x.length : Object.keys(x).length; }',
    'function range(a, b, s = 1) { const r = []; if (b === undefined) { b = a; a = 0; } for (let i = a; s > 0 ? i < b : i > b; i += s) r.push(i); return r; }',
    'function sum(arr) { return arr.reduce((a, b) => a + b, 0); }',
    'function sorted(x) { if (typeof x === "string") return x.split("").sort().join(""); return [...x].sort((a,b) => a - b); }',
    'function enumerate(arr) { return arr.map((v, i) => [i, v]); }',
    'function map(fn, arr) { return arr.map((v) => fn(v)); }',
    'function list(x) { return Array.from(x); }',
    'function int(x) { return parseInt(x, 10); }',
    'function float(x) { return parseFloat(x); }',
    'function str(x) { return String(x); }',
    'function abs(x) { return Math.abs(x); }',
    'function min(...args) { return args.length === 1 && Array.isArray(args[0]) ? Math.min(...args[0]) : Math.min(...args); }',
    'function max(...args) { return args.length === 1 && Array.isArray(args[0]) ? Math.max(...args[0]) : Math.max(...args); }',
    'function print(...args) { console.log(args.join(" ")); }',
  ];

  const indentStack: number[] = [0];
  const declaredVars = new Set<string>();

  const transformExpr = (expr: string): string => {
    let e = expr.trim();
    // f-strings
    e = e.replace(/f(["'])(.*?)\1/g, (_m, _q, inner) => {
      const converted = inner.replace(/\{([^}]+)\}/g, (_fm: string, inside: string) => {
        const fmtMatch = inside.match(/^(.*):\.(\d+)f$/);
        if (fmtMatch) {
          return `\${Number(${transformExpr(fmtMatch[1])}).toFixed(${fmtMatch[2]})}`;
        }
        return `\${${transformExpr(inside)}}`;
      });
      return '`' + converted + '`';
    });
    // Generator inside sum(...) and list comprehensions MUST run BEFORE `x in y` membership transform
    e = e.replace(/sum\((.+?)\s+for\s+(\w+)\s+in\s+([^\s]+(?:\([^)]*\))?)\s+if\s+(.+)\)/g, 'sum(($3).filter(($2) => $4).map(($2) => $1))');
    e = e.replace(/sum\((.+?)\s+for\s+(\w+)\s+in\s+(.+)\)/g, 'sum(($3).map(($2) => $1))');
    e = e.replace(/\[\[([^\]]+)\]\s*\*\s*(\([^)]+\)|[^\s]+)\s+for\s+(\w+)\s+in\s+([^\]]+)\]/g, '($4).map(($3) => Array($2).fill($1))');
    e = e.replace(/\[([^\]]+?)\s+for\s+(\w+)\s+in\s+([^\]]+?)\s+if\s+([^\]]+?)\]/g, '($3).filter(($2) => $4).map(($2) => $1)');
    e = e.replace(/\[([^\]]+?)\s+for\s+(\w+)\s+in\s+([^\]]+?)\]/g, '($3).map(($2) => $1)');
    e = e.replace(/\[([^\]]+)\]\s*\*\s*(\([^)]+\)|\w+)/g, 'Array($2).fill($1)');

    e = e.replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null');
    e = e.replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\s+(\w+)/g, '(Array.isArray($1) ? $1.length === 0 : !$1)');
    e = e.replace(/(\([^)]+\)|\w+)\s*\/\/\s*(\([^)]+\)|\w+)/g, 'Math.trunc(($1) / ($2))');
    e = e.replace(/(\w+)\s*\*\*\s*(\w+)/g, 'Math.pow($1, $2)');
    e = e.replace(/\.strip\(\)/g, '.trim()');
    e = e.replace(/\.split\(\)/g, '.trim().split(/\\s+/)');
    e = e.replace(/\.append\(/g, '.push(');
    e = e.replace(/(\w+)\s+in\s+(['"][^'"]+['"])/g, '$2.includes($1)');
    e = e.replace(/(\w+)\s+in\s+(\w+)/g, '($2 instanceof Set ? $2.has($1) : Array.isArray($2) ? $2.includes($1) : Object.prototype.hasOwnProperty.call($2, $1))');
    e = e.replace(/(\w+)\.get\(([^)]+)\)/g, '$1[$2]');
    e = e.replace(/(\w+)\[(\d+):\]/g, '$1.slice($2)');
    e = e.replace(/(\w+)\[-1\]/g, '$1[$1.length - 1]');
    e = e.replace(/(".*?"|'.*?')\.join\(([^)]+)\)/g, '($2).join($1)');
    e = e.replace(/^(.+?)\s+if\s+(.+?)\s+else\s+(.+)$/g, '($2 ? $1 : $3)');
    return e;
  };

  for (const rawLine of lines) {
    const clean = rawLine.replace(/#.*$/, '');
    if (!clean.trim()) continue;
    const indent = clean.search(/\S/);
    const line = clean.trim();

    while (indent < indentStack[indentStack.length - 1]) {
      indentStack.pop();
      out.push(' '.repeat(indentStack[indentStack.length - 1]) + '}');
    }

    if (line.startsWith('def ')) {
      const m = line.match(/^def\s+(\w+)\(([^)]*)\):$/);
      if (m) {
        m[2].split(',').map((p) => p.trim()).filter(Boolean).forEach((p) => declaredVars.add(p));
        out.push(`function ${m[1]}(${m[2]}) {`);
        indentStack.push(indent + 2);
      }
      continue;
    }

    if (line.startsWith('if ') && line.endsWith(':')) {
      const cond = transformExpr(line.slice(3, -1));
      out.push(`if (${cond}) {`);
      indentStack.push(indent + 2);
      continue;
    }

    if (line.startsWith('elif ') && line.endsWith(':')) {
      const cond = transformExpr(line.slice(5, -1));
      out.push(`else if (${cond}) {`);
      indentStack.push(indent + 2);
      continue;
    }

    if (line === 'else:') {
      out.push('else {');
      indentStack.push(indent + 2);
      continue;
    }

    if (line.startsWith('while ') && line.endsWith(':')) {
      const cond = transformExpr(line.slice(6, -1));
      out.push(`while (${cond}) {`);
      indentStack.push(indent + 2);
      continue;
    }

    if (line.startsWith('for ') && line.endsWith(':')) {
      const mTuple = line.match(/^for\s+(\w+)\s*,\s*(\w+)\s+in\s+(.+):$/);
      const mSingle = line.match(/^for\s+(\w+)\s+in\s+(.+):$/);
      if (mTuple) {
        out.push(`for (const [${mTuple[1]}, ${mTuple[2]}] of ${transformExpr(mTuple[3])}) {`);
        indentStack.push(indent + 2);
      } else if (mSingle) {
        out.push(`for (const ${mSingle[1]} of ${transformExpr(mSingle[2])}) {`);
        indentStack.push(indent + 2);
      }
      continue;
    }

    if (line.startsWith('print(') && line.endsWith(')')) {
      const inner = line.slice(6, -1);
      out.push(`print(${transformExpr(inner)});`);
      continue;
    }

    if (line.startsWith('return ')) {
      out.push(`return ${transformExpr(line.slice(7))};`);
      continue;
    }

    if (line === 'break' || line === 'continue') {
      out.push(`${line};`);
      continue;
    }

    // Tuple swap (only when RHS is not a function call like map(int, ...))
    const swapMatch = line.match(/^([^=]+),\s*([^=]+)\s*=\s*([^=(]+),\s*([^=]+)$/);
    if (swapMatch && !line.includes('==') && !line.includes('map(')) {
      const lhs1 = swapMatch[1].trim();
      const lhs2 = swapMatch[2].trim();
      const rhs1 = transformExpr(swapMatch[3].trim());
      const rhs2 = transformExpr(swapMatch[4].trim());
      if (/^\w+$/.test(lhs1) && /^\w+$/.test(lhs2) && !declaredVars.has(lhs1)) {
        declaredVars.add(lhs1);
        declaredVars.add(lhs2);
        out.push(`let [${lhs1}, ${lhs2}] = [${rhs1}, ${rhs2}];`);
      } else {
        out.push(`[${lhs1}, ${lhs2}] = [${rhs1}, ${rhs2}];`);
      }
      continue;
    }

    // Multi-var unpack: either `a, b = map(...)` OR `m, n = len(a), len(b)`
    const unpackMatch = line.match(/^(\w+(?:\s*,\s*\w+)+)\s*=\s*(.+)$/);
    if (unpackMatch && !line.includes('==')) {
      const vars = unpackMatch[1].split(',').map((v) => v.trim());
      vars.forEach((v) => declaredVars.add(v));
      const rawRhs = unpackMatch[2].trim();
      const exprRhs = transformExpr(rawRhs);
      // If RHS is comma-separated values (not starting with map( or list(), e.g. len(a), len(b)), wrap in array brackets
      const isTupleRhs = !rawRhs.startsWith('map(') && !rawRhs.startsWith('list(') && rawRhs.includes(',');
      out.push(`let [${vars.join(', ')}] = ${isTupleRhs ? `[${exprRhs}]` : exprRhs};`);
      continue;
    }

    // Chained assignment
    const chainMatch = line.match(/^(\w+)\s*=\s*(\w+)\s*=\s*(.+)$/);
    if (chainMatch) {
      const v1 = chainMatch[1], v2 = chainMatch[2];
      declaredVars.add(v1);
      declaredVars.add(v2);
      out.push(`let ${v2} = ${transformExpr(chainMatch[3])}; let ${v1} = ${v2};`);
      continue;
    }

    // Single assignment
    const assignMatch = line.match(/^(\w+)\s*=\s*(.+)$/);
    if (assignMatch && !line.includes('==')) {
      const v = assignMatch[1];
      const rhs = transformExpr(assignMatch[2]);
      if (!declaredVars.has(v)) {
        declaredVars.add(v);
        out.push(`let ${v} = ${rhs};`);
      } else {
        out.push(`${v} = ${rhs};`);
      }
      continue;
    }

    const floorDivAssign = line.match(/^(\w+)\s*\/\/=\s*(.+)$/);
    if (floorDivAssign) {
      out.push(`${floorDivAssign[1]} = Math.trunc(${floorDivAssign[1]} / (${transformExpr(floorDivAssign[2])}));`);
      continue;
    }

    out.push(`${transformExpr(line)};`);
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    out.push('}');
  }

  return out.join('\n');
}

function transpileCppToJs(src: string): string {
  let code = src
    .replace(/#include\s*<[^>]+>/g, '')
    .replace(/using\s+namespace\s+std\s*;/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');

  const preamble = `
const __tokens = __STDIN__.trim() === "" ? [] : __STDIN__.trim().split(/\\s+/);
let __tokIdx = 0;
function __nextToken() { return __tokIdx < __tokens.length ? __tokens[__tokIdx++] : null; }
function __nextNum() { const t = __nextToken(); return t === null ? null : Number(t); }
let __outBuf = "";
function __flushOut() { if (__outBuf.length > 0) { console.log(__outBuf.replace(/\\n$/, "")); __outBuf = ""; } }
function min(a, b) { return Math.min(a, b); }
function max(a, b) { return Math.max(a, b); }
function min3(a, b, c) { return Math.min(a, b, c); }
function abs(x) { return Math.abs(x); }
function strlen(s) { return typeof s === "string" ? s.length : 0; }
class __Stack { constructor() { this.d = []; } push(x) { this.d.push(x); } pop() { return this.d.pop(); } top() { return this.d[this.d.length - 1]; } empty() { return this.d.length === 0; } get length() { return this.d.length; } }
function __make2d(r, c, v = 0) { return Array.from({ length: r }, () => Array(c).fill(v)); }
`;

  // 1. Handle C pointer swap & two-pointer idiom if present
  code = code
    .replace(/void\s+swap\s*\(\s*int\s*\*a\s*,\s*int\s*\*b\s*\)\s*\{[^}]*\}/g, '')
    .replace(/int\s*\*l\s*=\s*arr\s*,\s*\*r\s*=\s*arr\s*\+\s*n\s*-\s*1\s*;/g, 'let l = 0, r = n - 1;')
    .replace(/swap\s*\(\s*l\s*,\s*r\s*\)\s*;/g, '{ let __t = arr[l]; arr[l] = arr[r]; arr[r] = __t; }')
    .replace(/swap\s*\(\s*\*l\s*,\s*\*r\s*\)\s*;/g, '{ let __t = arr[l]; arr[l] = arr[r]; arr[r] = __t; }');

  // 2. Rename main and strip function return types + parameter types BEFORE variable `let` conversion
  code = code
    .replace(/\bmain\s*\([^)]*\)/g, '__main()')
    .replace(/\b(?:static\s+)?(?:unsigned\s+)?(?:long\s+long|int|double|float|char|bool|void)\s+(\w+)\s*\(([^)]*)\)/g, (_m, fnName: string, params: string) => {
      const cleanParams = params
        .split(',')
        .map((p) => p.trim().replace(/^(?:unsigned\s+)?(?:long\s+long|int|double|float|char|bool)\s+\*?/, ''))
        .filter(Boolean)
        .join(', ');
      return `function ${fnName}(${cleanParams})`;
    });

  // 3. Containers & arrays
  code = code
    .replace(/\bvector\s*<\s*vector\s*<[^>]+>\s*>\s+(\w+)\s*\(([^,]+),\s*vector<[^>]+>\(([^,]+),\s*([^)]+)\)\s*\)\s*;/g, 'let $1 = __make2d($2, $3, $4);')
    .replace(/\bvector\s*<[^>]+>\s+(\w+)\s*\(([^,)]+),\s*([^)]+)\)\s*;/g, 'let $1 = Array($2).fill($3);')
    .replace(/\bvector\s*<[^>]+>\s+(\w+)\s*\(([^)]+)\)\s*;/g, 'let $1 = Array($2).fill(0);')
    .replace(/\bunordered_map\s*<[^>]+>\s+(\w+)\s*;/g, 'let $1 = {};')
    .replace(/\bstack\s*<[^>]+>\s+(\w+)\s*;/g, 'let $1 = new __Stack();')
    .replace(/\bstring\s+(\w+)\s*,\s*(\w+)\s*;/g, 'let $1 = "", $2 = "";')
    .replace(/\bstring\s+(\w+)\s*;/g, 'let $1 = "";')
    .replace(/\bchar\s+(\w+)\[\d+\]\s*,\s*(\w+)\[\d+\]\s*;/g, 'let $1 = [], $2 = [];')
    .replace(/\bchar\s+(\w+)\[\d+\]\s*;/g, 'let $1 = "";')
    .replace(/\b(?:int|long\s+long|double|float|char|bool)\s+(\w+)\[(\d+)\]\s*=\s*\{0\}\s*;/g, 'let $1 = Array($2).fill(0);')
    .replace(/\b(?:int|long\s+long|double|float|char|bool)\s+(\w+)\[\d+\]\[\d+\]\s*;/g, 'let $1 = __make2d(505, 505, 0);')
    .replace(/\b(?:int|long\s+long|double|float|char|bool)\s+(\w+)\[\d+\]\s*,\s*(\w+)\[\d+\]\s*;/g, 'let $1 = [], $2 = [];')
    .replace(/\b(?:int|long\s+long|double|float|char|bool)\s+(\w+)\s*,\s*(\w+)\[\d+\]\s*;/g, 'let $1, $2 = [];')
    .replace(/\b(?:int|long\s+long|double|float|char|bool)\s+(\w+)\[\d+\]\s*;/g, 'let $1 = [];')
    .replace(/\(\s*(?:long\s+long|int|double|float)\s*\)/g, '')
    .replace(/\b(?:unsigned\s+)?(?:long\s+long|int|double|float|char|bool)\s+/g, 'let ');

  // 4. Idioms: range-for, sort, map, cin/scanf, cout/printf
  code = code
    .replace(/for\s*\(\s*let\s+(\w+)\s*:\s*(\w+)\s*\)/g, 'for (const $1 of $2)')
    .replace(/sort\((\w+)\.begin\(\),\s*\1\.end\(\)\)\s*;/g, '$1 = Array.isArray($1) ? $1.sort((a,b)=>a-b) : $1.split("").sort().join("");')
    .replace(/(\w+)\.count\(([^)]+)\)/g, '($1[$2] !== undefined)')
    .replace(/\.size\(\)/g, '.length')
    .replace(/\.length\(\)/g, '.length')
    .replace(/min\(\{([^}]+)\}\)/g, 'Math.min($1)')
    .replace(/([a-zA-Z0-9_]+(?:\[[a-zA-Z0-9_+\-]+\])?)\s*-\s*'a'/g, '($1.charCodeAt(0) - 97)')
    .replace(/while\s*\(\s*cin\s*>>\s*(\w+)\s*\)/g, 'while (($1 = __nextNum()) !== null)')
    .replace(/cin\s*((?:>>\s*[a-zA-Z0-9_]+(?:\[[^\]]+\])?\s*)+);/g, (_m, chain: string) => {
      const vars = chain.split('>>').map((v) => v.trim()).filter(Boolean);
      const stmts = vars.map((v) =>
        v.includes('[')
          ? `${v} = __nextNum();`
          : `${v} = (typeof ${v} === "string" ? __nextToken() : __nextNum());`
      );
      return stmts.length > 1 ? `{ ${stmts.join(' ')} }` : stmts.join(' ');
    })
    .replace(/while\s*\(\s*scanf\s*\([^,]+,\s*&(\w+)\s*\)\s*==\s*1\s*\)/g, 'while (($1 = __nextNum()) !== null)')
    .replace(/scanf\s*\(\s*"([^"]+)"\s*,\s*([^)]+)\)\s*;/g, (_m, fmt: string, args: string) => {
      const varList = args.split(',').map((a) => a.trim().replace(/^&/, ''));
      const specs = fmt.match(/%[a-zA-Z]+/g) || [];
      const stmts = varList.map((v, i) =>
        specs[i] && specs[i].includes('s') ? `${v} = __nextToken() || "";` : `${v} = __nextNum();`
      );
      return stmts.length > 1 ? `{ ${stmts.join(' ')} }` : stmts.join(' ');
    })
    .replace(/cout\s*((?:<<\s*[^;]+)+);/g, (_m, chain: string) => {
      const parts = chain
        .split('<<')
        .map((p) => p.trim())
        .filter((p) => p && p !== 'fixed' && !p.startsWith('setprecision'));
      const hasFixed2 = chain.includes('setprecision(2)');
      const formatted = parts.map((p) => {
        if (p === 'endl') return '"\\n"';
        if (hasFixed2 && !p.startsWith('"')) return `Number(${p}).toFixed(2)`;
        return p;
      });
      return `__outBuf += ${formatted.join(' + ')};`;
    })
    .replace(/printf\s*\(\s*"([^"]*)"(?:\s*,\s*([^;]+))?\)\s*;/g, (_m, fmt: string, argsStr?: string) => {
      const args: string[] = [];
      if (argsStr) {
        let cur = '', depth = 0;
        for (let i = 0; i < argsStr.length; i++) {
          const ch = argsStr[i];
          if (ch === '(') depth++;
          else if (ch === ')') depth--;
          if (ch === ',' && depth === 0) { args.push(cur.trim()); cur = ''; }
          else cur += ch;
        }
        if (cur.trim()) args.push(cur.trim());
      }
      let idx = 0;
      const pieces: string[] = [];
      const regex = /%(?:\.\d+)?[a-zA-Z]+|\\n|[^%\\]+|./g;
      const matches = fmt.match(regex) || [];
      for (const tok of matches) {
        if (tok === '\\n') {
          pieces.push('"\\n"');
        } else if (tok.startsWith('%')) {
          const arg = args[idx++] ?? '""';
          const decMatch = tok.match(/%\.(\d+)f/);
          if (decMatch) {
            pieces.push(`Number(${arg}).toFixed(${decMatch[1]})`);
          } else {
            pieces.push(`String(${arg})`);
          }
        } else {
          pieces.push(JSON.stringify(tok));
        }
      }
      return `__outBuf += ${pieces.length ? pieces.join(' + ') : '""'};`;
    })
    .replace(/for\s*\(\s*let\s+(\w+)\s*=\s*0\s*;\s*(\w+)\[(\w+)\]\s*;\s*\3\+\+\s*\)/g, 'for (let $1 = 0; $1 < $2.length; $1++)');

  code = code.replace(/(\w+)\s*\/=\s*10\s*;/g, '$1 = Math.trunc($1 / 10);');
  code = code.replace(/(\w+)\s*\/=\s*2\s*;/g, '$1 = Math.trunc($1 / 2);');

  return `${preamble}\n${code}\n__main();\n__flushOut();`;
}

function transpileJavaToJs(src: string): string {
  let code = src
    .replace(/import\s+[^;]+;/g, '')
    .replace(/public\s+class\s+\w+\s*\{/, '')
    .replace(/\}\s*$/, '');

  const preamble = `
const __tokens = __STDIN__.trim() === "" ? [] : __STDIN__.trim().split(/\\s+/);
let __tokIdx = 0;
function __nextToken() { return __tokIdx < __tokens.length ? __tokens[__tokIdx++] : null; }
function __nextNum() { const t = __nextToken(); return t === null ? null : Number(t); }
class Scanner {
  nextDouble() { return __nextNum(); }
  nextLong() { return __nextNum(); }
  nextInt() { return __nextNum(); }
  next() { return __nextToken() || ""; }
  hasNextInt() { return __tokIdx < __tokens.length; }
}
class StringBuilder {
  constructor() { this.s = ""; }
  append(x) { this.s += String(x); return this; }
  toString() { return this.s; }
}
const Arrays = {
  sort(a) { if (Array.isArray(a)) a.sort((x, y) => (typeof x === 'number' && typeof y === 'number') ? x - y : String(x).localeCompare(String(y))); },
  equals(a, b) { return JSON.stringify(a) === JSON.stringify(b); },
  fill(a, v) { a.fill(v); }
};
`;

  // 1. Strip methods & parameters FIRST
  code = code
    .replace(/public\s+static\s+void\s+main\s*\([^)]*\)\s*\{/, 'function __main() {')
    .replace(/static\s+(?:boolean|long|int|double|String|void)\s+(\w+)\s*\(([^)]*)\)/g, (_m, fnName: string, params: string) => {
      const cleanParams = params
        .split(',')
        .map((p) => p.trim().replace(/^(?:int|long|double|boolean|String|char)\s+/, ''))
        .filter(Boolean)
        .join(', ');
      return `function ${fnName}(${cleanParams})`;
    });

  // 2. Types, collections & print statements
  code = code
    .replace(/Scanner\s+(\w+)\s*=\s*new\s+Scanner\([^)]*\)\s*;/g, 'const $1 = new Scanner();')
    .replace(/StringBuilder\s+(\w+)\s*=\s*new\s+StringBuilder\(\)\s*;/g, 'const $1 = new StringBuilder();')
    .replace(/Map<[^>]+>\s+(\w+)\s*=\s*new\s+HashMap<>\(\)\s*;/g, 'const $1 = new Map();')
    .replace(/Deque<[^>]+>\s+(\w+)\s*=\s*new\s+ArrayDeque<>\(\)\s*;/g, 'const $1 = [];')
    .replace(/new\s+int\[([^\]]+)\]\[([^\]]+)\]/g, 'Array.from({ length: $1 }, () => Array($2).fill(0))')
    .replace(/new\s+(?:int|long)\[([^\]]+)\]/g, 'Array($1).fill(0)')
    .replace(/\b(?:static\s+)?(?:int|long|double|boolean|String|char)\[\]\[\]\s+/g, 'let ')
    .replace(/\b(?:static\s+)?(?:int|long|double|boolean|String|char)\[\]\s+/g, 'let ')
    .replace(/\b(?:static\s+)?(?:int|long|double|boolean|String|char)\s+/g, 'let ')
    .replace(/\.containsKey\(/g, '.has(')
    .replace(/\.put\(/g, '.set(')
    .replace(/\.toCharArray\(\)/g, '.split("")')
    .replace(/\.charAt\(([^)]+)\)/g, '[$1]')
    .replace(/(\w+)\.isEmpty\(\)/g, '($1.length === 0)')
    .replace(/for\s*\(\s*let\s+(\w+)\s*:\s*([^)]+)\)/g, 'for (const $1 of $2)')
    .replace(/(\w+)\.peek\(\)/g, '$1[$1.length - 1]')
    .replace(/(\w+)\.size\(\)/g, '$1.length')
    .replace(/(\w+)\.length\(\)/g, '$1.length')
    .replace(/System\.out\.println\((.*)\)\s*;/g, 'console.log($1);')
    .replace(/System\.out\.printf\("([^"]*)"\s*,\s*(.*)\)\s*;/g, (_m, fmt: string, arg: string) => {
      const decMatch = fmt.match(/%\.(\d+)f/);
      if (decMatch) return `console.log(Number(${arg}).toFixed(${decMatch[1]}));`;
      return `console.log(${arg});`;
    })
    .replace(/(\w+)\s*\/=\s*10\s*;/g, '$1 = Math.trunc($1 / 10);')
    .replace(/(\w+)\s*\/=\s*2\s*;/g, '$1 = Math.trunc($1 / 2);');

  return `${preamble}\n${code}\n__main();`;
}

function runSingleInWorker(
  jsCode: string,
  stdin: string,
  timeoutMs = 2000
): Promise<{ stdout: string; error?: string; durationMs: number }> {
  return new Promise((resolve) => {
    const workerSource = `
      self.onmessage = function(e) {
        const { code, stdin } = e.data;
        const __STDIN__ = stdin || "";
        const __outputs = [];
        const console = {
          log: (...args) => __outputs.push(args.map(a => String(a)).join(" ")),
          error: (...args) => __outputs.push(args.map(a => String(a)).join(" ")),
          warn: (...args) => __outputs.push(args.map(a => String(a)).join(" "))
        };
        const require = (mod) => {
          if (mod === "fs") {
            return { readFileSync: () => __STDIN__ };
          }
          throw new Error("Module not available in sandbox: " + mod);
        };
        const fetch = undefined;
        const XMLHttpRequest = undefined;
        const WebSocket = undefined;
        const importScripts = undefined;

        const t0 = performance.now();
        try {
          const fn = new Function("__STDIN__", "console", "require", "fetch", "XMLHttpRequest", "WebSocket", "importScripts", code);
          fn(__STDIN__, console, require, fetch, XMLHttpRequest, WebSocket, importScripts);
          const durationMs = Math.max(1, Math.round(performance.now() - t0));
          self.postMessage({ stdout: __outputs.join("\\n").trim(), durationMs });
        } catch (err) {
          const durationMs = Math.max(1, Math.round(performance.now() - t0));
          self.postMessage({ stdout: __outputs.join("\\n").trim(), error: err && err.message ? err.message : String(err), durationMs });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ stdout: '', error: 'Time Limit Exceeded (2000ms)', durationMs: timeoutMs });
    }, timeoutMs);

    worker.onmessage = (ev) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(ev.data);
    };

    worker.onerror = (ev) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ stdout: '', error: ev.message || 'Sandbox execution error', durationMs: 0 });
    };

    worker.postMessage({ code: jsCode, stdin });
  });
}

export async function executeAgainstTestCases(
  language: CodingLanguage,
  code: string,
  testCases: CodingTestCase[]
): Promise<ExecutionResult> {
  if (!code.trim()) {
    return {
      status: 'Error',
      passedCount: 0,
      totalCount: testCases.length,
      executionMs: 0,
      results: [],
      errorMessage: 'Please write some code before submitting.',
    };
  }

  let jsCode: string;
  try {
    jsCode = prepareSandboxedJs(language, code);
  } catch (err) {
    return {
      status: 'Error',
      passedCount: 0,
      totalCount: testCases.length,
      executionMs: 0,
      results: [],
      errorMessage: err instanceof Error ? err.message : 'Syntax preparation error',
    };
  }

  const results: TestCaseResult[] = [];
  let totalMs = 0;
  let passedCount = 0;

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const run = await runSingleInWorker(jsCode, tc.input);
    totalMs += run.durationMs;

    const normalizedActual = run.stdout.replace(/\r\n/g, '\n').trim();
    const normalizedExpected = tc.expectedOutput.replace(/\r\n/g, '\n').trim();
    const passed = !run.error && normalizedActual === normalizedExpected;
    if (passed) passedCount++;

    results.push({
      index: i + 1,
      input: tc.input,
      expectedOutput: normalizedExpected,
      actualOutput: run.error ? `Error: ${run.error}` : normalizedActual,
      passed,
      isHidden: tc.isHidden,
      error: run.error,
    });
  }

  return {
    status: passedCount === testCases.length ? 'Accepted' : 'Incorrect',
    passedCount,
    totalCount: testCases.length,
    executionMs: totalMs,
    results,
  };
}

export async function runCustomInput(
  language: CodingLanguage,
  code: string,
  stdin: string
): Promise<{ stdout: string; error?: string; durationMs: number }> {
  const jsCode = prepareSandboxedJs(language, code);
  return runSingleInWorker(jsCode, stdin);
}
