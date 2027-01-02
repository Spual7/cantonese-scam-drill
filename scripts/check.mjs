// Checks every call and every trick before it can go on the website.
// 1. The shape: is every field there, and short enough for a phone? (schema/call.schema.json)
// 2. The story: does the call make sense from start to finish?
// 3. Safety: no links, phone numbers, code or real company names in what people see.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const at = path => fileURLToPath(new URL('../' + path, import.meta.url));
const read = path => readFileSync(at(path), 'utf8');
const SCHEMAS = { calls: JSON.parse(read('schema/call.schema.json')), tricks: JSON.parse(read('schema/trick.schema.json')) };
const NAMES = read('scripts/names-to-avoid.txt').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'));

// ---------- 1. Shape: a small checker for the parts of JSON Schema that we use ----------
function checkShape(value, rule, where, problems, defs) {
  if (rule.$ref) rule = { ...defs[rule.$ref.split('/').pop()], ...rule };
  const say = text => problems.push(`${where}: ${text}`);
  if (rule.const !== undefined && value !== rule.const) return say(`must be ${JSON.stringify(rule.const)}`);
  if (rule.enum && !rule.enum.includes(value)) return say(`"${value}" is not one of: ${rule.enum.join(', ')}`);
  const type = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
  if (rule.type && type !== rule.type) return say(`should be ${rule.type}, but it is ${type}`);
  if (type === 'string') {
    const length = [...value.replaceAll('|', '')].length;
    if (length < (rule.minLength ?? 0)) say('is too short');
    if (length > (rule.maxLength ?? Infinity)) say(`is too long for a phone (${length} characters, limit ${rule.maxLength})`);
    if (rule.pattern && !new RegExp(rule.pattern).test(value)) say(`"${value}" has the wrong format`);
  }
  if (type === 'number' && (value < (rule.minimum ?? -Infinity) || value > (rule.maximum ?? Infinity))) say(`must be from ${rule.minimum} to ${rule.maximum}`);
  if (type === 'array') {
    if (value.length < (rule.minItems ?? 0) || value.length > (rule.maxItems ?? Infinity)) say(`needs ${rule.minItems} to ${rule.maxItems} items, but it has ${value.length}`);
    value.forEach((item, i) => checkShape(item, rule.items ?? {}, `${where} ${i + 1}`, problems, defs));
  }
  if (type === 'object' && rule.properties) {
    for (const key of rule.required ?? []) if (!(key in value)) say(`"${key}" is missing`);
    for (const [key, item] of Object.entries(value)) {
      if (Object.hasOwn(rule.properties, key)) checkShape(item, rule.properties[key], `${where} › ${key}`, problems, defs);
      else if (rule.additionalProperties === false) say(`"${key}" is not a field we use (check the spelling)`);
    }
  }
}

// ---------- 2. Story ----------
const plain = text => text.replaceAll('|', '').replace(/[。？！?.!]+$/, '').toLowerCase();
function checkStory(call, fileName, problems) {
  if (call.genuine && call.turns.some(t => t.step !== 'trust' || t.tactic !== 'none')) problems.push('a genuine caller never asks for details or money: use step "trust" and tactic "none"');
  if (!call.genuine && call.turns.some(t => t.tactic === 'none')) problems.push('tactic "none" is only for genuine calls');
  if (call.id !== fileName.replace(/\.json$/, '')) problems.push(`id "${call.id}" must match the file name "${fileName}"`);
  call.turns.forEach((turn, i) => {
    const where = `turn ${i + 1}`, last = i === call.turns.length - 1, [first, second] = turn.replies;
    if (!call.genuine && !turn.loss) problems.push(`${where}: add "loss", so the result can say what happened: knows, trust or gone`);
    if (first.type !== 'goes-along') problems.push(`${where}: the first reply must be "goes-along"`);
    if (second.type === 'goes-along') problems.push(`${where}: the second reply must be "doubts" or "leaves"`);
    if (last && second.type !== 'leaves') problems.push(`${where}: this is the last turn, so the second reply must be "leaves"`);
    const handsOver = !last && Boolean(call.turns[i + 1].costume);
    if (handsOver && second.type === 'doubts' && !turn.answer) problems.push(`${where}: add "answer". Someone else speaks next, so this caller must answer the doubt first`);
    if (turn.answer && !(handsOver && second.type === 'doubts')) problems.push(`${where}: "answer" is only for a doubt just before someone else speaks. Use "callerIfDoubted" in the next turn`);
    if (turn.answer && (turn.answer.replies[0].type !== 'goes-along' || turn.answer.replies[1].type !== 'leaves')) problems.push(`${where}: the replies to "answer" must be "goes-along" and "leaves"`);
    if (!last && second.type === 'doubts' && !turn.answer && !call.turns[i + 1].callerIfDoubted) problems.push(`turn ${i + 2}: add "callerIfDoubted", because the reply before it can be a doubt`);
    if (turn.step === 'money' && !last) problems.push(`${where}: the caller asks for money, so the call must end here`);
    for (const lang of ['yue', 'en']) for (const key of ['caller', 'callerIfDoubted'])
      if (turn[key] && !plain(turn[key][lang]).includes(plain(turn.lesson.quote[lang]))) problems.push(`${where}: the ${lang} quote is not in "${key}". Quote the caller's exact words.`);
  });
}

// ---------- 3. Safety ----------
const RULES = [
  [/[<>]|&#|javascript:/i, 'contains code. Use plain text only'],
  [/https?:|www\.|\.(com|hk|sg|net|org)\b/i, 'contains a web address. Links belong in basedOn only'],
  [/\S@\S+\.\S/, 'contains an email address'],
  [/(?:\d[\s-]?){6,}/, 'contains a long number. Never use real phone, card or ID numbers'],
  [/^[=+\-@\t]/, 'starts with a symbol that a spreadsheet could run as a formula']
];
const name = text => new RegExp(/^[\x20-\x7e]+$/.test(text) ? `\\b${text}\\b` : text, 'i');
const BRANDS = NAMES.map(text => [name(text), text]);
function checkSafety(value, where, problems) {
  if (typeof value === 'string') {
    for (const [test, text] of RULES) if (test.test(value)) problems.push(`${where}: ${text}`);
    for (const [test, brand] of BRANDS) if (test.test(value)) problems.push(`${where}: names a real company (${brand}). Say "the bank" or "the courier"`);
  } else if (Array.isArray(value)) value.forEach((item, i) => checkSafety(item, `${where} ${i + 1}`, problems));
  else if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) checkSafety(item, `${where} › ${key}`, problems);
}

const shape = (kind, value, problems) => checkShape(value, SCHEMAS[kind], kind.slice(0, -1), problems, SCHEMAS[kind].$defs);

export function checkCall(call, fileName) {
  const problems = [];
  shape('calls', call, problems);
  if (problems.length) return problems;         // fix the shape first, or the next checks make no sense
  checkStory(call, fileName, problems);
  const { $schema, basedOn, news = [], ...shown } = call;  // basedOn is a source, not something the caller says
  checkSafety(shown, 'call', problems);
  if (!call.genuine && !news.length) problems.push('add "news": a real case like this call, so that people see it is not made up');
  news.forEach(({ date, headline, story }, i) => {
    if (date !== new Date(date).toISOString().slice(0, 10) || date > new Date(Date.now() + 864e5).toISOString()) problems.push(`news ${i + 1}: ${date} is not a day in the past`);
    checkSafety({ headline, story }, `news ${i + 1}`, problems);
  });
  return problems;
}

export function checkTrick(trick, fileName) {
  const problems = [];
  shape('tricks', trick, problems);
  if (problems.length) return problems;
  if (trick.id !== fileName.replace(/\.json$/, '')) problems.push(`id "${trick.id}" must match the file name "${fileName}"`);
  const { $schema, sources, ...shown } = trick;
  checkSafety(shown, 'trick', problems);
  return problems;
}

function load(kind, check) {
  const items = [], problems = [];
  for (const file of readdirSync(at(kind)).filter(f => f.endsWith('.json')).sort()) {
    try {
      const item = JSON.parse(read(`${kind}/${file}`)), found = check(item, file);
      problems.push(...found.map(text => `${kind}/${file}  ${text.replace(/^(call|trick) › /, '').replace('turns ', 'turn ')}`));
      items.push(item);
    } catch (error) { problems.push(`${kind}/${file}  is not valid JSON: ${error.message}`); }
  }
  items.sort((a, b) => (a.order ?? 1000) - (b.order ?? 1000) || a.id.localeCompare(b.id));
  return { items, problems };
}
export function loadCalls() { const { items, problems } = load('calls', checkCall); return { calls: items, problems }; }
export function loadTricks() { const { items, problems } = load('tricks', checkTrick); return { tricks: items, problems }; }

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { calls, problems } = loadCalls(), { tricks, problems: more } = loadTricks(), all = [...problems, ...more];
  if (all.length) { console.error(all.join('\n') + `\n\n${all.length} problem(s) to fix.`); process.exit(1); }
  console.log(`${calls.length} calls and ${tricks.length} tricks checked: ${[...calls, ...tricks].map(c => c.id).join(', ')}. All good.`);
}
