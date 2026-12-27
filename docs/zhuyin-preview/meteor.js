function meteorSVG(th){
  const C = [['#F59E0B','#FDE68A'],['#60A5FA','#DBEAFE'],['#C084FC','#F3E8FF'],['#34D399','#D1FAE5'],['#F43F5E','#FFE4E6']][th-1];
  return `<svg viewBox="0 0 100 110" aria-hidden="true">
    <path d="M30 70 Q18 30 34 4 Q42 34 50 22 Q56 40 66 6 Q84 34 70 70 Z" fill="${C[0]}" opacity=".85"/>
    <path d="M38 70 Q32 44 42 26 Q48 46 54 36 Q58 50 64 30 Q72 50 62 70 Z" fill="${C[1]}"/>
    <circle cx="50" cy="78" r="24" fill="#6B5B4E" stroke="#1B2836" stroke-width="4"/>
    <circle cx="41" cy="72" r="5" fill="#4A3F36"/><circle cx="58" cy="86" r="6" fill="#4A3F36"/><circle cx="60" cy="69" r="3" fill="#4A3F36"/></svg>`;
}
