import { describe, expect, it } from 'vitest';
import { bannedWords, checkLengths, simplifiedChars } from '../tools/content-rules.ts';

describe('簡體字', () => {
  it('抓得到簡體字', () => {
    expect(simplifiedChars('审判长说：这个证据无效')).toEqual(expect.arrayContaining(['审', '长', '说', '这', '个', '证', '无']));
  });
  it('不誤判台灣的正體字', () => {
    expect(simplifiedChars('臺灣台灣審判長、檢察官、辯護人，皇后、里長、干涉、公斤、一只、麵與面、群眾、裡、著、啟、鑲邊、峻、瑾、琪、睿')).toEqual([]);
  });
});

describe('禁用詞', () => {
  it('抓得到', () => {
    expect(bannedWords('請陪審團看這段視頻')).toEqual(['陪審團', '視頻']);
  });
  it('反對只在當異議用語時禁止', () => {
    expect(bannedWords('反對！誘導訊問')).toHaveLength(1);
    expect(bannedWords('審判長，反對。')).toHaveLength(1);
    expect(bannedWords('檢察官反對停止羈押')).toEqual([]);
  });
});

describe('字數', () => {
  const node = (text: string, choice = '是') => ({ N: [{ id: 'T.1', scene: 'court', text, choices: [{ id: 'a', text: choice, verdict: 'ok', why: '理由', law: [] }] }] });
  it('剛好上限可以，多一字不行', () => {
    expect(checkLengths('t', node('字'.repeat(60), '字'.repeat(40)))).toEqual([]);
    expect(checkLengths('t', node('字'.repeat(61)))).toHaveLength(1);
    expect(checkLengths('t', node('字', '字'.repeat(41)))).toHaveLength(1);
  });
});
