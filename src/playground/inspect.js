// Runs inside the sandbox (see sandbox.js), which is why it is kept as text.
// inspect() shows a value the way a console does, same() compares two values by content,
// and placeOf() finds the learner's file and line that an error came from.
export const inspect = String.raw`
  const inspect = (value, depth = 0, parents = []) => {
    if (typeof value === 'string') return depth ? JSON.stringify(value) : value;
    if (typeof value === 'function') return (/^class\b/.test(Function.prototype.toString.call(value)) ? 'class ' : 'function ') + (value.name || '(no name)');
    if (typeof value === 'bigint') return value + 'n';
    if (value === null || typeof value !== 'object') return Object.is(value, -0) ? '-0' : String(value);
    if (value instanceof Error) return String(value);
    if (value instanceof Date) return isNaN(value) ? 'Invalid Date' : value.toISOString();
    if (value instanceof RegExp) return String(value);
    if (value instanceof Promise) return 'Promise (use await to get its value)';
    if (value instanceof Element) return value.cloneNode().outerHTML.replace(/<\/[^>]*>$/, '');
    if (parents.includes(value)) return '[itself]';
    if (depth > 4) return Array.isArray(value) ? '[…]' : '{…}';
    const inner = (v) => inspect(v, depth + 1, [...parents, value]);
    const list = (items) => items.slice(0, 50).join(', ') + (items.length > 50 ? ', …' : '');
    if (Array.isArray(value)) return '[' + list(Array.from(value.slice(0, 51), inner)) + ']';
    if (value instanceof NodeList || value instanceof HTMLCollection) return value.constructor.name + ' [' + list(Array.from(value).slice(0, 51).map(inner)) + ']';
    if (value instanceof Map) return 'Map {' + list([...value].slice(0, 51).map(([k, v]) => inner(k) + ' => ' + inner(v))) + '}';
    if (value instanceof Set) return 'Set {' + list([...value].slice(0, 51).map(inner)) + '}';
    const name = value.constructor?.name;
    const keys = Object.keys(value);
    return (name && name !== 'Object' ? name + ' ' : '') + (keys.length ? '{ ' + list(keys.slice(0, 51).map(k => k + ': ' + inner(value[k]))) + ' }' : '{}');
  };

  const same = (a, b) => {
    if (Object.is(a, b)) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && same(a[k], b[k]));
  };

  const placeOf = (error, line) => {
    const stack = error?.stack ?? '';
    // React files are compiled into functions, which adds two lines above the code
    const own = [...stack.matchAll(/\b([\w-]+\.[jt]sx?):(\d+):\d+/g)].find(m => m[1] !== 'react.js');
    if (own) return { file: own[1], line: own[2] - 2 };
    const at = Number(stack.match(/about:srcdoc:(\d+)/)?.[1] ?? line);
    const place = PLACES.find(p => at >= p.from && at < p.from + p.lines);
    return place && { file: place.file, line: at - place.from + 1 };
  };
`
