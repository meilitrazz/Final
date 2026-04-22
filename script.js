document.addEventListener("DOMContentLoaded", () => {
    let categories = JSON.parse(localStorage.getItem("categories")) || [];

    let budgets = JSON.parse(localStorage.getItem("budgets")) || {};
    let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

    function saveCategories() {
        localStorage.setItem("categories", JSON.stringify(categories));
    }

    function saveBudgets() {
        localStorage.setItem("budgets", JSON.stringify(budgets));
    }

    function saveExpenses() {
        localStorage.setItem("expenses", JSON.stringify(expenses));
    }

    function formatCurrency(amount) {
        return "$" + Number(amount).toFixed(2);
    }

    function syncBudgetsWithCategories() {
        let changed = false;

        categories.forEach((cat) => {
            if (typeof budgets[cat] !== "number") {
                budgets[cat] = 0;
                changed = true;
            }
        });

        if (changed) {
            saveBudgets();
        }
    }

    syncBudgetsWithCategories();

    function populateCategories(selectId) {
        const select = document.getElementById(selectId);
        if (!select) return;

        select.innerHTML = `<option value="">Select</option>`;
        categories.forEach(cat => {
            const option = document.createElement("option");
            option.value = cat;
            option.textContent = cat;
            select.appendChild(option);
        });
    }

    populateCategories("category");
    populateCategories("budgetCategory");

    const form = document.getElementById("expenseForm");

    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const desc = document.getElementById("desc").value.trim();
            const amount = parseFloat(document.getElementById("amount").value);
            const category = document.getElementById("category").value;

            if (!desc || Number.isNaN(amount) || !category) {
                alert("Fill out all fields!");
                return;
            }

            expenses.push({ desc, amount, category });
            saveExpenses();
            form.reset();
        });
    }

    const categoryForm = document.getElementById("categoryForm");

    if (categoryForm) {
        categoryForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const newCat = document.getElementById("newCategory").value.trim();

            if (!newCat || categories.includes(newCat)) {
                alert("Invalid or duplicate category");
                return;
            }

            categories.push(newCat);
            saveCategories();
            syncBudgetsWithCategories();
            location.reload();
        });
    }

    const categoryManager = document.getElementById("categoryManager");

    function renderCategoryManager() {
        if (!categoryManager) return;

        categoryManager.innerHTML = "";

        categories.forEach((cat) => {
            const row = document.createElement("div");
            row.classList.add("category-row");

            row.innerHTML = `
                <span>${cat}</span>
                <button type="button" data-category="${cat}">Delete</button>
            `;

            categoryManager.appendChild(row);
        });
    }

    if (categoryManager) {
        renderCategoryManager();

        categoryManager.addEventListener("click", (e) => {
            const button = e.target.closest("button[data-category]");
            if (!button) return;

            const categoryToDelete = button.dataset.category;
            const shouldDelete = confirm(
                `Delete "${categoryToDelete}"? This will also remove its budget and any expenses in that category.`
            );

            if (!shouldDelete) return;

            categories = categories.filter((cat) => cat !== categoryToDelete);
            delete budgets[categoryToDelete];
            expenses = expenses.filter((exp) => exp.category !== categoryToDelete);

            saveCategories();
            saveBudgets();
            saveExpenses();
            populateCategories("category");
            populateCategories("budgetCategory");
            renderCategoryManager();
            location.reload();
        });
    }

    const budgetForm = document.getElementById("budgetForm");

    if (budgetForm) {
        budgetForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const cat = document.getElementById("budgetCategory").value;
            const amount = parseFloat(document.getElementById("budgetAmount").value);

            budgets[cat] = amount;
            saveBudgets();

            location.reload();
        });
    }

    const totalDisplay = document.getElementById("total");
    const breakdown = document.getElementById("categoryBreakdown");

    if (totalDisplay && breakdown) {
        let total = 0;
        let categoryTotals = {};

        expenses.forEach(exp => {
            total += exp.amount;

            if (!categoryTotals[exp.category]) {
                categoryTotals[exp.category] = 0;
            }
            categoryTotals[exp.category] += exp.amount;
        });

        totalDisplay.textContent = formatCurrency(total);

        breakdown.innerHTML = "";

        for (let cat in categoryTotals) {
            const div = document.createElement("div");
            div.classList.add("bar");
            div.textContent = `${cat}: ${formatCurrency(categoryTotals[cat])}`;
            breakdown.appendChild(div);
        }
    }

    const expenseList = document.getElementById("expenseList");

    if (expenseList) {
        expenses.forEach((exp, i) => {
            const div = document.createElement("div");
            div.classList.add("expense");

            div.innerHTML = `
                <h3>${exp.desc}</h3>
                <p>${formatCurrency(exp.amount)}</p>
                <p>${exp.category}</p>
                <button onclick="deleteExpense(${i})">Delete</button>
            `;

            expenseList.appendChild(div);
        });
    }

    const budgetList = document.getElementById("budgetList");

    if (budgetList) {
        let totals = {};

        expenses.forEach(exp => {
            if (!totals[exp.category]) totals[exp.category] = 0;
            totals[exp.category] += exp.amount;
        });

        budgetList.innerHTML = "";

        categories.forEach((cat) => {
            const spent = totals[cat] || 0;
            const limit = budgets[cat] || 0;

            const div = document.createElement("div");

            const remaining = limit - spent;

            div.classList.add(remaining < 0 ? "over" : "under");

            div.innerHTML = `
                <h3>${cat}</h3>
                <p>Budget: ${formatCurrency(limit)}</p>
                <p>Spent: ${formatCurrency(spent)}</p>
                <p>${remaining < 0 ? "Over budget!" : "Remaining: " + formatCurrency(remaining)}</p>
            `;

            budgetList.appendChild(div);
        });
    }
});

function deleteExpense(index) {
    let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
    expenses.splice(index, 1);
    localStorage.setItem("expenses", JSON.stringify(expenses));
    location.reload();
}
