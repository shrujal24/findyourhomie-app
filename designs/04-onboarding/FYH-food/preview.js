// Isolated visual fixture. Replace the example selections with saved answers in the app.
const root=document.querySelector('.food');
const options=['Vegetarian','Eggetarian','Jain','Halal','Non-veg','Vegan'];
for (const name of options){
 const label=document.createElement('label'), box=document.createElement('input'), image=new Image();
 box.type='checkbox';box.name='food';box.value=name.toLowerCase();box.checked=['Vegetarian','Non-veg'].includes(name);
 image.alt='';image.src='assets/'+box.value+'.png';
 label.append(box,image,document.createTextNode(name));root.querySelector('.choices').append(label);
}
root.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{
 const action=b.dataset.action;
 const detail={action,values:action==='continue'?[...root.querySelectorAll(':checked')].map(c=>c.value):null};
 root.dispatchEvent(new CustomEvent('fyh-step',{bubbles:true,detail}));
 // Standalone preview only. Navigation belongs to the application.
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 b.animate([{transform:'scale(.98)'},{transform:'scale(1)'}],{duration:180});
});
