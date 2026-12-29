// 角色的顯示名稱與職務（CASE C2）。代號必須與 tools/cast.json 一致，由測試把關。
export type Duty = 'judge' | 'prosecutor' | 'lawyer' | 'clerk' | 'interpreter';

export interface CastMember {
  id: string;
  name: string;
  title: string;
  /** 穿法袍者的職務，決定鑲邊顏色；不填就是便服或制服 */
  duty?: Duty;
}

export const CAST: CastMember[] = [
  { id: 'presiding', name: '玩家', title: '審判長', duty: 'judge' },
  { id: 'presiding_plain', name: '玩家', title: '審判長' },
  { id: 'florist', name: '阿蘭姐', title: '花店老闆' },
  { id: 'fan', name: '范育誠', title: '被告' },
  { id: 'su', name: '蘇玉琴', title: '被害人' },
  { id: 'neighbor', name: '許春滿', title: '後巷住戶' },
  { id: 'judge_a', name: '莊惟中', title: '法官', duty: 'judge' },
  { id: 'judge_b', name: '葉沛琪', title: '法官', duty: 'judge' },
  { id: 'judge_a_plain', name: '莊惟中', title: '法官' },
  { id: 'judge_b_plain', name: '葉沛琪', title: '法官' },
  { id: 'prosecutor', name: '梁書瑜', title: '公訴檢察官', duty: 'prosecutor' },
  { id: 'prosecutor_inv', name: '顧衡之', title: '偵查檢察官', duty: 'prosecutor' },
  { id: 'defender', name: '溫若瑾', title: '辯護人', duty: 'lawyer' },
  { id: 'defender_plain', name: '溫若瑾', title: '辯護人' },
  { id: 'clerk', name: '鄒雅雯', title: '書記官', duty: 'clerk' },
  { id: 'clerk_plain', name: '鄒雅雯', title: '書記官' },
  { id: 'interpreter', name: '庭內通譯', title: '點呼、傳遞卷證', duty: 'interpreter' },
  { id: 'interp_vi', name: '黎明珠', title: '越南語特約通譯' },
  { id: 'defendant', name: '沈柏舟', title: '被告' },
  { id: 'bailiff', name: '石志堅', title: '法警' },
  { id: 'jailer', name: '管理員', title: '看守所' },
  { id: 'cellmate', name: '阿國', title: '同房的人' },
  { id: 'wife', name: '沈太太', title: '沈柏舟的太太' },
  { id: 'victim_luo', name: '羅永峻', title: '印刷廠負責人' },
  { id: 'victim_he', name: '何素雲', title: '羅永峻的太太' },
  { id: 'witness_ruan', name: '阮氏秋', title: '證人，印刷技術員' },
  { id: 'witness_cai', name: '蔡萬壽', title: '證人，五金行老闆' },
  { id: 'witness_gao', name: '高啟仁', title: '證人' },
  { id: 'judge_duty', name: '賀文琳', title: '法官', duty: 'judge' },
  { id: 'clerk_inv', name: '姜以澄', title: '書記官' },
  { id: 'police_jiang', name: '江子睿', title: '偵查佐' },
  { id: 'expert_fang', name: '方靜儀', title: '法醫師' },
  { id: 'expert_qiu', name: '邱彥衡', title: '精神科醫師' },
  { id: 'daughter', name: '羅以恩', title: '訴訟參與人' },
  { id: 'citizen_1', name: '國民法官1', title: '國民法官' },
  { id: 'citizen_2', name: '國民法官2', title: '國民法官' },
  { id: 'citizen_3', name: '國民法官3', title: '國民法官' },
  { id: 'citizen_4', name: '國民法官4', title: '國民法官' },
  { id: 'citizen_5', name: '國民法官5', title: '國民法官' },
  { id: 'citizen_6', name: '國民法官6', title: '國民法官' },
  { id: 'reserve_1', name: '備位1', title: '備位國民法官' },
  { id: 'reserve_2', name: '備位2', title: '備位國民法官' },
  { id: 'candidate_07', name: '07 號', title: '候選國民法官' },
  { id: 'candidate_12', name: '12 號', title: '候選國民法官' },
  { id: 'candidate_19', name: '19 號', title: '候選國民法官' },
  { id: 'candidate_23', name: '23 號', title: '候選國民法官' },
  { id: 'candidate_28', name: '28 號', title: '候選國民法官' },
  { id: 'candidate_31', name: '31 號', title: '候選國民法官' },
];
