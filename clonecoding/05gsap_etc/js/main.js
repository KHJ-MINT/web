document.addEventListener("DOMContentLoaded", (event) => {
  //gsap 스크롤 트리거 플러그인 추가
  gsap.registerPlugin(ScrollTrigger);

  //Lenis는 마우스 휠 스크롤을 부드럽게 만들어 줌.
  //GSAP ScrollTrigger와 함께 쓰면 스크롤 애니메이션이 더 자연스럽게 붙음.
  const lenis = new Lenis({
    //자동 실행 대신 직접 프레임을 돌리게 함.
    autoRaf: false,

    //스크롤이 살짝 따라오는 시간을 정함.
    duration: 0.8,

    //들어온 값을 그대로 써서 일정한 속도감을 만듦.
    easing: (t) => t,

    //마우스 휠 스크롤을 부드럽게 만듦.
    smoothWheel: true,

    //터치 스크롤도 lenis 흐름과 맞춤.
    syncTouch: true,
  });

  //매 프레임마다 lenis와 scrolltrigger를 같이 업데이트해야 스크롤 애니메이션이 어긋나지 않음.
  function raf(time) {
    //지금 프레임의 시간을 lenis에게 알려줌.
    lenis.raf(time);

    //scrolltrigger가 현재 스크롤 위치를 다시 계산하게 해줘야 함.
    ScrollTrigger.update();

    //다음 화면 프레임에서도 같은 일을 반복한다.
    requestAnimationFrame(raf);
  }

  //브라우저 애니메이션 프레임 루프를 시작함.
  requestAnimationFrame(raf);

  const siteHeader = document.getElementById('site_header');
  const menuToggle = document.getElementById('menu_toggle');
  const mobilePannel = document.getElementById('mobile_pannel');
  const navLinks = document.querySelectorAll('.mobile_nav a, .primary_nav a');

  //직전 스크롤 위치를 저장해서 방향을 비교함.
  let lastY = 0;
  lenis.on('scroll', ({ scroll }) => {
    //헤더가 없으면 더 진행하지 않음.
    if (!siteHeader) return;

    //lenis가 알려준 현재 스크롤 위치를 짧은 이름으로 담음.
    const y = scroll;

    //아래로 충분히 내렸고, 첫 화면을 지난 상태라면 헤더를 위로 숨김.
    if (y > lastY + 2 && y > 120) {
      siteHeader.style.transform = 'translateY(-100%)';
    } else if (y < lastY - 4) {
      //원래 자리로 되돌림.
      siteHeader.style.transform = 'translateY(0)';
    }

    //다음 비교를 위해 현재 위치를 저장
    lastY = y;

    //스크롤이 움직였으니 현재 섹션 메뉴 표시도 다시 맞춤.
    updateActiveFromViewport();
  });

  //모바일 메뉴 버튼을 누르면 메뉴 패널이 열리고 닫힘.
  if (menuToggle && mobilePannel) {
    menuToggle.addEventListener('click', () => {
      //is_open 클래스를 넣거나 빼고, 결과를 true나 false로 받음.
      const isOpen = mobilePannel.classList.toggle('is_open');

      //음성인식기를 위한 추가. 웹 접근성을 위한 조치임.
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  //메뉴 링크를 누른 뒤에는 모바일 메뉴를 닫아 화면을 다시 넓게 보여줌.
  function closeMobileMenu() {
    if (!menuToggle || !mobilePannel) return;

    mobilePannel.classList.remove('is_open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  const sectionMap = [
    '#hero',
    '#projects',
    '#info',
    '#showcase',
    '#gallery',
    '#stats',
    '#contact',
  ];

  //화면의 42% 지점에 가장 가까운 섹션을 현재 섹션으로 판단함.
  //맨 아래 근처에는 contact 메뉴가 끝까지 active로 보이게 따로 처리함.
  function updateActiveFromViewport() {
    //문서 맨 아래의 가까운지 확인.
    const isNearBottom = window.screenY + window.innerHeight >= document.documentElement.scrollHeight - 80;

    //맨 아래라면 마지막 contact 메뉴를 켠다.
    if (isNearBottom) {
      setActiveByHref('#contact');
      return;
    }

    //화면 위에서 42% 내려온 지점을 현재 섹션 판단 기준으로 사용.
    const checkPoint = window.innerHeight * 0.42;

    //아직 못 찾았을 때 기본 active는 hero로 설정.
    let activeHref = '#hero';

    //가장 가까운 섹션을 찾기 위해서 큰 숫자로 시작함.
    let activeDistance = Infinity;

    //섹션 목록을 하나씩 돌면서 기준점과의 거리를 비교함.
    sectionMap.forEach((id) => {
      const section = document.querySelector(id);

      //섹션이 없으면 이번 항목을 건너뜀.
      if (!section) return;

      //화면 안에서 섹션의 현재 위치를 가져옴.
      const rect = section.getBoundingClientRect();

      //기준점이 섹션 안에 들어와 있는지 확인.
      const isInside = rect.top <= checkPoint && rect.bottom >= checkPoint;

      //섹션 안이면 거리 0, 바뀌면 위/아래 경계 중 더 가까운 거리로 계산
      const distance = isInside ? 0 : Math.min(Math.abs(rect.top - checkPoint), Math.abs(rect.bottom - checkPoint));

      //이번 섹션이 지금까지 본 섹션보다 기준점에 더 가까우면 교체
      if (distance < activeDistance) {
        //가장 가까운 거리 값을 갱신함.
        activeDistance = distance;

        //active로 켤 href도 이번 섹션 id로 변경함.
        activeHref = id;
      }

      setActiveByHref(activeHref);
    });
  }

  function setActiveByHref(herf) {
    //모든 메뉴 링크를 하나씩 확인.
    navLinks.forEach((link) => {
      //현재 링크에 href가 켜야 할 섹션 href와 같은지 비교함.
      const isSameLink = link.getAttribute('href') === herf;

      //같은 링크면 active를 켜고, 아니면 끈다.
      link.classList.toggle('is_active', isSameLink);
    });
  }

  setActiveByHref('#hero');

  gsap.timeline(
    {
      defualt: {
        duration: 0.8,
        ease: 'power2.out',
      },
    },
  )
    .to('.hero_title', {
      y: 0,
      opacity: 1,
    })
    .to('.hero_sub', {
      y: 0,
      opacity: 1,
    }, '<0.12')
    .to('.hero_cta', {
      y: 0,
      opacity: 1,
    }, '<0.12');

  document.querySelectorAll('.magnet_zone').forEach((zone) => {
    const btn = zone.querySelector('.cta_btn');

    //버튼이 없으면 자석 효과를 줄 대상도 없으니 멈춤.
    if (!btn) return;

    zone.addEventListener('mousemove', (e) => {
      //zone의 화면 위치와 크기를 가져오는 함수를 가져와 rect에 담음.
      const rect = zone.getBoundingClientRect();

      //마우스가 zone 중앙에서 가로로 얼마나 떨어졌는지 계산함.
      const x = e.clientX - (rect.left + rect.width / 2);
      //마우스가 zone 중앙에서 세로로 얼마나 떨어졌는지 계산함.
      const y = e.clientY - (rect.top + rect.height / 2);

      //계산한 거리의 10%만큼만 버튼을 움직여서 과하지 않게 애니메이션 추가.
      btn.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
    });

    zone.addEventListener('mouseleave', () => {
      btn.style.transform = `translate(0, 0);`;
    });
  });

  //maquee는 같은 글자 줄을 여러 개 복사해서 끝없이 흐르는 것처럼 보이게 함.
  function maquee() {
    document.querySelectorAll('.marquee_wrap').forEach((wrap) => {
      const row = wrap.querySelector('.marquee_row');
      //기준 줄이 없으면 복사할 것이 없어서 건너뜀.
      if (!row) return;

      //한 줄에 실제 가로 길이를 저장함.
      const rowWidth = row.scrollWidth;

      for (let i = 1; i < 10; i += 1) {
        //기준 줄을 복사해서 wrap 안에 추가.
        wrap.appendChild(row.cloneNode(true));
      }

      const rows = wrap.querySelectorAll('.marquee_row');

      //현재 가로 이동 위치 저장.
      let x = 0;

      //한 프레임 마다 글자 줄을 조금씩 이동시키는 함수
      function step() {
        //reverse 클래스가 있으면 오른쪽으로, 없으면 왼쪽으로 움직임.
        const dir = wrap.classList.contains('reverse') ? -1 : 1;

        //방향에 맞춰 현재 위치를 1px씩 움직임.
        x += dir;

        //모든 복제 줄의 위치를 각각 다시 계산함.
        rows.forEach((item, index) => {
          //현재 줄은 기본 위치에 자기 순서만큼 rowWith를 더해 배치함.
          let offset = x + index * rowWidth;

          //왼쪽으로 나가서 완전히 사라진 줄은 맨 오른쪽 뒤로 보냄.
          if (dir === -1 && offset <= -rowWidth) {
            offset += rowWidth * rows.length;
          } else if (dir === 1 && offset >= rowWidth) {
            //오른쪽으로 나가서 완전히 사라진 줄은 맨 왼쪽 앞으로 보냄.
            offset -= rowWidth * rows.length;
          }

          //계산한 위치를 실제 화면 이동으로 적용
          item.style.transform = `translateX(${offset}px)`;
        });

        //다음 프레임에서도 계속 움직이게 예약.
        requestAnimationFrame(step);
      }
      //이 marquee 줄의 애니메이션을 시작함.
      requestAnimationFrame(step);
    });
  }

  //페이지에 있는 maquee들을 실제로 실행.
  maquee();

  //프로젝트 카드가 화면에 들어오면 아래에서 위로 나타나는 효과
  gsap.to('.feature_card', {
    y: 0,
    opacity: 1,
    ease: 'pawer2.out',
    stagger: 0.22,
    scrollTrigger: {
      trigger: '.feature_list',
      start: 'top 55%',
      // - onEnter, onLeave, onEnterBack, and onLeaveBack
      //내려갈때 재생, 위로 벗어나면 다시 되감기
      toggleActions: "play reverse play reverse",
    }
  });

  //문장을 단어 단위의 span으로 쪼개는 함수
  //그래야 단어마다 시간차 애니메이션을 줄 수 있음.
  function splitWords(selector, wordClass) {
    //selector에 맞는 텍스트 요소를 모두 찾음.
    document.querySelectorAll(selector).forEach((textEl) => {
      //textEl 요소 안의 텍스트를 가져와 앞뒤 공백을 제거한뒤에 공백 기준으로 나누어 배열로 만드는 코드
      const words = textEl.textContent.trim().split(/\s+/); // 정규표현식 /\s+/은 띄어쓰기나 탭 문자를 기준으로 동일하게 문자열을 나눔.
      textEl.innerHTML = words.map((word) => `<span class="${wordClass}">${word}</span>`).join(' ');
    });
  }

  //카드 제목의 strong 영역을 하나씩 처리함.
  document.querySelectorAll('.feature_card h3 strong').forEach((titEl) => {
    const lines = titEl.querySelectorAll('.title_line');
    lines.forEach((line) => {
      const words = line.textContent.trim().split(/\s+/); // 정규표현식 /\s+/은 띄어쓰기나 탭 문자를 기준으로 동일하게 문자열을 나눔.
      line.innerHTML = words.map((word) => `<span class="word">${word}</span>`).join(' ');
    });
  });

  //설명 문장도 motion_word 단어 span으로 나눔.
  splitWords('.mtauto p.motion_phrase', 'motion_word');

  //카드의 큰 제목은 단어가 하나씩 차례로 나타남.
  gsap.from('.feature_card .word', {
    y: 22,
    opacity: 0,
    ease: 'power2.out',
    stagger: 0.08,
    duration: 0.8,
    scrollTrigger: {
      trigger: '.feature_list',
      start: 'top 55%',
      toggleActions: "play reverse play reverse",
    }
  });

  //카드의 설명 문장도 단어 단위로 살짝 늦게 따라오게 나타남.
  gsap.from('.feature_card .motion_word', {
    y: 18,
    opacity: 0,
    ease: 'power2.out',
    stagger: 0.035, //애니메이션이 시작되는 시간 간격 설정.
    duration: 0.7,
    scrollTrigger: {
      trigger: '.feature_list',
      start: 'top 55%',
      toggleActions: "play reverse play reverse",
    }
  });

  //카드 위에 마우스를 올리면 빛이 따라다니는 것처럼 보이는 레이어를 만듦.
  document.querySelectorAll('.feature_card').forEach((card) => {
    const glass = document.createElement('div');
    glass.className = 'glass_reflect';
    card.appendChild(glass);

    //카드 위에서 마우스가 움직일 때마다 빛 위치를 바꿈.
    card.addEventListener('mousemove', (e) => {
      //카드의 화면 위치와 크기를 가져옴.
      const rect = card.getBoundingClientRect();

      //마우스 x 좌표, y 좌표를 카드 안쪽 기준으로 바꿈.
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // 마우스 위치를 중심으로 노란 빛이 퍼지는 배경을 만든다.
      glass.style.background = `
      radial-gradient(
        circle at ${x}px ${y}px,
        rgba(255,255,255, 0.3),
        rgba(240, 171, 252, 0) 30%
      )
    `;
    });

    card.addEventListener('mouseleave', () => {
      glass.style.background = 'transparent';
    });
  });

  //카드 안쪽 레이어를 마우스 위치에 맞춰 살짝 기울임.
  //rotateX, rotateY 값만 바꿈.
  document.querySelectorAll('.tit_card').forEach((card) => {
    const layer = card.querySelector('.tit_layer');

    //레이어가 없으면 이 카드는 건너뜀.
    if (!layer) return;

    //카드 위에서 마우스를 움직일 때 기울기 값을 계산함.
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();

      //카드 안에서 마우스가 가로로 몇 퍼센트 위치인지 계산.
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      //위아래 위치를 rotateX,Y 각도로 바꿈.
      const rx = (px - 0.5) * -15;
      const ry = (py - 0.5) * 22;

      //계산한 각도를 안쪽 레이어 transform에 적용
      layer.style.transform = `translateZ(0) rotateX(${rx}deg) rotateY(${ry}deg)`;

      card.addEventListener('mouseleave', () => {
        layer.style.transform = `translateZ(0) rotateX(0deg) rotateY(0deg)`;
      });
    });
  });

  const stickyBox = document.querySelector('.sticky_box');
  const processCards = gsap.utils.toArray('.info_section .projects_all .card');

  processCards.forEach((card, index) => {
    //카드 순서에 맞는 이미지 경로를 만듦.
    const imgUrl = `asset/info${index + 1}.png`;

    //카드가 화면 중앙에 들어오는 순간 감지
    ScrollTrigger.create({
      trigger: card,
      start: 'top center',
      end: 'bottom center',
      onEnter: () => changeBg(imgUrl),
      onEnterBack: () => changeBg(imgUrl),
    });
  });

  //sticky 박스의 이미지를 바로 바꾸면 딱딱해서 살짝 줄였다가 다시 키우며 교체하게 만듦.
  function changeBg(imgUrl) {
    if (!stickyBox) return;

    gsap.to(stickyBox, {
      opacity: 0.72,
      scale: 0.88,
      duration: 0.2,
      onComplete: () => {
        stickyBox.style.backgroundImage = `url(${imgUrl})`;
        gsap.to(stickyBox, {
          opacity: 1,
          scale: 1,
          duration: 0.45,
        });
      },
    });
  }

  //처음 화면에 들어오기 전에 기본 sticky 이미지를 1번으로 세팅함.
  changeBg(`asset/info1.png`);

  const pinBg = document.getElementById('pin_bg');
  const photos = gsap.utils.toArray('.photo');

  //showcase 섹션은 화면을 고정한 상태에서 사진들이 차례대로 올라옴.
  const pinTl = gsap.timeline({
    scrollTrigger: {
      trigger: '.pin_scene',
      start: 'top top',
      end: '+=1800', //1800px 스크롤 하는 동안 타임라인이 진행됨.
      pin: true, //섹션을 화면에 고정하는 속성.
      scrub: true, //스크롤 위치와 애니메이션 진행도를 연결하는 속성.
      // pin이 시작될 때 생길 수 있는 튐을 줄인다.
      anticipatePin: 1,
      // 새로고침이나 리사이즈 때 값을 다시 계산한다.
      invalidateOnRefresh: true,
      // 내려갈 때만 재생하고, 다시 위에서 진입하면 초기화한다.
      toggleActions: 'play none none reset',
    },
  });

  //배경 이미지를 살짝 흐리고 키워서 뒤로 밀리는 느낌을 만듦.
  pinTl.to(pinBg, {
    filter: 'blur(12px)',
    scale: 1.06,
    duration: 1,
    ease: 'none',
  });

  //사진마다 살짝 다른 각도와 giltch 효과를 줘서 디자인 갤러리처럼 겹쳐 보이게 함.
  photos.forEach((photo, index) => {
    //사진이 나오기 직전에 레이어 순서와 giltch 클래스를 조정함.
    pinTl.add(() => {
      //뒤에 나온 사진이 앞쪽에 쌓이도록 z-index를 올림.
      photo.style.zIndex = String(100 + index);
      photo.classList.add('glitch');

      //0.4초 뒤에 glitch 클래스를 제거해서 효과를 끝낸다.
      gsap.delayedCall(0.4, () => photo.classList.remove('glitch'));
    }, index * 0.22);

    //사진을 숨겨진 시작 상태에서 보이는 상태로 이동시킴.
    pinTl.fromTo(photo, {
      opacity: 0,
      y: 1080,
      scale: 0.4,
      filter: 'blur(6px)',
      rotate: (index % 2) ? 4 : -4,
    }, {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: 'blur(0)',
      rotate: (index % 2) ? 5 : -5,
      duration: 0.85,
      ease: 'power3.out', //빠르게 올라온 뒤 부드럽게 멈추는 가속도
    }, index * 0.22);
  });

  //사진 묶음 전체를 마지막에 조금 위로 올려 장면이 마무리되는 느낌을 줌.
  pinTl.to('.float_wrap', {
    yPercent: -6,
    duration: 0.8,
    ease: 'none',
  }, '>0.1');

}); //end