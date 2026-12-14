const T={"11":{d:"单板单翅片",mm:60,w:480,p:1,f:1},"21":{d:"双板单翅片",mm:75,w:650,p:2,f:1},"22":{d:"双板双翅片",mm:100,w:830,p:2,f:2},"33":{d:"三板三翅片",mm:155,w:1200,p:3,f:3},"背篓":{d:"卫浴小背篓（按片计 W）",mm:"—",w:300,p:0,f:0}};
const H={300:.56,450:.79,600:1,900:1.4};
const R=(t,len,n=1,h=600)=>({t,len,n,h});
const rooms=[
 {name:"A1 房间",a:3,b:4,list:[R("22",2)]},
 {name:"客餐厅",a:8,b:6,list:[R("22",2),R("22",1),R("22",1.2)]},
 {name:"南主卧",a:3.2,b:4.2,list:[R("22",1.2),R("22",1)]},
 {name:"北侧卧 B3",a:3.2,b:4.2,list:[R("22",1.2)]},
 {name:"北侧卧 B4",a:3.2,b:4.2,list:[R("22",1.2)]},
 {name:"卫生间",a:2,b:1.8,list:[R("背篓",.5)]}
];
const KEY="radiator-v1", IDS=["ts","tr","ti","load"];
function save(){
  try{localStorage.setItem(KEY,JSON.stringify({rooms,w:Object.fromEntries(Object.entries(T).map(([k,v])=>[k,v.w])),inputs:IDS.map(id=>document.getElementById(id).value)}))}catch(e){}
}
function restore(){
  try{
    const d=JSON.parse(localStorage.getItem(KEY));
    if(!d)return;
    rooms.splice(0,rooms.length,...d.rooms);
    for(const k in d.w)if(T[k])T[k].w=d.w[k];
    IDS.forEach((id,i)=>document.getElementById(id).value=d.inputs[i]);
  }catch(e){}
}
const $=id=>document.getElementById(id), num=id=>+$(id).value||0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>"&#"+c.charCodeAt(0)+";");
const dT=()=>(num("ts")+num("tr"))/2-num("ti");
const fac=()=>Math.pow(Math.max(dT(),0)/30,1.33);
const watt=r=>(r.t==="背篓"?T[r.t].w:T[r.t].w*H[r.h]*r.len)*r.n*fac();

function section(k){
  const {p,f}=T[k]; if(!p) return "";
  let y=3,s="";
  for(let i=0;i<p;i++){
    s+=`<rect x="2" y="${y}" width="96" height="4" fill="var(--hot)"/>`;y+=5;
    if(i<f){let z="M4 "+y;for(let x=4;x<96;x+=8)z+=`l4 8l4 -8`;s+=`<path d="${z}" fill="none" stroke="var(--cold)" stroke-width="1.5"/>`;y+=11}else y+=4;
  }
  return `<svg width="100" height="${y}" role="img" aria-label="${k}型结构">${s}</svg>`;
}
function front(r){
  const w=Math.min(220,Math.max(30,r.len*90)),h=r.h/10;
  let s="";for(let x=6;x<w-3;x+=8)s+=`<line x1="${x}" y1="4" x2="${x}" y2="${h-4}" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>`;
  return `<figure><svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="3" fill="url(#g)"/>${s}</svg><figcaption>${r.t==="背篓"?"小背篓":r.t+"型 "+Math.round(r.len*1000)+"×"+r.h} ×${r.n}</figcaption></figure>`;
}
const opts=(o,v)=>o.map(k=>`<option ${String(k)===String(v)?"selected":""}>${k}</option>`).join("");

function build(){
  $("rooms").innerHTML=rooms.map((m,i)=>`<div class="box">
  <div class="row"><input class="name" data-i="${i}" data-k="name" value="${esc(m.name)}" aria-label="房间名称">
  <label>长 <input type="number" step="0.1" data-i="${i}" data-k="a" value="${m.a}">m</label>
  <label>宽 <input type="number" step="0.1" data-i="${i}" data-k="b" value="${m.b}">m</label>
  <button data-act="del" data-i="${i}">删除房间</button></div>
  ${m.list.map((r,j)=>`<div class="row">
   <label>型号 <select data-i="${i}" data-j="${j}" data-k="t">${opts(Object.keys(T),r.t)}</select></label>
   <label>高 <select data-i="${i}" data-j="${j}" data-k="h">${opts(Object.keys(H),r.h)}</select></label>
   <label>长 <input type="number" step="0.1" min="0" data-i="${i}" data-j="${j}" data-k="len" value="${r.len}">m</label>
   <label>片数 <input type="number" min="0" data-i="${i}" data-j="${j}" data-k="n" value="${r.n}"></label>
   <button data-act="delr" data-i="${i}" data-j="${j}" aria-label="删除这组">✕</button></div>`).join("")}
  <button data-act="add" data-i="${i}">添加一组暖气片</button>
  <div id="o${i}"></div></div>`).join("");
  calc();
}
function calc(){
  save();
  const load=num("load");let Q=0,A=0;
  rooms.forEach((m,i)=>{
    const area=m.a*m.b,q=m.list.reduce((s,r)=>s+watt(r),0),need=area*load;Q+=q;A+=area;
    const ratio=need?q/need:0;
    const [txt,c]=ratio<.9?["不足","var(--hot)"]:ratio<1?["略差","var(--warn)"]:ratio<=1.4?["匹配","var(--ok)"]:["富余","var(--cold)"];
    let tip="";
    if(ratio<1&&fac()>0){const add=(need-q)/(T["22"].w*fac());tip=`，约需增加 22 型（600 高）${add.toFixed(1)} m`}
    $("o"+i).innerHTML=`<div class="res" style="color:${c}">${txt}：${area?(q/area).toFixed(0):0} W/m²${tip}</div>
    <div class="sub">面积 ${area.toFixed(1)} m²，散热 ${(q/1000).toFixed(2)} kW，需要 ${(need/1000).toFixed(2)} kW</div>
    <div class="bar"><i style="width:${Math.min(ratio/2,1)*100}%;background:${c}"></i><u style="left:50%" title="需求线"></u></div>
    <div class="draw">${m.list.map(front).join("")}</div>`;
  });
  const d=num("ts")-num("tr");
  $("sum").textContent=dT()<=0||d<=0?"请检查温度：供水应高于回水，平均水温应高于室温":`ΔT ${dT().toFixed(1)}℃｜全屋 ${(Q/1000).toFixed(2)} kW｜${A?(Q/A).toFixed(0):0} W/m²｜总流量约 ${(Q/1.163/d).toFixed(0)} L/h`;
}
restore();
$("types").innerHTML=Object.entries(T).map(([k,v])=>`<tr><td>${k==="背篓"?"小背篓":k+" 型"}<div class="sub">${v.d}</div></td><td>${section(k)}</td><td>${v.mm}${v.p?" mm":""}</td><td><input type="number" data-type="${k}" value="${v.w}" aria-label="${k}出力"></td></tr>`).join("");
document.body.insertAdjacentHTML("afterbegin",'<svg width="0" height="0" style="position:absolute"><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d0533a"/><stop offset="1" stop-color="#2b7aab"/></linearGradient></svg>');
document.addEventListener("input",e=>{
  const {i,j,k,type}=e.target.dataset;
  if(type)T[type].w=+e.target.value||0;
  if(k){const o=j===undefined?rooms[i]:rooms[i].list[j];o[k]=k==="name"||k==="t"?e.target.value:+e.target.value||0}
  calc();
});
let armed=false;
document.addEventListener("click",e=>{
  if(e.target.id==="reset"){
    if(!armed){armed=true;e.target.textContent="再点一次确认恢复";return}
    try{localStorage.removeItem(KEY)}catch(x){}
    location.reload();return;
  }
  const {act,i,j}=e.target.dataset;
  if(e.target.id==="addRoom")rooms.push({name:"新房间",a:3,b:4,list:[R("22",1)]});
  else if(act==="add")rooms[i].list.push(R("22",1));
  else if(act==="delr")rooms[i].list.splice(j,1);
  else if(act==="del")rooms.splice(i,1);
  else return;
  build();
});
build();
