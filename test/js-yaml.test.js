const { load } = require('js-yaml');

describe('js-yaml merge budget', () => {
    it('counts empty merge sources across repeated targets', () => {
        const source = 'arr: &arr [{}, {}]\ntargets:\n  - <<: *arr\n  - <<: *arr\n';

        expect(() => load(source, { maxTotalMergeKeys: 3 }))
            .toThrow('merge keys exceeded maxTotalMergeKeys (3)');
        expect(load(source, { maxTotalMergeKeys: 4 }))
            .toEqual({ arr: [{}, {}], targets: [{}, {}] });
    });
});
