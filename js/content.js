// Keep IDs stable. Old links store these IDs in order of selection.
export const wishes = [
  ['health','건강','Health','가뿐한 몸으로 좋아하는 곳까지 걸어가는 한 해가 되길.','May you feel strong enough to go wherever you like.'],
  ['friend','우정','Friendship','별일 없는 날에도 안부를 건넬 친구가 곁에 있길.','May friends call just to hear your voice.'],
  ['love','사랑','Love','좋아하는 마음을 아낌없이 주고받는 해가 되길.','May you give and receive love freely.'],
  ['wealth','재물','Wealth','지갑에도 마음에도 넉넉한 여유가 쌓이길.','May your savings grow and your days feel lighter.'],
  ['achieve','성취','Success','오래 공들인 일에 기쁜 마침표를 찍을 수 있길.','May you finish something you have long worked for.'],
  ['study','학업','Study','어제 어려웠던 것이 오늘은 내 것이 되길.','May yesterday’s puzzles click into place today.'],
  ['job','취업','New job','당신의 가능성을 알아보는 팀을 만나길.','May you find a team that sees your potential.'],
  ['rise','승진','Promotion','묵묵히 쌓아 온 실력이 더 큰 기회로 이어지길.','May your steady work lead to a bigger role.'],
  ['move','이직','Job change','더 나답게 일할 수 있는 곳에서 새 출발 하길.','May you start afresh somewhere you can be yourself.'],
  ['grow','성장','Growth','작은 시도들이 모여 어느새 큰 변화가 되길.','May your small steps add up to something great.'],
  ['luck','행운','Luck','뜻밖의 좋은 소식이 자주 문을 두드리길.','May good news keep knocking at your door.'],
  ['free','자유','Freedom','가고 싶은 곳으로 훌쩍 떠날 수 있는 시간이 많아지길.','May you have time to follow your wanderlust.'],
  ['self','자존감','Self-worth','잘한 날에도 서툰 날에도 스스로의 편이 되어 주길.','May you be on your own side, even on hard days.'],
  ['passion','열정','Passion','시간 가는 줄 모를 만큼 재미있는 일을 만나길.','May you find work that makes time fly.'],
  ['change','변화','Change','낯선 선택 하나가 반가운 풍경을 데려오길.','May a new choice lead you to a lovely surprise.'],
  ['courage','용기','Courage','망설이던 순간에 딱 한 걸음 더 나아갈 힘이 생기길.','May you take that first brave step.']
].map(([id,ko,en,koText,enText]) => ({id,ko,en,blessing:{ko:koText,en:enText}}));

export const labels = {
  ko:{
    title:'당신의 멋쟁이 2027 정미년 붉은 양 만들기',kicker:'당신의 멋쟁이',year:'정미년',start:'시작해양',
    toHome:'처음으로 돌아가양',reset:'선택 초기화',
    who:'당신의 이름을\n입력해주세양',owner:'이름 또는 닉네임',ownerNote:'입력한 이름은 저장 이미지와 공유 링크에 함께 표시돼양.',ownerNext:'입력했어양',skip:'건너뛰기',
    choose:'당신이 가장 이루고 싶은\n소망을 5개까지 골라주세양',
    hint:'칩을 눌러 선택하거나 해제해요. 칩을 잡아 던져 봐도 좋아요!',commit:'선택했어양',limit:'소망은 5개까지 고를 수 있어양!',
    dance:'당신의 2027 정미년\n멋쟁이 양이 오고 있어양…',arrived:'짠! 당신의 2027 소망을 담은\n양이 왔습니다!',
    visit:'짠! 2027 소망을 담은\n양이 왔습니다!',ownerVisit:'짠! {owner}님의 2027 소망을 담은\n양이 왔습니다!',
    name:'양 이름을 지어주세양',privacy:'양 이름은 저장 이미지와 공유 링크에 함께 표시돼요.',
    save:'PNG 저장',link:'링크 복사',again:'다시 만들기',makeMine:'나도 만들기',copied:'연하장 링크를 복사했어양!',manual:'아래 주소를 길게 눌러 복사해 주세요.',
    invalid:'유효하지 않은 연하장 링크예요. 새로 만들어 보세요.',
    offline:'공개 사이트에서 열면 링크를 공유할 수 있어요.',saving:'연하장을 길게 눌러 저장할 수도 있어요.',error:'저장하지 못했어요. 다시 시도해 주세요.',
    caption:'멋쟁이 2027 정미년 양',ownerOf:'{owner}님의',ownerCaption:'{owner}님의 멋쟁이 2027 정미년 양',close:'새해 복 많이 받으세요!'
  },
  en:{
    title:'Make your dashing red sheep for 2027',kicker:'MAKE YOUR DASHING',year:'YEAR OF THE SHEEP',start:'Let’s go!',
    toHome:'Back to start',reset:'Reset',
    who:'What’s\nyour name?',owner:'Name or nickname',ownerNote:'Your name will appear in the image and the shared link.',ownerNext:'That’s me!',skip:'Skip',
    choose:'Pick up to 5 wishes\nfor the year ahead',
    hint:'Tap a wish to select or deselect it. Try tossing the words around!',commit:'All set!',limit:'Pick up to 5 wishes.',
    dance:'Your dashing red sheep\nis on its way…',arrived:'Ta-da! Your 2027 wishes\nhave taken shape!',
    visit:'Ta-da! These 2027 wishes\nhave taken shape!',ownerVisit:'Ta-da! {owner}’s 2027 wishes\nhave taken shape!',
    name:'Name your sheep',privacy:'The sheep’s name will appear in the image and the shared link.',
    save:'Save PNG',link:'Copy link',again:'Make another',makeMine:'Make my own',copied:'Card link copied!',manual:'Press and hold the link to copy it.',
    invalid:'This link is incomplete. Create a new card.',offline:'Open the hosted site to share your card link.',saving:'You can also press and hold the card to save it.',error:'Could not save. Please try again.',
    caption:'Dashing red sheep of 2027',ownerOf:'{owner}’s',ownerCaption:'{owner}’s dashing red sheep of 2027',close:'Happy New Year!'
  }
};
