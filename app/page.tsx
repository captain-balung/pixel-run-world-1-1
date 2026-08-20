"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Keys = { left: boolean; right: boolean; jump: boolean };
const WORLD = 6400, GROUND = 394;
const blocks = [
  [560,292,"?"],[608,292,"brick"],[656,292,"?"],[704,292,"brick"],[752,292,"?"],[704,196,"?"],
  [1370,292,"brick"],[1418,292,"?"],[1466,292,"brick"],[1514,196,"brick"],[1562,196,"brick"],[1610,196,"?"],
  [2260,292,"?"],[2308,292,"?"],[2356,292,"brick"],[2404,196,"brick"],[2452,196,"?"],
  [3220,292,"brick"],[3268,292,"brick"],[3316,292,"?"],
] as const;
const pipes = [[1020,72],[1260,104],[1850,120],[2760,88],[3680,104],[4470,72]];
const enemies = [820,1180,1660,2140,2980,3540,4010,4620];

export default function Home() {
  const [started,setStarted]=useState(false), [won,setWon]=useState(false);
  const [score,setScore]=useState(0), [coins]=useState(0), [time,setTime]=useState(300);
  const [player,setPlayer]=useState({x:140,y:GROUND-44,vy:0,face:1});
  const keys=useRef<Keys>({left:false,right:false,jump:false});
  const dead=useRef<Set<number>>(new Set()), last=useRef(0), startedRef=useRef(started);
  startedRef.current=started;
  const reset=useCallback(()=>{dead.current=new Set();setPlayer({x:140,y:GROUND-44,vy:0,face:1});setScore(0);setTime(300);setWon(false);setStarted(true)},[]);

  useEffect(()=>{
    const handler=(down:boolean)=>(e:KeyboardEvent)=>{
      if(["ArrowLeft","ArrowRight","ArrowUp"," ","a","d","w"].includes(e.key))e.preventDefault();
      if(e.key==="ArrowLeft"||e.key.toLowerCase()==="a")keys.current.left=down;
      if(e.key==="ArrowRight"||e.key.toLowerCase()==="d")keys.current.right=down;
      if(e.key==="ArrowUp"||e.key===" "||e.key.toLowerCase()==="w")keys.current.jump=down;
      if(down&&e.key==="Enter"&&!startedRef.current)reset();
    };
    const kd=handler(true),ku=handler(false); window.addEventListener("keydown",kd);window.addEventListener("keyup",ku);
    return()=>{window.removeEventListener("keydown",kd);window.removeEventListener("keyup",ku)};
  },[reset]);

  useEffect(()=>{
    if(!started||won)return;
    const timer=window.setInterval(()=>setTime(t=>Math.max(0,t-1)),1000); let raf=0;
    const frame=(now:number)=>{const dt=Math.min((now-last.current)/16.67,2);last.current=now;
      setPlayer(p=>{const vx=(keys.current.right?4.8:0)-(keys.current.left?4.8:0);let vy=p.vy+.8*dt;
        if(keys.current.jump&&p.y>=GROUND-44)vy=-14;
        let x=Math.max(20,Math.min(WORLD-100,p.x+vx*dt)),y=p.y+vy*dt;
        if(y>=GROUND-44){y=GROUND-44;vy=0}
        enemies.forEach((ex,i)=>{if(dead.current.has(i))return;if(Math.abs(x-ex)<34&&Math.abs(y-(GROUND-34))<36){
          if(vy>2&&y<GROUND-54){dead.current.add(i);vy=-9;setScore(s=>s+200)}else{x=140;y=GROUND-44;vy=0;setScore(s=>Math.max(0,s-100))}}});
        if(x>6030){setWon(true);setScore(s=>s+1000)}return{x,y,vy,face:vx===0?p.face:Math.sign(vx)}});
      raf=requestAnimationFrame(frame)};raf=requestAnimationFrame(frame);return()=>{clearInterval(timer);cancelAnimationFrame(raf)};
  },[started,won]);

  const camera=Math.max(0,Math.min(WORLD-960,player.x-310));
  const press=(key:keyof Keys,value:boolean)=>{keys.current[key]=value};
  return <main className="game-shell">
    <section className="topbar">
      <div><span>SCORE</span><strong>{String(score).padStart(6,"0")}</strong></div><div><span>COINS</span><strong>◆ {String(coins).padStart(2,"0")}</strong></div>
      <div className="brand"><span>PIXEL RUN</span><strong>1 — 1</strong></div><div><span>TIME</span><strong>{time}</strong></div>
    </section>
    <section className="viewport" aria-label="像素橫向闖關遊戲"><div className="world" style={{transform:`translateX(-${camera}px)`}}>
      <div className="sun" style={{left:300}}/>{[220,790,1560,2550,3420,4320,5200].map((x,i)=><div className={`cloud c${i%3}`} style={{left:x}} key={x}/>)}
      {[0,1100,2400,3500,4850].map((x,i)=><div className={`hill h${i%2}`} style={{left:x}} key={x}/>)}
      {blocks.map((b,i)=><div key={i} className={`block ${b[2]==="?"?"question":"brick"}`} style={{left:b[0],top:b[1]}}>{b[2]==="?"?"?":""}</div>)}
      {pipes.map((p,i)=><div key={i} className="pipe" style={{left:p[0],height:p[1],top:GROUND-p[1]}}><i/></div>)}
      {enemies.map((x,i)=>!dead.current.has(i)&&<div className="enemy" style={{left:x,top:GROUND-34}} key={i}><i/><b/></div>)}
      {[4950,5000,5050,5100,5150,5200,5250,5300].map((x,i)=><div key={x} className="step" style={{left:x,top:GROUND-(i+1)*32,height:(i+1)*32}}/>)}
      <div className="flag" style={{left:6040}}><span>★</span></div><div className="castle" style={{left:6190}}><i/><b/></div><div className="ground"/>
      <div className={`hero ${player.face<0?"flip":""}`} style={{left:player.x,top:player.y}}><i className="cap"/><i className="head"/><i className="body"/><i className="legs"/></div>
    </div>
      {!started&&<div className="overlay"><p>WORLD 1 — 1</p><h1>PIXEL<br/>RUN</h1><button onClick={reset}>開始冒險</button><small>方向鍵 / A D 移動 · 空白鍵 / W 跳躍</small></div>}
      {won&&<div className="overlay win"><p>STAGE CLEAR!</p><h2>旗幟已抵達</h2><strong>得分 {score}</strong><button onClick={reset}>再玩一次</button></div>}
    </section>
    <section className="controls" aria-label="觸控控制"><div><button aria-label="向左" onPointerDown={()=>press("left",true)} onPointerUp={()=>press("left",false)} onPointerLeave={()=>press("left",false)}>←</button><button aria-label="向右" onPointerDown={()=>press("right",true)} onPointerUp={()=>press("right",false)} onPointerLeave={()=>press("right",false)}>→</button></div><button className="jump" aria-label="跳躍" onPointerDown={()=>press("jump",true)} onPointerUp={()=>press("jump",false)} onPointerLeave={()=>press("jump",false)}>JUMP</button></section>
    <footer><span>HOW TO PLAY</span><p>奔跑、跳躍、踩扁小怪，穿越金色旗幟完成關卡。</p><button onClick={reset}>↻ 重新開始</button></footer>
  </main>;
}
