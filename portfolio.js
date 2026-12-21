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

 const previews = [];
 if (cover.classList.contains('phone')) {
  for (const offset of [-1,1]) {
   const preview = document.createElement('button');
   preview.type = 'button';
   preview.className = 'phone-preview';
   preview.tabIndex = -1;
   preview.addEventListener('click',selectView);
   cover.append(preview);
   previews.push({preview,offset});
  }
  updatePreviews();
 }
 function updatePreviews() {
  for (const {preview,offset} of previews) {
   const i = (selected + offset + images.length) % images.length;
   preview.dataset.view = i;
   preview.setAttribute('aria-label','Mostrar vista de ' + controls.children[i].textContent);
   const image = images[i].cloneNode(true);
   image.alt = '';
   image.loading = 'lazy';
   preview.replaceChildren(image);
  }
 }
 function selectView(e) {
  const button = e.target.closest('button[data-view]');
  if (!button) return;
  selected = Number(button.dataset.view);
  showView(controls,selected);
  cover.firstElementChild.replaceWith(images[selected].cloneNode(true));
  updatePreviews();
  if (dialog.open) showView(dialog.querySelector('.gallery'),selected);
 }
 controls.addEventListener('click',selectView);
 b.addEventListener('click', () => {
  const body = dialog.querySelector('.dialog-body');
  body.replaceChildren(template.content.cloneNode(true));
  const gallery = body.querySelector('.gallery');
  showView(gallery,selected);
  gallery.addEventListener('click',selectView);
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
