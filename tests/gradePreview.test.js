const test = require("node:test");
const assert = require("node:assert/strict");
const {estimateGrade} = require("../gradePreview.js");

const exam = "Quarter Exams 期中期末考试";
const homework = "Class and Home Work 课堂及家庭作业";
const equal = {quarterExamsWeight: "0.5", classAndHomeWorkWeight: "0.5"};
const score = (category, earned, possible) => ({category, earned, possible});
const rows = [score(exam, 10, 10), score(exam, 10, 10), score(homework, 0, 10)];

test("each category gets its weight once, independent of the number of assignments", () => {
    assert.equal(estimateGrade(rows, equal), 50);
    assert.equal(estimateGrade([...rows].reverse(), equal), 50);
});

test("points within a category share one denominator", () => {
    assert.equal(estimateGrade([score(exam, "4.5", "5"), score(exam, "0", "15")]), 22.5);
});

test("first use applies popup defaults and normalizes only graded categories", () => {
    assert.equal(estimateGrade(rows), 66.67);
    assert.equal(estimateGrade([...rows, score("Tests and Quizzes 考试及测验", "--", 10)]), 66.67);
    assert.equal(estimateGrade([...rows, score("Class Participation 课堂参与", 10, 10)]), 71.43);
});

test("explicit zero means zero, including a genuine 0% result", () => {
    assert.equal(estimateGrade(rows, {quarterExamsWeight: "0"}), 0);
    assert.equal(estimateGrade(rows, {classAndHomeWorkWeight: 0}), 100);
    assert.equal(estimateGrade(rows, {quarterExamsWeight: "0", classAndHomeWorkWeight: 0}), null);
});

test("empty or ungraded rows and missing or unknown graded categories cannot yield a grade", () => {
    assert.equal(estimateGrade([]), null);
    assert.equal(estimateGrade([score(exam, "--", "20")]), null);
    for (const label of [undefined, "", "Other", "constructor"]) {
        assert.equal(estimateGrade([...rows, score(label, 1, 1)]), null);
    }
});

test("invalid scores and weights make the estimate unavailable, even beside valid rows", () => {
    for (const invalid of ["", " ", "2x", -1, NaN, Infinity, null]) {
        assert.equal(estimateGrade([...rows, score(exam, invalid, 10)]), null);
        assert.equal(estimateGrade([...rows, score(exam, 5, invalid)]), null);
        assert.equal(estimateGrade(rows, {quarterExamsWeight: invalid}), null);
    }
    assert.equal(estimateGrade([...rows, score(exam, 0, 0)]), null);
    assert.equal(estimateGrade(rows, {quarterExamsWeight: "1.1"}), null);
});
