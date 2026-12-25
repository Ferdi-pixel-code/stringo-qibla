// Auf dem iPhone vibriert nur ein echter Tipp auf einen Schalter: er liegt unsichtbar über den Haken.
function addHaptics(root){if(!isIOS||!S.vib)return;
 for(const b of root.querySelectorAll("button.tick")){const wrap=h("span",{class:"tickwrap"});b.replaceWith(wrap);add(wrap,b,hapOverlay(()=>b.click()))}}
const renderPlain=renderPage;
renderPage=id=>{renderPlain(id);addHaptics($("#p-"+id))};
