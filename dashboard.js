const el = id => document.getElementById(id);
const national = records[0];
const regions = records.filter(([name]) => name !== '전국' && name !== '미상');
const labels = ['병실 부족','중환자실 부족','응급수술·처치 불가','전문 응급의료 필요','경증 전원','요양병원 전원','환자·보호자 사정','회송','기타'];
const positions = {서울:[2,2],인천:[1,2],경기:[3,2],강원:[4,1],충남:[1,3],세종:[2,3],충북:[3,3],대전:[2,4],경북:[4,3],전북:[2,5],대구:[4,4],울산:[5,4],경남:[4,5],부산:[5,5],광주:[1,5],전남:[2,6],제주:[1,7]};
const format = number => number.toLocaleString('ko-KR');
const share = (row, i) => 100 * row[i + 2] / row[1];
let selected = '서울';
function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}
function addRow(body, values) {
  const row = body.insertRow();
  values.forEach(value => { row.insertCell().textContent = value; });
}
regions.forEach(([name]) => el('region').add(new Option(name, name)));
labels.forEach((label,i) => el('reason').add(new Option(label,i)));
el('reason').value = '3';
function compare() {
  const row = regions.find(r => r[0] === el('region').value);
  const indices = labels.map((_,i) => i).sort((a,b) => row[b+2]-row[a+2]);
  const first = indices[0];
  el('summary').textContent = row[0]+' 거주자의 전원 '+format(row[1])+'건 중 '+labels[first]+' 사유가 '+format(row[first+2])+'건('+share(row,first).toFixed(1)+'%)으로 가장 많았습니다.';
  el('bars').replaceChildren();
  el('detail').replaceChildren();
  indices.forEach(i => {
    const local = share(row,i), overall = share(national,i);
    const line = element('div'), track = element('div');
    line.className='barrow'; track.className='track';
    [local,overall].forEach(value => {
      const bar = element('i');
      bar.style.width=value+'%'; track.append(bar);
    });
    line.append(element('span',labels[i]),track,element('strong',local.toFixed(1)+'%'));
    el('bars').append(line);
    addRow(el('detail'),[labels[i],format(row[i+2]),local.toFixed(1)+'%',overall.toFixed(1)+'%',(local-overall).toFixed(1)]);
  });
}
function mapView() {
  const idx = Number(el('reason').value);
  el('tiles').replaceChildren(); el('ranking').replaceChildren();
  for (const row of regions) {
    const name = row[0], value = share(row,idx), tile = element('button',name);
    tile.className='tile';
    const [x,y] = positions[name];
    tile.style.gridArea=y+' / '+x;
    const light = 93-value*0.68;
    tile.style.backgroundColor='hsl(175 45% '+light+'%)';
    tile.style.color=light<48?'white':'#102f36';
    tile.setAttribute('aria-pressed',String(name===selected));
    tile.setAttribute('aria-label',name+' '+value.toFixed(1)+'%');
    tile.onclick=()=>{ selected=name; mapView(); el('tiles').querySelector('[aria-pressed=true]').focus(); };
    el('tiles').append(tile);
    if (name===selected) {
      el('place').replaceChildren(element('b',name+' · '+labels[idx]),element('strong',value.toFixed(1)+'%'),element('span','지역 전원 '+format(row[1])+'건 중 '+format(row[idx+2])+'건 · 전국 '+share(national,idx).toFixed(1)+'%'));
    }
  }
  [...regions].sort((a,b)=>share(b,idx)-share(a,idx)).forEach(row=>addRow(el('ranking'),[row[0],format(row[idx+2]),format(row[1]),share(row,idx).toFixed(1)+'%']));
}
function navigate() {
  const ids = ['compare','map','sources'];
  const active = ids.includes(location.hash.slice(1))?location.hash.slice(1):'compare';
  ids.forEach(id => { el(id).hidden=id!==active; });
  document.querySelectorAll('nav a').forEach(link=>{
    if(link.hash==='#'+active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
}
el('region').onchange=compare;
el('reason').onchange=mapView;
window.addEventListener('hashchange',navigate);
compare(); mapView(); navigate();
