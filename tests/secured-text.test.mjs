import test from 'node:test';
import assert from 'node:assert/strict';
import { formatRegisterDate, parseRegisterDate } from '../src/registerDate.mjs';
import { duplicateSecuredNumbers, foldSecuredText, insertSecuredRow, normalizedNotary, securedContractSuggestions, upperText, validSecuredNumber } from '../src/securedText.mjs';

const row = (number, contractType, date='2026-11-30', person='') => ({ id:`${number}-${contractType}`, number:String(number), contractType, date, person });

test('secured text uses Vietnamese uppercase and compares folded text consistently', () => {
  assert.equal(upperText('  công chứng đặng thị  '), '  CÔNG CHỨNG ĐẶNG THỊ  ');
  assert.equal(foldSecuredText('  HỢP   ĐỒNG  '), 'hop dong');
  assert.notEqual(foldSecuredText('HĐ'), foldSecuredText('HỢP ĐỒNG'));
  assert.equal(normalizedNotary('  nguyễn   văn a '), 'NGUYỄN VĂN A');
});

test('numbers require positive safe integers within range and never pad', () => {
  for (const value of ['1','01','999999']) assert.equal(validSecuredNumber(value), true);
  for (const value of ['','0','-1','1.5','1000000','9007199254740992']) assert.equal(validSecuredNumber(value), false);
  assert.equal(String(Number('0007')), '7');
});

test('duplicates count only record rows and insertion keeps equal numbers together', () => {
  assert.deepEqual([...duplicateSecuredNumbers([row(9,'A'),row(9,'B'),row(10,'C')])], [9]);
  const ordered = insertSecuredRow([row(4,'A'),row(4,'B'),row(8,'C')], row(4,'NEW'));
  assert.deepEqual(ordered.map(item=>item.contractType), ['A','B','NEW','C']);
});

test('contract suggestions use the exact 30-day inclusive window and five-use threshold', () => {
  const sheets = [{ rows: [
    ...Array.from({length:4},(_,index)=>row(index,'Bốn lần','2026-11-30')),
    row(5,'Năm lần','2026-11-01'),
    ...Array.from({length:4},(_,index)=>row(index+6,'Năm lần','2026-11-30')),
    row(10,'Sai ngày','not-a-date'),
    row(11,'Ngoài hạn','2026-10-31'),
  ] }];
  const result = securedContractSuggestions(sheets,'nam',new Date(2026,10,30));
  assert.equal(result.frequent.length, 1);
  assert.equal(result.frequent[0].text, 'NĂM LẦN');
  assert.equal(securedContractSuggestions(sheets,'',new Date(2026,10,30)).frequent.length, 1);
});

test('suggestion variants fold together and frequent list is capped at five', () => {
  const rows = [];
  for (const [index, name] of ['Công chứng','CONG CHUNG','Giao dịch','Mua bán','Tặng cho','Thế chấp','Ủy quyền'].entries()) {
    rows.push(...Array.from({length:5},(_,n)=>row(index*10+n,name,'2026-11-30')));
  }
  const result = securedContractSuggestions([{rows}], '', new Date(2026,10,30));
  assert.equal(result.frequent.length, 5);
  assert.equal(result.frequent.filter(item=>foldSecuredText(item.text)==='cong chung').length, 1);
  assert.deepEqual(result.all.map(item=>item.text), [...result.all.map(item=>item.text)].sort((a,b)=>a.localeCompare(b,'vi',{sensitivity:'base'})));
});

test('register date format round-trips and rejects impossible dates', () => {
  assert.equal(formatRegisterDate('2026-12-01'), '01/12/2026');
  assert.equal(parseRegisterDate('01/12/2026'), '2026-12-01');
  assert.equal(parseRegisterDate('31/02/2026'), '');
});
