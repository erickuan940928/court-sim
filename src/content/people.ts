// 國民法官路線共用：每一場的人（第四章起）
import type { RoleId, SeatId, StageCue } from '../engine/types';

const seat = (put: RoleId, at: SeatId): StageCue => ({ put, seat: at });
export const JURORS = ['citizen_1', 'citizen_2', 'citizen_3', 'citizen_4', 'citizen_5', 'citizen_6', 'reserve_1', 'reserve_2'] as const;
const BENCH: Record<typeof JURORS[number], SeatId> = { citizen_1: 'citizen1', citizen_2: 'citizen2', citizen_3: 'citizen3', citizen_4: 'citizen4', citizen_5: 'citizen5', citizen_6: 'citizen6', reserve_1: 'reserve1', reserve_2: 'reserve2' };
const TABLE: Record<typeof JURORS[number], SeatId> = { citizen_1: 'meet1', citizen_2: 'meet2', citizen_3: 'meet3', citizen_4: 'meet4', citizen_5: 'meet5', citizen_6: 'meet6', reserve_1: 'meet7', reserve_2: 'meet8' };
type Moves = Partial<Record<typeof JURORS[number], SeatId | null>>;   // null＝不在場；寫位子＝遞補之後坐到那裡
const sit = (map: typeof BENCH, moves: Moves): StageCue[] => JURORS.flatMap(w => { const at = w in moves ? moves[w] : map[w]; return at ? [seat(w, at)] : []; });

/** 法檯上的人和書記官、檢察官、辯護人。不公開的程序用這個，國民法官不在場 */
export const closed: StageCue[] = [{ clear: true }, seat('presiding', 'chief'), seat('judge_a', 'judgeA'), seat('judge_b', 'judgeB'), seat('clerk', 'clerk'), seat('prosecutor', 'cProsecutor'), seat('defender', 'cDefender')];
/** 公開審判：再加上國民法官、羅以恩、法警、旁聽的人（都是沒選上的候選人） */
export const nine = (moves: Moves = {}): StageCue[] => [...closed, ...sit(BENCH, moves), seat('daughter', 'cParticipant'), seat('bailiff', 'cBailiff'),
  seat('candidate_07', 'guest1'), seat('candidate_28', 'guest2'), seat('candidate_12', 'guest3'), seat('candidate_31', 'guest4')];
/** 會議室 */
export const room = (moves: Moves = {}): StageCue[] => [{ clear: true }, seat('judge_a_plain', 'meetJudgeA'), seat('judge_b_plain', 'meetJudgeB'), ...sit(TABLE, moves)];
export const all = (thing: 'oath' | 'paper' | null, who: readonly RoleId[]): StageCue[] => who.map(w => ({ hold: thing, who: w }));
