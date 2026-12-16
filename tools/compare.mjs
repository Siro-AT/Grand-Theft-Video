import {readFileSync, writeFileSync} from "node:fs"
const photos = ["Vorher","Nachher"].map(name=>[0,1,2].map(i=>"data:image/jpeg;base64,"+readFileSync("screenshots/"+name+i+".jpg").toString("base64")))
writeFileSync("Vergleich.html",`<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Julian | Studio 8501</title>
<style>
body{background:#161516;color:#f7ecdb;font:16px system-ui;margin:6vh auto;width:min(94%,900px)}
small{color:#ffbd59;letter-spacing:3px}h1{font-size:clamp(24px,5vw,40px);margin:.3em 0}
figure{margin:1em 0;aspect-ratio:720/450;position:relative;overflow:hidden;--cut:50%}
img{position:absolute;width:100%;height:100%}#after{clip-path:inset(0 0 0 var(--cut))}
figure:after{content:"";position:absolute;left:var(--cut);height:100%;border-left:2px solid #ffbd59;pointer-events:none}
input{position:absolute;inset:0;opacity:0;cursor:ew-resize;width:100%;height:100%;margin:0}figure:focus-within{outline:2px solid #ffbd59}
button{color:inherit;border:1px solid #766a5e;border-radius:4px;padding:.6em 1em;background:transparent;font:inherit;cursor:pointer}
[aria-pressed=true]{background:#ffbd59;color:#161516}
footer{display:flex;justify-content:space-between;font-size:14px;gap:12px}
</style><small>STUDIO 8501　/　GTV</small><h1>Julian im Vergleich</h1>
<nav><button>Dreiviertel</button> <button>Frontal</button> <button>Profil</button></nav>
<figure><img id="before" alt="Julian in Version 7"><img id="after" alt="Julian in Version 8"><input type="range" aria-label="Bildgrenze verschieben" value="50"></figure>
<footer><b>V7</b><span>Zum Vergleichen die Linie ziehen oder Pfeiltasten verwenden.</span><b>V8</b></footer>
<script>
const photos=${JSON.stringify(photos)}, buttons=[...document.querySelectorAll("button")], range=document.querySelector("input")
buttons.forEach((b,i)=>b.onclick=()=>{
document.querySelectorAll("img").forEach((img,j)=>img.src=photos[j][i])
buttons.forEach(k=>k.setAttribute("aria-pressed",String(k===b)))
})
range.oninput=()=>range.parentElement.style.setProperty("--cut",range.value+"%")
buttons[0].click()
</script></html>`)
