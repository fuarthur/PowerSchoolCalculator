const gradeCategories = [
    {id: "quarterExams", label: "Quarter Exams 期中期末考试", weight: 0.4},
    {id: "classAndHomeWork", label: "Class and Home Work 课堂及家庭作业", weight: 0.2},
    {id: "testsAndQuizzes", label: "Tests and Quizzes 考试及测验", weight: 0.3},
    {id: "classParticipation", label: "Class Participation 课堂参与", weight: 0.1}
];

const gradeDefaults = Object.fromEntries(gradeCategories.map(({id, weight}) => [id + "Weight", weight]));

function gradeNumber(value) {
    if (typeof value === "number") return value;
    if (typeof value === "string" && /^(?:\d+\.?\d*|\.\d+)$/.test(value.trim())) return Number(value);
    return NaN;
}

function estimateGrade(rows, settings = {}) {
    const weights = {...gradeDefaults, ...settings};
    const totals = new Map(gradeCategories.map(({id, label}) => [
        label, {weight: gradeNumber(weights[id + "Weight"]), earned: 0, possible: 0}
    ]));

    for (const row of rows) {
        if (row.earned === "--") continue;
        const group = totals.get(row.category);
        if (!group || !(group.weight >= 0 && group.weight <= 1)) return null;
        if (group.weight === 0) continue;
        const earned = gradeNumber(row.earned);
        const possible = gradeNumber(row.possible);
        if (!Number.isFinite(earned) || earned < 0 || !Number.isFinite(possible) || possible <= 0) return null;
        group.earned += earned;
        group.possible += possible;
    }

    let weighted = 0;
    let totalWeight = 0;
    for (const {weight, earned, possible} of totals.values()) {
        if (!possible) continue;
        weighted += weight * (earned / possible);
        totalWeight += weight;
    }
    if (!totalWeight) return null;
    const percent = Math.round(weighted / totalWeight * 10000) / 100;
    return Number.isFinite(percent) ? percent : null;
}

if (typeof module !== "undefined") module.exports = {estimateGrade};
