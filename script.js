
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let reviews = JSON.parse(localStorage.getItem('reviews')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];


const cartSidebar = document.querySelector('.cart-sidebar');
const cartToggle = document.querySelector('.cart-icon');
const closeCartBtn = document.querySelector('.close-cart');
const navToggle = document.querySelector('.hamburger');


const foods = [
    { id: 1, name: 'Moroccan Lamb Tagine', price: 18.99, category: 'main', image: '[images.unsplash.com](https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=400)', desc: 'Slow-cooked lamb with apricots, almonds & aromatic spices', rating: 4.9, stock: 8, isVeg: false },
    { id: 2, name: 'Falafel Platter', price: 12.99, category: 'starter', image: '[images.unsplash.com](https://images.unsplash.com/photo-1542994983-9de74a8bb7f9?w=400)', desc: 'Crispy chickpea falafel with tahini & fresh salad', rating: 4.7, stock: 15, isVeg: true },
    { id: 3, name: 'Butter Chicken', price: 16.99, category: 'main', image: '[images.unsplash.com](https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400)', desc: 'Creamy tomato curry with tender chicken & naan', rating: 4.8, stock: 12, isVeg: false },
    { id: 4, name: 'Baklava', price: 8.99, category: 'dessert', image: '[images.unsplash.com](https://images.unsplash.com/photo-1542994983-9de74a8bb7f9?w=400)', desc: 'Layered phyllo pastry with nuts & honey syrup', rating: 4.9, stock: 20, isVeg: true },
    { id: 5, name: 'Hummus Trio', price: 9.99, category: 'starter', image: '[images.unsplash.com](https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400)', desc: 'Three flavors of creamy hummus with pita', rating: 4.6, stock: 18, isVeg: true },
    { id: 6, name: 'Shawarma Plate', price: 15.99, category: 'main', image: '[images.unsplash.com](https://images.unsplash.com/photo-1579586140626-0a78b4c494ad?w=400)', desc: 'Spiced chicken shawarma with garlic sauce & fries', rating: 4.8, stock: 10, isVeg: false }
];


document.addEventListener('DOMContentLoaded', function() {
    initSlideshow();
    initNavbar();
    initScrollAnimations();
    updateCartCount();
    renderFoods();
    renderCart();
    renderReviews();
});


function initSlideshow() {
    if (!document.querySelector('.slideshow-container')) return;
    
    const slides = document.querySelectorAll('.slide');
    let currentSlide = 0;
    
    setInterval(() => {
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }, 5000);
}


function initNavbar() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
}


function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    });
    
    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
}


function updateCartCount() {
    const countEl = document.querySelector('.cart-count');
    if (countEl) {
        countEl.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    }
}

function addMenuItem(name, price){

cart = JSON.parse(localStorage.getItem("cart")) || [];

// create unique id using name
let existingItem = cart.find(item => item.name === name);

if(existingItem){
existingItem.quantity += 1;
}else{
cart.push({
id: Date.now(),
name: name,
price: price,
image: "",
quantity: 1
});
}

localStorage.setItem("cart", JSON.stringify(cart));

updateSelectedFeast();
updateCartCount();
renderCart();

showNotification(name + " added to Curated Feast!", "success");
}

function removeFromCart(foodId) {
cart = cart.filter(item => String(item.id) !== String(foodId));
localStorage.setItem('cart', JSON.stringify(cart));
renderCart();
updateCartCount();
updateSelectedFeast();
}

function updateQuantity(foodId, change) {
const item = cart.find(item => String(item.id) === String(foodId));
if (item) {
item.quantity += change;
if (item.quantity <= 0) {
removeFromCart(foodId);
} else {
localStorage.setItem('cart', JSON.stringify(cart));
renderCart();
updateCartCount();
updateSelectedFeast();
}
}
}

function getTotalPrice() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
}


function renderFoods(filteredFoods = foods) {
    const container = document.querySelector('.food-grid') || document.querySelector('#food-grid');
    if (!container) return;
    
    container.innerHTML = filteredFoods.map(food => `
        <div class="food-card fade-in">
            <div class="food-image" style="background-image: url(${food.image})"></div>
            <div class="card-content">
                <h3 class="card-title">${food.name}</h3>
                <div class="card-price">$${food.price}</div>
                <p class="card-description">${food.desc}</p>
                <div class="stars">${'★'.repeat(Math.floor(food.rating))}</div>                
                <div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 1rem;">
                    <span style="font-size: 0.9rem; color: ${food.stock < 5 ? 'red' : '#666'};">
                        ${food.stock < 5 ? `Only ${food.stock} left!` : `${food.stock} available`}
                    </span>
                    ${favorites.includes(food.id) ? 
                        '<i class="fas fa-heart" style="color: red; cursor: pointer;" onclick="toggleFavorite(' + food.id + ')"></i>' : 
                        '<i class="far fa-heart" style="cursor: pointer;" onclick="toggleFavorite(' + food.id + ')"></i>'
                    }
                </div>
                <button class="add-to-cart" onclick="addToCart(${food.id})">
                    <i class="fas fa-cart-plus"></i> Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

function renderCart() {
    const container = document.querySelector('.cart-items');
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">Your cart is empty</p>';
    } else {
        container.innerHTML = cart.map(item => `
            <div class="cart-item">
                ${item.image ? `<img src="${item.image}" alt="${item.name}">` : ""}
                <div class="cart-item-info" style="flex: 1;">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">$${item.price}</div>
                    <div class="quantity-controls">
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button onclick="removeFromCart(${item.id})" style="background: #ff4444; color: white; border: none; padding: 0.5rem; border-radius: 5px; cursor: pointer;">Remove</button>
            </div>
        `).join('');
    }
    
    const totalEl = document.querySelector('.total-price');
    if (totalEl) totalEl.textContent = `$${getTotalPrice()}`;
}


function filterFoods(category = 'all') {
    const filtered = category === 'all' ? foods : foods.filter(food => food.category === category);
    renderFoods(filtered);
}


if (cartToggle) cartToggle.addEventListener('click', () => cartSidebar.classList.add('open'));
if (closeCartBtn) closeCartBtn.addEventListener('click', () => cartSidebar.classList.remove('open'));



function renderReviews() {
    const container = document.querySelector('.reviews-grid') || document.querySelector('#reviews-grid');
    if (!container || reviews.length === 0) return;
    
    container.innerHTML = reviews.map(review => `
        <div class="review-card fade-in">
            <div class="review-header">
                <strong class="review-author">${review.name}</strong>
                <span class="verified-tag">Verified Customer</span>
            </div>
            <div class="stars">${'★'.repeat(review.rating)}</div>           
            <p style="margin-top: 1rem; line-height: 1.6;">${review.message}</p>
            <small style="color: #666;">${review.date}</small>
        </div>
    `).join('');
}



function toggleFavorite(foodId) {
    const index = favorites.indexOf(foodId);
    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push(foodId);
    }
    localStorage.setItem('favorites', JSON.stringify(favorites));
    renderFoods();
}


function searchFoods(query) {
    const filtered = foods.filter(food => 
        food.name.toLowerCase().includes(query.toLowerCase()) ||
        food.desc.toLowerCase().includes(query.toLowerCase())
    );
    renderFoods(filtered);
}


function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? 'var(--primary-green)' : '#ff6b6b'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        z-index: 3000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Checkout
function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    const total = getTotalPrice();
    const orderSummary = cart.map(item => 
        `${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}`
    ).join('\n');
    
    alert(`Order Summary:\n\n${orderSummary}\n\nTotal: $${total}\n\nThank you for your order!`);
    
    // Clear cart
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
    updateCartCount();
    cartSidebar.classList.remove('open');
    showNotification('Order placed successfully!', 'success');
}

// Event Listeners for Filter Tabs
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('filter-tab')) {
        document.querySelectorAll('.filter-tab').forEach(tab => tab.classList.remove('active'));
        e.target.classList.add('active');
        filterFoods(e.target.dataset.category);
    }
});


document.addEventListener("DOMContentLoaded", function(){

const feedbackForm=document.getElementById("feedbackForm");
const stars=document.querySelectorAll(".star");
const moods=document.querySelectorAll(".mood-option");
const popup=document.getElementById("thankPopup");

let selectedRating=0;
let selectedMood="";


stars.forEach((star, index) => {
    star.addEventListener("click", function () {
        selectedRating = index + 1;

        
        stars.forEach(s => s.classList.remove("active"));

        
        for (let i = 0; i <= index; i++) {
            stars[i].classList.add("active");
        }
    });
});


moods.forEach((mood) => {
    mood.addEventListener("click", function () {
        selectedMood = this.textContent;

        
        moods.forEach(m => m.classList.remove("selected-mood"));

        
        this.classList.add("selected-mood");
    });
});

if(feedbackForm){
feedbackForm.addEventListener("submit",function(e){
e.preventDefault();

const name=feedbackForm.querySelector('input[type="text"]').value;
const email=feedbackForm.querySelector('input[type="email"]').value;
const message=feedbackForm.querySelector("textarea").value;

if(!name || !email || !message || selectedRating===0 || selectedMood===""){
showNotification("Please complete all feedback fields!", "error");
return;
}

const review={
id:Date.now(),
name:name,
rating:selectedRating,
message:message,
mood:selectedMood,
date:new Date().toLocaleDateString()
};

reviews.unshift(review);
localStorage.setItem("reviews", JSON.stringify(reviews));

popup.classList.add("show");

setTimeout(()=>{
popup.classList.remove("show");
},3000);

feedbackForm.reset();
selectedRating=0;
selectedMood="";

stars.forEach(s=>s.classList.remove("active"));
moods.forEach(m=>m.classList.remove("selected-mood"));

showNotification("Thank you for your feedback!", "success");
renderReviews();

});
}

});

const tableStatus=document.getElementById("tableStatus");

const reservationForm=document.getElementById("reservationForm");
const bookingPopup=document.getElementById("bookingPopup");
if(reservationForm){

reservationForm.addEventListener("submit",function(e){
e.preventDefault();

bookingPopup.classList.add("show");

setTimeout(()=>{
bookingPopup.classList.remove("show");
reservationForm.reset();
},3000);
});
}

function updateTableAvailability(){
if(tableStatus){
let tables=Math.floor(Math.random()*20)+1;
tableStatus.textContent="Tables Available: "+tables;
}
}

setInterval(updateTableAvailability,5000);


function placeLoginOrder(){
const customerName=document.getElementById("customerName").value;
const tableNumber=document.getElementById("tableNumber").value;


if(customerName==="" || tableNumber===""){
showNotification("Please enter customer name and table number","error");
return;
}

showNotification("✨ Royal Order Confirmed!","success");

localStorage.removeItem("cart");
cart=[];
updateSelectedFeast();
updateCartCount();
renderCart();

setTimeout(()=>{
window.location.href="index.html";
},2000);
}

/* Arabian Live Order Tracker Animation */
const trackerSteps=document.querySelectorAll("#orderTracker li");
let currentStep=0;

function updateOrderTracker(){
const trackerSteps = document.querySelectorAll("#orderTracker li");

if(trackerSteps.length === 0) return;

trackerSteps.forEach(step => step.classList.remove("active-step"));

if(currentStep >= trackerSteps.length){
currentStep = 0;
}

trackerSteps[currentStep].classList.add("active-step");

currentStep++;
}

setInterval(updateOrderTracker,3000);

function updateSelectedFeast(){
const container=document.getElementById("selectedDishesContainer");

if(!container) return;

container.innerHTML="";

if(cart.length===0){
container.innerHTML="<p id='emptyMessage'>No dishes selected yet</p>";

document.getElementById("cartSubtotal").innerText="0";
document.getElementById("cartGST").innerText="0";
document.getElementById("cartTotal").innerText="0";
return;
}

let subtotal=0;

cart.forEach(item=>{
let itemTotal=item.price*item.quantity;
subtotal+=itemTotal;

container.innerHTML += `
<div class="selected-dish-card">
<h4>${item.name}</h4>
<p>Price: ₹${item.price}</p>
<p>Quantity: ${item.quantity}</p>
<p>Total: ₹${itemTotal}</p>

<button onclick="removeSelectedDish('${item.name}')" class="remove-btn">

Remove
</button>
</div>
`;
});


let gst=subtotal*0.18;
let total=subtotal+gst;

document.getElementById("cartSubtotal").innerText=subtotal.toFixed(2);
document.getElementById("cartGST").innerText=gst.toFixed(2);
document.getElementById("cartTotal").innerText=total.toFixed(2);
}

function removeSelectedDish(foodName){
cart = cart.filter(item => item.name !== foodName);

localStorage.setItem("cart", JSON.stringify(cart));

updateSelectedFeast();
updateCartCount();
renderCart();
}


function celebrateMood(selectedEmoji){

const allEmojis = document.querySelectorAll(".emoji");
allEmojis.forEach(emoji=>{
emoji.classList.remove("selected");
});

selectedEmoji.classList.add("selected");

const container = document.getElementById("celebration-container");

for(let i=0;i<25;i++){
let confetti = document.createElement("div");
confetti.classList.add("confetti");

const symbols = ["🎉","✨","💖","🎊","🌟"];
confetti.innerHTML = symbols[Math.floor(Math.random()*symbols.length)];

confetti.style.left = Math.random()*100 + "vw";
confetti.style.top = "-20px";

container.appendChild(confetti);

setTimeout(()=>{
confetti.remove();
},2000);
}
}

function confirmOrder(){

let subtotal = 0;
let gst = 0;
let total = 0;
let time = 0;

/* Example values (replace with your actual cart logic later) */
subtotal = 500;   // sample
gst = subtotal * 0.05;
total = subtotal + gst;
time = Math.floor(Math.random()*20) + 10; // 10–30 mins

/* Update left cart */
document.getElementById("subtotal").innerText = "₹" + subtotal;
document.getElementById("gst").innerText = "₹" + gst;
document.getElementById("total").innerText = "₹" + total;
document.getElementById("time").innerText = time + " mins";

/* Show confirmation */
alert("🎉 Thank you for ordering!\nYour food will arrive in " + time + " minutes.");
}

