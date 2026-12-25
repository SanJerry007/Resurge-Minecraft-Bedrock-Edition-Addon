"""Read and write Minecraft JSON without losing // comments or the repo's formatting."""
import json
import re

WIDTH = 80


class Doc:
    """data plus comments, keyed by path: before = lines above a value, after = same line."""

    def __init__(self, text):
        self.t, self.i, self.before, self.after = text.lstrip('\ufeff'), 0, {}, {}
        self.pending, self.last = [], None
        self.skip()
        self.data = self.value(())
        self.last = ()
        self.skip()

    def skip(self):
        t, newline = self.t, False
        while self.i < len(t):
            if t[self.i] in ' \t\r\n,:':
                newline |= t[self.i] == '\n'
                self.i += 1
            elif t.startswith('//', self.i) or t.startswith('/*', self.i):
                block = t[self.i + 1] == '*'
                end = t.find('*/' if block else '\n', self.i)
                end = len(t) if end < 0 else end + 2 * block
                comment = t[self.i:end].rstrip()
                if newline or self.last is None:
                    self.pending.append(comment)
                else:
                    self.after.setdefault(self.last, []).append(comment)
                self.i = end
            else:
                break

    def take(self, path):
        if self.pending:
            self.before[path], self.pending = self.pending, []

    def string(self):
        start = self.i
        self.i += 1
        while self.t[self.i] != '"':
            self.i += 2 if self.t[self.i] == '\\' else 1
        self.i += 1
        return json.loads(self.t[start:self.i], strict=False)

    def value(self, path):
        c = self.t[self.i]
        if c == '{':
            self.i += 1
            out = {}
            self.last = path + ('{',)
            self.skip()
            while self.t[self.i] != '}':
                self.pending, held = [], self.pending
                key = self.string()
                while key in out:  # duplicate keys exist in vanilla files; the game keeps the last one
                    del out[key]
                p = path + (key,)
                self.pending = held
                self.take(p)
                self.skip()
                out[key] = self.value(p)
                self.last = p
                self.skip()
            self.take(path + ('}',))
            self.i += 1
        elif c == '[':
            self.i += 1
            out = []
            self.last = path + ('{',)
            self.skip()
            while self.t[self.i] != ']':
                p = path + (len(out),)
                self.take(p)
                out.append(self.value(p))
                self.last = p
                self.skip()
            self.take(path + ('}',))
            self.i += 1
        elif c == '"':
            out = self.string()
        else:
            m = re.compile(r'[^\s,\]}/]+').match(self.t, self.i)
            self.i = m.end()
            out = Number(m[0]) if m[0] not in ('true', 'false', 'null') else json.loads(m[0])
        return out


class Number(float):
    """A float that remembers how it was written (1.0 stays 1.0)."""

    def __new__(cls, text):
        self = float.__new__(cls, text)
        self.text = text
        return self


def load(path):
    return Doc(path.read_text(encoding='utf-8-sig'))


def scalar(v):
    return v.text if isinstance(v, Number) else json.dumps(v, ensure_ascii=False)


def dump(data, before=None, after=None):
    before, after = before or {}, after or {}

    def commented(path):
        n = len(path)
        return any(p[:n] == path and len(p) > n for d in (before, after) for p in d)

    def emit(v, path, depth, used):
        pad, end = '\t' * (depth + 1), '\t' * depth
        if not isinstance(v, (dict, list)):
            return scalar(v)
        o, c = '{}' if isinstance(v, dict) else '[]'
        if not v and not commented(path):
            return o + c
        if isinstance(v, list) and not commented(path) and not any(isinstance(x, (dict, list)) for x in v):
            line = '[' + ', '.join(map(scalar, v)) + ']'
            if used + len(line) < WIDTH:
                return line
        lines = []
        items = list(v.items()) if isinstance(v, dict) else list(enumerate(v))
        for n, (k, x) in enumerate(items):
            p = path + (k,)
            lines += [pad + s for s in before.get(p, [])]
            head = json.dumps(k, ensure_ascii=False) + ': ' if isinstance(v, dict) else ''
            tail = ''.join(' ' + s for s in after.get(p, []))
            comma = ',' if n < len(items) - 1 else ''
            lines.append(pad + head + emit(x, p, depth + 1, 4 * (depth + 1) + len(head)) + comma + tail)
        lines += [pad + s for s in before.get(path + ('}',), [])]
        first = ''.join(' ' + s for s in after.get(path + ('{',), []))
        return o + first + '\n' + '\n'.join(lines) + '\n' + end + c

    return emit(data, (), 0, 0) + '\n'
