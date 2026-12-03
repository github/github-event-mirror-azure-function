const bodyParser = require('body-parser');
const { PassThrough } = require('node:stream');
const { deflateSync } = require('node:zlib');

describe('compressed request parsing', () => {
    it('handles late decoder errors after a compressed body', async () => {
        const request = new PassThrough();
        request.headers = {
            'content-type': 'application/json',
            'content-encoding': 'deflate',
            'transfer-encoding': 'chunked',
        };
        const pipe = jest.spyOn(request, 'pipe');
        const parsed = new Promise((resolve, reject) => {
            bodyParser.json()(request, {}, error => error ? reject(error) : resolve());
        });

        try {
            request.end(deflateSync('{"ok":true}'));
            await parsed;

            const decoder = pipe.mock.results[0].value;
            expect(request.body).toEqual({ ok: true });
            expect(decoder.destroyed).toBe(true);
            expect(request.listeners('data')).toHaveLength(0);
            expect(() => decoder.emit('error', new Error('trailing bytes'))).not.toThrow();
        } finally {
            request.destroy();
            pipe.mockRestore();
        }
    });
});
