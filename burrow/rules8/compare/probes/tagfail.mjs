// preload: appends "@@<line>" (line of the outermost frame in the test file) to every FAIL: line. Test files unchanged.
Error.stackTraceLimit = 60;
const log = console.log;
console.log = (...a) => {
  if (typeof a[0] === 'string' && a[0].startsWith('FAIL: ')) {
    const m = [...new Error().stack.matchAll(/rules_fair\w*\.mjs:(\d+):\d+/g)];
    if (m.length) a[0] += ' @@' + m[m.length - 1][1];
  }
  log(...a);
};
