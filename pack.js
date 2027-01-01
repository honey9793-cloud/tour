/* 투어 꿀팁: 보내는 꾸러미와 답장 글. 관리자 앱, 가이드 앱, 고객 페이지가 함께 씀. 열쇠는 링크 안에만 있음 */
window.PackSrc=function(){
const te=new TextEncoder,td=new TextDecoder,C=crypto.subtle,rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const AB='abcdefghjkmnpqrstuvwxyz23456789',id=(n=9)=>{let s='';while(s.length<n){const b=rnd(1)[0];if(b<248)s+=AB[b%31]}return s},key=()=>b64(rnd(16));
const K=k=>C.importKey('raw',un(k),'AES-GCM',false,['encrypt','decrypt']),pipe=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
/* 앞의 한 글자: 1이면 줄인 것, 0이면 그대로. 줄이기를 모르는 오래된 폰도 있어 고객 페이지는 줄이지 않음 */
const small=async(b,z)=>{let d=b,f=0;if(z)try{d=await pipe(b,new CompressionStream('deflate-raw'));f=1}catch(e){d=b}const o=new Uint8Array(1+d.length);o[0]=f;o.set(d,1);return o},big=async p=>p[0]?pipe(p.subarray(1),new DecompressionStream('deflate-raw')):p.subarray(1);
const seal=async(b,k,z=1)=>{const iv=rnd(12),c=new Uint8Array(await C.encrypt({name:'AES-GCM',iv},await K(k),await small(b,z))),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o};
const open=async(b,k)=>big(new Uint8Array(await C.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},await K(k),b.subarray(12))));
/* 그림 여러 장을 한 묶음으로 */
const join=l=>{const n=l.length,o=new Uint8Array(4+4*n+l.reduce((s,x)=>s+x.length,0)),v=new DataView(o.buffer);v.setUint32(0,n);let at=4+4*n;l.forEach((x,i)=>{v.setUint32(4+4*i,x.length);o.set(x,at);at+=x.length});return o},part=(b,k)=>{const v=new DataView(b.buffer,b.byteOffset),n=v.getUint32(0);let at=4+4*n;for(let i=0;i<k;i++)at+=v.getUint32(4+4*i);return b.subarray(at,at+v.getUint32(4+4*k))};
/* 링크나 글에서 번호와 열쇠를 찾음 */
const parse=s=>{const m=/#(?:[a-z]\.)?([a-z0-9]{9})\.([\w-]{22})/.exec(String(s).replace(/%23/g,'#'));return m?{id:m[1],key:m[2]}:null};
/* 여행사만 열 수 있게 잠그기: 링크마다 열쇠 한 쌍. 여는 쪽(prv)은 관리자 앱의 잠근 자료 안에만 있음 */
const EC={name:'ECDH',namedCurve:'P-256'},pair=async()=>{const k=await C.generateKey(EC,true,['deriveBits']),j=await C.exportKey('jwk',k.privateKey);return{pub:b64(new Uint8Array(await C.exportKey('raw',k.publicKey))),prv:[j.x,j.y,j.d].join('.')}};
const mix=async(p,pub)=>C.importKey('raw',await C.digest('SHA-256',await C.deriveBits({name:'ECDH',public:await C.importKey('raw',pub,EC,false,[])},p,256)),'AES-GCM',false,['encrypt','decrypt']);
const sealTo=async(b,pub)=>{const e=await C.generateKey(EC,false,['deriveBits']),me=new Uint8Array(await C.exportKey('raw',e.publicKey)),iv=rnd(12),c=new Uint8Array(await C.encrypt({name:'AES-GCM',iv},await mix(e.privateKey,un(pub)),await small(b,1))),o=new Uint8Array(77+c.length);o.set(me);o.set(iv,65);o.set(c,77);return o};
const openBy=async(b,prv)=>{const[x,y,d]=prv.split('.'),p=await C.importKey('jwk',{kty:'EC',crv:'P-256',x,y,d,ext:true},EC,false,['deriveBits']);return big(new Uint8Array(await C.decrypt({name:'AES-GCM',iv:b.subarray(65,77)},await mix(p,b.subarray(0,65)),b.subarray(77))))};
/* 답장 글: TQ2.번호.잠근 내용 */
const reply=async(o,l)=>{const b=te.encode(JSON.stringify(o));return l.pub?`TQ2.${l.id}.${b64(await sealTo(b,l.pub))}`:`TQ1.${l.id}.${b64(await seal(b,l.key))}`},find=s=>{const m=/TQ([12])\.([a-z0-9]{9})\.([\w-]{30,})/.exec(String(s).replace(/\s+/g,''));return m?{v:+m[1],id:m[2],b:m[3]}:null};
/* 서명: 점을 줄여 글로 */
const squeeze=L=>{const o=[];for(const l of L){if(!l.length)continue;let p=null;const q=[];for(const[x,y]of l){const a=Math.max(0,Math.min(255,Math.round(x*255))),b=Math.max(0,Math.min(91,Math.round(y*91)));if(p&&Math.abs(p[0]-a)+Math.abs(p[1]-b)<3)continue;q.push(a,b);p=[a,b]}o.push(q.length/2>250?250:q.length/2,...q.slice(0,500))}return b64(Uint8Array.from(o))};
const loose=s=>{const u=un(s),L=[];let i=0;while(i<u.length){const n=u[i++],l=[];for(let k=0;k<n;k++){l.push([u[i]/255,u[i+1]/91]);i+=2}L.push(l)}return L};
return{b64,un,id,key,parse,find,reply,squeeze,loose,te,td,join,part,seal:(o,k,z)=>seal(te.encode(typeof o==='string'?o:JSON.stringify(o)),k,z),open:async(b,k)=>JSON.parse(td.decode(await open(b,k))),mime:u=>u[0]===255&&u[1]===216?'image/jpeg':u[0]===137&&u[1]===80?'image/png':'image/webp',sealBin:(b,k)=>seal(b,k,0),openBin:open,pair,unreply:async(f,l)=>JSON.parse(td.decode(f.v===2?await openBy(un(f.b),l.prv):await open(un(f.b),l.key)))}};window.Pack=window.PackSrc();
