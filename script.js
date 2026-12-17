document.addEventListener('DOMContentLoaded', () => {

    // 1. ЗАГРУЗКА СОХРАНЕННОЙ СУММЫ РАСХОДОВ
    const savedExpense = localStorage.getItem('totalExpenses');
    const expenseElement = document.getElementById('total-expenses');
    if (savedExpense && expenseElement) {
        expenseElement.innerText = savedExpense;
    }
    
    // 2. МОДАЛЬНОЕ ОКНО
    const modalHTML = `
        <div id="myModal" class="modal">
            <div class="modal-content">
                <span class="close">&times;</span>
                <h2>Новая операция</h2>
                <form id="operationForm">
                    <div class="form-group">
                        <label>Сумма (₽)</label>
                        <input type="number" id="amount" placeholder="0" required min="1">
                    </div>
                    <div class="form-group">
                        <label>Категория</label>
                        <select id="category">
                            <option value="food">Продукты</option>
                            <option value="cafe">Кафе</option>
                            <option value="transport">Транспорт</option>
                        </select>
                    </div>
                    <button type="submit" class="btn-primary">Сохранить</button>
                </form>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    const modal = document.getElementById("myModal");
    const btn = document.getElementById("openModalBtn");
    const span = document.getElementsByClassName("close")[0];

    if (btn) {
        btn.onclick = function() { modal.style.display = "block"; }
    }
    if (span) {
        span.onclick = function() { modal.style.display = "none"; }
    }
    window.onclick = function(event) {
        if (event.target == modal) { modal.style.display = "none"; }
    }

    // 3. ЛОГИКА СБРОСА ДАННЫХ
    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
        resetBtn.onclick = function() {
            if (confirm('Вы уверены, что хотите сбросить все добавленные операции?')) {
                localStorage.clear();
                location.reload();
            }
        }
    }

    // 4. ЛОГИКА ВЫХОДА
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            sessionStorage.removeItem('isLoggedIn');
        });
    }

    // 5. ЗАГРУЗКА ДАННЫХ ИЗ LOCALSTORAGE
    let savedData = JSON.parse(localStorage.getItem('chartData'));
    if (!savedData) {
        savedData = [12600, 7500, 5400, 4500];
    }

    // Отрисовка последних операций (только на главной)
    const savedTransactions = JSON.parse(localStorage.getItem('transactionsList')) || [];
    const list = document.querySelector('.transaction-list');
    
    if (list) {
        savedTransactions.forEach(op => {
            const newLi = document.createElement('li');
            newLi.innerHTML = `
                <span class="icon">${op.icon}</span>
                <div class="info">
                    <strong>${op.category}</strong>
                    <p>Сохранено</p>
                </div>
                <span class="amount text-red">-${op.amount} ₽</span>
            `;
            list.prepend(newLi);
        });
    }

    // 6. ПОСТРОЕНИЕ ГРАФИКА
    const ctx = document.getElementById('expensesChart');
    let myChart = null; 
    
    if(ctx) {
        myChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Жилье', 'Продукты', 'Транспорт', 'Другое'],
                datasets: [{
                    data: savedData,
                    backgroundColor: ['#1E293B', '#10B981', '#EF4444', '#E2E8F0'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'right' } },
                cutout: '70%'
            }
        });
    }

    // 7. ОБРАБОТКА ОТПРАВКИ ФОРМЫ
    const form = document.getElementById('operationForm');
    if (form) {
        form.onsubmit = function(e) {
            e.preventDefault();
            
            const amount = parseInt(document.getElementById('amount').value);
            const categorySelect = document.getElementById('category');
            const category = categorySelect.options[categorySelect.selectedIndex].text;
            const categoryValue = categorySelect.value; 
            
            let icon = '💸';
            if(category === 'Продукты') icon = '🛒';
            if(category === 'Кафе') icon = '☕';
            if(category === 'Транспорт') icon = '🚕';

            // Добавляем на главную (в список)
            if (list) {
                const newLi = document.createElement('li');
                newLi.innerHTML = `
                    <span class="icon">${icon}</span>
                    <div class="info">
                        <strong>${category}</strong>
                        <p>Новая операция</p>
                    </div>
                    <span class="amount text-red">-${amount} ₽</span>
                `;
                list.prepend(newLi);
            }

            // Обновляем график
            if (myChart) {
                if (categoryValue === 'food') myChart.data.datasets[0].data[1] += amount;
                else if (categoryValue === 'transport') myChart.data.datasets[0].data[2] += amount;
                else if (categoryValue === 'cafe') myChart.data.datasets[0].data[3] += amount;
                myChart.update(); 
            }

            // Обновляем карточку "Расходы" (на главной)
            if (expenseElement) {
                let currentText = expenseElement.innerText.replace(/\s/g, '').replace('₽', '');
                let currentAmount = parseInt(currentText) || 0;
                let newAmount = currentAmount + amount;
                expenseElement.innerText = newAmount.toLocaleString('ru-RU') + ' ₽';
            }

            // СОХРАНЯЕМ В ПАМЯТЬ
            const currentTransactions = JSON.parse(localStorage.getItem('transactionsList')) || [];
            // Добавляем дату в формате ДД.ММ.ГГГГ
            const today = new Date().toLocaleDateString('ru-RU');
            currentTransactions.push({ category: category, amount: amount, icon: icon, date: today });
            localStorage.setItem('transactionsList', JSON.stringify(currentTransactions));
            
            if (myChart) {
                localStorage.setItem('chartData', JSON.stringify(myChart.data.datasets[0].data));
            }
            if (expenseElement) {
                localStorage.setItem('totalExpenses', expenseElement.innerText);
            }

            modal.style.display = "none";
            this.reset();
        }
    }
});