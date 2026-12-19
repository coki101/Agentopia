import {brand} from './src/config/brand.mjs'
const escape=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
export default {worker:{format:'es'},plugins:[{name:'worldzero-public-metadata',transformIndexHtml:{order:'pre',handler(html){
 return html.replace('%WZ_TITLE%',escape(brand.world+' · '+brand.slogan)).replace('%WZ_MISSION%',escape(brand.mission))
}}}]}
