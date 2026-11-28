// ////////////////////////////   category process start //////////////////////

let globalproducts = [];
let selectedCategory = "all";   
let selectedSort = "none";      
let searchQuery = "";

const container = document.getElementById("container");
const searchForm = document.querySelector('form[role="search"]');
const input = document.getElementById("input");
const resultCount = document.getElementById("resultCount");
const categoryButtons = document.querySelectorAll("#categoryButtons .pill");
const sortButtons = document.querySelectorAll("#sortButtons .pill");

fetch("https://fakestoreapi.com/products")
  .then((response) => {
    if (!response.ok) throw new Error("Network response was not ok");
    return response.json();
  })
  .then((products) => {
    globalproducts = products;
    applyFilters();
  })
  .catch((err) => {
    console.error("Error fetching products:", err);
    container.innerHTML = "<p class='text-center mt-4'>Data could not be loaded.</p>";
  });

function displayproduct(products) {
  container.innerHTML = products
    .map(
      (product) => `
        <div class="card" style="border: 1px solid #ccc; padding: 30px; margin: 35px; border-radius: 8px; width: 25%; display: inline-block; vertical-align: top;">
            <img src="${product.image}" alt="product image" style="width: 100%; height: 150px; object-fit: contain;">
            <h1 style="font-weight: 600; padding-top: 10px; margin-bottom: 10px; font-size: 16px; text-align: center; min-height: 50px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;" class="title">${product.title}</h1>
            <p style="font-size: large; padding-top: 12px; text-align: center; color: green; font-weight: bold;">price: $${product.price}</p>
            <button class="btnn" style="width: 50%; height: 35px; margin: 20px auto 0 auto; align-items: center; color: aliceblue; font-size: small; background-color: rgb(63, 151, 252); display: block; border: none; border-radius: 8px;">Add to Cart</button>
        </div>`
    )
    .join("");
}





function searchText(product) {
  let text = `${product.title} ${product.category}`.toLowerCase();
  if (product.category === "jewelery") {
    text += " jewelry jewellery jewelery jewels";
  }
  return text;
}

function applyFilters() {
  let filtered = [...globalproducts];

  // 1) category
  if (selectedCategory !== "all") {
    filtered = filtered.filter((p) => p.category === selectedCategory);
  }

  // 2) search
  const query = searchQuery.toLowerCase().trim();
  if (query !== "") {
    filtered = filtered.filter((p) => searchText(p).includes(query));
  }

  // 3) sort
  if (selectedSort === "low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (selectedSort === "high") {
    filtered.sort((a, b) => b.price - a.price);
  }

  resultCount.textContent = globalproducts.length
    ? `${filtered.length} of ${globalproducts.length} products`
    : "";

  if (filtered.length === 0) {
    container.innerHTML = `<h3 class='text-center head mt-3 mb-5'>No Products Found! Try searching something else.</h3>`;
  } else {
    displayproduct(filtered);
  }
}

function setActive(buttons, activeBtn) {
  buttons.forEach((b) => b.classList.toggle("active", b === activeBtn));
}

categoryButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedCategory = btn.dataset.category;
    setActive(categoryButtons, btn);
    applyFilters();
  });
});

sortButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedSort = btn.dataset.sort;
    setActive(sortButtons, btn);
    applyFilters();
  });
});

input.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  applyFilters();
});

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  searchQuery = input.value;
  applyFilters();
});



