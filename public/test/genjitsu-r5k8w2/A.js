var CFG={k:'A',scale:1,cut:640,hint:'動かすと、誰かが見えかける。クリックで確定する。',item:(g,i)=>`<span class="pic" style="${pic(i)}"></span>`,
 box:(w,h)=>w<700?{right:16,top:70,w:w*.5,h:h*.5,max:64}:{right:w*.06,top:h*.12,w:w*.36,h:h*.66,max:Math.min(h*.2,190)}};
