const spawn = require('cross-spawn');
const escape = require('cross-spawn/lib/util/escape');

describe('cross-spawn argument escaping', () => {
    it('keeps batch-file quotes balanced and neutralizes environment expansion', () => {
        expect(escape.batchArgument('" & echo injected & "'))
            .toBe('""" & echo injected & """');
        expect(escape.batchArgument('%VAR%'))
            .toBe('"%%cd:~,%VAR%%cd:~,%"');
    });

    it.each(['\r', '\n', '\r\n'])('rejects batch arguments containing %j', lineBreak => {
        expect(() => escape.batchArgument(`before${lineBreak}after`))
            .toThrow(TypeError);
    });

    it('preserves arguments when spawning an executable', () => {
        const argument = '" & echo injected & " %VAR% !VAR!';
        const result = spawn.sync(process.execPath, [
            '-e',
            'process.stdout.write(process.argv[1])',
            argument,
        ], { encoding: 'utf8' });

        expect(result.error).toBeFalsy();
        expect(result.status).toBe(0);
        expect(result.stdout).toBe(argument);
    });
});
