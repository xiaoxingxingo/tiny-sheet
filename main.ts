// Tiny spreadsheet
import*as F from'node:fs'
// Values: number | string | boolean | null (blank) | {e} error object.
let er=c=>({e:c}),isE=v=>v!=null&&typeof v=='object'&&typeof v.e=='string',fin=x=>Number.isFinite(x)?x:er('#NUM!')
let D=er('#DIV/0!'),V=er('#VALUE!'),R=er('#REF!'),Q=er('#NAME?'),A=er('#N/A'),U=er('#NUM!'),C=er('#CIRC!')
let TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y
let LV={'^':5,'*':4,'/':4,'+':3,'-':3,'&':2,'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1}
// Nodes: [0,v] [2,c1,r1,c2,r2,single] [3,w] [4,op,a] [5,a] [6,op,a,b] [7,name,args]; parse returns [ast, singles, ranges].
let PS,PG
function parse(src){
let ts=[],m;TR.lastIndex=0
while(TR.lastIndex<src.length&&(m=TR.exec(src)))ts.push(m)
let i=0,op=v=>ts[i]?.[5]==v,co=s=>[s.charCodeAt(0)-64,+s.slice(1)]
PS=[];PG=[]
function ex(mn){
let a=una()
while(ts[i]&&LV[ts[i][5]]>=mn){let o=ts[i++][5];a=[6,o,a,ex(LV[o]+1)]}
return a
}
function prim(){
let t=ts[i++]
if(t[1])return[0,+t[1]]
if(t[2])return[0,t[2].slice(1,-1).replaceAll('""','"')]
if(t[3]){let[p,q=p]=t[3].replaceAll('$','').split(':').map(co),n=[2,Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),p==q?1:0];(p==q?PS:PG).push(n);return n}
if(t[4]){
let w=t[4].toUpperCase()
if(!op('('))return w=='TRUE'?[0,true]:w=='FALSE'?[0,false]:[3,w]
let as=[];for(i++;!op(')');op(',')&&i++)as.push(ex(1))
i++;return[7,w,as]
}
let e=ex(1);i++;return e
}
function una(){
if(op('-')||op('+'))return[4,ts[i++][5],una()]
let a=prim()
while(op('%')){i++;a=[5,a]}
return a
}
return[ex(1),PS,PG]
}
function run(text){
let at=new Map(),fs=[]
for(let ln of text.split('\n')){
if(!ln)continue
let[rf,tx]=ln.split('\t'),c=rf.charCodeAt(0)-64,r=+rf.slice(1),f=tx[0]=='='
// Cell: [ref, c, r, isFormula, parseResult, value, deps]
let cl=[rf,c,r,f,f?parse(tx.slice(1)):null,f?undefined:tx[0]=="'"?tx.slice(1):tx=='TRUE'?true:tx=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(tx)?+tx:tx]
at.set(r*32+c,cl)
if(f)fs.push(cl)
}
for(let f of fs){
let o=new Set()
for(let g of f[4][1]){let h=at.get(g[2]*32+g[1]);if(h&&h[3])o.add(h)}
for(let b of f[4][2])for(let g of fs)if(g[1]>=b[1]&&g[1]<=b[3]&&g[2]>=b[2]&&g[2]<=b[4])o.add(g)
f[6]=[...o]
}
let circ=new Set()
for(let f of fs){
let sn=new Set(),st=[...f[6]]
while(st.length){let w=st.pop();if(w==f){circ.add(f);break}if(!sn.has(w)){sn.add(w);st.push(...w[6])}}
}
function cv(c,r){
let x=at.get(r*32+c)
if(!x)return null
if(!x[3])return x[5]
if(circ.has(x))return C
if(x[5]===undefined){let v=ev(x[4][0]);x[5]=v==null?0:v===undefined?V:v}
return x[5]
}
let NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/
function tn(v){
if(typeof v=='number')return v
if(v==null)return 0
if(isE(v))return v
if(typeof v=='boolean')return v?1:0
let m=NR.exec(v)
return m==null?V:m[2]=='%'?+m[1]/100:+m[1]
}
function tt(v){
if(typeof v=='string')return v
if(v==null)return''
if(isE(v))return v
if(typeof v=='boolean')return v?'TRUE':'FALSE'
return v==0?'0':String(Number(v.toPrecision(15)))
}
function tb(v){
if(typeof v=='boolean')return v
if(isE(v))return v
if(v==null)return false
if(typeof v=='number')return v!=0
let u=v.toUpperCase()
return u=='TRUE'?true:u=='FALSE'?false:V
}
let rk=v=>typeof v=='number'?0:typeof v=='string'?1:2
function od(a,b){
if(a==null||b==null){
if(a==b)return 0
let z=a==null?b:a,w=typeof z=='number'?0:typeof z=='string'?'':false
if(a==null)a=w;else b=w
}
let x=rk(a),y=rk(b)
if(x!=y)return x<y?-1:1
if(x==1){let p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0}
return a<b?-1:a>b?1:0
}
let rect=n=>n[0]==2?n.slice(1,5):null
function cells(q){let o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(cv(c,r));return o}
function nums(as){
let o=[]
for(let a of as){
let q=rect(a)
if(q)for(let v of cells(q)){if(isE(v))return v;if(typeof v=='number')o.push(v)}
else{let v=tn(ev(a));if(isE(v))return v;o.push(v)}
}
return o
}
function lk(v,ls,t){
let f=-1
for(let k=0;k<ls.length;k++){
let x=ls[k]
if(x==null||v==null||isE(x)||isE(v)||rk(x)!=rk(v))continue
let o=od(x,v)
if(t==0){if(o==0)return k}
else if(t==1?o<=0:o>=0)f=k
else break
}
return f
}
let wh=v=>isE(v)?v:Math.trunc(v),we=a=>wh(tn(ev(a)))
function ag(as,k){
let xs=nums(as);if(isE(xs))return xs
if(k<2){let s=0;for(let x of xs)s+=x;return k?xs.length?fin(s/xs.length):D:fin(s)}
let m=xs.length?xs[0]:0;for(let x of xs)m=k==2?Math.min(m,x):Math.max(m,x);return m
}
function side(as,lf){
let t=tt(ev(as[0]));if(isE(t))return t
let n=as.length==2?we(as[1]):1
if(isE(n))return n
if(n<0)return V
return lf?t.slice(0,n):n==0?'':t.slice(-n)
}
function dpart(as,k){
let n=tn(ev(as[0]));if(isE(n))return n
n=Math.floor(n)
if(n<61||n>2958465)return U
let d=new Date((n-25569)*864e5)
return k==0?d.getUTCFullYear():k==1?d.getUTCMonth()+1:d.getUTCDate()
}
function vr(as){
let v=ev(as[0]);if(isE(v))return v
if(v==null)return A
let q=rect(as[1])
return q?[v,q]:V
}
let gt=(q,rw,cl)=>rw<1||cl<1?V:rw>q[3]-q[1]+1||cl>q[2]-q[0]+1?R:cv(q[0]+cl-1,q[1]+rw-1)
let FN={__proto__:null,
SUM:[0,99,as=>ag(as,0)],AVERAGE:[0,99,as=>ag(as,1)],MIN:[0,99,as=>ag(as,2)],MAX:[0,99,as=>ag(as,3)],
COUNT:[0,99,as=>{let n=0;for(let a of as){let q=rect(a);if(q){for(let v of cells(q))if(typeof v=='number')n++}else{let v=ev(a);if(typeof v=='number')n++;else if(typeof v=='boolean'||(typeof v=='string'&&!isE(tn(v))))n++}}return n}],
IF:[2,3,as=>{let c=tb(ev(as[0]));if(isE(c))return c;return c?ev(as[1]):as.length==3?ev(as[2]):false}],
VLOOKUP:[3,4,as=>{
let z=vr(as);if(isE(z))return z
let[v,q]=z,cl=we(as[2]);if(isE(cl))return cl
let ap=as.length==4?tb(ev(as[3])):true;if(isE(ap))return ap
if(cl<1)return V
if(cl>q[2]-q[0]+1)return R
let k=lk(v,cells([q[0],q[1],q[0],q[3]]),ap?1:0)
return k<0?A:cv(q[0]+cl-1,q[1]+k)
}],
INDEX:[2,3,as=>{
let q=rect(as[0]);if(!q)return V
let rw=we(as[1]);if(isE(rw))return rw
let cl=1
if(as.length==3){cl=we(as[2]);if(isE(cl))return cl}
else if(q[1]==q[3]&&q[2]>q[0]){cl=rw;rw=1}
return gt(q,rw,cl)
}],
MATCH:[2,3,as=>{
let z=vr(as);if(isE(z))return z
let[v,q]=z,t=1
if(as.length==3){t=we(as[2]);if(isE(t))return t;t=Math.sign(t)}
if(q[1]!=q[3]&&q[0]!=q[2])return A
let k=lk(v,cells(q),t)
return k<0?A:k+1
}],
CONCAT:[0,99,as=>{let s='';for(let a of as){let q=rect(a);for(let v of q?cells(q):[ev(a)]){let t=tt(v);if(isE(t))return t;s+=t}}return s}],
LEFT:[1,2,as=>side(as,true)],RIGHT:[1,2,as=>side(as,false)],
LEN:[1,1,as=>{let t=tt(ev(as[0]));return isE(t)?t:t.length}],
DATE:[3,3,as=>{
let p=[]
for(let a of as){let x=we(a);if(isE(x))return x;p.push(x)}
if(p[0]<1900||p[0]>9999)return U
let s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569
return s!=s||s<61||s>2958465?U:s
}],
YEAR:[1,1,as=>dpart(as,0)],MONTH:[1,1,as=>dpart(as,1)],DAY:[1,1,as=>dpart(as,2)],
}
function ev(n){
let k=n[0]
if(k==0)return n[1]
if(k==2)return n[5]?cv(n[1],n[2]):V
if(k==3)return Q
if(k==4){let v=ev(n[2]);if(n[1]=='+')return v;let x=tn(v);return isE(x)?x:x==0?0:-x}
if(k==5){let x=tn(ev(n[1]));return isE(x)?x:x/100}
if(k==7){let f=FN[n[1]];return f?(n[2].length<f[0]||n[2].length>f[1]?V:f[2](n[2])):Q}
return bin2(n[1],ev(n[2]),ev(n[3]))
}
function bin2(o,a,b){
if(o=='&'){let s=tt(a);if(isE(s))return s;let t=tt(b);return isE(t)?t:s+t}
if('=<><=>='.includes(o)){
if(isE(a))return a
if(isE(b))return b
let d=od(a,b)
return o=='='?d==0:o=='<>'?d!=0:o=='<'?d<0:o=='>'?d>0:o=='<='?d<=0:d>=0
}
let x=tn(a);if(isE(x))return x
let y=tn(b);if(isE(y))return y
let r2=o=='+'?x+y:o=='-'?x-y:o=='*'?x*y:o=='/'?x/y:Math.pow(x,y)
if(o=='/')return y==0?D:fin(r2)
if(o=='^'){if(x==0&&y==0)return U;if(x==0&&y<0)return D;return Number.isNaN(r2)?U:fin(r2)}
return fin(r2)
}
let fv=v=>isE(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v==null?'0':String(v)
let out=[]
for(let cl of fs)out.push(cl[0]+'\t'+fv(cv(cl[1],cl[2])))
return out.length?out.join('\n')+'\n':''
}
let I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output'
for(let id of F.readdirSync(I).sort()){
F.mkdirSync(O+'/'+id,{recursive:true})
F.writeFileSync(O+'/'+id+'/values.txt',run(F.readFileSync(I+'/'+id+'/workbook.txt','utf8')))
}
