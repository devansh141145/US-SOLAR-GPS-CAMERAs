const video=document.getElementById('video'), canvas=document.getElementById('canvas');
const statusEl=document.getElementById('status'), locationEl=document.getElementById('location');
const startBtn=document.getElementById('startBtn'), captureBtn=document.getElementById('captureBtn'), switchBtn=document.getElementById('switchBtn');
const downloadLink=document.getElementById('downloadLink'), installBtn=document.getElementById('installBtn');
let stream=null, facing='environment', gps=null, deferredPrompt=null, watchId=null;
function say(s){statusEl.textContent=s}
async function startCamera(){
  try{
    if(stream) stream.getTracks().forEach(t=>t.stop());
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing}},audio:false});
    video.srcObject=stream; document.getElementById('placeholder').hidden=true;
    captureBtn.disabled=false; switchBtn.disabled=false; say('Camera ready. Getting GPS location…');
  }catch(e){say('Camera error: '+e.message+'. Please allow camera permission and use HTTPS.')}
}
function startGPS(){
  if(!('geolocation' in navigator)){say('GPS is not supported by this browser.');return}
  if(watchId!==null) navigator.geolocation.clearWatch(watchId);
  watchId=navigator.geolocation.watchPosition(p=>{
    gps={lat:p.coords.latitude,lon:p.coords.longitude,accuracy:p.coords.accuracy};
    locationEl.textContent=`GPS: ${gps.lat.toFixed(6)}, ${gps.lon.toFixed(6)} • Accuracy ±${Math.round(gps.accuracy)} m`;
    say('Camera and GPS are ready.');
  },e=>{say('GPS error: '+e.message+'. Turn on Location and allow permission.')},{enableHighAccuracy:true,maximumAge:5000,timeout:20000});
}
startBtn.addEventListener('click',async()=>{await startCamera();startGPS()});
switchBtn.addEventListener('click',async()=>{facing=facing==='environment'?'user':'environment';await startCamera()});
captureBtn.addEventListener('click',()=>{
  if(!video.videoWidth){say('Camera is not ready yet.');return}
  const w=video.videoWidth,h=video.videoHeight;canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');ctx.drawImage(video,0,0,w,h);
  const scale=w/900, pad=22*scale, line=31*scale, boxH= gps?line*3+pad*1.5:line*2+pad*1.5;
  ctx.fillStyle='rgba(0,35,32,.78)';ctx.fillRect(0,h-boxH,w,boxH);
  const logo=new Image();logo.onload=()=>{
    const lh=boxH-pad*1.2, lw=lh*(logo.width/logo.height);
    ctx.drawImage(logo,pad,h-boxH+pad/2,lw,lh);
    const x=pad+lw+pad*.7, fs=Math.max(14,22*scale);
    ctx.fillStyle='#fff';ctx.font=`bold ${fs}px Arial`;ctx.fillText('US SOLAR',x,h-boxH+pad/2+fs);
    ctx.font=`${Math.max(11,15*scale)}px Arial`;
    ctx.fillText(new Date().toLocaleString(),x,h-boxH+pad/2+fs+line*.85);
    if(gps)ctx.fillText(`GPS ${gps.lat.toFixed(6)}, ${gps.lon.toFixed(6)}  |  ±${Math.round(gps.accuracy)} m`,x,h-boxH+pad/2+fs+line*1.7);
    canvas.toBlob(blob=>{const url=URL.createObjectURL(blob);downloadLink.href=url;downloadLink.hidden=false;downloadLink.textContent='⬇ Download captured photo';say('Photo captured. Tap Download to save it.')},'image/jpeg',.94);
  };logo.onerror=()=>say('Could not load logo. Please reload the app.');logo.src='logo.webp';
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;installBtn.hidden=false});
installBtn.addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;installBtn.hidden=true});
if('serviceWorker' in navigator && location.protocol.startsWith('http')) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
