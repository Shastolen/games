/* Ruinguard by Shaurya */
{const h=hit;hit=function(f,d,quiet){return h(f,EL=='fire'?d*.65:d,quiet)};
const a=act;act=function(k){const ready=S&&S.ex<=0;a(k);if(k=='r'&&EL=='fire'&&ready&&S.ex>0)S.ex=24}}
