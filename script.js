// DOM Elements selection
const container = document.getElementById('product-container');
const loadingEl = document.getElementById('loading');
const emptyState = document.getElementById('empty-state');
const errorState = document.getElementById('error-state');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search');
const categoryFilters = document.getElementById('category-filters');
const sortSelect = document.getElementById('sort-select');
const resultsCount = document.getElementById('results-count');

// App State
let allProducts = [], activeCategory = 'all', searchQuery = '', sortBy = 'default';

const categoryLabels = {
    "men's clothing": "Men's Clothing", "women's clothing": "Women's Clothing",
    electronics: 'Electronics', jewelery: 'Jewelry'
};

// Toggle UI States efficiently
function toggleState(state) {
    if (loadingEl) loadingEl.hidden = state !== 'loading';
    if (errorState) errorState.hidden = state !== 'error';
    if (emptyState) emptyState.hidden = state !== 'empty';
    if (container) container.hidden = state !== 'success';
}

// Fetch products from API
async function loadProducts() {
    toggleState('loading');
    try {
        const response = await fetch('https://fakestoreapi.com/products');
        if (!response.ok) throw new Error();
        allProducts = await response.json();
        buildCategoryFilters();
        applyFiltersAndRender();
    } catch {
        toggleState('error');
    }
}

// Generate dynamic category pills
function buildCategoryFilters() {
    const categories = [...new Set(allProducts.map(p => p.category))].sort();
    categoryFilters.innerHTML = `
        <button class="pill active" data-category="all">All</button>
        ${categories.map(cat => `<button class="pill" data-category="${cat}">${categoryLabels[cat] || cat}</button>`).join('')}
    `;

    categoryFilters.addEventListener('click', (e) => {
        const pill = e.target.closest('.pill');
        if (!pill) return;
        categoryFilters.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeCategory = pill.dataset.category;
        applyFiltersAndRender();
    });
}

// Filter and Sort 
function applyFiltersAndRender() {
    let filtered = allProducts.filter(p => {
        const matchesCat = activeCategory === 'all' || p.category === activeCategory;
        const matchesSearch = !searchQuery || [p.title, p.description, p.category].some(text => 
            text.toLowerCase().includes(searchQuery.trim().toLowerCase())
        );
        return matchesCat && matchesSearch;
    });

    // Sorting
    if (sortBy === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating-desc') filtered.sort((a, b) => b.rating.rate - a.rating.rate);
    else if (sortBy === 'name-asc') filtered.sort((a, b) => a.title.localeCompare(b.title));
    else if (sortBy === 'name-desc') filtered.sort((a, b) => b.title.localeCompare(a.title));

    displayProducts(filtered);
}

// Update items counter bar
function updateResultsBar(count) {
    resultsCount.textContent = count === allProducts.length ? `${count} products` : `${count} of ${allProducts.length} products`;
}

// Display dynamic cards
function displayProducts(products) {
    if (!products.length) {
        toggleState('empty');
        updateResultsBar(0);
        return;
    }
    toggleState('success');
    updateResultsBar(products.length);

    container.innerHTML = products.map((product, i) => `
        <article class="card" style="--delay: ${i * 0.03}s">
            <div class="card-badge">${categoryLabels[product.category] || product.category}</div>
            <div class="card-image-wrap"><img src="${product.image}" alt="${product.title}" loading="lazy"></div>
            <div class="card-body">
                <h3 class="card-title" title="${product.title}">${product.title}</h3>
                <div class="card-rating">
                    <span class="stars">${'★'.repeat(Math.round(product.rating.rate))}${'☆'.repeat(5 - Math.round(product.rating.rate))}</span>
                    <span class="rating-value">${product.rating.rate}</span>
                </div>
                <div class="card-footer">
                    <span class="price">$${product.price.toFixed(2)}</span>
                    <button class="btn" onclick="addToCart(event)">Add to Cart</button>
                </div>
            </div>
        </article>
    `).join('');
}

// Micro interaction for cart button
window.addToCart = (e) => {
    const btn = e.target;
    btn.textContent = "Added! ✓";
    btn.style.background = "var(--success)";
    setTimeout(() => {
        btn.textContent = "Add to Cart";
        btn.style.background = "";
    }, 1200);
};

// Reset handler
function resetAllFilters() {
    searchQuery = ''; searchInput.value = ''; clearSearchBtn.hidden = true;
    activeCategory = 'all'; sortBy = 'default'; sortSelect.value = 'default';
    buildCategoryFilters(); applyFiltersAndRender();
}

// Event Listeners
searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    clearSearchBtn.hidden = !searchQuery;
    applyFiltersAndRender();
});

clearSearchBtn.addEventListener('click', () => { searchInput.value = ''; searchQuery = ''; clearSearchBtn.hidden = true; applyFiltersAndRender(); });
sortSelect.addEventListener('change', (e) => { sortBy = e.target.value; applyFiltersAndRender(); });
document.getElementById('reset-filters').addEventListener('click', resetAllFilters);
document.getElementById('retry-btn').addEventListener('click', loadProducts);

// Init
loadProducts();