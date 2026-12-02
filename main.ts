import{mkdirSync as mk,readdirSync as rd,readFileSync as rf,writeFileSync as wf}from'fs';
let E=c=>({e:c}),EV=E('#VALUE!'),EN=E('#N/A'),EU=E('#NUM!'),ED=E('#DIV/0!'),ER=E('#REF!'),EM=E('#NAME?'),bad=v=>v&&typeof v.e=='string',TRE=/(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),])/g,CR=s=>[s.charCodeAt(0)-64,+s.slice(1)],PS,PR;let parse=src=>{PS=[];PR=[];let T=[],p=0,op=v=>T[p]&&T[p][0]==4&&T[p][1]==v;
for(let m;m=TRE.exec(src);){if(m[1])T.push([0,+m[1]]);else if(m[2])T.push([1,m[2].slice(1,-1).replaceAll('""','"')]);else if(m[3])T.push([2,m[3].replaceAll('$','')]);else if(m[4])T.push([3,m[4].toUpperCase()]);else if(m[5])T.push([4,m[5]])}let prim=()=>{let t=T[p++];if(!t)throw 0;
if(t[0]<2)return['l',t[1]];
if(t[0]==2){let[a,b]=t[1].split(':'),A=CR(a),B=b?CR(b):A,d=b?['g',Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[0],B[0]),Math.max(A[1],B[1])]:['r',A[0],A[1]];(b?PR:PS).push(d);return d}
if(t[0]==3){if(op('(')){p++;let as=[];if(!op(')')){as.push(cmp());while(op(',')){p++;as.push(cmp())}}
if(!op(')'))throw 0;p++;return['f',t[1],as]}
return t[1]=='TRUE'?['l',!0]:t[1]=='FALSE'?['l',!1]:['n',t[1]]}
if(t[0]==4&&t[1]=='('){let e=cmp();if(!op(')'))throw 0;p++;return e}
throw 0};let un=()=>{let a=op('-')||op('+')?['u',T[p++][1],un()]:prim();
while(op('%')){p++;a=['%',a]}
return a};let lvl=(nx,os)=>()=>{let a=nx();while(T[p]&&T[p][0]==4&&os.includes(T[p][1])){let o=T[p++][1];a=['b',o,a,nx()]}return a};
let cmp=lvl(lvl(lvl(lvl(lvl(un,'^'),'*/'),'+-'),'&'),['=','<>','<','>','<=','>=']),t=cmp();
if(T[p])throw 0;return t};let solve=text=>{let order=[],grid=new Map();for(let line of text.split('\n')){if(!line)continue;
let tab=line.indexOf('\t'),ref=line.slice(0,tab),body=line.slice(tab+1);
let[c,r]=CR(ref),fm=body[0]=='=';let cell=[ref,c,r,fm,fm?parse(body.slice(1)):null,fm?null:body[0]=="'"?body.slice(1):body=='TRUE'?!0:body=='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(body)?+body:body,PS,PR];order.push(cell);grid.set(r*32+c,cell)}
let forms=order.filter(x=>x[3]);for(let f of forms){f[8]=new Set();
for(let s of f[6]){let g=grid.get(s[2]*32+s[1]);g&&g[3]&&f[8].add(g)}
for(let q of f[7])for(let g of forms)if(g[1]>=q[1]&&g[1]<=q[3]&&g[2]>=q[2]&&g[2]<=q[4])f[8].add(g)}for(let f of forms){let seen=new Set(),st=[...f[8]];
while(st.length){let x=st.pop();if(x===f){f[9]=1;break}
if(!seen.has(x)){seen.add(x);for(let w of x[8])st.push(w)}}}
let val=(c,r)=>{let x=grid.get(r*32+c);if(!x)return null;
if(!x[3])return x[5];
if(x[9])return E('#CIRC!');
if(x[5]==null)x[5]=ev(x[4])??0;return x[5]};let fin=x=>isFinite(x)?x:EU,toNum=v=>{if(typeof v=='number')return v;if(v===null)return 0;
if(bad(v))return v;
if(typeof v=='boolean')return v?1:0;let m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);return m?m[2]?+m[1]/100:+m[1]:EV},toText=v=>{if(typeof v=='string')return v;
if(v===null)return'';
if(bad(v))return v;return typeof v=='boolean'?v?'TRUE':'FALSE':v==0?'0':String(Number(v.toPrecision(15)))},toBool=v=>{if(typeof v=='boolean')return v;
if(bad(v))return v;
if(v===null)return!1;
if(typeof v=='number')return v!=0;let u=v.toUpperCase();return u=='TRUE'?!0:u=='FALSE'?!1:EV},tier=v=>typeof v=='number'?0:typeof v=='string'?1:2,zro=v=>typeof v=='number'?0:typeof v=='string'?'':!1,cmp2=(a,b)=>{if(a===null)a=b===null?0:zro(b);if(b===null)b=zro(a);let x=tier(a),y=tier(b);
if(x!=y)return x<y?-1:1;
if(x==1){a=a.toLowerCase();b=b.toLowerCase()}else{a=+a;b=+b}
return a<b?-1:a>b?1:0},rectOf=t=>t[0]=='g'?t:t[0]=='r'?[0,t[1],t[2],t[1],t[2]]:null,cells=q=>{let out=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)out.push(val(c,r));return out},agg=(a,f)=>{let out=[];
for(let x of a){let q=rectOf(x);if(q)for(let v of cells(q)){if(bad(v))return v;typeof v=='number'&&out.push(v)}else{let v=toNum(ev(x));if(bad(v))return v;out.push(v)}}
return f(out)},look=(v,list,t)=>{let f=-1;
for(let k=0;k<list.length;k++){let x=list[k];
if(x===null||bad(x)||tier(x)!=tier(v))continue;
let o=cmp2(x,v);if(t==0){if(o==0)return k}else if(t==1?o<=0:o>=0)f=k;else break}
return f},whole=v=>bad(v)?v:Math.trunc(v),argc=(a,l,h)=>a.length>=l&&a.length<=h,side=(a,left)=>{if(!argc(a,1,2))return EV;
let t=toText(ev(a[0]));if(bad(t))return t;
let n=a.length==2?whole(toNum(ev(a[1]))):1;if(bad(n))return n;
if(n<0)return EV;return left?t.slice(0,n):n==0?'':t.slice(-n)},part=(a,k)=>{if(!argc(a,1,1))return EV;
let n=toNum(ev(a[0]));if(bad(n))return n;
n=Math.floor(n);if(n<61||n>2958465)return EU;
let d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};let F={SUM:a=>agg(a,x=>fin(x.reduce((s,n)=>s+n,0))),AVERAGE:a=>agg(a,x=>x.length?fin(x.reduce((s,n)=>s+n,0)/x.length):ED),MIN:a=>agg(a,x=>x.reduce((m,n)=>n<m?n:m,x.length?x[0]:0)),MAX:a=>agg(a,x=>x.reduce((m,n)=>n>m?n:m,x.length?x[0]:0)),
COUNT(a){let n=0;
for(let x of a){let q=rectOf(x);if(q){for(let v of cells(q))typeof v=='number'&&n++}else{let v=ev(x);
if(typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&!bad(toNum(v)))n++}}
return n},IF(a){if(!argc(a,2,3))return EV;
let c=toBool(ev(a[0]));if(bad(c))return c;return c?ev(a[1]):a.length==3?ev(a[2]):!1},
VLOOKUP(a){if(!argc(a,3,4))return EV;
let v=ev(a[0]);if(bad(v))return v;
if(v===null)return EN;
let q=rectOf(a[1]);if(!q)return EV;
let col=whole(toNum(ev(a[2])));if(bad(col))return col;
let ap=a.length==4?toBool(ev(a[3])):!0;if(bad(ap))return ap;
if(col<1)return EV;if(col>q[3]-q[1]+1)return ER;
let k=look(v,cells([0,q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?EN:val(q[1]+col-1,q[2]+k)},INDEX(a){if(!argc(a,2,3))return EV;
let q=rectOf(a[0]);if(!q)return EV;
let row=whole(toNum(ev(a[1])));if(bad(row))return row;
let col=a.length==3?whole(toNum(ev(a[2]))):1;if(bad(col))return col;
if(a.length<3&&q[2]==q[4]&&q[3]>q[1]){col=row;row=1}
if(row<1||col<1)return EV;
if(row>q[4]-q[2]+1||col>q[3]-q[1]+1)return ER;return val(q[1]+col-1,q[2]+row-1)},MATCH(a){if(!argc(a,2,3))return EV;
let v=ev(a[0]);if(bad(v))return v;
if(v===null)return EN;
let q=rectOf(a[1]);if(!q)return EV;
let t=a.length==3?whole(toNum(ev(a[2]))):1;if(bad(t))return t;
t=Math.sign(t);if(q[2]!=q[4]&&q[1]!=q[3])return EN;
let k=look(v,cells(q),t);return k<0?EN:k+1},CONCAT(a){let s='';
for(let x of a){let q=rectOf(x);for(let v of q?cells(q):[ev(x)]){let t=toText(v);if(bad(t))return t;s+=t}}
return s},LEFT:a=>side(a,!0),RIGHT:a=>side(a,!1),LEN(a){if(!argc(a,1,1))return EV;let t=toText(ev(a[0]));return bad(t)?t:t.length},
DATE(a){if(!argc(a,3,3))return EV;
let p=a.map(x=>whole(toNum(ev(x))));for(let n of p)if(bad(n))return n;
if(p[0]<1900||p[0]>9999)return EU;
let s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;return s>=61&&s<=2958465?s:EU},YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
let ev=t=>{let k=t[0];
if(k=='l')return t[1];
if(k=='r')return val(t[1],t[2]);
if(k=='g')return EV;if(k=='n')return EM;
if(k=='u'){let x=ev(t[2]);if(t[1]=='+')return x;x=toNum(x);return bad(x)?x:x==0?0:-x}
if(k=='%'){let x=toNum(ev(t[1]));return bad(x)?x:x/100}
if(k=='f'){let f=F[t[1]];return f?f(t[2]):EM}
let op=t[1],a=ev(t[2]),b=ev(t[3]);
if(op=='&'){let s=toText(a),u=toText(b);return bad(s)?s:bad(u)?u:s+u}
if('=<><=>='.includes(op)){if(bad(a))return a;
if(bad(b))return b;
let o=cmp2(a,b);return op=='='?o==0:op=='<>'?o!=0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0}
let x=toNum(a),y=toNum(b);
if(bad(x))return x;
if(bad(y))return y;
let r={'+':fin(x+y),'-':fin(x-y),'*':fin(x*y)}[op];if(r!==void 0)return r;
if(op=='/')return y==0?ED:fin(x/y);
if(x==0)return y==0?EU:y<0?ED:0;
let p=Math.pow(x,y);return p!=p?EU:fin(p)};let out=[];for(let cell of order){if(!cell[3])continue;
let v=val(cell[1],cell[2]);out.push(cell[0]+'\t'+(bad(v)?v.e:typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?JSON.stringify(v):String(v==0?0:v)))}
return out.length?out.join('\n')+'\n':''};
let{MAKEFUN_INPUT_DIR:IN='/input',MAKEFUN_OUTPUT_DIR:OU='/output'}=process.env;
for(let id of rd(IN)){let d=OU+'/'+id;mk(d,{recursive:!0});wf(d+'/values.txt',solve(rf(IN+'/'+id+'/workbook.txt','utf8')))}
