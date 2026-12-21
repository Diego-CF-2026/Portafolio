'use strict';
const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const navLinks = [...nav.querySelectorAll('a')];
function setMenu(open) {
 nav.classList.toggle('show', open);
 menu.setAttribute('aria-expanded', String(open));
 menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
 menu.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('show')));
document.addEventListener('click', e => {if (!menu.contains(e.target)) setMenu(false)});
document.addEventListener('keydown', e => {
 if (e.key === 'Escape' && nav.classList.contains('show')) {setMenu(false);menu.focus()}
});
function syncLinks(){
 const visible = navLinks.filter(a => document.querySelector(a.hash).getBoundingClientRect().top < 155).pop();
 navLinks.forEach(a => {
  if (a === visible) a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 });
}
window.addEventListener('scroll',syncLinks,{passive:true});
syncLinks();
const filters = document.querySelectorAll('[data-filter]');
const projects = document.querySelectorAll('[data-categories]');
filters.forEach(b => b.addEventListener('click', () => {
 const f = b.dataset.filter;
 filters.forEach(k => k.setAttribute('aria-pressed',String(k === b)));
 let count = 0;
 projects.forEach(article => {
  article.hidden = f !== 'todos' && !article.dataset.categories.split(' ').includes(f);
  if (!article.hidden) count++;
 });
 document.getElementById('result').textContent = count === 1 ? '1 proyecto' : count + ' proyectos';
 syncLinks();
}));
const dialog = document.getElementById('project');
const viewer = document.getElementById('viewer');
const stage = viewer.querySelector('.viewer-stage');
const zoomButton = viewer.querySelector('.viewer-zoom');
let navigate;

function setZoom(enlarged, x = .5, y = .5) {
 viewer.classList.toggle('enlarged',enlarged);
 const label = enlarged ? 'Ajustar imagen' : 'Acercar imagen';
 zoomButton.title = label;
 zoomButton.setAttribute('aria-label',label);
 stage.scrollLeft = stage.scrollWidth * x - stage.clientWidth / 2;
 stage.scrollTop = stage.scrollHeight * y - stage.clientHeight / 2;
}
function renderSlide(image,label,index,total) {
 const slide = image.cloneNode(true);
 slide.draggable = false;
 slide.style.setProperty('--ratio',image.width / image.height);
 stage.replaceChildren(slide);
 viewer.querySelector('.viewer-label').textContent = label;
 viewer.querySelector('.viewer-count').textContent = (index+1) + ' / ' + total;
 setZoom(false);
}
viewer.querySelector('.viewer-prev').addEventListener('click',()=>navigate(-1));
viewer.querySelector('.viewer-next').addEventListener('click',()=>navigate(1));
viewer.querySelector('.viewer-close').addEventListener('click',()=>viewer.close());
viewer.addEventListener('click',e=>{
 if (e.target===viewer || e.target===stage) viewer.close();
});
viewer.addEventListener('keydown',e=>{
 if (e.altKey || e.ctrlKey || e.metaKey) return;
 if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
  e.preventDefault();
  navigate(e.key==='ArrowLeft' ? -1 : 1);
 }
});
zoomButton.addEventListener('click',()=>setZoom(!viewer.classList.contains('enlarged')));

let gesture;
stage.addEventListener('pointerdown',e=>{
 if (!e.isPrimary || e.button!==0) {gesture=null;return}
 gesture = {x:e.clientX,y:e.clientY,left:stage.scrollLeft,top:stage.scrollTop};
});
stage.addEventListener('pointermove',e=>{
 if (!gesture || e.pointerType!=='mouse' || !viewer.classList.contains('enlarged')) return;
 if (!(e.buttons & 1)) {gesture=null;return}
 stage.scrollLeft = gesture.left + gesture.x - e.clientX;
 stage.scrollTop = gesture.top + gesture.y - e.clientY;
});
stage.addEventListener('pointercancel',()=>{gesture=null});
stage.addEventListener('pointerup',e=>{
 if (!gesture) return;
 const dx = e.clientX-gesture.x, dy = e.clientY-gesture.y;
 gesture = null;
 const enlarged = viewer.classList.contains('enlarged');
 if (!enlarged && Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.4) {
  navigate(dx<0 ? 1 : -1);
 } else if (e.target.tagName==='IMG' && Math.hypot(dx,dy)<8) {
  const box = e.target.getBoundingClientRect();
  setZoom(!enlarged,(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height);
 }
});

function showView(gallery,index){
 gallery.querySelectorAll('.shot').forEach((shot,i) => {shot.hidden=i!==index});
 gallery.querySelectorAll('button[data-view]').forEach(b => b.setAttribute('aria-pressed',String(Number(b.dataset.view)===index)));
}
document.querySelectorAll('[data-project]').forEach(b => {
 const template = document.getElementById('info-' + b.dataset.project);
 const card = b.closest('.card');
 const cover = card.querySelector('.cover');
 const controls = template.content.querySelector('.panel-views').cloneNode(true);
 const images = template.content.querySelectorAll('.shot img');
 let selected = 0;
 card.querySelector('.meta').replaceWith(controls);

 const name = card.querySelector('h3').textContent;
 const expand = document.createElement('button');
 expand.type = 'button';
 expand.className = 'expand-cover';
 expand.setAttribute('aria-haspopup','dialog');
 expand.setAttribute('aria-label','Ampliar capturas de ' + name);
 expand.append(template.content.querySelector('.zoom').cloneNode(true));
 expand.addEventListener('click',openViewer);
 cover.append(expand);

 const previews = [];
 if (cover.classList.contains('phone')) {
  for (const offset of [-1,1]) {
   const preview = document.createElement('button');
   preview.type = 'button';
   preview.className = 'phone-preview';
   preview.tabIndex = -1;
   preview.setAttribute('aria-haspopup','dialog');
   preview.addEventListener('click',e=>{
    selectView(e);
    openViewer();
   });
   cover.append(preview);
   previews.push({preview,offset});
  }
  updatePreviews();
 }
 function updatePreviews() {
  for (const {preview,offset} of previews) {
   const i = (selected + offset + images.length) % images.length;
   preview.dataset.view = i;
   preview.setAttribute('aria-label','Ampliar captura de ' + controls.children[i].textContent);
   const image = images[i].cloneNode(true);
   image.alt = '';
   image.loading = 'lazy';
   preview.replaceChildren(image);
  }
 }
 function selectView(e) {
  const button = e.target.closest('button[data-view]');
  if (!button) return;
  setView(Number(button.dataset.view));
 }
 function setView(index) {
  selected = (index + images.length) % images.length;
  showView(controls,selected);
  cover.firstElementChild.replaceWith(images[selected].cloneNode(true));
  updatePreviews();
  if (dialog.open) showView(dialog.querySelector('.gallery'),selected);
  if (viewer.open) draw();
 }
 function draw() {
  renderSlide(images[selected],controls.children[selected].textContent,selected,images.length);
 }
 function openViewer() {
  navigate = delta => setView(selected+delta);
  viewer.querySelector('#viewer-title').textContent = name;
  viewer.showModal();
  draw();
  if (dialog.open) {
   viewer.addEventListener('close',()=>{
    dialog.querySelector('.shot:not([hidden])').focus({preventScroll:true});
   },{once:true});
  }
 }
 controls.addEventListener('click',selectView);
 b.addEventListener('click', () => {
  const body = dialog.querySelector('.dialog-body');
  body.replaceChildren(template.content.cloneNode(true));
  const gallery = body.querySelector('.gallery');
  showView(gallery,selected);
  gallery.addEventListener('click',e=>{
   if (e.target.closest('.shot')) openViewer();
   else selectView(e);
  });
  dialog.showModal();
  body.scrollTop=0;
 });
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => {
 const r = dialog.getBoundingClientRect();
 if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
});
const hero = document.querySelector('.hero');
const art = hero.querySelector('.art');
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 hero.addEventListener('pointermove', e => {
  const b=hero.getBoundingClientRect();
  art.style.setProperty('--x', ((e.clientX-b.left)/b.width-.5)*13+'px');
  art.style.setProperty('--y', ((e.clientY-b.top)/b.height-.5)*11+'px');
 });
 hero.addEventListener('pointerleave', () => {art.removeAttribute('style')});
}
