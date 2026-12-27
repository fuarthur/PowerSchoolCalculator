const test = require("node:test");
const assert = require("node:assert/strict");
const {estimateGpa} = require("../mainPageProcessor.js");

test("each grade threshold is inclusive and the next lower score stays in the prior band", () => {
    const thresholds = [97, 93, 90, 87, 83, 80, 77, 74, 70, 67, 64, 60];
    const points = [4.3, 4, 3.7, 3.3, 3, 2.7, 2.3, 2, 1.7, 1.3, 1, 0.7, 0];
    assert.deepEqual(estimateGpa(thresholds.map(n => [String(n)])).periods, points.slice(0, -1));
    assert.deepEqual(estimateGpa(thresholds.map(n => [String(n - 0.01)])).periods, points.slice(1));
});

test("numeric grades may include a letter or percent sign", () => {
    assert.deepEqual(estimateGpa([["A\n93.5%"], ["B- 82.5"], ["74% C"], ["64"]]), {
        periods: [4, 2.7, 2, 1], average: 2.43
    });
});

test("empty periods and non-grades are unavailable, but a genuine zero counts", () => {
    const missing = ["", "--", "P", "N/A", "85/100", "-2", undefined];
    assert.deepEqual(estimateGpa([[], missing]), {periods: [null, null], average: null});
    assert.deepEqual(estimateGpa([missing, ["0%"], ["A 93", "--"]]), {
        periods: [null, 0, 4], average: 2
    });
    assert.deepEqual(estimateGpa([]), {periods: [], average: null});
});

test("the average weights each graded period equally after rounding its GPA", () => {
    assert.deepEqual(estimateGpa([["97", "93", "83"], [], ["0"]]), {
        periods: [3.77, null, 0], average: 1.89
    });
});
