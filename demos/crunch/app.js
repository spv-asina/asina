"use strict";
const products = [{"id":"choco","name":"Choco Boom","price":299},{"id":"fruity","name":"Fruity Mix","price":299},{"id":"honey","name":"Honey Crunch","price":299}];
const $ = id => document.getElementById(id);
const money = n => new Intl.NumberFormat("ru-RU").format(n)+" ₽";
const key = "crunch-demo-cart-v1";
const consentKey = "crunch-demo-metrika-consent-v1";
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function write(key,val){try{localStorage.setItem(key,val)}catch{}}
function byId(id){return products.find(p=>p.id===id)}
let cart = {};
try{const saved=JSON.parse(read(key)||"{}");for(const p of products){const n=Number(saved?.[p.id]);if(Number.isInteger(n)&&n>0)cart[p.id]=Math.min(99,n)}}catch{}
let analyticsAllowed=read(consentKey)==="yes",analyticsStarted=false;
const counter=Number(window.CRUNCH_METRIKA_ID||0);
const validCounter=Number.isSafeInteger(counter)&&counter>0;
window.dataLayer=window.dataLayer||[];
function startAnalytics(){
 if(!analyticsAllowed||!validCounter||analyticsStarted)return;
 analyticsStarted=true;
 window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};
 window.ym.l=Date.now();
 window.ym(counter,"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:false,ecommerce:"dataLayer"});
 const script=document.createElement("script");script.async=true;script.src="https://mc.yandex.ru/metrika/tag.js";document.head.append(script);
}
function goal(name,params={}){if(analyticsStarted&&analyticsAllowed&&typeof window.ym==="function")window.ym(counter,"reachGoal",name,params)}
function ecommerce(action,items){if(!analyticsStarted||!analyticsAllowed||!items.length)return;window.dataLayer.push({ecommerce:{currencyCode:"RUB",[action]:{products:items.map(x=>({id:x.id,name:byId(x.id).name,price:byId(x.id).price,quantity:x.quantity,brand:"CRUNCH!"}))}}})}
function updateAnalyticsStatus(){
 $("analyticsStatus").textContent=!validCounter?"Счётчик ещё не настроен. Данные не отправляются.":analyticsAllowed?"Аналитика разрешена.":"Аналитика не разрешена.";
}
function setConsent(allowed){
 const wasStarted=analyticsStarted;analyticsAllowed=allowed;write(consentKey,allowed?"yes":"no");$("consent").hidden=true;updateAnalyticsStatus();
 if(allowed){startAnalytics();if($("privacyDialog").open)$("privacyDialog").close()}else if(wasStarted){if(typeof window.ym==="function")window.ym(counter,"destruct");location.reload()}else if($("privacyDialog").open)$("privacyDialog").close();
}
if(validCounter&&read(consentKey)===null)$("consent").hidden=false;
startAnalytics();updateAnalyticsStatus();
$("consentYes").addEventListener("click",()=>setConsent(true));$("consentNo").addEventListener("click",()=>setConsent(false));
$("allowAnalytics").addEventListener("click",()=>setConsent(true));$("denyAnalytics").addEventListener("click",()=>setConsent(false));
$("privacySettings").addEventListener("click",()=>{updateAnalyticsStatus();openDialog("privacyDialog")});
let toastTimer;
function notify(msg){$("toast").textContent=msg;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,2500)}
function items(){return products.filter(p=>cart[p.id]>0).map(p=>({id:p.id,quantity:cart[p.id]}))}
function total(){return items().reduce((s,x)=>s+byId(x.id).price*x.quantity,0)}
function render(){
 $("cartCount").textContent=items().reduce((s,x)=>s+x.quantity,0);
 $("cartTotal").textContent=money(total());$("checkoutTotal").textContent=money(total());$("checkoutButton").disabled=!items().length;
 $("cartItems").innerHTML=items().length?items().map(x=>{const p=byId(x.id);return '<article class="cart-row"><img src="assets/'+p.id+'.svg" alt=""><div><h3>'+p.name+'</h3><span>'+money(p.price)+' / 300 г</span><div class="qty"><button type="button" data-minus="'+p.id+'" aria-label="Уменьшить количество '+p.name+'">−</button><span>'+x.quantity+'</span><button type="button" data-plus="'+p.id+'" aria-label="Увеличить количество '+p.name+'">+</button></div></div><div><strong>'+money(p.price*x.quantity)+'</strong><button type="button" class="remove" data-remove="'+p.id+'">Удалить</button></div></article>'}).join(""):'<p class="empty">Пока здесь пусто. Самое время выбрать завтрак!</p>';
}
function change(id,delta){
 const p=byId(id);if(!p)return;
 const old=cart[id]||0,n=Math.min(99,Math.max(0,old+delta));if(old===n){if(n===99)notify("Максимум 99 шт.");return}
 if(n)cart[id]=n;else delete cart[id];write(key,JSON.stringify(cart));render();
 const amount=Math.abs(n-old),action=n>old?"add":"remove";
 ecommerce(action,[{id,quantity:amount}]);goal(action==="add"?"add_to_cart":"remove_from_cart",{product:id,quantity:amount,cart_total:total()});
}
function openDialog(id){const d=$(id);if(!d.open){d.showModal();document.body.style.overflow="hidden"}}
document.querySelectorAll("dialog").forEach(d=>{d.addEventListener("close",()=>{if(!document.querySelector("dialog[open]"))document.body.style.overflow=""});d.addEventListener("click",e=>{if(e.target===d)d.close()})});
document.addEventListener("click",e=>{
 const button=e.target.closest("button");if(button){const d=button.dataset;
 if(d.add){change(d.add,1);notify(byId(d.add).name+" добавлен в корзину")}
 if(d.plus)change(d.plus,1);if(d.minus)change(d.minus,-1);if(d.remove)change(d.remove,-(cart[d.remove]||0));
 if(d.close)$(d.close).close();
 }
 const link=e.target.closest("[data-goal]");if(link)goal(link.dataset.goal);
});
$("openCart").addEventListener("click",()=>{openDialog("cartDrawer");goal("open_cart",{cart_total:total()})});
$("checkoutButton").addEventListener("click",()=>{if(!items().length)return;$("cartDrawer").close();$("checkoutForm").reset();$("checkoutContent").hidden=false;$("successMessage").hidden=true;openDialog("checkoutModal");goal("begin_checkout",{cart_total:total(),quantity:items().reduce((s,x)=>s+x.quantity,0)})});
$("checkoutForm").addEventListener("submit",e=>{
 e.preventDefault();if(!items().length||!$("checkoutForm").reportValidity())return;
 const orderNumber="CR-"+Date.now().toString().slice(-8),value=total(),quantity=items().reduce((s,x)=>s+x.quantity,0);
 // No form fields, real payment or actual order data are sent or stored.
 goal("demo_order_complete",{demo_total:value,quantity});
 $("orderNumber").textContent="Номер демо-заказа: "+orderNumber;
 $("checkoutForm").reset();cart={};write(key,JSON.stringify(cart));render();$("checkoutContent").hidden=true;$("successMessage").hidden=false;$("successMessage").querySelector("button").focus();
});
function closeMenu(){$("nav").classList.remove("open");$("menuToggle").setAttribute("aria-expanded","false")}
$("menuToggle").addEventListener("click",()=>{const open=$("nav").classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(open))});
$("nav").addEventListener("click",e=>{if(e.target.closest("a"))closeMenu()});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});
let viewed=false;
if("IntersectionObserver"in window){const obs=new IntersectionObserver(entries=>{if(!viewed&&entries.some(e=>e.isIntersecting)){viewed=true;goal("view_catalog");obs.disconnect()}},{threshold:.1});obs.observe($("catalog"))}
render();