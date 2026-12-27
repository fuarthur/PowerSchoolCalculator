(() => {
    const scale = [
        [97, 4.3], [93, 4.0], [90, 3.7],
        [87, 3.3], [83, 3.0], [80, 2.7],
        [77, 2.3], [74, 2.0], [70, 1.7],
        [67, 1.3], [64, 1.0], [60, 0.7],
        [0, 0]
    ];

    function gradePoints(text) {
        const match = text?.trim().match(/^(?:[A-F][+-]?\s*)?(\d+(?:\.\d+)?)\s*%?(?:\s*[A-F][+-]?)?$/i);
        if (!match) return null;
        const score = Number(match[1]);
        if (!Number.isFinite(score)) return null;
        return scale.find(([minimum]) => score >= minimum)[1];
    }

    function mean(values) {
        if (!values.length) return null;
        const hundredths = values.reduce((sum, value) => sum + Math.round(value * 100), 0);
        return Math.round(hundredths / values.length) / 100;
    }

    function estimateGpa(columns) {
        const periods = columns.map(column => mean(column.map(gradePoints).filter(points => points !== null)));
        return {periods, average: mean(periods.filter(gpa => gpa !== null))};
    }

    if (typeof module !== "undefined") {
        module.exports = {estimateGpa};
        return;
    }

    chrome.storage.local.get(["psGPACalc"], ({psGPACalc}) => {
        if (!psGPACalc) return;
        const body = document.querySelector("#quickLookup > table.linkDescList.grid > tbody");
        if (!body || body.rows.length < 3 || body.querySelector("tr.localGpa")) return;

        const firstGradeCell = 12;
        const headers = Array.from(body.rows[1].cells).slice(4);
        const courses = Array.from(body.rows).slice(3);
        const columns = [];
        for (const header of headers) {
            if (header.textContent.trim() === "Absences") break;
            const index = firstGradeCell + columns.length;
            columns.push(courses.map(course => {
                const cell = course.cells[index];
                if (!cell || cell.classList.contains("notInSession")) return null;
                return cell.querySelector("a")?.textContent;
            }));
        }
        if (!columns.length) return;

        const {periods, average} = estimateGpa(columns);
        const row = body.insertRow(3);
        row.classList.add("center", "th2", "localGpa");
        const label = document.createElement("th");
        label.scope = "row";
        label.colSpan = firstGradeCell;
        const summary = average === null ? "Unavailable" : "average " + average.toFixed(2);
        label.textContent = "Local unweighted GPA estimate (" + summary + ")";
        row.append(label);
        for (const gpa of periods) {
            const cell = document.createElement("td");
            cell.textContent = gpa === null ? "N/A" : gpa.toFixed(2);
            row.append(cell);
        }
    });
})();
