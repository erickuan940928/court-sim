// 國民法官路線沿用三位法官路線的證詞、異議和開庭步驟：同樣的對白、選項、評價和旗標（f.j3、ev），只換節點編號、位子、鏡位。
// 所以改 j3.ts、j4.ts 的文字，國民法官路線會跟著改，兩邊不會不一樣。
import type { CamId, Node, RoleId, SeatId, StageCue } from '../engine/types';

const SEATS: Partial<Record<SeatId, SeatId>> = { presiding: 'chief', judgeLeft: 'judgeA', judgeRight: 'judgeB', prosecutor: 'cProsecutor', participant: 'cParticipant', companion: 'cCompanion', defender: 'cDefender', defendant: 'cDefendant', bailiff: 'cBailiff' };
const CAMS: Partial<Record<CamId, CamId>> = { bench: 'nineBench', gallery: 'nine', judgeLeft: 'judgeA', judgeRight: 'judgeB', prosecutor: 'cProsecutor', defender: 'cDefender', defendant: 'cDefendant', defense: 'cDefense', victim: 'cVictim', screen: 'cScreen', crowd: 'cCrowd', benchTop: 'cBenchTop' };
/** 三位法官路線由 citizen_2 扮演旁聽的人；這條路線他是國民法官，改成沒選上的 28 號 */
const person = (who: RoleId): RoleId => who === 'citizen_2' ? 'candidate_28' : who;
const cue = (c: StageCue): StageCue => 'seat' in c ? { ...c, seat: SEATS[c.seat] ?? c.seat } : 'who' in c ? { ...c, who: person(c.who) } : c;

/** 從 first 到 last（含）的節點。to 是新的章節編號；patch 用新的編號，蓋掉那一格的欄位 */
export function reuse(from: Node[], first: string, last: string, to: string, patch: Record<string, Partial<Node>> = {}): Node[] {
  const a = from.findIndex(n => n.id === first), b = from.findIndex(n => n.id === last);
  if (a < 0 || b < a) throw new Error(`沒有這一段：${first}～${last}`);
  const rename = (id: string) => id.replace(/^J\d(?=\.)/, to);
  return from.slice(a, b + 1).map(n => {
    const id = rename(n.id);
    return { ...n, id, ...(n.cam && { cam: CAMS[n.cam] ?? n.cam }), ...(n.next && { next: rename(n.next) }), ...(n.stage && { stage: n.stage.map(cue) }),
      ...(n.widget?.kind === 'warrant' && { widget: { ...n.widget, form: { ...n.widget.form, rows: n.widget.form.rows.map(r => ({ ...r, node: rename(r.node) })) } } }),
      ...(n.choices && { choices: n.choices.map(c => ({ ...c, next: rename(c.next) })) }), ...(n.branch && { branch: n.branch.map(x => ({ ...x, to: rename(x.to) })) }), ...patch[id] };
  });
}
