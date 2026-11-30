export type Destination='bem'|'smacss'|'css-minifier'
type Packet={css:string;html:string}
let next:{to:Destination;packet:Packet}|undefined
export function sendDesign(to:Destination,css:string,html:string){next={to,packet:{css,html}}}
export function receiveDesign(to:Destination){if(next?.to!==to)return;const {packet}=next;next=undefined;return packet}
