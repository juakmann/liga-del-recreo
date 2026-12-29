# Junta el juego en un solo HTML que funciona sin servidor: python3 unarchivo.py <salida.html>
import re,sys,json,base64,pathlib
J=pathlib.Path(__file__).resolve().parent.parent;h=(J/'index.html').read_text()
h=re.sub(r'<link[^>]*href="estilo\.css"[^>]*>',lambda m:'<style>'+(J/'estilo.css').read_text()+'</style>',h)
tipo={'.webp':'image/webp','.json':'application/json'}
arte={'arte/'+f.name:'data:%s;base64,%s'%(tipo[f.suffix],base64.b64encode(f.read_bytes()).decode()) for f in sorted((J/'arte').iterdir())}
pre="<script>const ARTE_=%s;{const f0=window.fetch.bind(window);window.fetch=(u,o)=>{const d=ARTE_[u];if(!d)return f0(u,o);const i=d.indexOf(','),b=atob(d.slice(i+1)),a=new Uint8Array(b.length);for(let k=0;k<b.length;k++)a[k]=b.charCodeAt(k);return Promise.resolve(new Response(a,{headers:{'Content-Type':d.slice(5,d.indexOf(';'))}}));};}</script>"%json.dumps(arte)
n=[0]
def js(m):
    n[0]+=1;t=(J/m.group(1)).read_text().replace('</script','<\\/script');return(pre if n[0]==1 else '')+'<script>'+t+'</script>'
h=re.sub(r'<script[^>]*src="(js/[^"]+)"[^>]*></script>',js,h)
h=h.replace('<claude-share></claude-share>','')
assert n[0]==len(list((J/'js').glob('*.js'))) and 'href="estilo' not in h
pathlib.Path(sys.argv[1]).write_text(h);print(n[0],'scripts',len(h)//1024,'KB')
