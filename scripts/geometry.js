(function(){
var STRENGTH=1,FREQ=1.7; /* raise STRENGTH for lumpier, FREQ for finer bumps */
var done=new WeakSet(),swap=new WeakMap();
function h(x,y,z){var n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)}
function f(t){return t*t*(3-2*t)}
function L(a,b,t){return a+(b-a)*t}
function noise(x,y,z){var X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=f(x-X),v=f(y-Y),w=f(z-Z);
function r(j,k){return L(h(X,Y+j,Z+k),h(X+1,Y+j,Z+k),u)}
return L(L(r(0,0),r(1,0),v),L(r(0,1),r(1,1),v),w)*2-1}
function seg(n){return Math.max(1,Math.min(96,Math.ceil(n*4)))}
function mesh(o){
 var g=o.geometry,m=o.material;
 if(!g||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(m)||!m||m.isShaderMaterial||m.visible===false)return;
 var plane=g.type==="PlaneGeometry",box=g.type==="BoxGeometry",q=g.parameters;
 if(plane&&m.isMeshBasicMaterial&&m.map)return; /* keep written labels readable */
 if(swap.has(g)){o.geometry=swap.get(g);return}
 if(done.has(g))return;
 if(plane){var v=g.attributes.position; /* leave shaped terrain and pre-rotated planes alone */
  if(Math.abs(v.getX(0)+q.width/2)>.001||Math.abs(v.getY(0)-q.height/2)>.001||Math.abs(v.getZ(0))>.001)return}
 var n=g;
 if(plane)n=new g.constructor(q.width,q.height,seg(q.width),seg(q.height));
 if(box)n=new g.constructor(q.width,q.height,q.depth,seg(q.width),seg(q.height),seg(q.depth));
 if(n!==g){swap.set(g,n);o.geometry=n}
 done.add(g);done.add(n);
 n.computeBoundingSphere();var R=n.boundingSphere.radius;
 if(!plane&&R>15)return; /* sky domes */
 var p=n.attributes.position,A=Math.min(.06,R*.07)*STRENGTH,F=FREQ*(R<1?3:1);
 for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=x*F,b=y*F,c=z*F;
  if(plane){p.setZ(i,z-Math.min(.12,R*.07)*STRENGTH*(noise(a,b,c)+1)/2)}
  else p.setXYZ(i,x+A*noise(a,b,c),y+A*noise(a+19,b+7,c+3),z+A*noise(a+5,b+31,c+13))}
 p.needsUpdate=true;n.computeVertexNormals();n.computeBoundingSphere();
}
window.__noiseWorld=function(scene){scene.traverse(function(o){if(o.isMesh)mesh(o)})};
})();