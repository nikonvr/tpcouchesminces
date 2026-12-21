// File-based lab. The optical engine receives only ungrouped decimal strings.
'use strict';
window.LabData = (() => {
 const en=()=>typeof currentLang!=='undefined'&&currentLang==='en';
 function decimal(value) {
   let v=String(value??'').normalize('NFKC').trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15))
    .replace(/[−﹣]/g,'-').replace(/[,٫]/g,'.');
   if (/^[+-]?\d{1,3}(?:[ '’٬]\d{3})+(?:\.\d*)?(?:e[+-]?\d+)?$/i.test(v)) v=v.replace(/[ '’٬]/g,'');
   return v;
 }
 const valid=v=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v)&&Number.isFinite(Number(v));
 const value=x=>valid(decimal(x))?Number(decimal(x)):NaN;
 const field=t=>t?.matches?.('input[inputmode=decimal]');
 const prev=new WeakMap();
 function receive(e) {
   const t=e.target;
   if(!field(t)||e.isComposing)return;
   if(e.type==='focusin'){prev.set(t,t.value);return}
   const x=decimal(t.value);
   if(!valid(x)){
     e.stopImmediatePropagation();
     const temp=/^[+-]?(?:\.?|(?:\d+\.?\d*|\.\d+)[eE][+-]?)$/.test(x);
     if(e.type==='change'||!temp){
       const msg=en()?'Use 1.5 or 1,5. Omit thousands separators.':'Écrivez 1.5 ou 1,5, sans séparer les milliers.';
       t.setCustomValidity(msg);t.setAttribute('aria-invalid','true');t.reportValidity();
       if(e.type==='change'){
          t.value=prev.get(t)??t.defaultValue;
          t.setCustomValidity('');t.removeAttribute('aria-invalid');
          // Keep the model consistent when a previous keystroke updated it.
          if(valid(decimal(t.value))) t.dispatchEvent(new Event('input',{bubbles:true}));
          if(typeof notify==='function')notify(msg);
       }
     }
     return;
   }
   t.setCustomValidity('');t.removeAttribute('aria-invalid');
   if(t.value!==x){const end=t.selectionStart; t.value=x; if(end!=null)t.setSelectionRange(end,end)}
 }
 for (const ev of ['focusin','input','change']) document.addEventListener(ev,receive,true);
 document.addEventListener('keydown',e=>{
   const t=e.target;
   if(!field(t)||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='Enter'&&t.dataset.stepper){e.preventDefault();t.blur();return;}
   if(!t.dataset.stepper||!['ArrowUp','ArrowDown'].includes(e.key))return;
   e.preventDefault();
   const step=Number(t.step)||1,amount=value(t.value);
   if(!Number.isFinite(amount))return;
   t.value=String(Number(Math.max(t.min===''?-Infinity:+t.min,Math.min(t.max===''?Infinity:+t.max,amount+(e.key==='ArrowUp'?step:-step))).toPrecision(14)));
   for(const name of ['input','change'])t.dispatchEvent(new Event(name,{bubbles:true}));
   prev.set(t,t.value);
 },true);
 const enc=new TextEncoder();
 const crcTable=Uint32Array.from({length:256},(_,i)=>{let r=i;for(let j=0;j<8;j++)r=r&1?0xedb88320^(r>>>1):r>>>1;return r>>>0});
 function zip(files) {
   const pack=(...fields)=>new Uint8Array(fields.flatMap(([n,w=2])=>Array.from({length:w},(_,i)=>n>>>(8*i)&255)));
   const chunks=[],dirs=[];let offset=0,len=0;
   for (const [path,xml] of Object.entries(files)) {
     const name=enc.encode(path), data=enc.encode(xml);
     let crc=-1;for (const b of data) crc=crcTable[(crc^b)&255]^(crc>>>8);
     const common=[[20],[0],[0],[0],[33],[crc^-1,4],[data.length,4],[data.length,4],[name.length],[0]];
     const loc=pack([0x04034b50,4],...common);
     const dir=pack([0x02014b50,4],[20],...common,[0],[0],[0],[0,4],[offset,4]);
     chunks.push(loc,name,data);dirs.push(dir,name);
     offset+=loc.length+name.length+data.length;len+=dir.length+name.length;
   }
   const count=dirs.length/2;
   return new Blob([...chunks,...dirs,pack([0x06054b50,4],[0],[0],[count],[count],[len,4],[offset,4],[0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 }
 const xml=s=>String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 function xlsx(rows,comment='') {
   const main='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pk='http://schemas.openxmlformats.org/package/2006/relationships';
   const cls=n=>n>26?cls(Math.floor((n-1)/26))+String.fromCharCode(65+(n-1)%26):String.fromCharCode(64+n);
   const widths=rows[0].map((h,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+Math.min(50,Math.max(18,h.length+4))+'" customWidth="1"/>').join('');
   const sheet=rs=>'<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+widths+'</cols><sheetData>'+rs.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>{
      const r=cls(j+1)+(i+1);
      return v===''?'':typeof v==='number'&&Number.isFinite(v)?'<c r="'+r+'"><v>'+String(v)+'</v></c>':'<c r="'+r+'" t="inlineStr"><is><t>'+xml(v)+'</t></is></c>';
   }).join('')+'</row>').join('')+'</sheetData></worksheet>';
   const sheets=comment?['Data','LVF']:['Data'];
   const parts={
    '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>',
    '_rels/.rels':'<Relationships xmlns="'+pk+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml':'<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets>'+sheets.map((s,i)=>'<sheet name="'+s+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>',
    'xl/_rels/workbook.xml.rels':'<Relationships xmlns="'+pk+'">'+sheets.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'</Relationships>',
    'xl/worksheets/sheet1.xml':sheet(rows)
   };
   if(comment)parts['xl/worksheets/sheet2.xml']=sheet([['LVF'],...comment.split(' | ').map(x=>[x])]);
   return zip(parts);
 }

 function save(blob,name){
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name.replace(/[\\/:*?"<>|]/g,'_');
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
 function csv(rows,dot,sep,comment=''){
   if(sep===dot)throw new Error('Ambiguous CSV');
   const esc=v=>{
      if(typeof v==='number')return String(v).replace('.',dot);
      const t=String(v).replace(/^\s*[=+@-]/,s=>"'"+s);
      return t.includes(sep)||/["\r\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t;
   };
   return '\ufeff'+(comment?comment+'\r\n':'')+rows.map(row=>row.map(esc).join(sep)).join('\r\n')+'\r\n';
 }
 function offer(text,name,axes=null) {
   const lines=text.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/);
   const meta=lines[0].startsWith('#')?lines.shift():'';
   const rows=lines.map((l,i)=>l.split(';').map(v=>i&&Number.isFinite(value(v))?value(v):v));
   if(rows.some(r=>r.length!==rows[0].length))throw new Error('Invalid column count');
   const D=document.createElement('dialog'),t=(fr,uk)=>en()?uk:fr;
   D.id='exportTable';D.setAttribute('aria-labelledby','exportTableTitle');D.lang=t('fr','en');
   D.innerHTML='<form method="dialog"><h2 id="exportTableTitle">'+t('Exporter les données','Export data')+'</h2><p>'+t('Pour Excel ou Calc, choisissez XLSX. Le classeur contient des nombres, quel que soit le séparateur décimal de votre poste.','Choose XLSX for Excel or Calc. The cells contain numbers regardless of your decimal separator.')+'</p>'+
    '<button autofocus value="xlsx" id="saveXlsx">'+t('Télécharger le classeur','Download workbook')+' (.xlsx)</button>'+
    '<details><summary>'+t('Autres formats (CSV, TSV)','Other formats (CSV, TSV)')+'</summary><label>'+t('Décimales','Decimal mark')+'<select id="labD"><option value=",">1,5</option><option value=".">1.5</option></select></label>'+
    '<label>'+t('Colonnes','Column delimiter')+'<select id="labS"><option value=";">'+t('Point-virgule','Semicolon')+'</option><option value=",">'+t('Virgule','Comma')+'</option><option value="tab">'+t('Tabulation','Tab')+'</option></select></label>'+
    '<p>'+t('À l’importation, vérifiez l’aperçu avec ces deux réglages. Pour réimporter un matériau dans le simulateur, choisissez CSV ou TSV.','Check both settings in the import preview. Use CSV or TSV to load a material back into the simulator.')+'</p>'+
    '<button value="csv" id="saveCsv"></button></details><button value="cancel">'+t('Annuler','Cancel')+'</button></form>';
   const preview=document.createElement('p');
   preview.className='iut-dimensions';
   const n=rows.length-1;
   let info=n.toLocaleString('fr-FR')+' lignes de données, '+rows[0].length+' colonnes.';
   if(axes&&n){
     const x=i=>Number(rows[i][0]).toLocaleString('en-US',{maximumFractionDigits:4,useGrouping:false});
     info+=' De '+x(1)+' à '+x(n)+' '+axes.unit+'.';
     name=[axes.stage,name].filter(Boolean).join('_');
     if(axes.avertissement) {
        info+=' Pour le classeur IUT, vérifiez le montage. '+axes.avertissement;
        preview.classList.add('iut-attention');
     } else if(axes.isSpec&&n===2701&&rows[1][0]===430&&rows[n][0]===700){
        if(axes.stage==='bandes'||axes.stage==='fresnel') {
           info+=axes.stage==='bandes'?' C3.1 dans Spectres. Copiez A2:A2702 en B9 et E2:E2702 en C9.':' D1.3 dans Spectres. Copiez A2:A2702 en D9 et E2:E2702 en E9.';
        }
     }
   }
   preview.textContent=info;
   D.querySelector('#saveXlsx').before(preview);
   document.body.append(D);
   const dec=D.querySelector('#labD'),sep=D.querySelector('#labS');
   let def='.';try{def=(1.5).toLocaleString().includes(',')?',':'.'}catch{}
   dec.value=typeof appState!=='undefined'&&appState.exportDecimalSep||def;
   try{sep.value=localStorage.getItem('labCol.'+location.pathname)||';'}catch{}
   function sync(){
     sep.options[1].disabled=dec.value===',';
     if(sep.value===dec.value)sep.value=';';
     D.querySelector('#saveCsv').textContent=t('Télécharger le fichier ','Download ')+(sep.value==='tab'?'TSV':'CSV');
   }
   sep.onchange=dec.onchange=sync;sync();
   D.addEventListener('close',()=>{
     const r=D.returnValue;D.remove();
     if(r==='xlsx')save(xlsx(rows,meta),name+'.xlsx');
     if(r==='csv'){
       try{if(typeof setExportDecimalSep==='function')setExportDecimalSep(dec.value);localStorage.setItem('labCol.'+location.pathname,sep.value)}catch{}
       const tab=sep.value==='tab';
       save(new Blob([csv(rows,dec.value,tab?'\t':sep.value,meta)],{type:tab?'text/tab-separated-values;charset=utf-8':'text/csv;charset=utf-8'}),name+(tab?'.tsv':'.csv'));
     }
   },{once:true});
   D.showModal();
 }
 return {decimal,value,offer,csv,xlsx,save};
})();
