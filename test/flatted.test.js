const { parse, stringify } = require('flatted');

describe('flatted reference parsing', () => {
    it.each(['__proto__', 'constructor', 'map'])(
        'does not resolve inherited array property %s',
        reference => {
            const parsed = parse(JSON.stringify([{ x: reference }]));

            expect(parsed.x).toBeUndefined();
        },
    );

    it('preserves circular and shared references', () => {
        const shared = { value: 'cached' };
        const input = { first: shared, second: shared };
        input.self = input;

        const parsed = parse(stringify(input));

        expect(parsed.first).toEqual(shared);
        expect(parsed.second).toBe(parsed.first);
        expect(parsed.self).toBe(parsed);
    });
});
