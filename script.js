const foodContainer = document.getElementById("food-container");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const foodCount = document.getElementById("food-count");
const cartCount = document.getElementById("cart-count");

let allFoods = [];
let selectedCategory = "All";

const fallbackImage =
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600";

function getCart() {
    try {
        return JSON.parse(localStorage.getItem("cafeteriaCart")) || [];
    } catch {
        return [];
    }
}

function updateCartCount() {
    const cart = getCart();
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);

    if (cartCount) {
        cartCount.textContent = total;
    }
}

function addToCart(foodId) {
    const food = allFoods.find(item => item.id === foodId);

    if (!food) return;

    const cart = getCart();
    const existingItem = cart.find(item => item.id === foodId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: food.id,
            name: food.name,
            price: food.price,
            image: food.image || fallbackImage,
            quantity: 1
        });
    }

    localStorage.setItem("cafeteriaCart", JSON.stringify(cart));
    updateCartCount();

    alert(food.name + " added to your cart!");
}

function displayFoods(foods) {
    if (!foodContainer) return;

    foodContainer.innerHTML = "";

    if (foods.length === 0) {
        foodContainer.innerHTML =
            "<p class='menu-message'>No food found. Try another search.</p>";

        if (foodCount) foodCount.textContent = "0 meals found";
        return;
    }

    if (foodCount) {
        foodCount.textContent = foods.length + " meals available";
    }

    foods.forEach(food => {
        const card = document.createElement("article");
        card.className = "food-card";

        const image = document.createElement("img");
        image.src = food.image || fallbackImage;
        image.alt = food.name;
        image.loading = "lazy";
        image.onerror = function () {
            this.onerror = null;
            this.src = fallbackImage;
        };

        const details = document.createElement("div");
        details.className = "food-details";

        const name = document.createElement("h3");
        name.textContent = food.name;

        const description = document.createElement("p");
        description.textContent = food.description || "Delicious and freshly prepared.";

        const price = document.createElement("strong");
        price.textContent = "KSh " + Number(food.price).toLocaleString("en-KE");

        const button = document.createElement("button");
        button.className = "add-to-cart";
        button.textContent = "Add to Cart";
        button.addEventListener("click", () => addToCart(food.id));

        details.append(name, description, price, button);
        card.append(image, details);
        foodContainer.appendChild(card);
    });
}

function filterFoods() {
    const searchTerm = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    const filteredFoods = allFoods.filter(food => {
        const matchesSearch =
            food.name.toLowerCase().includes(searchTerm) ||
            (food.description || "").toLowerCase().includes(searchTerm);

        const matchesCategory =
            selectedCategory === "All" ||
            food.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayFoods(filteredFoods);
}

async function loadFoods() {
    if (!foodContainer) return;

    try {
        const response = await fetch("data/menu.json");

        if (!response.ok) {
            throw new Error("Could not load the food menu.");
        }

        const data = await response.json();

        if (!Array.isArray(data.foodItems)) {
            throw new Error("The menu data format is incorrect.");
        }

        allFoods = data.foodItems;
        filterFoods();

    } catch (error) {
        foodContainer.innerHTML =
            "<p class='menu-message'>Unable to load meals. Please check the menu data file.</p>";

        console.error(error);
    }
}

if (searchInput) {
    searchInput.addEventListener("input", filterFoods);
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(item => item.classList.remove("active"));

        button.classList.add("active");
        selectedCategory = button.dataset.category;

        filterFoods();
    });
});

updateCartCount();
loadFoods();
