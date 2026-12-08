var WA_PHONE = "996551455483"; // номер кафе в формате 996XXXXXXXXX
var MENU = [
 {c:"Кофе",items:[
  ["Эспрессо","Двойной, 60 мл",120],["Капучино","Эспрессо, молоко, плотная пена, 250 мл",190],["Латте","Мягкий, с молочной пеной, 350 мл",210],["Флэт уайт","Двойной эспрессо с молоком, 200 мл",220],["Айс-латте","Эспрессо, молоко, лёд, 400 мл",230]]},
 {c:"Чай",items:[
  ["Чёрный с бергамотом","Чайник 600 мл",150],["Зелёный жасминовый","Чайник 600 мл",150],["Облепиховый","Облепиха, мёд, имбирь, 500 мл",220],["Масала","Чёрный чай, специи, молоко, 300 мл",190]]},
 {c:"Завтраки",items:[
  ["Сырники","Три штуки, сметана, джем",260],["Омлет с овощами","Три яйца, томаты, перец, зелень",290],["Овсяная каша","На молоке, ягоды, мёд",210],["Авокадо-тост","Хлеб на закваске, яйцо пашот",340]]},
 {c:"Горячее",items:[
  ["Лагман","Тянутая лапша, говядина, овощи",380],["Плов","Говядина, морковь, нут, чеснок",420],["Манты","Пять штук, говядина с луком",360],["Бешбармак","Конина, лапша, лук, бульон",560]]},
 {c:"Десерты",items:[
  ["Чизкейк","Классический, ягодный соус",260],["Медовик","Домашний, со сметанным кремом",230],["Пахлава","Грецкий орех, мёд",190],["Мороженое","Три шарика на выбор",200]]}
];
var cart = {}, mode = "pickup", sent = null, draft = {};
var $ = function(id){return document.getElementById(id)};
function fmt(n){return n.toLocaleString("ru-RU")+" сом"}
function key(ci,ii){return ci+"-"+ii}
function find(k){var p=k.split("-");var it=MENU[p[0]].items[p[1]];return {name:it[0],price:it[2]}}
function totals(){var q=0,s=0;for(var k in cart){q+=cart[k];s+=cart[k]*find(k).price}return {q:q,s:s}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

function renderMenu(){
  var t="",m="";
  MENU.forEach(function(cat,ci){
    t+='<button data-go="c'+ci+'"'+(ci===0?' class="on"':'')+'>'+cat.c+'</button>';
    m+='<section id="c'+ci+'"><h2>'+cat.c+'</h2>';
    cat.items.forEach(function(it,ii){
      m+='<div class="item"><div><h3>'+esc(it[0])+'</h3><p>'+esc(it[1])+'</p><div class="price">'+fmt(it[2])+'</div></div><div class="ctl" data-k="'+key(ci,ii)+'"></div></div>';
    });
    m+='</section>';
  });
  $("tabs").innerHTML=t;$("menu").innerHTML=m;
  document.querySelectorAll(".ctl").forEach(function(el){ctl(el)});
}
function ctl(el){
  var k=el.getAttribute("data-k"),n=cart[k]||0;
  el.innerHTML=n?'<button class="step" data-d="-1" aria-label="Убрать одну порцию">−</button><span class="qty">'+n+'</span><button class="step" data-d="1" aria-label="Добавить ещё одну порцию">+</button>':'<button class="add" data-d="1">Добавить</button>';
}
function change(k,d){
  cart[k]=(cart[k]||0)+d;if(cart[k]<=0)delete cart[k];
  var el=document.querySelector('.ctl[data-k="'+k+'"]');if(el)ctl(el);
  bar();if($("sheet").classList.contains("open"))renderCart();
}
function bar(){
  var t=totals();$("bar").hidden=!t.q;
  $("barQty").textContent="Корзина · "+t.q;$("barSum").textContent=fmt(t.s);
}
function renderCart(){
  var t=totals(),h='<button class="close" id="x" aria-label="Закрыть">×</button>';
  if(sent){
    h+='<h2>Заказ №'+sent.no+'</h2><p>Нажмите «Отправить в WhatsApp», чтобы кафе получило заказ и подтвердило его.</p><div class="empty" style="white-space:pre-line;color:var(--ink)">'+esc(sent.text)+'</div>'+
    '<button class="cta" id="wa">Отправить в WhatsApp</button><button class="ghost" id="cp">Скопировать заказ</button><button class="ghost" id="nw">Новый заказ</button><div class="err" id="msg"></div>';
    $("panel").innerHTML=h;return;
  }
  h+='<h2>Ваш заказ</h2>';
  if(!t.q){h+='<div class="empty">Корзина пуста. Добавьте блюда из меню.</div>';$("panel").innerHTML=h;return}
  Object.keys(cart).forEach(function(k){
    var it=find(k);
    h+='<div class="row"><div><strong>'+esc(it.name)+'</strong><div class="price" style="margin:0;font-weight:500;color:var(--muted)">'+fmt(it.price*cart[k])+'</div></div><div class="ctl" style="display:flex"><button class="step" data-cd="-1" data-ck="'+k+'" aria-label="Убрать">−</button><span class="qty">'+cart[k]+'</span><button class="step" data-cd="1" data-ck="'+k+'" aria-label="Добавить">+</button></div></div>';
  });
  h+='<div class="total"><span>Итого</span><span>'+fmt(t.s)+'</span></div>'+
  '<div class="seg" role="group" aria-label="Способ получения"><button data-m="pickup"'+(mode==="pickup"?' class="on"':'')+'>Самовывоз</button><button data-m="delivery"'+(mode==="delivery"?' class="on"':'')+'>Доставка</button></div>'+
  '<label for="nm">Имя</label><input id="nm" type="text" autocomplete="name">'+
  '<label for="ph">Телефон</label><input id="ph" type="tel" autocomplete="tel" placeholder="+996 ___ ___ ___">'+
  (mode==="delivery"?'<label for="ad">Адрес доставки</label><input id="ad" type="text" autocomplete="street-address">':'')+
  '<label for="cm">Комментарий</label><textarea id="cm" rows="2"></textarea>'+
  '<div class="err" id="msg"></div><button class="cta" id="go">Оформить заказ · '+fmt(t.s)+'</button>';
  $("panel").innerHTML=h;
}
function keep(){var o={};["nm","ph","ad","cm"].forEach(function(i){var e=$(i);if(e)o[i]=e.value});return o}
function restore(){for(var i in draft){var e=$(i);if(e)e.value=draft[i]}}
function submit(){
  var nm=$("nm").value.trim(),ph=$("ph").value.trim(),ad=$("ad")?$("ad").value.trim():"",cm=$("cm").value.trim();
  if(!nm){$("msg").textContent="Укажите имя.";return}
  if(ph.replace(/\D/g,"").length<9){$("msg").textContent="Укажите телефон: не меньше 9 цифр.";return}
  if(mode==="delivery"&&!ad){$("msg").textContent="Укажите адрес доставки.";return}
  var t=totals(),no=Math.floor(1000+Math.random()*9000),L=["Заказ №"+no];
  Object.keys(cart).forEach(function(k){var it=find(k);L.push(it.name+" × "+cart[k]+" — "+fmt(it.price*cart[k]))});
  L.push("Итого: "+fmt(t.s));
  L.push(mode==="delivery"?"Доставка: "+ad:"Самовывоз");
  L.push("Имя: "+nm);L.push("Телефон: "+ph);if(cm)L.push("Комментарий: "+cm);
  sent={no:no,text:L.join("\n")};renderCart();
}
document.addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;
  if(b.hasAttribute("data-go")){var s=$(b.getAttribute("data-go"));if(s)s.scrollIntoView();return}
  if(b.hasAttribute("data-d")){change(b.closest(".ctl").getAttribute("data-k"),+b.getAttribute("data-d"));return}
  if(b.hasAttribute("data-cd")){draft=keep();change(b.getAttribute("data-ck"),+b.getAttribute("data-cd"));restore();return}
  if(b.hasAttribute("data-m")){draft=keep();mode=b.getAttribute("data-m");renderCart();restore();return}
  if(b.id==="openCart"){renderCart();$("sheet").classList.add("open");return}
  if(b.id==="x"){$("sheet").classList.remove("open");return}
  if(b.id==="go"){submit();return}
  if(b.id==="wa"){window.open("https://wa.me/"+WA_PHONE+"?text="+encodeURIComponent(sent.text),"_blank","noopener");return}
  if(b.id==="cp"){try{navigator.clipboard.writeText(sent.text).then(function(){$("msg").textContent="Скопировано."},function(){$("msg").textContent="Не удалось скопировать."})}catch(x){$("msg").textContent="Не удалось скопировать."}return}
  if(b.id==="nw"){cart={};sent=null;draft={};renderMenu();bar();$("sheet").classList.remove("open");return}
});
$("sheet").addEventListener("click",function(e){if(e.target===this)this.classList.remove("open")});
document.addEventListener("keydown",function(e){if(e.key==="Escape")$("sheet").classList.remove("open")});
function spy(){
  var y=window.scrollY+120,cur=0;
  MENU.forEach(function(_,i){var s=$("c"+i);if(s&&s.offsetTop<=y)cur=i});
  document.querySelectorAll("#tabs button").forEach(function(b,i){b.classList.toggle("on",i===cur)});
}
window.addEventListener("scroll",spy,{passive:true});
renderMenu();