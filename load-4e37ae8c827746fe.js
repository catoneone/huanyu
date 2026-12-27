(// This function is emitted with its manifest by web-edition.mjs.
async function loadAtlas({core,late,code}) {
  const panel=document.getElementById('atlas-init');
  const label=panel.querySelector('span'), bar=panel.querySelector('progress');
  const retry=panel.querySelector('button');
  const state=new URLSearchParams(location.hash.slice(1)||location.search);
  let english=state.get('lang')==='en';
  try{if(!state.has('lang'))english=localStorage.getItem('huanyu.language')==='en'}catch{}
  const say=(cn,en)=>english?en:cn;
  bar.setAttribute('aria-label',say('加载进度','Loading progress'));
  retry.textContent=say('重新加载','Reload');
  retry.onclick=()=>location.reload();
  let failed=false;
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  async function part(url){
    for(let i=0;;i++){
      try{
        const response=await fetch(url,{cache:i?'reload':'default',signal:AbortSignal.timeout(90000)});
        if(!response.ok||!response.body)throw Error('HTTP '+response.status);
        const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
        return await new Response(stream).arrayBuffer();
      }catch(e){
        if(i>=2||failed)throw e;
        await wait(450*2**i);
      }
    }
  }
  async function load(groups,caption,more){
    let complete=0;
    const total=groups.flatMap(g=>g[1]).reduce((a,[,n])=>a+n,0);
    function update(){
      if(failed)return;
      const value=Math.floor(100*complete/total);
      if(value!==bar.value||!complete){
        bar.value=value;
        label.textContent=caption+' · '+value+'%';
      }
    }
    update();
    const queue=[];
    for(const [key,parts] of groups){
      const buffers=new Array(parts.length);
      let remaining=parts.length;
      for(const [i,[url,n]] of parts.entries())queue.push(async()=>{
        buffers[i]=await part(url);
        if(--remaining===0){
          const text=buffers.length===1?new TextDecoder().decode(buffers[0]):await new Blob(buffers).text();
          buffers.length=0;
          const value=JSON.parse(text);
          if(key[0]==='regionSets'&&more){
            value.forEach((record,j)=>Object.assign(window.regionSets[key[1]][j],record));
          }else if(key.length===1)window[key[0]]=value;
          else (window[key[0]]??={})[key[1]]=value;
        }
        complete+=n;update();
      });
    }
    let next=0;
    await Promise.all(Array.from({length:6},async()=>{
      while(!failed&&next<queue.length)await queue[next++]();
    }));
  }
  function start(){
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=code;
      script.onload=()=>window.Chronicle&&document.querySelector('#tabs button')?resolve():reject(Error('Map setup failed'));
      script.onerror=()=>reject(Error('Application bundle failed'));
      document.body.append(script);
    });
  }
  const events=['pointerdown','touchstart','wheel','keydown','click','focusin','input','contextmenu','dblclick'];
  // Time navigation can use the overview immediately. Hold detail actions
  // while their backing records are still in flight.
  function hold(e){
    if(e.target.closest?.('#atlas-init'))return;
    if(e.type==='keydown'&&['ArrowRight','ArrowLeft',' ','Escape'].includes(e.key))return;
    if(e.target.closest?.('#prev,#next,#play,#track,#yearButton,#dates,#range,#rangeMenu,#language'))return;
    if(e.cancelable)e.preventDefault();
    e.stopImmediatePropagation();
    if(e.type!=='focusin')panel.className='wait-detail';
  }
  try{
    if(!window.DecompressionStream)throw Error('No gzip support');
    // The order of these four source collections determines which local
    // records get priority in a tie, independent of network completion order.
    window.regionSets={open:[],odbl:[],sa2:[],sa3:[]};
    await load(core,say('正在载入世界地图','Loading the world map'),false);
    const deep=[...state.keys()].some(k=>!['year','lang','range','tab','map'].includes(k));
    if(!deep){
      await start();
      panel.className='warming';
      for(const type of events)window.addEventListener(type,hold,{capture:true,passive:false});
    }
    await load(late,say('正在载入地方图层','Loading local layers'),true);
    if(deep)await start();
    document.body.classList.remove('atlas-boot');
    panel.remove();
  }catch(error){
    failed=true;
    console.error(error);
    panel.className='';
    label.textContent=window.DecompressionStream?say('资料加载中断，请重试。','Loading interrupted. Please retry.'):say('请使用新版浏览器打开地图。','Please open the atlas in a recent browser.');
    retry.hidden=false;
  }finally{
    for(const type of events)window.removeEventListener(type,hold,true);
  }
}
)(
{"core":[[["zoomEarth"],[["packs/4f25da774bee7720.bin",3084840],["packs/6375440d67155950.bin",1027452]]],[["zoomRiverbanks"],[["packs/95c50d2895daf18e.bin",42570]]],[["zoomCoastlines"],[["packs/6d33681732250402.bin",364276]]],[["zoomHydro"],[["packs/6b9920304722d1ca.bin",3530059],["packs/5defa73136aef3e9.bin",3366211],["packs/f52c00514037e22f.bin",1651414]]],[["zoomRelief"],[["packs/a68ec5ee873bf310.bin",4317]]],[["zoomPlaces"],[["packs/ec05d9e6877a96c6.bin",1776690],["packs/430e7972bb4c7e89.bin",495543]]],[["zoomTgaz"],[["packs/fdc6a8235fbb1634.bin",1546296]]],[["zoomDates"],[["packs/f7ff8ce759951767.bin",694744]]],[["zoomUrban"],[["packs/a7d1ef1d66586cc9.bin",475714]]],[["zoomCensus"],[["packs/bb2b886c5840fecf.bin",461822]]],[["zoomDistricts"],[["packs/65f878133d7ec471.bin",1860449],["packs/7e90a48749b7f5c9.bin",311872]]],[["zoomUSCounties"],[["packs/1b9272e8d03f35bb.bin",333]]],[["zoomChina"],[["packs/57010ac7af0d616a.bin",1608312]]],[["zoomRepublic"],[["packs/702520df8d9b2b26.bin",39860]]],[["zoomRoman"],[["packs/eee05da22ebee12e.bin",190852]]],[["zoomQing"],[["packs/bfa96b468616f776.bin",264089]]],[["zoomBritishCounties"],[["packs/6d82f37f1d58ea1d.bin",280491]]],[["zoomHongKong"],[["packs/fbf1c1057e08afce.bin",87723]]],[["zoomAustralia"],[["packs/4bf061e57b9553f7.bin",565786]]],[["zoomJapan"],[["packs/912fbc548a73db99.bin",1575]]],[["zoomItaly"],[["packs/61109f58fe03cdf7.bin",1706]]],[["zoomFrenchHistory"],[["packs/bf2569179e561313.bin",142573]]],[["zoomParisQuarters"],[["packs/7bfdf7dafc5fd8d8.bin",16683]]],[["zoomFrenchCurrent"],[["packs/db8cb2e1a02c0d1e.bin",2065]]],[["zoomSwiss"],[["packs/c9a39abe2a26827b.bin",58927]]],[["zoomGermany"],[["packs/9eb445cf2eea03a2.bin",1381242],["packs/3493d87dc31fc0c8.bin",1399723],["packs/a4bbad1046de6c8e.bin",1527338],["packs/9694b0c948316a6b.bin",1540831],["packs/c40b4eaa9ffd15a3.bin",1493057],["packs/fb0cbb10d830388b.bin",1547984],["packs/1dfd9591b4d1c010.bin",2324831],["packs/e4e2a838f6cf3ce9.bin",3691601],["packs/6b207817cdfb30eb.bin",3697682],["packs/823ac9c29f0dd9be.bin",3712810],["packs/5b98775dbd3822f4.bin",3708217],["packs/0276a0763d973362.bin",3730187],["packs/ff9e454437ae2c1b.bin",3744169],["packs/868b7c956cf76432.bin",3788285],["packs/aebcfa45547c5945.bin",3092691]]],[["zoomSingapore"],[["packs/8136c7601b93602a.bin",398893]]],[["zoomJohor"],[["packs/f5dbf3eb9ebb7a43.bin",121297]]],[["zoomKepri"],[["packs/b902cb3892eb1e1d.bin",89034]]],[["zoomNamibia"],[["packs/276cff77d1d68a47.bin",178715]]],[["zoomAtollAreas"],[["packs/724a6743c8be52a9.bin",768874]]],[["zoomNear"],[["packs/9f203f8f311ecfbb.bin",44074]]],[["zoomDetail"],[["packs/b2fc88cc5c9832ef.bin",92790]]],[["zoomFootprints"],[["packs/519613392bfe039f.bin",89961]]],[["zoomWalls"],[["packs/89bc2321fdb839f8.bin",217591]]],[["zoomParis"],[["packs/d7eb88f9353be149.bin",106773]]],[["zoomRoads"],[["packs/dbfc40ca3c05d232.bin",1322841]]],[["zoomStreets"],[["packs/99ba897d210d89f5.bin",15106]]],[["streetDirectory"],[["packs/1705848a09ae0b3e.bin",44220]]],[["regionSets","open"],[["packs/87faeeca8f831a1a.bin",18916]]],[["regionSets","odbl"],[["packs/fe7044d5a39188ff.bin",3334]]],[["regionSets","sa2"],[["packs/1491cdfaab1fe276.bin",1147]]],[["regionSets","sa3"],[["packs/25f353a46236b603.bin",1162]]],[["regionNames"],[["packs/8e8db6f0a1c51973.bin",473066]]],[["boundaries"],[["packs/e8ae545ab42805f6.bin",2506745],["packs/33c382bdecdb3236.bin",1831708],["packs/d9e3d4bd361ee895.bin",835290]]],[["zoomShore"],[["packs/08466593bc61a44e.bin",2469090],["packs/3eee5fcc3a927b92.bin",791173],["packs/2e483e6e29f3b6cb.bin",1512545],["packs/5d4884151325e776.bin",3396579],["packs/a0f7490c82135b52.bin",2083094]]],[["zoomCoastFit"],[["packs/25fc6c5cffccd199.bin",2162156],["packs/ac3d19f6f032a9c3.bin",2844619],["packs/f4314b85da2866ac.bin",2824658],["packs/07af4d264f275172.bin",3376068],["packs/37e7f465e71106fc.bin",642950]]],[["yearBorders"],[["packs/78b4f7131c90ae22.bin",1928120]]],[["yearbook"],[["packs/3e93059f93308c77.bin",2162710],["packs/2ad9dcc9a1f7b9f3.bin",484849]]],[["eclipseElements"],[["packs/716db4d4dec4e23e.bin",719258]]],[["tabletData"],[["packs/937bb6aef7352a38.bin",276903]]]],"late":[[["zoomCoastlines","sheets"],[["packs/73ba6f245a39be33.bin",3694727],["packs/11336ca27909f92b.bin",3676215],["packs/d4e301697959336a.bin",3663818],["packs/0e515a40ad82043e.bin",3646506],["packs/e4a3f4cd784c0e4c.bin",3643807],["packs/2ff7dc533cade2ec.bin",3603475],["packs/243c007b632cb1b3.bin",2222159]]],[["zoomCoastlines","regional"],[["packs/8fe0e3c35bd034d8.bin",3763406],["packs/a3cfcecc4357ca1d.bin",2174487]]],[["zoomUSCounties","chunks"],[["packs/dd74da67ec6d0879.bin",1756754],["packs/4e5b4f04477f1807.bin",1210112]]],[["zoomUSCounties","packed"],[["packs/1f520cca070e42ce.bin",402971]]],[["zoomUSCounties","overview"],[["packs/5dabf57bbc31da51.bin",20576]]],[["zoomJapan","chunks"],[["packs/6a86337786c0ef00.bin",3202619],["packs/21563fe8574542f8.bin",3165737],["packs/36343c40bdc6062a.bin",1026822]]],[["zoomJapan","packed"],[["packs/c181000324039bfb.bin",1845021],["packs/067d93f568bbf2e1.bin",2906313],["packs/aebb91a519fc517f.bin",431401]]],[["zoomJapan","overview"],[["packs/467340d08115c518.bin",869964]]],[["zoomItaly","chunks"],[["packs/9a5b75a82907d254.bin",2510167]]],[["zoomItaly","packed"],[["packs/178e4dc789025c04.bin",2199761],["packs/b7fbe513dab1814d.bin",1518514]]],[["zoomItaly","overview"],[["packs/c16477df328d6a76.bin",202608]]],[["zoomFrenchHistory","pages"],[["packs/7ba4bd30f2cf1afd.bin",1750408],["packs/a7fa8a68ecfb40d2.bin",1747994],["packs/097321c5d406f331.bin",697537]]],[["zoomFrenchHistory","chunks"],[["packs/ddb6dda715e9a78d.bin",3475207]]],[["zoomFrenchCurrent","pages"],[["packs/f4fd5dc69807c7cc.bin",1650749],["packs/9cb73c411e8b191d.bin",1584533]]],[["zoomFrenchCurrent","chunks"],[["packs/79b869200b272d31.bin",2809565]]],[["zoomSwiss","pages"],[["packs/59b687cc4e25204b.bin",483839]]],[["zoomSwiss","chunks"],[["packs/e3d53d8aef2fb0fb.bin",182819]]],[["zoomNear","data"],[["packs/6ff596b0698cce5e.bin",2855397],["packs/ccaba984cba35740.bin",260881]]],[["zoomNear","prefix"],[["packs/c74ef59d631b215c.bin",693229]]],[["zoomDetail","data"],[["packs/9061c4cd353305b4.bin",2644683],["packs/797fc47b0e527f7c.bin",2379375],["packs/e08bb0b50f4edcd0.bin",2462404],["packs/b525f9edd76f0469.bin",2544136],["packs/7b23aec431e1148d.bin",2513004],["packs/267f39b087c61f6b.bin",1088069]]],[["zoomDetail","prefix"],[["packs/04b334c67e53c7bc.bin",3276359],["packs/e5aa6140a8c35fc9.bin",54897]]],[["zoomParis","s0"],[["packs/e15e09e40cdd9046.bin",43806]]],[["zoomParis","s1"],[["packs/afaf2ed32633f8de.bin",47087]]],[["zoomParis","s2"],[["packs/84b358328713926f.bin",2388]]],[["zoomParis","s3"],[["packs/faa1a140048796fc.bin",28792]]],[["zoomParis","s4"],[["packs/ee969e70748ccaae.bin",4578]]],[["zoomParis","s5"],[["packs/ad7334b4e37ce41f.bin",7052]]],[["zoomParis","s6"],[["packs/524d630f5ea0c6bd.bin",195684]]],[["zoomParis","s7"],[["packs/0e5e9bde2b263702.bin",91494]]],[["zoomParis","s8"],[["packs/003fe9b6aeae20ea.bin",11504]]],[["zoomParis","s9"],[["packs/886dfb59a047c0cf.bin",17572]]],[["zoomParis","s10"],[["packs/f8848ecd3060b63e.bin",7314]]],[["zoomParis","s11"],[["packs/2c2ac4e8a805c0ad.bin",10345]]],[["zoomParis","s12"],[["packs/a4e03d522ff83bac.bin",1104612]]],[["zoomParis","s13"],[["packs/6232d67292e78245.bin",116463]]],[["zoomParis","s14"],[["packs/57c19c703be4a8e8.bin",417172]]],[["zoomParis","s15"],[["packs/98c84efebaceb636.bin",43108]]],[["zoomParis","s16"],[["packs/05d3eafcefce1be2.bin",3685]]],[["zoomParis","s17"],[["packs/188c4fdebd122063.bin",21035]]],[["zoomParis","s18"],[["packs/b839000e312d2fb0.bin",28553]]],[["zoomParis","s19"],[["packs/808d66cbc6ed7411.bin",4918]]],[["zoomParis","s20"],[["packs/f68b0e0bfec87a9c.bin",22506]]],[["zoomParis","s21"],[["packs/d5b31d2eaa674188.bin",3425]]],[["zoomParis","s22"],[["packs/50c15d921df28492.bin",22]]],[["streetDirectory","pages"],[["packs/1d7465cccf9a8b94.bin",2629568],["packs/1c2b1031567939e9.bin",2667687],["packs/5f6d727a0636efc4.bin",2639900],["packs/05e463f2d0e3c60d.bin",732398]]],[["streetDirectory","buckets"],[["packs/3960a12033c4c63d.bin",1711379],["packs/55ebe96470da93cd.bin",1122182]]],[["regionSets","open"],[["packs/a1516cb0f00afe91.bin",3342200],["packs/4c9f58d644520a05.bin",3368215],["packs/cc8e5919c1098921.bin",3287343],["packs/a7ed2abe1027494f.bin",362753]]],[["regionSets","odbl"],[["packs/2c1210c17b5b0879.bin",2852016]]],[["regionSets","sa2"],[["packs/863841715b04ac46.bin",640036]]],[["regionSets","sa3"],[["packs/43d8a847e13ddc2f.bin",134507]]]],"code":"atlas-decdfc3744c355e9.js"});
