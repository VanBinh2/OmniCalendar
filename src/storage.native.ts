import * as SQLite from 'expo-sqlite';
import * as N from 'expo-notifications';
import {Platform} from 'react-native';
export type Entry={id:string;title:string;body:string;date:string;time:string;notify:boolean;notificationId?:string};
const db=SQLite.openDatabaseSync('omni.db');
db.execSync('CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY,value TEXT); CREATE TABLE IF NOT EXISTS entries (id TEXT PRIMARY KEY,data TEXT NOT NULL);');
export function getSetting(k:string){return db.getFirstSync<{value:string}>('SELECT value FROM settings WHERE key=?',k)?.value??''}
export function setSetting(k:string,v:string){db.runSync('INSERT OR REPLACE INTO settings VALUES (?,?)',k,v)}
export function entries(){return db.getAllSync<{data:string}>('SELECT data FROM entries').map(r=>JSON.parse(r.data) as Entry).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))}
N.setNotificationHandler({handleNotification:async()=>({shouldShowBanner:true,shouldShowList:true,shouldPlaySound:true,shouldSetBadge:false})});
export async function schedule(title:string,body:string,when:Date,id:string){if(when.getTime()<=Date.now())throw Error('Thời điểm nhắc phải ở tương lai');if(Platform.OS==='android')await N.setNotificationChannelAsync('reminders',{name:'Nhắc nhở',importance:N.AndroidImportance.HIGH,sound:'default'});let p=await N.getPermissionsAsync();if(!p.granted)p=await N.requestPermissionsAsync();if(!p.granted)throw Error('Chưa cấp quyền thông báo');return N.scheduleNotificationAsync({content:{title,body,sound:'default',data:{id}},trigger:{type:N.SchedulableTriggerInputTypes.DATE,date:when,channelId:'reminders'}})}
export async function save(e:Entry){const old=entries().find(x=>x.id===e.id);let next:string|undefined;if(e.notify)next=await schedule(e.title,e.body,new Date(`${e.date}T${e.time}:00`),e.id);try{db.runSync('INSERT OR REPLACE INTO entries VALUES (?,?)',e.id,JSON.stringify({...e,notificationId:next}));}catch(err){if(next)await N.cancelScheduledNotificationAsync(next);throw err}if(old?.notificationId)await N.cancelScheduledNotificationAsync(old.notificationId)}
export async function remove(e:Entry){if(e.notificationId)await N.cancelScheduledNotificationAsync(e.notificationId);db.runSync('DELETE FROM entries WHERE id=?',e.id)}

export function listen(callback:(id:string)=>void){const sub=N.addNotificationResponseReceivedListener(r=>{const id=r.notification.request.content.data.id;if(typeof id==='string')callback(id)});return()=>sub.remove()}
export function initializeReminders(){return ()=>{}}
