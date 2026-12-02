let allItems = [];

async function loadItems() {
    try{
        const response = await fetch('/api/items');
        allItems = await response.json();
        renderItems(allItems); //сразу рисуем карточки
    } catch(error) {
        console.error('Ошибка при загрузке:', error);
    }
}

function renderItems(itemsToRender){
    const grid = document.getElementById('items-grid');

    grid.innerHTML = '';

    if(itemsToRender.length === 0){
        grid.innerHTML = '<p>Ничего не найдено!😔</p>';
        return;
    }

    itemsToRender.forEach(item =>{
        const cardHTML = `
        <a href="/item/${item.id}" class="card" style="text-decoration:none; color:inherit;">
            <img src="${item.image_url}" alt="${item.title}">
            <div class="card-content">
                <h3 class="card-title">${item.title}</h3>
                <p class="card-meta">${item.year} • ${item.genre}</p>
                <p class="card-meta-desc">${item.description}</p>
            </div>
        </a>
        `;
        grid.innerHTML += cardHTML;
    });

    const newCards = grid.querySelectorAll('.card');
    newCards.forEach((card,index)=>{
        setTimeout(()=> card.classList.add('visible'), index*100);
    });
}

function filterItems(){
    const searchInput = document.getElementById('search');
    const genreSelect = document.getElementById('filter');

    if(!searchInput || !genreSelect) return;

    const query = searchInput.value.toLowerCase().trim();
    const genre = genreSelect.value;

    const filtered = allItems.filter(item =>{
        const matchesSearch = item.title.toLowerCase().includes(query);

        //разбиваем жанры из БД по запятой и нормализуем
        const itemGenres = item.genre ? item.genre.split(',').map(g => g.toLowerCase().trim()):[];
        const matchesGenre = genre === '' || itemGenres.includes(genre.toLowerCase().trim());

        return matchesSearch && matchesGenre;
    });

    renderItems(filtered);
}

document.addEventListener("DOMContentLoaded", function(){
    loadItems();

    const searchInput = document.getElementById('search');
    if(searchInput) {
        searchInput.addEventListener('input',filterItems);
    }

    const genreSelect = document.getElementById('filter');
    if(genreSelect){
        genreSelect.addEventListener('change',filterItems);
    }
});

// Находим форму по ID
// 1. Выносим функции за пределы обработчика, чтобы они создавались только один раз
function showError(fieldElement, message) {
    const parent = fieldElement.parentElement;
    const errorSpan = parent.querySelector('.error-message');
    
    if (errorSpan) {
        errorSpan.textContent = message;
        errorSpan.classList.add('visible');
    }
}

function clearErrors() {
    document.querySelectorAll('.error-message').forEach(span => {
        span.textContent = '';
        span.classList.remove('visible');
    });
}

// 2. Получаем форму
const form = document.getElementById('add-form');

// Проверяем, существует ли форма (чтобы не было ошибок на других страницах, где формы нет)
if (form) {
    // Вешаем слушатель на событие отправки
    form.addEventListener('submit', function (event) {
        // Отменяем стандартное поведение браузера (мгновенную перезагрузку)
        event.preventDefault();
        
        // Очищаем старые ошибки перед новой проверкой
        clearErrors();

        // Получаем значения полей
        const titleInput = document.getElementById('title');
        const yearInput = document.getElementById('year');
        const genreInput = document.getElementById('genre');
        const imageUrlInput = document.getElementById('image_url');
        const descriptionInput = document.getElementById('description');

        let isValid = true; // Флаг: считаем, что форма валидна, пока не найдена ошибка

        // --- ПРОВЕРКИ (должны зеркально отражать логику в app.py) ---

        if (titleInput.value.trim().length < 3) {
            showError(titleInput, 'Название должно содержать минимум 3 символа');
            isValid = false;
        }

        // Проверка года: ровно 4 цифры (как в Python через re.match)
        if (!/^\d{4}$/.test(yearInput.value) || Number(yearInput.value) < 1950 || Number(yearInput.value) > 2027) {
            showError(yearInput, 'Год должен состоять ровно из 4 цифр (от 1950 до 2027)');
            isValid = false;
        }

        if (!genreInput.value) {
            showError(genreInput, 'Выберите жанр из списка');
            isValid = false;
        }

        if (imageUrlInput.value && !/^https?:\/\//.test(imageUrlInput.value)) {
            showError(imageUrlInput, 'Ссылка должна начинаться с http:// или https://');
            isValid = false;
        }

        if (descriptionInput.value.trim().length < 20) {
            showError(descriptionInput, 'Описание должно содержать минимум 20 символов');
            isValid = false;
        }

        // 3. Если все проверки пройдены — реально отправляем форму на сервер
        if (isValid) {
            console.log('Форма валидна, данные готовы к отправке на сервер');
            form.submit(); // Этот метод отправляет форму, НЕ вызывая текущий обработчик submit снова
        }
    });
}