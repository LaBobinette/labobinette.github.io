/* ===================== Idle Miner Ciné : un film par ère (v73) =====================
   Ère 1 (Le Muet) = Ran (décor, cavalier, nacelle et personnages dans studio.js).
   Ères 2 à 6 : Chantons sous la pluie, Le Voyage de Chihiro, In the Mood for Love, Eyes Wide Shut, Aftersun.
   Chaque ère a : 4 images TMDB (assets), un véhicule, une nacelle d’ascenseur, des personnages, un observateur sur la colline.
   Mis de côté pour plus tard : Huit et demi, Old Boy (dernier poste très difficile). */
const SD_ERA_IMG={
  1:["0f70563cc9ec6863b4ca0d7ae65a485b","9887be055b50be2833ae35c80da12efc","38cb0ed16dd8cb750efa7fde95c9f890","40018637e7c815be301701c662944f09"],
  2:["e4816df3a6634441ef57c033baad4e54","ba0cf449d086814e96cf22959a4ef9e8","000f9297423b4771065612d4b280ce1e","5d20edb9bc23312f40b145d89b27cc66"],
  3:["3a8fee7ac3508e5cce262fddc1e5672e","11a629a9b370c5c3074a385984e12bfa","6790dd9ad7e930bd6980084db8ceb6f2","b76690ba1b7928bf01d877df7018ccf6"],
  4:["c2125f96e556c32fc4d9fb10d42431e4","80a3b4470cf08cb6ecc36187556b9351","3abb3e6907648f27e5c9a2aa9281e851","08af2c0de0167e8929932ef5cc396627"],
  5:["d412ec49d16064d39ff759d431dfa695","8cd8d2f48411bc7e36f90989908304d3","f3e63ef9282bf516129a402f103eaa63","a47d51176679a04cfdf732db937a41aa"]
};
/* slot : "w" (fond du monde), "h" (bandeau), "f0".."f4" (une scène derrière chaque plateau) */
function sdEraImg(era,slot){
  if(!era||era<0){return slot==="w"?sdImg(sdBg(0)):slot==="h"?sdImg("ciel"):sdImg(SD_SCENE[+slot.slice(1)%SD_SCENE.length]);}
  const e=Math.min(era,5),k=slot==="w"?0:slot==="h"?1:[2,3,0,1,2][+slot.slice(1)%5];
  return /^(localhost|127\.)/.test(location.hostname)?"tmdb/era"+e+"-"+k+".jpg":blobUrl(SD_ERA_IMG[e][k]);
}
/* ---------- constructeurs de personnages (viewBox 0 0 32 44) ---------- */
const sdMan=(o)=>'<path d="M10 15h12l2 17H8z" fill="'+o.suit+'" stroke="rgba(0,0,0,.35)" stroke-width=".5"/><path d="M14 15l2 7 2-7z" fill="'+(o.shirt||"#F4F1E8")+'"/>'+(o.tie?'<path d="M15.4 17h1.2l.6 6-1.2 1-1.2-1z" fill="'+o.tie+'"/>':'')+
  '<path d="M10 32h5v12h-5zM17 32h5v12h-5z" fill="'+(o.legs||"#222")+'"/><circle cx="16" cy="10" r="4" fill="'+(o.skin||"#E2C9A6")+'"/><path d="M11.6 9q4.4-8.4 8.8 0q-4.4-2.4-8.8 0z" fill="'+(o.hair||"#1B1B1B")+'"/>'+(o.hat||"")+(o.ex||"");
const sdWom=(o)=>'<path d="M10.5 15q-5 10-6.5 29h24q-1.5-19-6.5-29z" fill="'+o.dress+'" stroke="rgba(0,0,0,.3)" stroke-width=".5"/>'+(o.belt?'<path d="M9 25h14v3H9z" fill="'+o.belt+'"/>':'')+
  '<circle cx="16" cy="9.5" r="4.1" fill="'+(o.skin||"#F1DCC4")+'"/><path d="M11.4 9.5q0-7.5 4.6-7.5t4.6 7.5v'+(o.long||8)+'q-1-7-4.6-9-3.6 2-4.6 9z" fill="'+(o.hair||"#1B1B1B")+'"/>'+(o.ex||"");
/* ---------- ère 2 : Chantons sous la pluie (1952) ---------- */
const SD_V1='<svg class="sd-veh" viewBox="0 -16 70 56" aria-hidden="true"><path d="M26 6q9-13 19 0z" fill="#D2282E" stroke="#6E1014" stroke-width=".6"/><path d="M35.5 6v13" stroke="#2A2A2A" stroke-width="1.2"/><path d="M33.4 20q2.1 3 4.2 0" stroke="#2A2A2A" fill="none" stroke-width="1.2"/>'+
  '<rect x="4" y="20" width="62" height="12" rx="4" fill="#F2C230" stroke="#6B4C06" stroke-width=".8"/><path d="M21 20l5-9h18l7 9z" fill="#FFF3C2" stroke="#6B4C06" stroke-width=".8"/><path d="M4 26h62" stroke="#B88A0C" stroke-width=".8"/><circle cx="63" cy="25" r="2.2" fill="#FFF"/><rect x="2" y="24" width="3" height="3" rx="1" fill="#C9C9C9"/>'+
  '<g class="wh"><circle cx="18" cy="33" r="5.6" fill="#1E1E1E"/><circle cx="18" cy="33" r="2.2" fill="#BDBDBD"/><path d="M18 28v10M13 33h10" stroke="#777" stroke-width=".7"/></g><g class="wh"><circle cx="52" cy="33" r="5.6" fill="#1E1E1E"/><circle cx="52" cy="33" r="2.2" fill="#BDBDBD"/><path d="M52 28v10M47 33h10" stroke="#777" stroke-width=".7"/></g></svg>';
const SD_C1='<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 0v9" stroke="#CFC3A8" stroke-width="1.1"/><path d="M2 16Q17-3 32 16z" fill="#D2282E" stroke="#6E1014" stroke-width=".6"/><path d="M17 5v-3" stroke="#6E1014"/>'+
  '<rect x="5" y="16" width="24" height="22" fill="#3A4E78" stroke="#1B2540"/><rect x="7.5" y="18.5" width="19" height="17" fill="#FFE9A8"/><path d="M17 18.5v17M7.5 27h19" stroke="#3A4E78" stroke-width=".8"/><path d="M3 38h28" stroke="#1B2540" stroke-width="2"/>'+
  '<g class="lantern"><path d="M31 17v6" stroke="#1B2540" stroke-width=".8"/><circle cx="31" cy="25" r="2.6" fill="#FFF3B0" stroke="#9C7A12" stroke-width=".5"/></g></svg>';
const SD_F1=[
  ['don','Don Lockwood, sous la pluie',sdMan({suit:'#2B2F45',tie:'#C9282D',hat:'<path d="M10.6 7.4h10.8M12 7.4q4-6 8 0z" fill="#2A2A2A"/>',ex:'<path d="M24 20q4-10 6-12" stroke="#2A2A2A" stroke-width="1"/><path d="M22.5 8q7.5-9 15 0z" transform="translate(-2 0) scale(.8)" fill="#E8B923"/>'})],
  ['kathy','Kathy Selden',sdWom({dress:'#F2C230',belt:'#C9282D',hair:'#8A4B1F',ex:'<path d="M11 10q5-8 10 0" stroke="#FFF" fill="none" stroke-width=".8"/>'})],
  ['cosmo','Cosmo Brown',sdMan({suit:'#8B2D2D',tie:'#F2C230',hair:'#3A2412',legs:'#2A2A2A',ex:'<path d="M13.6 12.2q2.4 2 4.8 0" stroke="#5A2A1A" fill="none" stroke-width=".8"/>'})]
];
const SD_H1='<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M0 50q20-14 38-12t22 4v8z" fill="#171A26"/><rect x="43" y="6" width="2.4" height="38" fill="#2A2F3F"/><path d="M40 6h8l-1.5 5h-5z" fill="#2A2F3F"/><circle cx="44.2" cy="9" r="9" fill="#FFE9A8" opacity=".35"/><circle cx="44.2" cy="8.4" r="2.6" fill="#FFF3B0"/>'+
  '<g transform="translate(14 4) scale(.85)">'+SD_F1[0][2]+'</g><path d="M2 46q6-3 12 0t12 0" stroke="#7FA8D8" fill="none" stroke-width="1"/></svg>';
/* ---------- ère 3 : Le Voyage de Chihiro (2001) ---------- */
const SD_V2='<svg class="sd-veh" viewBox="0 -16 70 56" aria-hidden="true"><path d="M0 40h70" stroke="#3E6E7A" stroke-width="1.6"/><path d="M0 43q8-3 16 0t16 0t16 0t16 0t8 0" stroke="#7FC9D8" fill="none" stroke-width="1" opacity=".8"/>'+
  '<rect x="6" y="14" width="56" height="20" rx="7" fill="#2F7F78" stroke="#123B37" stroke-width=".8"/><rect x="10" y="9" width="48" height="6" rx="3" fill="#1F5A55" stroke="#123B37" stroke-width=".6"/><path d="M6 25h56" stroke="#F2D27A" stroke-width="1.4"/>'+
  '<rect x="12" y="17" width="10" height="7" rx="2" fill="#FFE9A8"/><rect x="27" y="17" width="10" height="7" rx="2" fill="#FFE9A8"/><rect x="42" y="17" width="10" height="7" rx="2" fill="#FFE9A8"/>'+
  '<circle cx="60" cy="27" r="2.4" fill="#FFF3B0"/><g class="lantern"><path d="M34 9V2" stroke="#123B37" stroke-width=".8"/><ellipse cx="34" cy="-1" rx="3.4" ry="4.4" fill="#D2402F"/><path d="M30.8 -1h6.4" stroke="#7A1810" stroke-width=".5"/></g>'+
  '<g class="wh"><circle cx="18" cy="35" r="4.6" fill="#16302D"/><circle cx="18" cy="35" r="1.8" fill="#9BC5C0"/><path d="M18 31v8M14 35h8" stroke="#5E8C86" stroke-width=".6"/></g><g class="wh"><circle cx="50" cy="35" r="4.6" fill="#16302D"/><circle cx="50" cy="35" r="1.8" fill="#9BC5C0"/><path d="M50 31v8M46 35h8" stroke="#5E8C86" stroke-width=".6"/></g></svg>';
const SD_C2='<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 0v9" stroke="#CFC3A8" stroke-width="1.1"/><path d="M2 15q15-10 30 0l-3 2q-12-7-24 0z" fill="#2F7F78" stroke="#123B37" stroke-width=".6"/><path d="M1 15.5l3-1M33 15.5l-3-1" stroke="#E8C23A" stroke-width="1.4" stroke-linecap="round"/>'+
  '<rect x="5" y="16" width="24" height="22" fill="#B8342A" stroke="#5E1410"/><rect x="7.5" y="18.5" width="19" height="17" fill="#F7E7B8"/><path d="M12.2 18.5v17M17 18.5v17M21.8 18.5v17" stroke="#B8342A" stroke-width=".7"/><circle cx="17" cy="27" r="4" fill="#F4B63C" opacity=".55"/><path d="M3 38h28" stroke="#5E1410" stroke-width="2"/>'+
  '<g class="lantern"><path d="M4 18v3" stroke="#5E1410" stroke-width=".6"/><ellipse cx="4" cy="24" rx="2.4" ry="3.2" fill="#E8553A"/></g><g class="lantern"><path d="M30 18v3" stroke="#5E1410" stroke-width=".6"/><ellipse cx="30" cy="24" rx="2.4" ry="3.2" fill="#E8553A"/></g></svg>';
const SD_F2=[
  ['chihiro','Chihiro',sdWom({dress:'#4FA58A',hair:'#6A4630',long:3,belt:'#F4F1E8',ex:'<path d="M14 4.2q2-1.4 4 0" stroke="#E8553A" stroke-width="1.6" stroke-linecap="round"/><circle cx="21.4" cy="7" r="1.4" fill="#E8553A"/>'})],
  ['haku','Haku',sdMan({suit:'#F1EEE6',shirt:'#6FB6C8',hair:'#2C3E50',legs:'#6FB6C8',ex:'<path d="M12 15l4 6 4-6" stroke="#6FB6C8" fill="none" stroke-width="1.2"/>'})],
  ['sans-visage','Sans-Visage','<path d="M9 14q-4 12-5 30h24q-1-18-5-30z" fill="#1A1A22"/><ellipse cx="16" cy="9" rx="4.6" ry="5.4" fill="#F4F1E8"/><path d="M13.6 8.6h1.6M16.8 8.6h1.6" stroke="#222" stroke-width="1"/><path d="M14 12h4" stroke="#8B2D8B" stroke-width="1.4" stroke-linecap="round"/><path d="M13 7.4h6" stroke="#8B2D8B" stroke-width=".8"/>']
];
const SD_H2='<svg viewBox="0 0 60 50" aria-hidden="true"><circle cx="40" cy="20" r="13" fill="#F6B04A" opacity=".8"/><path d="M0 50q20-16 40-12t20 4v8z" fill="#1B2A33"/>'+
  '<g transform="translate(34 4)"><path d="M0 24l12-8 12 8z" fill="#9C2A20" stroke="#4A100C" stroke-width=".5"/><rect x="2" y="24" width="20" height="14" fill="#C8453A" stroke="#4A100C" stroke-width=".5"/><circle cx="12" cy="31" r="3" fill="#FFE9A8"/><ellipse cx="3" cy="28" rx="2" ry="2.8" fill="#E8553A"/><ellipse cx="21" cy="28" rx="2" ry="2.8" fill="#E8553A"/></g>'+
  '<g transform="translate(8 6) scale(.8)">'+SD_F2[0][2]+'</g></svg>';
/* ---------- ère 4 : In the Mood for Love (2000) ---------- */
const SD_V3='<svg class="sd-veh" viewBox="0 -16 70 56" aria-hidden="true"><rect x="4" y="19" width="62" height="13" rx="4.5" fill="#C8322A" stroke="#5E1410" stroke-width=".8"/><path d="M20 19l5-9h19l7 9z" fill="#E6EEF0" stroke="#5E1410" stroke-width=".8"/><rect x="29" y="5" width="12" height="5" rx="1.4" fill="#F4F1E8" stroke="#5E1410" stroke-width=".6"/><text x="35" y="9.2" text-anchor="middle" font-size="3.6" font-weight="700" fill="#C8322A" font-family="sans-serif">TAXI</text>'+
  '<path d="M4 26h62" stroke="#E6EEF0" stroke-width="1.2"/><circle cx="63" cy="24" r="2.2" fill="#FFE9A8"/><rect x="2" y="25" width="3" height="3" rx="1" fill="#C9C9C9"/>'+
  '<g class="wh"><circle cx="17" cy="33" r="5.6" fill="#1E1E1E"/><circle cx="17" cy="33" r="2.2" fill="#D6D6D6"/><path d="M17 28v10M12 33h10" stroke="#777" stroke-width=".7"/></g><g class="wh"><circle cx="52" cy="33" r="5.6" fill="#1E1E1E"/><circle cx="52" cy="33" r="2.2" fill="#D6D6D6"/><path d="M52 28v10M47 33h10" stroke="#777" stroke-width=".7"/></g></svg>';
const SD_C3='<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 0v9" stroke="#CFC3A8" stroke-width="1.1"/><path d="M2 15q15-8 30 0v2H2z" fill="#7A1F2B" stroke="#3A0D14" stroke-width=".6"/>'+
  '<rect x="5" y="16" width="24" height="22" fill="#1F6F6A" stroke="#0C3A37"/><g fill="#F2D27A" opacity=".75"><circle cx="9" cy="21" r="1"/><circle cx="14" cy="24" r="1"/><circle cx="9" cy="28" r="1"/><circle cx="14" cy="32" r="1"/><circle cx="25" cy="21" r="1"/><circle cx="25" cy="29" r="1"/><circle cx="20" cy="33" r="1"/></g>'+
  '<rect x="10" y="19" width="14" height="10" fill="#7A1F2B" stroke="#F2D27A" stroke-width=".6"/><text x="17" y="26.4" text-anchor="middle" font-size="5" font-weight="700" fill="#F2D27A" font-family="serif">2046</text><path d="M3 38h28" stroke="#0C3A37" stroke-width="2"/>'+
  '<g class="lantern"><path d="M30 17v3" stroke="#0C3A37" stroke-width=".6"/><ellipse cx="30" cy="23" rx="2.4" ry="3.2" fill="#E04A3A"/></g></svg>';
const SD_F3=[
  ['chan','Mme Chan, en qipao',sdWom({dress:'#2E8B72',belt:'#F2D27A',hair:'#141414',long:4,ex:'<path d="M12.6 15.5l3.4 2 3.4-2" stroke="#F2D27A" fill="none" stroke-width="1"/><path d="M8 32q8 3 16 0" stroke="#F2D27A" stroke-width=".7" fill="none"/>'})],
  ['chow','M. Chow',sdMan({suit:'#6E7C8A',tie:'#B8342A',hair:'#0F0F0F',legs:'#3A3A44',ex:'<path d="M20.8 11l4 .8" stroke="#E8E1D0" stroke-width=".9"/><circle cx="25.2" cy="11.8" r=".8" fill="#E8553A"/>'})],
  ['voisine','La voisine, en qipao rouge',sdWom({dress:'#B8342A',belt:'#F2D27A',hair:'#2A1810',long:3,ex:'<path d="M12.6 15.5l3.4 2 3.4-2" stroke="#F2D27A" fill="none" stroke-width="1"/>'})]
];
const SD_H3='<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M0 50q18-14 36-12t24 4v8z" fill="#2A1218"/><rect x="40" y="10" width="14" height="28" fill="#5A1F2B" stroke="#2A0A10" stroke-width=".5"/><rect x="43" y="14" width="8" height="12" fill="#F2B84A" opacity=".85"/><circle cx="47" cy="8" r="6" fill="#E8553A" opacity=".5"/>'+
  '<g transform="translate(10 4) scale(.85)">'+SD_F3[1][2]+'</g><circle cx="38" cy="18" r="1.4" fill="#E8553A"/><path d="M37 17q-3-5 0-9t-1-6" stroke="#DDD" fill="none" stroke-width="1" opacity=".5"/></svg>';
/* ---------- ère 5 : Eyes Wide Shut (1999) ---------- */
const SD_V4='<svg class="sd-veh" viewBox="0 -16 70 56" aria-hidden="true"><path d="M2 32v-9q0-3 4-3h12l6-9h16l7 9h14q3 0 3 3v9z" fill="#17141F" stroke="#07050B" stroke-width=".8"/><path d="M26 20l4-7h13l5 7z" fill="#6B3FA0" opacity=".85"/><path d="M5 26h62" stroke="#C9A23C" stroke-width="1"/>'+
  '<g transform="translate(60 14)"><path d="M0 4q4-6 8 0q-1 3-4 3t-4-3z" fill="#F4F1E8" stroke="#C9A23C" stroke-width=".5"/><path d="M1.6 4.2h1.8M4.6 4.2h1.8" stroke="#222" stroke-width=".8"/></g>'+
  '<circle cx="3" cy="25" r="1.8" fill="#FFE9A8"/>'+
  '<g class="wh"><circle cx="16" cy="33" r="5.4" fill="#0D0B12"/><circle cx="16" cy="33" r="2.2" fill="#C9A23C"/><path d="M16 28v10M11 33h10" stroke="#5E5030" stroke-width=".7"/></g><g class="wh"><circle cx="54" cy="33" r="5.4" fill="#0D0B12"/><circle cx="54" cy="33" r="2.2" fill="#C9A23C"/><path d="M54 28v10M49 33h10" stroke="#5E5030" stroke-width=".7"/></g></svg>';
const SD_C4='<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 0v9" stroke="#CFC3A8" stroke-width="1.1"/><path d="M17 5l-2.6 2.4h5.2z" fill="#C9A23C"/><path d="M5 16q0-6 12-8 12 2 12 8v22H5z" fill="#BFC4D4" stroke="#3E4358" stroke-width=".8"/>'+
  '<path d="M8 18q0-4 9-6 9 2 9 6v18H8z" fill="#4A2A78" stroke="#E8ECF8" stroke-width=".8"/><circle cx="12" cy="20" r=".9" fill="#E8ECF8"/><circle cx="22" cy="20" r=".9" fill="#E8ECF8"/><circle cx="9.5" cy="26" r=".9" fill="#E8ECF8"/><circle cx="24.5" cy="26" r=".9" fill="#E8ECF8"/><circle cx="9.5" cy="32" r=".9" fill="#E8ECF8"/><circle cx="24.5" cy="32" r=".9" fill="#E8ECF8"/>'+
  '<g class="lantern"><path d="M10 23q3-5 7-1 4-4 7 1q-1 5-7 5t-7-5z" fill="#F4F1E8" stroke="#C9A23C" stroke-width=".6"/><path d="M12.6 24h2.4M19 24h2.4" stroke="#222" stroke-width="1"/></g><path d="M3 38h28" stroke="#3E4358" stroke-width="2"/></svg>';
const SD_F4=[
  ['bill','Bill, masqué',sdMan({suit:'#101018',tie:'#101018',hair:'#3A2A1A',ex:'<path d="M11.4 9.4q4.6-3 9.2 0q-1 3.2-4.6 3.2t-4.6-3.2z" fill="#F4F1E8" stroke="#C9A23C" stroke-width=".5"/><path d="M13.6 10h1.8M16.6 10h1.8" stroke="#222" stroke-width=".9"/>'})],
  ['alice','Alice',sdWom({dress:'#1A1A24',belt:'#C8322A',hair:'#C99A4A',long:5,ex:'<path d="M9 16q7 4 14 0" stroke="#C8322A" fill="none" stroke-width="1.2"/>'})],
  ['cape','L’homme à la cape rouge','<path d="M8 14q-6 12-6 30h28q0-18-6-30z" fill="#9C1C24" stroke="#4A0A10" stroke-width=".6"/><path d="M12 16l4 28 4-28" fill="#1A1A22"/><circle cx="16" cy="9" r="4.2" fill="#E2C9A6"/><path d="M11 8q5-7 10 0v3q-5 3-10 0z" fill="#F4F1E8" stroke="#C9A23C" stroke-width=".5"/><path d="M13 9h2M17 9h2" stroke="#222" stroke-width="1"/><path d="M11 5l-1-4 3 2M21 5l1-4-3 2" stroke="#C9A23C" stroke-width=".8" fill="none"/>']
];
const SD_H4='<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M0 50q18-14 36-12t24 4v8z" fill="#120C1C"/><path d="M42 40V14l8-9 8 9v26z" fill="#1E5A3A" opacity=".9"/><circle cx="46" cy="18" r="1.3" fill="#E8553A"/><circle cx="52" cy="22" r="1.3" fill="#F2D27A"/><circle cx="47" cy="27" r="1.3" fill="#5AA8E8"/><circle cx="53" cy="31" r="1.3" fill="#E8553A"/><circle cx="46" cy="35" r="1.3" fill="#F2D27A"/><path d="M50 5l1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L47 7.3 49 7z" fill="#F2D27A"/>'+
  '<g transform="translate(10 4) scale(.85)">'+SD_F4[2][2]+'</g></svg>';
/* ---------- ère 6 : Aftersun (2022) ---------- */
const SD_V5='<svg class="sd-veh" viewBox="0 -16 70 56" aria-hidden="true"><path d="M14 31q-3-12 6-13h6l3 9h16l3-4 5 .5-2 8z" fill="#8FC9D2" stroke="#2A5A64" stroke-width=".8"/><path d="M48 12l7-3M50 27l-3-15" stroke="#2A2A2A" stroke-width="2" stroke-linecap="round"/><rect x="21" y="14" width="13" height="4.5" rx="2" fill="#2E2E36"/>'+
  '<g transform="translate(52 6)"><rect x="0" y="0" width="9" height="6" rx="1.4" fill="#2A2A30" stroke="#0E0E12" stroke-width=".5"/><circle cx="7" cy="3" r="1.8" fill="#6B6B78"/><circle cx="1.6" cy="1.4" r=".8" fill="#E8332A"/></g>'+
  '<path d="M6 33h14M52 33h10" stroke="#C9B58A" stroke-width=".8" opacity=".5"/>'+
  '<g class="wh"><circle cx="15" cy="33" r="6" fill="#1E1E1E"/><circle cx="15" cy="33" r="2.4" fill="#E8E1D0"/><path d="M15 27v12M9 33h12" stroke="#777" stroke-width=".7"/></g><g class="wh"><circle cx="56" cy="33" r="6" fill="#1E1E1E"/><circle cx="56" cy="33" r="2.4" fill="#E8E1D0"/><path d="M56 27v12M50 33h12" stroke="#777" stroke-width=".7"/></g></svg>';
const SD_C5='<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 0v9" stroke="#CFC3A8" stroke-width="1.1"/><rect x="9" y="9" width="16" height="4" rx="1.5" fill="#44444E" stroke="#16161C" stroke-width=".6"/>'+
  '<rect x="3" y="13" width="28" height="25" rx="3.5" fill="#4A4A55" stroke="#16161C"/><rect x="6" y="16" width="14" height="18" rx="2" fill="#16161C"/><rect x="7.4" y="17.4" width="11.2" height="15.2" rx="1.2" fill="#5FA8B8"/><path d="M8 31q5-7 10-1" stroke="#F2D27A" fill="none" stroke-width="1.2"/>'+
  '<circle cx="25.5" cy="23" r="4.6" fill="#22222A" stroke="#8E8E9A" stroke-width=".8"/><circle cx="25.5" cy="23" r="2.2" fill="#2E5A8C"/><circle cx="24.8" cy="22.2" r=".7" fill="#FFF"/>'+
  '<circle cx="27" cy="16.4" r="1.3" fill="#E8332A"><animate attributeName="opacity" values="1;.2;1" dur="1.4s" repeatCount="indefinite"/></circle><path d="M3 38h28" stroke="#16161C" stroke-width="2"/></svg>';
const SD_F5=[
  ['sophie','Sophie, 11 ans',sdWom({dress:'#F29B3A',hair:'#6A3E22',long:3,skin:'#EBC7A6',ex:'<path d="M9 30h14M9 34h14" stroke="#FFF" stroke-width=".9" opacity=".7"/>'})],
  ['calum','Calum, son père',sdMan({suit:'#E8E1D0',shirt:'#E8E1D0',hair:'#2A1A10',legs:'#3E6E9C',skin:'#E0B898',ex:'<path d="M11 9q5-6 10 0" stroke="#2A1A10" fill="none" stroke-width="1.2"/><path d="M12 10.4h8" stroke="#1B1B1B" stroke-width="1.2"/><path d="M13 15l6 4" stroke="#8FC9D2" stroke-width="1"/>'})],
  ['sophie-adulte','Sophie adulte',sdWom({dress:'#2E3A55',hair:'#4A2C18',long:4,skin:'#EBC7A6'})]
];
const SD_H5='<svg viewBox="0 0 60 50" aria-hidden="true"><circle cx="40" cy="26" r="12" fill="#F29B3A" opacity=".85"/><path d="M0 40h60v10H0z" fill="#1E4A63"/><path d="M0 40q8-3 16 0t16 0t16 0t12 0" stroke="#8FC9D2" fill="none" stroke-width="1"/><path d="M0 50q18-12 36-10t24 4v6z" fill="#2A2018"/>'+
  '<g transform="translate(6 4) scale(.85)">'+SD_F5[1][2]+'</g><g transform="translate(34 24)"><path d="M3 9l-3 10M5 9l3 10M4 9v10" stroke="#16161C" stroke-width="1"/><rect x="-1" y="2" width="10" height="7" rx="1.6" fill="#2A2A30" stroke="#0E0E12" stroke-width=".5"/><circle cx="7.4" cy="5.5" r="2" fill="#5A5A66"/><circle cx="1.4" cy="3.4" r=".9" fill="#E8332A"/></g></svg>';
/* ---------- accès par ère (0 = Ran, dans studio.js) ---------- */
const SD_ART_ERA=[
  null,
  {pays:"us",film:{t:"Chantons sous la pluie",a:1952,r:"Stanley Donen et Gene Kelly"},truck:SD_V1,car:SD_C1,figs:SD_F1,hide:SD_H1,hideT:"Don Lockwood chante sous la pluie, accroché à son lampadaire"},
  {pays:"jp",film:{t:"Le Voyage de Chihiro",a:2001,r:"Hayao Miyazaki"},truck:SD_V2,car:SD_C2,figs:SD_F2,hide:SD_H2,hideT:"Chihiro regarde la maison de bains depuis la colline"},
  {pays:"hk",film:{t:"In the Mood for Love",a:2000,r:"Wong Kar-wai"},truck:SD_V3,car:SD_C3,figs:SD_F3,hide:SD_H3,hideT:"M. Chow fume dans la ruelle, sous les fenêtres du 2046"},
  {pays:"gb",film:{t:"Eyes Wide Shut",a:1999,r:"Stanley Kubrick"},truck:SD_V4,car:SD_C4,figs:SD_F4,hide:SD_H4,hideT:"Un homme masqué, devant les guirlandes de Noël"},
  {pays:"gb",film:{t:"Aftersun",a:2022,r:"Charlotte Wells"},truck:SD_V5,car:SD_C5,figs:SD_F5,hide:SD_H5,hideT:"Calum filme le coucher de soleil avec son caméscope"}
];
function sdArt(era){
  const a=SD_ART_ERA[Math.min(Math.max(era||0,0),5)];
  if(a)return a;
  return {pays:"jp",film:{t:"Ran",a:1985,r:"Akira Kurosawa"},truck:SD_TRUCK,car:SD_CAR,figs:SD_FIGS,hide:SD_HIDE,hideT:"Hidetora Ichimonji, le vieux seigneur de Ran, regarde passer ses cavaliers"};
}

/* sixième poste (v74) : « La chambre 21 », Old Boy (Park Chan-wook, 2003) ; image de fond TMDB */
function sdOldBoyImg(){return /^(localhost|127.)/.test(location.hostname)?"tmdb/old-boy-b.jpg":"tmdb/old-boy-b.jpg";}
