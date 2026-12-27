(function(root){
'use strict';
const EPS=1e-9, zero=n=>Math.abs(n)<EPS, fmt=n=>zero(n)?'0':Number.isInteger(n)?String(n):Number(n.toFixed(8)).toString();
const add=(a,b)=>a.map((n,i)=>n+b[i]), neg=a=>a.map(n=>-n);
function mul(a,b){let p=[0,0,0,0,0];for(let i=0;i<3;i++)for(let j=0;j<3;j++)p[i+j]+=a[i]*b[j];if(p.slice(3).some(n=>!zero(n)))throw Error('Only expressions up to degree 2 are supported.');return p.slice(0,3)}
function parse(input){
let s=input.toLowerCase().replace(/−|–/g,'-').replace(/×|·/g,'*').replace(/÷/g,'/').replace(/²/g,'^2').replace(/\s+/g,'');
if(!s||s.length>250)throw Error('Enter a short algebra expression.');
const tokens=s.match(/(?:\d+(?:\.\d*)?|\.\d+)|[x()+\-*/^]/g)||[];
if(tokens.join('')!==s)throw Error('Use x, numbers, brackets and + − × ÷.');let i=0;
const take=t=>tokens[i]===t?(i++,true):false;
function atom(){if(take('(')){let a=expr();if(!take(')'))throw Error('A closing bracket is missing.');return a}if(take('x'))return [0,1,0];if(/^\d|^\./.test(tokens[i]||''))return [Number(tokens[i++]),0,0];throw Error('Check the expression syntax.')}
function power(){let a=atom();if(take('^')){let p=tokens[i++];if(!['0','1','2'].includes(p))throw Error('Use powers 0, 1 or 2.');return p==='0'?[1,0,0]:p==='1'?a:mul(a,a)}return a}
function unary(){if(take('+'))return unary();if(take('-'))return neg(unary());return power()}
function term(){let a=unary();while(i<tokens.length){if(take('*'))a=mul(a,unary());else if(take('/')){let b=unary();if(!zero(b[1])||!zero(b[2])||zero(b[0]))throw Error('Division must be by a non-zero constant.');a=a.map(n=>n/b[0])}else if(tokens[i]==='x'||tokens[i]==='(')a=mul(a,unary());else break}return a}
function expr(){let a=term();while(i<tokens.length){if(take('+'))a=add(a,term());else if(take('-'))a=add(a,neg(term()));else break}return a}
const p=expr();if(i!==tokens.length||p.some(n=>!Number.isFinite(n)))throw Error('Check the expression syntax.');return p}
function poly(p){let out='';for(let i=2;i>=0;i--){let n=p[i];if(zero(n))continue;let a=Math.abs(n),part=(i&&a===1?'':fmt(a))+(i===2?'x²':i===1?'x':'');out+=out?(n<0?' − ':' + ')+part:(n<0?'−':'')+part}return out||'0'}
function answer(query){
let q=query.trim().replace(/[?!.]+$/,'');let l=q.toLowerCase();
if(/^(hi|hello|hey|namaste)$/.test(l))return 'Hello! I’m your algebra companion. Ask me to solve an equation, simplify an expression, or expand brackets. Try 3x + 7 = 22.';
if(/explain|what (is|are)|teach|how (do|to)/.test(l)&&!/[=]/.test(q)){
if(/factor/.test(l))return 'Factorisation means rewriting an expression as a product.\n\nExample: 6x + 9 = 3(2x + 3).\n\nFind the greatest common factor, then divide every term by it. To check, expand the brackets again.';
if(/equation/.test(l))return 'An equation states that two expressions are equal. To solve it, keep both sides balanced.\n\nExample: 2x + 4 = 12\nSubtract 4 from both sides: 2x = 8\nDivide both sides by 2: x = 4.';
if(/identit|expand|bracket/.test(l))return 'The distributive property lets us multiply each term inside brackets.\n\n3(x + 2) = 3x + 6.\n\nFor two brackets, multiply every term in the first by every term in the second, then combine like terms.';
return 'A variable is a letter representing an unknown number, such as x.\nA coefficient multiplies a variable: in 5x, 5 is the coefficient.\nA constant is a number on its own.\nLike terms share the same variable and power. For example, 3x + 2x = 5x.\n\nTry simplifying 6x + 4 − 2x.'}
let s=q.replace(/^(please\s+)?(solve|simplify|expand|calculate|evaluate|factorise|factorize|factor|find\s+x\s+in)(\s+the\s+equation)?\s*/i,'').trim();
try{
if(s.includes('=')){let sides=s.split('=');if(sides.length!==2)throw Error('Enter one equation with one equals sign.');let a=parse(sides[0]),b=parse(sides[1]),p=add(a,neg(b));let [c,k,d]=p;
let start='Let’s solve this step by step.\n\n1. Combine like terms and move everything to the left:\n'+poly(p)+' = 0\n\n';
if(!zero(d)){let disc=k*k-4*d*c;let roots=disc<-EPS?'No real solutions.':zero(disc)?'x = '+fmt(-k/(2*d)):'x = '+fmt((-k+Math.sqrt(disc))/(2*d))+' or x = '+fmt((-k-Math.sqrt(disc))/(2*d));return start+'2. Use the quadratic formula with a = '+fmt(d)+', b = '+fmt(k)+', c = '+fmt(c)+'.\nDiscriminant = '+fmt(disc)+'.\n\nAnswer: '+roots}
if(zero(k))return start+(zero(c)?'Answer: every value of x satisfies this equation.':'Answer: there is no solution.');
let x=-c/k;return start+'2. Move the constant to the right:\n'+poly([0,k,0])+' = '+fmt(-c)+'\n\n3. Divide both sides by '+fmt(k)+':\nx = '+fmt(x)+'\n\nAnswer: x = '+fmt(x)+'\nCheck: substituting x = '+fmt(x)+' makes both sides equal to '+fmt(a[0]+a[1]*x+a[2]*x*x)+'.'}
let p=parse(s);
if(/^factor/i.test(q)){let [c,b,a]=p;if(!zero(a)){let D=b*b-4*a*c;if(D>=0){let r1=(-b+Math.sqrt(D))/(2*a),r2=(-b-Math.sqrt(D))/(2*a);let factor=r=>'(x '+(r<0?'+':'−')+' '+fmt(Math.abs(r))+')';return 'Find the roots of '+poly(p)+' = 0.\nThe roots are '+fmt(r1)+' and '+fmt(r2)+'.\n\nAnswer: '+(a===1?'':fmt(a))+factor(r1)+factor(r2)}}if(zero(a)&&Number.isInteger(b)&&Number.isInteger(c)&&b!==0){const gcd=(m,n)=>n?gcd(n,m%n):Math.abs(m);let g=gcd(b,c);return 'Take out the greatest common factor, '+g+'.\n\nAnswer: '+g+'('+poly([c/g,b/g,0])+')'}return 'The simplified expression is '+poly(p)+'. No real linear factorisation is available for this expression in the local tutor.'}
return 'Let’s simplify the expression.\n\n1. Expand brackets using the distributive property where needed.\n2. Collect terms with the same power of x.\n'+[2,1,0].filter(i=>!zero(p[i])).map(i=>(i===2?'x² terms':i===1?'x terms':'Constant terms')+': '+fmt(p[i])).join('\n')+'\n\nAnswer: '+poly(p)+(s===poly(p)?' (already simplified).':'')
}catch(e){return 'I can help with equations and expressions in x, including brackets, fractions with constant denominators, and powers up to x².\n\n'+e.message+'\n\nTry “Solve 3x + 7 = 22” or “Expand (x + 3)(x + 2)”. For other questions, connect an AI backend in Settings.'}}
root.Algebra={parse,poly,answer,fmt};if(typeof module!=='undefined')module.exports=root.Algebra;
})(typeof window!=='undefined'?window:globalThis);
