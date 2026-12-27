/* 新夥伴（畫法同打字運動會：viewBox 100、黑線 4） */
const NEW=[
 {id:'ya',name:'芽芽',ab:'長回來',d:'連對 8 個鍵，補 1 格生命',svg:()=>`
  <path d="M50 34 Q48 20 50 12" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M50 34 Q48 20 50 12" stroke="#4CAF50" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M50 14 Q30 0 18 14 Q34 28 50 14Z M50 14 Q70 -2 84 12 Q66 28 50 14Z" fill="#7BC96F" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M18 66 Q18 32 50 32 Q82 32 82 66 Q82 94 50 94 Q18 94 18 66Z" fill="#F3D9A4" stroke="${INK}" stroke-width="4"/>
  <path d="M19 70 Q34 80 50 71 Q66 80 81 70 Q80 94 50 94 Q20 94 19 70Z" fill="#B9794A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  ${eyes(39,54,61,54,6.5)}<path d="M45 64 Q50 68 55 64" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
 {id:'pao',name:'泡泡',ab:'泡泡盾',d:'每一小關，幫你擋 1 次',svg:()=>`
  <circle cx="50" cy="54" r="42" fill="#CFF1FF" opacity=".55" stroke="${INK}" stroke-width="3"/><path d="M22 42 Q28 24 46 20" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M78 60 L94 48 L92 72 Z" fill="#FF9F7A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <ellipse cx="50" cy="60" rx="30" ry="24" fill="#FFB38F" stroke="${INK}" stroke-width="4"/><path d="M44 37 Q52 26 62 38" fill="#FF9F7A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  ${eyes(36,57,56,57,6.5)}<ellipse cx="45" cy="70" rx="4" ry="3" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`},
 {id:'ke',name:'殼殼',ab:'慢慢來',d:'敵人的速度慢一點',svg:()=>`
  <ellipse cx="30" cy="88" rx="9" ry="7" fill="#9BD27F" stroke="${INK}" stroke-width="3.5"/><ellipse cx="66" cy="88" rx="9" ry="7" fill="#9BD27F" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="78" cy="58" r="17" fill="#B4E197" stroke="${INK}" stroke-width="4"/>
  <path d="M10 82 Q10 34 44 34 Q76 34 76 82 Z" fill="#7A6BD6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M43 45 L56 54 L52 69 L34 69 L30 54Z" fill="#A79BEA" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M8 82 H78" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M9 82 H77" stroke="#F7E3A1" stroke-width="3" stroke-linecap="round"/>
  <circle cx="80" cy="54" r="5.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="82" cy="54" r="2.6" fill="${INK}"/><path d="M78 66 Q84 69 88 64" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
 {id:'liang',name:'亮亮',ab:'小燈籠',d:'想不起來時，亮出那個鍵',svg:()=>`
  <circle cx="50" cy="76" r="24" fill="#FFF3A3" opacity=".8"/>
  <path d="M34 48 Q2 26 10 58 Q18 72 36 60Z M66 48 Q98 26 90 58 Q82 72 64 60Z" fill="#E6F6FF" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M40 22 Q34 8 24 10 M60 22 Q66 8 76 10" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="23" cy="10" r="4" fill="#FFE066" stroke="${INK}" stroke-width="2.5"/><circle cx="77" cy="10" r="4" fill="#FFE066" stroke="${INK}" stroke-width="2.5"/>
  <path d="M32 62 Q32 96 50 96 Q68 96 68 62Z" fill="#FFD84D" stroke="${INK}" stroke-width="4"/><path d="M34 76 H66 M38 87 H62" stroke="${INK}" stroke-width="3"/>
  <circle cx="50" cy="42" r="23" fill="#3E5C8A" stroke="${INK}" stroke-width="4"/>${eyes(42,41,59,41,6.5)}<path d="M45 53 Q50 57 56 53" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`}];
