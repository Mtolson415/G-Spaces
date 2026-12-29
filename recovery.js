import {match} from './model.js';
import {player,conversation} from './layout.js';

export const CHAT='chatgpt.desktop';
export const SPOTIFY='com.spotify.Client.desktop';

export function misplaced(a,b){
    if(!a.sticky && a.ws!==b.ws)return true;
    if(a.screen && a.screen.id!==b.screen?.id)return true;
    for(const key of ['sticky','max','min','above','full'])
        if(a[key]!==undefined && Boolean(a[key])!==Boolean(b[key]))return true;
    return !a.max && !a.full && a.rect.some((n,i)=>Math.abs(n-b.rect[i])>2);
}

export function assess(state,live,only=null){
    const slots=state.windows.filter(x=>!only||only===x.app);
    const {pairs,left}=match(slots,live);
    const moves=pairs.filter(([a,b])=>misplaced(a,b));
    const unknown=pairs.filter(([a,b])=>a.app===CHAT && (!conversation(a.link)||a.link!==b.link));
    return {moves,missing:left,correct:pairs.length-moves.length,unknown,
        mini:left.some(w=>player(w)==='mini')};
}

export function collapseTarget(index,count){
    if(count<2||index<0||index>=count)return -1;
    return index===0?1:index-1;
}

export function summary(r){
    return [r.correct+' in place',r.moves.length+' misplaced',r.missing.length+' missing'].join(' · ');
}
