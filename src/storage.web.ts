export type Entry={id:string;title:string;body:string;date:string;time:string;notify:boolean;notificationId?:string};
const prefix='omni.v2.';
export function getSetting(k:string){return localStorage.getItem(prefix+'setting.'+k)??''}
export function setSetting(k:string,v:string){localStorage.setItem(prefix+'setting.'+k,v)}
export function entries():Entry[]{return (JSON.parse(localStorage.getItem(prefix+'entries')||'[]') as Entry[]).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))}
function write(list:Entry[]){localStorage.setItem(prefix+'entries',JSON.stringify(list))}
type Job={id:string;title:string;body:string;when:number;entryId:string};
function jobs():Job[]{return JSON.parse(localStorage.getItem(prefix+'jobs')||'[]')}
function writeJobs(list:Job[]){localStorage.setItem(prefix+'jobs',JSON.stringify(list))}
let callback:((id:string)=>void)|undefined;
export function listen(cb:(id:string)=>void){callback=cb;return()=>{callback=undefined}}
async function permission(){if(!('Notification' in window))throw Error('Trình duyệt không hỗ trợ thông báo');if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted')throw Error('Chưa cấp quyền thông báo. Hãy bật quyền trong trình duyệt.')}
export async function schedule(title:string,body:string,when:Date,id:string){if(!Number.isFinite(when.getTime())||when.getTime()<=Date.now())throw Error('Thời điểm nhắc phải ở tương lai');await permission();const job={id:Date.now()+'-'+Math.random(),title,body,when:when.getTime(),entryId:id};writeJobs([...jobs(),job]);return job.id}
export async function save(e:Entry){const old=entries().find(x=>x.id===e.id);const next=e.notify?await schedule(e.title,e.body,new Date(`${e.date}T${e.time}:00`),e.id):undefined;try{write([...entries().filter(x=>x.id!==e.id),{...e,notificationId:next}])}catch(err){writeJobs(jobs().filter(x=>x.id!==next));throw err}if(old?.notificationId)writeJobs(jobs().filter(x=>x.id!==old.notificationId))}
export async function remove(e:Entry){writeJobs(jobs().filter(x=>x.entryId!==e.id));write(entries().filter(x=>x.id!==e.id))}
function tick(){for(const job of jobs().filter(x=>x.when<=Date.now())){if(!('Notification' in window)||Notification.permission!=='granted')continue;try{const n=new Notification(job.title,{body:job.body,tag:job.id});n.onclick=()=>{window.focus();callback?.(job.entryId);n.close()};writeJobs(jobs().filter(x=>x.id!==job.id))}catch{ /* Giữ lại để thử lại khi trình duyệt cho phép. */ }}}
export function initializeReminders(){tick();const timer=setInterval(tick,1000);window.addEventListener('focus',tick);return()=>{clearInterval(timer);window.removeEventListener('focus',tick)}}
