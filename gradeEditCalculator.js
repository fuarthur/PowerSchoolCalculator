chrome.storage.local.get(["psHypoGradeCalc"], function (items) {
    if (!items.psHypoGradeCalc) return;

    const preview = document.createElement("output");
    preview.style.display = "block";
    let weights;

    function editScore(cell, score) {
        if (cell.querySelector(".ps-what-if")) return;
        const editor = document.createElement("span");
        editor.className = "ps-what-if";
        editor.append(" What-if ");
        const values = score.textContent.split("/");
        for (const [index, label] of ["Points earned", "Points possible"].entries()) {
            const input = document.createElement("input");
            input.type = "text";
            input.inputMode = "decimal";
            input.setAttribute("form", "");
            input.size = 4;
            input.value = values[index]?.trim() || "";
            input.setAttribute("aria-label", label);
            input.addEventListener("input", refresh);
            if (index) editor.append(" / ");
            editor.append(input);
        }
        const reset = document.createElement("button");
        reset.type = "button";
        reset.textContent = "Reset";
        reset.onclick = () => editor.remove();
        editor.append(" ", reset);
        cell.append(editor);
        editor.querySelector("input").select();
    }

    function refresh() {
        const table = document.querySelector("#scoreTable");
        if (!table) {
            preview.remove();
            return;
        }
        const rows = [];
        for (const row of table.rows) {
            if (row.parentElement === table.tHead || row.parentElement === table.tFoot) continue;
            const category = row.querySelector("td.categorycol > span.psonly");
            const cell = row.cells[10];
            const score = cell?.querySelector("span");
            if (!category && !score) continue;
            if (score) {
                score.style.cursor = "pointer";
                score.ondblclick = () => editScore(cell, score);
            }
            const inputs = cell?.querySelectorAll(".ps-what-if input");
            const points = inputs?.length
                ? Array.from(inputs, input => input.value.trim())
                : score?.textContent.split("/").map(part => part.trim());
            rows.push({
                category: category?.textContent.trim().replace(/\s+/g, " "),
                earned: points?.[0],
                possible: points?.length === 2 ? points[1] : undefined
            });
        }
        const percent = estimateGrade(rows, weights);
        const text = percent === null
            ? "What-if estimate unavailable. Check scores, categories and weights."
            : "What-if estimate · " + percent + "%";
        if (preview.textContent !== text) preview.textContent = text;
        if (table.previousElementSibling !== preview) table.before(preview);
    }

    chrome.storage.sync.get(gradeDefaults, function (stored) {
        weights = stored;
        refresh();
        new MutationObserver(refresh).observe(document.body, {subtree: true, childList: true, characterData: true});
        chrome.storage.onChanged.addListener(function (changes, area) {
            if (area !== "sync") return;
            for (const key of Object.keys(gradeDefaults)) {
                if (key in changes) weights[key] = changes[key].newValue ?? gradeDefaults[key];
            }
            refresh();
        });
    });
});
