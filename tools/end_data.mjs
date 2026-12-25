// 各車的車端資料。輪廓由實車照片反推，每款一檔，這裡只彙整。
import {endsFrom} from './end_build.mjs';
import {fit} from './ends_data/fit.mjs';
import {fit2} from './ends_data/fit2.mjs';
import {fit3} from './ends_data/fit3.mjs';
import {golf} from './ends_data/golf.mjs';
import {sienta} from './ends_data/sienta.mjs';
import {yarisCross} from './ends_data/yarisCross.mjs';
import {kicks} from './ends_data/kicks.mjs';
import {hrv} from './ends_data/hrv.mjs';
import {mazda3} from './ends_data/mazda3.mjs';
import {rav4} from './ends_data/rav4.mjs';
import {rav4xa40} from './ends_data/rav4xa40.mjs';
import {rav4xa30} from './ends_data/rav4xa30.mjs';
import {camry} from './ends_data/camry.mjs';
import {camry8} from './ends_data/camry8.mjs';
import {camry7} from './ends_data/camry7.mjs';
import {altis11} from './ends_data/altis11.mjs';
import {altis10} from './ends_data/altis10.mjs';
const data={fit,fit2,fit3,golf,sienta,yarisCross,kicks,hrv,mazda3,rav4,rav4xa40,rav4xa30,camry,camry8,camry7,altis11,altis10};
export const cars=Object.fromEntries(Object.entries(data).map(([id,x])=>[id,endsFrom(x)]));
// 由側面照片量得的車身剖面，取代 fleet.js 與 passenger.mjs 的估計值。
export const shapes=Object.fromEntries(Object.entries(data).filter(([,x])=>x.shape).map(([id,x])=>[id,x.shape]));
