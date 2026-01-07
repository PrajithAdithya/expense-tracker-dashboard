const form = document.getElementById("expenseForm");
const list = document.getElementById("expenseList");
const monthFilter = document.getElementById("filterMonth");
const categoryFilter = document.getElementById("filterCategory");
const exportBtn = document.getElementById("exportBtn");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let chart;

/* ---------- INIT ---------- */
initMonths();
renderExpenses();
renderChart();

/* ---------- ADD EXPENSE ---------- */
form.addEventListener("submit", e => {
    e.preventDefault();

    const expense = {
        id: Date.now(),
        title: title.value,
        amount: +amount.value,
        category: category.value,
        date: date.value
    };

    expenses.push(expense);
    save();
    renderExpenses();
    renderChart();
    form.reset();
});

/* ---------- RENDER LIST ---------- */
function renderExpenses() {
    list.innerHTML = "";

    const filtered = expenses.filter(e => {
        const monthMatch =
            monthFilter.value === "All" ||
            e.date.startsWith(monthFilter.value);

        const categoryMatch =
            categoryFilter.value === "All" ||
            e.category === categoryFilter.value;

        return monthMatch && categoryMatch;
    });

    filtered.forEach(e => {
        const li = document.createElement("li");
        li.innerHTML = `
      <span>${e.title} - ₹${e.amount}</span>
      <button onclick="deleteExpense(${e.id})">X</button>
    `;
        list.appendChild(li);
    });
}

/* ---------- DELETE ---------- */
function deleteExpense(id) {
    expenses = expenses.filter(e => e.id !== id);
    save();
    renderExpenses();
    renderChart();
}

/* ---------- CHART ---------- */
function renderChart() {
    const totals = {};

    expenses.forEach(e => {
        totals[e.category] = (totals[e.category] || 0) + e.amount;
    });

    if (chart) chart.destroy();

    chart = new Chart(document.getElementById("chart"), {
        type: "pie",
        data: {
            labels: Object.keys(totals),
            datasets: [{
                data: Object.values(totals),
                backgroundColor: [
                    "#6366f1",
                    "#22d3ee",
                    "#f59e0b",
                    "#ef4444",
                    "#10b981"
                ]
            }]
        }
    });
}

/* ---------- MONTH FILTER ---------- */
function initMonths() {
    const months = ["All"];
    expenses.forEach(e => months.push(e.date.slice(0, 7)));
    [...new Set(months)].forEach(m => {
        const opt = document.createElement("option");
        opt.value = m;
        opt.textContent = m;
        monthFilter.appendChild(opt);
    });
}

/* ---------- CSV EXPORT ---------- */
exportBtn.addEventListener("click", () => {
    let csv = "Title,Amount,Category,Date\n";
    expenses.forEach(e => {
        csv += `${e.title},${e.amount},${e.category},${e.date}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "expenses.csv";
    a.click();
});

/* ---------- SAVE ---------- */
function save() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
}
