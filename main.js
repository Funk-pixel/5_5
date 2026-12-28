'use strict';
const $=s=>document.querySelector(s);
const cardsRestaurants=$('.cards-restaurants'),cardsMenu=$('.cards-menu');
let partners=[],login=localStorage.getItem('deliveryFoodLogin')||'',requestId=0;
const cart=new Map();
async function getData(url){const response=await fetch(url);if(!response.ok)throw new Error('Помилка завантаження '+url+': '+response.status);return await response.json();}
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function info({stars,price,kitchen}){return '<span class="rating">★ '+escape(stars)+'</span><span>від '+escape(price)+' ₴</span><span>'+escape(kitchen)+'</span>';}
function createCardRestaurant({image,kitchen,name,price,products,stars,time_of_delivery}){
const card=document.createElement('a');card.className='card card-restaurant';card.href='#menu';card.dataset.products=products;
card.innerHTML='<img class="card-image" src="'+escape(image)+'" alt="'+escape(name)+'"><div class="card-text"><div class="card-heading"><h3 class="card-title">'+escape(name)+'</h3><span class="card-tag">'+escape(time_of_delivery)+' хвилин</span></div><div class="card-info">'+info({stars,price,kitchen})+'</div></div>';cardsRestaurants.append(card);}
function createCardGood({description,id,image,name,price}){const card=document.createElement('div');card.className='card';card.innerHTML='<img class="card-image" src="'+escape(image)+'" alt="'+escape(name)+'"><div class="card-text"><h3 class="card-title">'+escape(name)+'</h3><p class="ingredients">'+escape(description)+'</p><div class="card-buttons"><button>У кошик</button><strong>'+escape(price)+' ₴</strong></div></div>';card.querySelector('button').onclick=()=>{const item=cart.get(id)||{name,price,count:0};item.count++;cart.set(id,item);renderCart();};cardsMenu.append(card);}
function renderRestaurants(){cardsRestaurants.replaceChildren();partners.filter(r=>r.name.toLowerCase().includes($('#search').value.toLowerCase())).forEach(createCardRestaurant);}
async function openGoods(event){const card=event.target.closest('.card-restaurant');if(!card)return;event.preventDefault();if(!login){openAuth();return;}
const restaurant=partners.find(r=>r.products===card.dataset.products);if(!restaurant)return;
const current=++requestId;cardsMenu.replaceChildren();$('.restaurant-title').textContent=restaurant.name;$('.restaurant-info').innerHTML=info(restaurant);
$('.container-promo').hidden=true;$('.restaurants').hidden=true;$('.menu').hidden=false;$('#status').textContent='Завантаження меню...';
try{const data=await getData('./db/'+restaurant.products);if(current!==requestId)return;data.forEach(createCardGood);$('#status').textContent='';}
catch(error){if(current===requestId)$('#status').textContent=error.message;}window.scrollTo(0,0);}
function showRestaurants(){requestId++;$('.container-promo').hidden=false;$('.restaurants').hidden=false;$('.menu').hidden=true;$('#status').textContent='';}
function renderAuth(){$('#user').textContent=login;$('#auth').hidden=!!login;$('#logout').hidden=!login;$('#cart').hidden=!login;}
function openAuth(){document.querySelectorAll('#loginForm input').forEach(x=>x.classList.remove('invalid'));$('#authDialog').showModal();}
$('#auth').onclick=openAuth;$('#loginForm').onsubmit=e=>{e.preventDefault();const inputs=[$('#login'),$('#password')];inputs.forEach(x=>x.classList.toggle('invalid',!x.value.trim()));if(inputs.some(x=>!x.value.trim()))return;login=inputs[0].value.trim();localStorage.setItem('deliveryFoodLogin',login);$('#authDialog').close();e.target.reset();renderAuth();};
$('#logout').onclick=()=>{login='';localStorage.removeItem('deliveryFoodLogin');cart.clear();renderCart();renderAuth();showRestaurants();};
function renderCart(){const box=$('#cartItems');box.replaceChildren();let total=0,count=0;for(const [id,item] of cart){total+=item.price*item.count;count+=item.count;const row=document.createElement('div');row.className='food-row';row.innerHTML='<span>'+escape(item.name)+'</span><button>-</button><span>'+item.count+'</span><button>+</button>';const [minus,plus]=row.querySelectorAll('button');minus.onclick=()=>{if(--item.count===0)cart.delete(id);renderCart();};plus.onclick=()=>{item.count++;renderCart();};box.append(row);}$('#total').textContent='Разом: '+total+' ₴';$('#cart').textContent='Кошик ('+count+')';}
$('#cart').onclick=()=>{renderCart();$('#cartDialog').showModal();};$('#clear').onclick=()=>{cart.clear();renderCart();};$('#order').onclick=()=>{if(cart.size){alert('Демонстраційне замовлення оформлено');cart.clear();renderCart();$('#cartDialog').close();}};
document.querySelectorAll('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close();});});
cardsRestaurants.addEventListener('click',openGoods);$('#back').onclick=showRestaurants;$('.logo').onclick=e=>{e.preventDefault();showRestaurants();};$('#search').oninput=renderRestaurants;
renderAuth();renderCart();getData('./db/partners.json').then(data=>{partners=data;renderRestaurants();}).catch(error=>{$('#status').textContent=error.message;});

