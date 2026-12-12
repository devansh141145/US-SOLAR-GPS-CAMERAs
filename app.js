const $=id=>document.getElementById(id);
let stream=null,facing='environment',pos=null,heading=0,hasHeading=false,address='Location address unavailable',city='GPS location',lastBlob=null;
const video=$('video');
function setStatus(t){$('gpsStatus').textContent=t}
function nowText(){return new Date().toLocaleString('en-IN',{weekday:'long',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true})}
function compass(ctx,w,h,angle=0){ctx.clearRect(0,0,w,h);let cx=w/2,cy=h/2,r=Math.min(w,h)*.42;ctx.save();ctx.translate(cx,cy);ctx.strokeStyle='#d7ded9';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();for(let i=0;i<36;i++){let a=i*Math.PI/18;ctx.beginPath();ctx.moveTo(Math.sin(a)*(r-5),-Math.cos(a)*(r-5));ctx.lineTo(Math.sin(a)*(r-(i%3===0?14:9)),-Math.cos(a)*(r-(i%3===0?14:9)));ctx.stroke()}ctx.rotate(-angle*Math.PI/180);ctx.fillStyle='#ef5350';ctx.beginPath();ctx.moveTo(0,-r*.75);ctx.lineTo(-7,8);ctx.lineTo(7,8);ctx.fill();ctx.fillStyle='white';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText('N',0,-r*.83);ctx.fillText('S',0,r*.86);ctx.fillText('W',-r*.86,4);ctx.fillText('E',r*.86,4);ctx.restore()}
function drawLiveCompass(){compass($('compassLive').getContext('2d'),180,180,heading)}
function facingText(){if(!hasHeading)return 'Direction unavailable';let d=((heading%360)+360)%360;let names=['North','North East','East','South East','South','South West','West','North West'];return 'Facing '+names[Math.round(d/45)%8]}
function updateLive(){ $('dateLive').textContent=nowText();$('facingLive').textContent=facingText();drawLiveCompass();if(pos){let c=pos.coords;$('coordsLive').textContent=`Lat ${c.latitude.toFixed(6)}°  Long ${c.longitude.toFixed(6)}°`;$('altLive').textContent=`Altitude: ${c.altitude==null?'--':Math.round(c.altitude)+' m'}`;$('accuracyLive').textContent=`Accuracy: ±${Math.round(c.accuracy)} m`}}
async function reverseGeocode(){if(!pos)return;const {latitude,longitude}=pos.coords;try{let r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,{headers:{'Accept-Language':'en'}});if(!r.ok)throw 0;let d=await r.json();address=d.display_name||address;let a=d.address||{};city=[a.city||a.town||a.village||a.county,a.state,a.country].filter(Boolean).join(', ')||'GPS location';}catch(e){address=`Latitude ${latitude.toFixed(6)}, Longitude ${longitude.toFixed(6)}`;city='GPS location'}$('cityLive').textContent=city;$('addressLive').textContent=address}
function getGPS(){if(!navigator.geolocation){setStatus('GPS not supported');return}setStatus('Getting GPS…');navigator.geolocation.getCurrentPosition(async p=>{pos=p;setStatus('GPS ready');updateLive();await reverseGeocode();},e=>{setStatus('GPS permission needed');$('addressLive').textContent='Allow location permission and try Refresh GPS';},{enableHighAccuracy:true,timeout:20000,maximumAge:0})}
async function startCamera(){
  const btn=$('startBtn'), ph=$('placeholder');
  btn.disabled=true; btn.textContent='Starting camera…';
  setStatus('Starting camera…');
  ph.hidden=false;
  ph.innerHTML='<div class="cameraIcon">◎</div><b>Starting camera…</b><p>Please allow camera access</p>';
  try{
    if(!window.isSecureContext){throw new Error('Secure HTTPS page required. Open the GitHub Pages https:// link in Chrome.')}
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){throw new Error('Camera API unavailable. Open this site directly in updated Chrome, not inside another app.')}
    if(stream)stream.getTracks().forEach(t=>t.stop());
    const tries=[
      {audio:false,video:{facingMode:{ideal:facing},width:{ideal:1920},height:{ideal:1080}}},
      {audio:false,video:{facingMode:{ideal:facing}}},
      {audio:false,video:true}
    ];
    let lastError=null;
    for(const constraints of tries){
      try{stream=await navigator.mediaDevices.getUserMedia(constraints);break;}
      catch(err){lastError=err; if(err.name==='NotAllowedError'||err.name==='NotFoundError'||err.name==='NotReadableError')break;}
    }
    if(!stream)throw lastError||new Error('No camera stream returned');
    video.muted=true;video.playsInline=true;video.autoplay=true;
    video.srcObject=stream;
    await new Promise((resolve,reject)=>{
      if(video.readyState>=2 && video.videoWidth>0){resolve();return;}
      const timer=setTimeout(()=>reject(new Error('Camera opened but video frame did not arrive. Close other camera apps and try again.')),12000);
      video.onloadedmetadata=()=>{clearTimeout(timer);resolve();};
      video.onerror=()=>{clearTimeout(timer);reject(new Error('Video preview could not be displayed.'));};
    });
    await video.play();
    ph.hidden=true;
    $('captureBtn').disabled=false;
    $('resolution').textContent=`Camera resolution: ${video.videoWidth} × ${video.videoHeight} pixels`;
    setStatus('Camera ready');
    btn.textContent='Camera Started';
  }catch(e){
    if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}
    video.srcObject=null;
    ph.hidden=false;
    ph.innerHTML='<div class="cameraIcon">⚠</div><b>Camera could not start</b><p>'+String(e.message||e).replace(/[<>&]/g,'')+'</p><p>Chrome Site settings → Camera → Allow, then retry.</p>';
    setStatus('Camera error');
    btn.textContent='Try Camera Again';
    alert('Camera start nahi hua: '+(e.message||e)+'\n\nChrome me site permission Camera = Allow karein. Dusri camera app band karke dobara try karein.');
  }finally{btn.disabled=false;}
}
$('startBtn').onclick=startCamera;
$('flipBtn').onclick=async()=>{facing=facing==='environment'?'user':'environment';if(stream)await startCamera()};
$('gpsBtn').onclick=getGPS;

function drawMapPreview(c,x,y,w,h,scale){
  c.save();
  c.fillStyle='#d9e1d5'; c.fillRect(x,y,w,h);
  c.strokeStyle='#ffffff'; c.lineWidth=Math.max(2,4*scale);
  for(let i=0;i<4;i++){
    c.beginPath(); c.moveTo(x-w*.1,y+h*(.2+i*.22)); c.lineTo(x+w*1.1,y+h*(.08+i*.24)); c.stroke();
  }
  c.strokeStyle='#b6c9b0'; c.lineWidth=Math.max(2,5*scale);
  c.beginPath(); c.moveTo(x+w*.15,y+h*1.1); c.lineTo(x+w*.48,y-h*.1); c.lineTo(x+w*.9,y+h*.75); c.stroke();
  c.fillStyle='#e34d78'; c.beginPath(); c.arc(x+w*.52,y+h*.42,Math.max(5,8*scale),0,Math.PI*2); c.fill();
  c.fillStyle='#fff'; c.beginPath(); c.arc(x+w*.52,y+h*.42,Math.max(2,3*scale),0,Math.PI*2); c.fill();
  c.fillStyle='#111'; c.font=`bold ${Math.max(9,Math.round(11*scale))}px Arial`; c.textAlign='center'; c.fillText('MAP PREVIEW',x+w/2,y+h-5*scale);
  c.restore();
}
function drawPhotoDetails(c,w,h){
  const co=pos?pos.coords:null;
  const landscape=w>h*1.25;
  const scale=Math.min(w/960,h/720);
  const pad=Math.max(8,Math.round(w*.018));
  const gap=Math.max(7,Math.round(w*.012));
  const panelH=Math.round(h*(landscape?.70:.30));
  const panelY=h-panelH-pad;
  const left=pad, panelW=w-pad*2;
  const compassW=Math.round(panelW*.29);
  const infoX=left+compassW+gap, infoW=panelW-compassW-gap;
  const radius=Math.max(8,Math.round(12*scale));
  c.save();
  c.fillStyle='rgba(5,9,8,.84)';
  roundRect(c,left,panelY,compassW,panelH,radius);
  roundRect(c,infoX,panelY,infoW,panelH,radius);

  // Compass panel, styled like the reference GPS Map Camera stamp.
  const cx=left+compassW/2, cy=panelY+panelH*.43;
  const r=Math.min(compassW*.36,panelH*.30);
  c.save(); c.translate(cx,cy);
  c.strokeStyle='#dce3de'; c.lineWidth=Math.max(1,scale);
  c.beginPath(); c.arc(0,0,r,0,Math.PI*2); c.stroke();
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18;
    c.beginPath();
    c.moveTo(Math.sin(a)*(r-3*scale),-Math.cos(a)*(r-3*scale));
    c.lineTo(Math.sin(a)*(r-(i%3===0?11:7)*scale),-Math.cos(a)*(r-(i%3===0?11:7)*scale));
    c.stroke();
  }
  c.rotate(-heading*Math.PI/180);
  c.fillStyle='#ef5350'; c.beginPath();
  c.moveTo(0,-r*.72); c.lineTo(-5*scale,6*scale); c.lineTo(5*scale,6*scale); c.fill();
  c.restore();
  c.fillStyle='#fff'; c.font=`${Math.max(9,Math.round(12*scale))}px Arial`;
  c.textAlign='center'; c.fillText(facingText(),cx,panelY+panelH*.88);
  c.textAlign='left';

  // Right-side location details and a clearly-labelled schematic map preview.
  const inner= Math.max(8,Math.round(12*scale));
  const mapW=Math.min(Math.round(infoW*.22),Math.round(panelH*.42));
  const mapX=infoX+infoW-mapW-inner;
  const mapY=panelY+Math.round(panelH*.36);
  const mapH=Math.min(Math.round(panelH*.48),panelH-inner*2);
  drawMapPreview(c,mapX,mapY,mapW,mapH,scale);
  const tx=infoX+inner, maxTextW=mapX-tx-inner;
  const cityText=city||'GPS location unavailable';
  let fs=Math.max(10,Math.min(landscape?18:25,Math.round(Math.min(w/42,h/24))));
  c.fillStyle='#fff'; c.textAlign='left';
  c.font=`${Math.round(fs*1.18)}px Arial`;
  let y=panelY+inner+fs;
  wrapText(c,cityText,tx,y,maxTextW,fs*1.12,2);
  y+=fs*2.15;
  c.font=`${Math.max(9,Math.round(fs*.72))}px Arial`;
  wrapText(c,address,tx,y,maxTextW,fs*.9,landscape?2:3);
  y+=fs*(landscape?1.95:2.85);
  c.font=`${Math.max(9,Math.round(fs*.72))}px Arial`;
  c.fillText(co?`Lat ${co.latitude.toFixed(6)}°  Long ${co.longitude.toFixed(6)}°`:'GPS coordinates unavailable',tx,y); y+=fs*.95;
  c.fillText(nowText(),tx,y); y+=fs*.95;
  c.fillText('Note: Captured by US SOLAR GPS CAMERA',tx,y); y+=fs*.95;
  const bearing=hasHeading?`${heading.toFixed(2)}°`:'Unavailable';
  c.fillText(`Azimuth / Bearing: ${bearing}`,tx,y); y+=fs*.95;
  c.fillText(`Altitude: ${co&&co.altitude!=null?Math.round(co.altitude)+' m':'--'}     Accuracy: ${co?'±'+Math.round(co.accuracy)+' m':'--'}`,tx,y);

  // Small app label at the top edge of the details card.
  c.fillStyle='#f5d66b'; c.font=`bold ${Math.max(9,Math.round(fs*.68))}px Arial`;
  c.fillText('☀ US SOLAR  •  CLEAN ENERGY • GREEN FUTURE',tx,panelY+panelH-inner*.45);
  c.restore();
}
$('captureBtn').onclick=async()=>{
  if(!video.videoWidth||!video.videoHeight){alert('Camera preview ready nahi hai. Pehle Start Camera dabayein.');return;}
  const w=video.videoWidth,h=video.videoHeight,can=$('captureCanvas');
  can.width=w;can.height=h;
  const c=can.getContext('2d');
  c.drawImage(video,0,0,w,h);
  drawPhotoDetails(c,w,h);
  lastBlob=await new Promise(resolve=>can.toBlob(resolve,'image/jpeg',.96));
  if(!lastBlob){alert('Photo save nahi ho paayi. Dobara try karein.');return;}
  const url=URL.createObjectURL(lastBlob);
  $('photoPreview').src=url;$('previewWrap').hidden=false;$('downloadBtn').disabled=false;
  $('mapLink').href=pos?`https://www.google.com/maps?q=${pos.coords.latitude},${pos.coords.longitude}`:'#';
  $('previewWrap').scrollIntoView({behavior:'smooth'});
};
$('downloadBtn').onclick=()=>{if(!lastBlob)return;let a=document.createElement('a');a.href=URL.createObjectURL(lastBlob);a.download='US-SOLAR-GPS-'+new Date().toISOString().replace(/[:.]/g,'-')+'.jpg';a.click()};
function roundRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function wrapText(c,t,x,y,maxW,lineH,maxLines){let words=t.split(' '),line='',n=0;for(let word of words){let test=line+word+' ';if(c.measureText(test).width>maxW&&line){c.fillText(line,x,y);line=word+' ';y+=lineH;if(++n>=maxLines-1)break}else line=test}c.fillText(line.trim(),x,y)}
window.addEventListener('deviceorientation',e=>{let h=e.webkitCompassHeading;if(typeof h==='number'){heading=h;hasHeading=true}else if(e.alpha!=null){heading=(360-e.alpha)%360;hasHeading=true}updateLive()});
setInterval(updateLive,1000);getGPS();drawLiveCompass();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));