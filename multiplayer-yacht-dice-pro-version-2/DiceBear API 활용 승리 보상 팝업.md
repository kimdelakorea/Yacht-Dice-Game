# **가상 캐릭터 생성 알고리즘과 물리 기반 애니메이션을 활용한 고효율 승리 보상 인터페이스 설계 및 구현 전략**

현대 애플리케이션 개발 환경에서 사용자 경험(UX)은 단순히 기능의 나열을 넘어 사용자의 감정적 몰입을 유도하는 방향으로 진화하고 있다. 특히 게임화(Gamification) 요소가 포함된 인터페이스에서는 사용자의 성취를 시각적으로 극대화하여 보상하는 ‘승리 보상 팝업(Victory Reward Popup)’의 역할이 매우 중요하다. 이러한 보상 체계의 핵심은 사용자 고유의 정체성을 반영하는 아바타 시스템과 이를 축하하는 화려한 시각적 연출의 결합에 있다. 본 보고서에서는 DiceBear API를 활용한 동적 캐릭터 생성 메커니즘을 분석하고, GitHub의 오픈소스 프로젝트들을 연계하여 물리 기반의 애니메이션이 적용된 고성능 보상 인터페이스를 구축하는 기술적 경로를 상세히 고찰한다.

## **동적 캐릭터 생성을 위한 DiceBear API v9.x의 기술적 아키텍처**

사용자별로 고유하면서도 일관된 시각적 정체성을 부여하는 것은 보상 시스템의 개인화 측면에서 필수적이다. DiceBear는 별도의 이미지 저장소나 데이터베이스 관리 없이도 문자열 기반의 시드(Seed)를 통해 실시간으로 아바타 이미지를 생성하는 혁신적인 HTTP API를 제공한다.1 이 시스템은 결정론적 알고리즘을 기반으로 설계되어 동일한 입력값에 대해 항상 동일한 출력 이미지를 보장하며, 이는 전 세계적으로 월 12억 건 이상의 요청을 처리할 만큼 높은 신뢰성을 입증받았다.1

### **아바타 스타일의 예술적 다양성과 기술적 분류**

DiceBear API v9.x는 단순한 추상 패턴부터 정교하게 설계된 캐릭터 스타일까지 30가지 이상의 라이브러리를 포함하고 있다.1 각 스타일은 전문 아티스트에 의해 제작되었으며, 서로 다른 라이선스 체계를 가지고 있어 프로젝트의 상업적 성격에 맞춰 선택할 수 있다.3

| 스타일 범주 | 대표 스타일 명칭 | 제작자 및 라이선스 | 기술적 특징 및 활용도 |
| :---- | :---- | :---- | :---- |
| 미니멀리스트 캐릭터 | Adventurer Neutral | Lisa Wischofsky (CC BY 4.0) | 간결하면서도 성별 중립적인 판타지 캐릭터 구현 3 |
| 정교한 캐릭터 | Avataaars | Pablo Stanley (Free Use) | 현대적인 플랫 디자인의 인물 캐릭터, 다양한 표정 가능 6 |
| 기술적/기계적 스타일 | Bottts | Pablo Stanley (Free Use) | 로봇 구성 요소의 조합을 통한 SF적 인터페이스 적합 3 |
| 추상/도형 스타일 | Identicon | DiceBear (CC0 1.0) | 암호화된 시각적 패턴을 통한 보안 중심 아바타 8 |
| 픽셀 아트 스타일 | Pixel Art | DiceBear (CC0 1.0) | 레트로 게임 감성을 자극하는 8비트 스타일 연출 1 |

스타일 선택은 단순히 심미적 기준을 넘어 해당 애플리케이션의 톤앤매너(Tone and Manner)를 결정한다. 예를 들어, 모험 테마의 게임 보상 팝업에서는 'Adventurer' 스타일을 사용하여 사용자의 도전 정신을 고취시키는 것이 효과적이며, 전문적인 교육 플랫폼의 보상 체계에서는 'Notionists'와 같은 정제된 스타일이 선호된다.3

### **결정론적 시드 생성과 의사 난수 엔진의 작동 원리**

DiceBear 시스템의 핵심은 시드(Seed)를 활용한 의사 난수 생성기(PRNG)의 작동에 있다. 사용자가 WinnerUser123이라는 문자열을 시드로 전송하면, API 서버 내부의 알고리즘은 이 문자열을 수치화하여 캐릭터의 코, 눈, 입, 머리카락 등 각 구성 요소의 인덱스를 결정한다.1

알고리즘적 일관성을 유지하기 위해 사용되는 시드 생성 공식은 다음과 같이 정형화될 수 있다.

![][image1]  
여기서 ![][image2]는 일관된 해시 함수를 의미하며, 이를 통해 개발자는 사용자의 닉네임이나 고유 식별자(UUID)를 활용하여 사용자 고유의 캐릭터를 서버 측 저장 공간 없이도 무한히 재생산할 수 있다.1 또한, v9.x 스키마에서는 각 구성 요소의 노출 확률을 제어하는 Probability 파라미터(예: glassesProbability, hairProbability)를 통해 보상 등급에 따른 캐릭터의 장식 수준을 차별화할 수 있는 유연성을 제공한다.5

## **오픈소스 기반의 보상 팝업 모달 설계와 구조적 구현**

보상 팝업창은 사용자의 주의를 집중시키고 성취감을 전달하는 매개체이다. GitHub의 responsive-popup-modal과 같은 프로젝트들은 이러한 인터페이스를 구축하기 위한 HTML, CSS, JavaScript의 모범 사례를 제시한다.12 전문가 수준의 보상 창 구현을 위해서는 모바일 우선(Mobile First) 방법론을 적용하여 다양한 디바이스 환경에서의 레이아웃 안정성을 확보하는 것이 필수적이다.12

### **반응형 모달의 레이아웃 계층 및 시각적 요소**

효과적인 보상 모달은 크게 배경 레이어, 컨테이너, 그리고 액션 영역으로 구분된다. ehmasuk이 제공하는 'Reward Modal' 예제에 따르면, 전체 화면을 덮는 고정 위치의 오버레이(h-screen w-screen)는 반투명한 검은색(bg-\[\#000000ad\])과 backdrop-blur-sm 효과를 결합하여 사용자의 시선을 중앙의 카드 영역으로 강하게 유도한다.13

| 모달 구성 요소 | 기술적 구현 속성 (Tailwind CSS 기준) | 기능적 역할 및 사용자 경험(UX) 기여 |
| :---- | :---- | :---- |
| 오버레이 (Overlay) | fixed inset-0 z-50 backdrop-blur-sm | 기존 콘텐츠와의 시각적 분리 및 집중도 향상 13 |
| 카드 컨테이너 | rounded-2xl bg-white shadow-xl max-w-md | 보상 정보의 안정적인 구조화 및 프리미엄 느낌 부여 13 |
| 데코레이션 요소 | bg-gradient-to-br from-purple-200 to-pink-200 | 단순한 사각형 레이아웃을 탈피한 예술적 완성도 보강 13 |
| 메인 헤더 | text-3xl font-bold bg-clip-text text-transparent | 성취의 중요성을 강조하는 그라디언트 텍스트 효과 13 |

모달의 구조 설계 시 접근성(Accessibility) 또한 간과해서는 안 된다. reactjs-popup 라이브러리와 같은 전문 도구들은 포커스 트래핑(Focus Trapping) 기능을 내장하여 사용자가 탭(Tab) 키를 통해 모달 밖의 요소를 선택하지 못하도록 방지하며, WAI-ARIA 표준을 준수하여 스크린 리더 사용자에게도 명확한 정보를 전달한다.16

### **상태 관리와 제어 로직의 통합**

React 환경에서 보상 팝업의 개폐는 일반적으로 useState 훅을 통해 관리된다. 사용자가 특정 목표를 달성하거나 승리 조건을 충족했을 때, 해당 상태값이 true로 변경되면서 모달 컴포넌트가 마운트된다.18 이때 AnimatePresence를 활용하면 컴포넌트가 마운트 해제될 때의 퇴장 애니메이션까지 자연스럽게 처리할 수 있어, 인터페이스의 연결성이 강화된다.20

보상 시스템의 신뢰성을 보장하기 위해, 모달 내부에서는 보상 수령(Claim) 버튼에 대한 중복 클릭 방지 로직(Debounce 또는 Loading State)이 적용되어야 한다.22 13의 사례와 같이 버튼에 hover:scale-105와 같은 상호작용 피드백을 추가하면 사용자는 자신의 행위가 시스템에 인지되고 있음을 직관적으로 느낄 수 있다.13

## **물리 기반 애니메이션을 활용한 축하 연출: Canvas-Confetti**

보상 팝업의 핵심적인 '와우 모먼트(Wow Moment)'는 시각적인 축하 연출에서 발생한다. canvas-confetti 라이브러리는 HTML5 Canvas를 활용하여 수백 개의 파티클을 물리 법칙에 따라 렌더링함으로써, 성능 저하 없이 화려한 효과를 구현한다.23 이는 단순히 이미지를 보여주는 것을 넘어 사용자의 도파민 분비를 자극하는 마이크로 인터랙션의 정점이라 할 수 있다.19

### **컨페티 입자 시스템의 물리적 모델링**

canvas-confetti는 각 입자의 궤적을 계산하기 위해 중력(![][image3]), 감쇠(![][image4]), 그리고 초기 속도(![][image5])를 매개변수로 사용한다. 입자의 위치 변화는 시간 흐름에 따른 가속도 변화를 반영하며, 이는 다음과 같은 물리적 근사치로 모델링될 수 있다.23

수평 방향의 위치 ![][image6]와 수직 방향의 위치 ![][image7]는 매 프레임마다 다음과 같이 갱신된다.

![][image8]  
![][image9]  
개발자는 보상의 희귀도에 따라 particleCount를 조정하여 축하의 강도를 제어할 수 있다. 예를 들어 일반 보상에서는 50개의 입자를, 대형 승리에서는 200개 이상의 입자를 사용하여 시각적 중량감을 차별화한다.22

### **파티클 설정 및 사용자 정의 스타일링**

입자의 외형을 단순한 사각형이나 원형에서 벗어나 게임의 테마와 일치시키는 것도 중요하다. shapeFromText 기능을 이용하면 별도의 이미지 자산 없이도 트로피(🏆)나 별(⭐) 모양의 이모지를 입자로 날릴 수 있으며, shapeFromPath를 통해 게임의 로고나 상징적인 문양을 벡터 데이터로 주입할 수 있다.23

| 컨페티 속성 명칭 | 데이터 타입 및 기본값 | 영향도 및 최적화 전략 |
| :---- | :---- | :---- |
| spread | Number (45) | 입자가 퍼지는 각도 폭. 360도로 설정 시 폭발 형태 연출 가능 23 |
| origin | Object ({x: 0.5, y: 0.5}) | 화면 내 방출 지점. 보상 카드 중심에서 뿜어져 나오도록 설정 권장 23 |
| scalar | Number (1) | 입자의 크기 배율. 고해상도 환경에서는 선명도 유지를 위해 2 이상 설정 고려 23 |
| useWorker | Boolean (true) | 메인 스레드 부하 방지를 위해 웹 워커 활용 여부 결정 23 |

성능 최적화 측면에서 useWorker: true 옵션은 매우 중요하다. 이는 파티클의 복잡한 물리 계산을 별도의 백그라운드 스레드에서 처리함으로써, 모달의 열림 애니메이션이 끊기지 않고 60 FPS의 부드러움을 유지하게 해준다.23

## **Framer Motion을 통한 모달 및 요소의 선언적 애니메이션**

팝업창이 화면에 나타나는 방식은 보상의 가치를 전달하는 데 있어 정적인 디자인만큼이나 중요하다. Framer Motion 라이브러리는 React 환경에서 복잡한 애니메이션을 선언적으로 정의할 수 있는 강력한 API를 제공한다.27

### **모달 진입 및 퇴장 전략**

보상 모달은 단순히 나타나는 것이 아니라, 아래에서 위로 솟아오르거나(Slide-up), 작은 점에서 커지는(Scale-up) 방식으로 진입할 때 더 역동적인 느낌을 준다. Framer Motion의 initial, animate, transition 속성을 조합하면 이러한 물리적 움직임을 쉽게 구현할 수 있다.27

승리 보상 카드의 표준 애니메이션 시퀀스는 다음과 같이 구성될 수 있다.

1. **시작 상태 (initial)**: opacity: 0, scale: 0.8, y: 50\. 화면 아래쪽에 투명하게 위치한다.27  
2. **진입 목표 (animate)**: opacity: 1, scale: 1, y: 0\. 원래 위치로 올라오며 선명해진다.27  
3. **물리 속성 (transition)**: type: "spring", stiffness: 300, damping: 20\. 실제 물리적인 탄성을 가진 물체처럼 자연스럽게 튀어 오르는 효과를 준다.27

### **스태거(Stagger) 효과를 통한 보상 목록 연출**

보상이 여러 개인 경우(예: 경험치, 코인, 아이템), 모든 아이템이 동시에 나타나는 대신 시간차를 두고 순차적으로 나타나는 스태거 효과를 적용하는 것이 시각적 인지 부하를 줄이고 리듬감을 형성하는 데 유리하다.27

JavaScript

const containerVariants \= {  
  hidden: { opacity: 0 },  
  show: {  
    opacity: 1,  
    transition: {  
      staggerChildren: 0.1, // 자식 요소들이 0.1초 간격으로 애니메이션 실행  
    }  
  }  
};

이러한 단계별 연출은 사용자가 각각의 보상을 하나씩 확인하게 함으로써 보상의 가치를 재인식하게 만드는 심리적 장치로 작용한다.27

## **시스템 통합 및 아키텍처 최적화**

DiceBear API와 모달 UI, 그리고 애니메이션 엔진을 하나의 시스템으로 통합하는 과정에서는 데이터 흐름의 효율성과 자원 관리의 최적화가 요구된다.

### **API 호출 및 자산 로딩의 효율화**

DiceBear API는 고성능 CDN을 통해 전송되지만, 동일한 시드에 대해 반복적으로 네트워크 요청을 보내는 것은 비효율적이다. React 개발 환경에서는 useMemo 훅을 사용하여 시드가 변경되지 않는 한 아바타 이미지 URL을 메모리에 유지하거나, 아바타를 데이터 URI 형식으로 변환하여 이미지 태그의 src로 직접 주입하는 방식이 권장된다.30

| 데이터 처리 방식 | 장점 | 단점 및 고려사항 |
| :---- | :---- | :---- |
| 외부 HTTP URL 직접 참조 | 구현이 가장 간단하며 서버 부하가 없음 | 네트워크 환경에 따라 이미지 로딩 지연 가능성 5 |
| Data URI 변환 (core SDK) | 이미지 데이터가 HTML에 포함되어 즉시 렌더링됨 | 번들 크기가 증가하고 캐싱 효율이 낮아질 수 있음 30 |
| 자가 호스팅 (Self-hosting) | 상업적 이용 시 라이선스 준수 및 데이터 제어권 확보 | 서버 관리 비용 및 인프라 구축 공수 발생 2 |

### **보안 및 개인정보 보호를 위한 시드 관리**

시드에 사용자의 실명이나 이메일 주소를 직접 사용하는 것은 보안상 위험할 수 있다. 특히 URL에 포함되는 시드 정보는 브라우저 기록이나 로그에 남기 쉽기 때문에, 개발자는 사용자의 식별 데이터를 SHA-256과 같은 해시 알고리즘을 거쳐 비식별화된 문자열로 변환한 후 시드로 사용하는 것이 보안 설계의 정석이다.2

## **사용자 경험 고도화를 위한 심층 전략**

단순히 기술적으로 돌아가는 보상 창을 넘어, 사용자가 진정으로 즐거움을 느끼게 하려면 세밀한 UX 설계가 뒷받침되어야 한다.

### **색채 심리학과 보상 등급의 시각적 동기화**

보상의 등급에 따라 인터페이스의 색상을 다르게 적용하는 것은 사용자의 성취감을 계층화하는 데 효과적이다. 예를 들어 ehmasuk의 예제에서처럼 보라색과 분홍색의 그라디언트는 신비롭고 프리미엄한 보상을 상징하며, 금색 계열의 광원 효과는 최고의 업적을 의미한다.13 DiceBear API에서도 backgroundColor 파라미터를 통해 캐릭터의 배경색을 보상 등급과 일치시킴으로써 시각적 일관성을 확보할 수 있다.5

### **공유 및 확산 메커니즘의 통합**

현대의 게임 UX에서 보상은 개인의 만족을 넘어 타인에게 자랑하는 사회적 행위로 이어진다. 보상 모달 하단에 소셜 미디어(Facebook, Twitter, LinkedIn) 공유 버튼을 배치하고, 해당 캐릭터의 시드 URL을 복사할 수 있는 기능을 제공하면 자연스러운 서비스 확산(Viral) 효과를 기대할 수 있다.13

## **결론: 기술적 시너지와 보상 경험의 미래**

가상 캐릭터 생성을 위한 DiceBear API와 물리 기반의 애니메이션, 그리고 반응형 모달 설계의 결합은 단순한 기술적 통합 이상의 가치를 창출한다. 결정론적 알고리즘을 통한 저비용 고효율의 정체성 부여는 서버 자원을 절약하면서도 사용자에게 강력한 소속감을 제공하며, canvas-confetti와 Framer Motion이 만들어내는 역동적인 연출은 디지털 성취를 실제적 보상처럼 느끼게 만든다.

성공적인 보상 인터페이스 구현을 위해 개발자는 모바일 우선의 구조적 견고함과 물리 법칙에 기반한 감성적 디테일 사이의 균형을 유지해야 한다. 오픈소스 생태계가 제공하는 풍부한 자산을 전략적으로 활용하되, 해시 기반의 보안 설계와 성능 최적화를 잊지 않는 것이 전문가 수준의 제품을 완성하는 열쇠가 될 것이다. 보상 경험의 진화는 결국 사용자가 자신의 성취를 어떻게 시각화하고 타인과 공유하느냐에 달려 있으며, 본 보고서에서 논의된 기술적 프레임워크는 그 여정의 강력한 기초가 될 것이다.

#### **참고 자료**

1. DiceBear \- Open Source Avatar Library, 2월 4, 2026에 액세스, [https://www.dicebear.com/](https://www.dicebear.com/)  
2. DiceBear a new way to create avatar \- Guides \- Kodular Community, 2월 4, 2026에 액세스, [https://community.kodular.io/t/dicebear-a-new-way-to-create-avatar/301092](https://community.kodular.io/t/dicebear-a-new-way-to-create-avatar/301092)  
3. Styles Overview \- DiceBear, 2월 4, 2026에 액세스, [https://www.dicebear.com/styles/](https://www.dicebear.com/styles/)  
4. CLI \- DiceBear, 2월 4, 2026에 액세스, [https://www.dicebear.com/how-to-use/cli/](https://www.dicebear.com/how-to-use/cli/)  
5. Adventurer Neutral \- DiceBear, 2월 4, 2026에 액세스, [https://www.dicebear.com/styles/adventurer-neutral/](https://www.dicebear.com/styles/adventurer-neutral/)  
6. Avataaars \- DiceBear, 2월 4, 2026에 액세스, [https://www.dicebear.com/styles/avataaars/](https://www.dicebear.com/styles/avataaars/)  
7. Bottts Neutral \- DiceBear, 2월 4, 2026에 액세스, [https://www.dicebear.com/styles/bottts-neutral/](https://www.dicebear.com/styles/bottts-neutral/)  
8. Shapes | DiceBear, 2월 4, 2026에 액세스, [https://www.dicebear.com/styles/shapes/](https://www.dicebear.com/styles/shapes/)  
9. Identicon | DiceBear, 2월 4, 2026에 액세스, [https://www.dicebear.com/styles/identicon/](https://www.dicebear.com/styles/identicon/)  
10. 2\. dicebear \- unique avatar image generator | Documentation | Postman API Network, 2월 4, 2026에 액세스, [https://www.postman.com/postman/fun-apis-only/documentation/988ni4r/2-dicebear-unique-avatar-image-generator](https://www.postman.com/postman/fun-apis-only/documentation/988ni4r/2-dicebear-unique-avatar-image-generator)  
11. Adventurer \- DiceBear, 2월 4, 2026에 액세스, [https://www.dicebear.com/styles/adventurer/](https://www.dicebear.com/styles/adventurer/)  
12. Responsive Popup Modal Using HTML CSS & JavaScript \- GitHub, 2월 4, 2026에 액세스, [https://github.com/bedimcode/responsive-popup-modal](https://github.com/bedimcode/responsive-popup-modal)  
13. Reward modal \- Tailwind CSS Example, 2월 4, 2026에 액세스, [https://tailwindflex.com/@ehmasuk/reward-modal](https://tailwindflex.com/@ehmasuk/reward-modal)  
14. Tailwind CSS Modal \- Flowbite, 2월 4, 2026에 액세스, [https://flowbite.com/docs/components/modal/](https://flowbite.com/docs/components/modal/)  
15. Cards \- Tailwind CSS, 2월 4, 2026에 액세스, [https://v1.tailwindcss.com/components/cards](https://v1.tailwindcss.com/components/cards)  
16. yjose/reactjs-popup: React Popup Component \- Modals,Tooltips and Menus — All in one \- GitHub, 2월 4, 2026에 액세스, [https://github.com/yjose/reactjs-popup](https://github.com/yjose/reactjs-popup)  
17. framer-motion-modal-animation \- CodeSandbox, 2월 4, 2026에 액세스, [https://codesandbox.io/s/framer-motion-modal-animation-z3ev5](https://codesandbox.io/s/framer-motion-modal-animation-z3ev5)  
18. Tailwind CSS Modal for React, 2월 4, 2026에 액세스, [https://www.material-tailwind.com/docs/react/modal](https://www.material-tailwind.com/docs/react/modal)  
19. Making React Apps Delightful with Confetti Effects \- DEV Community, 2월 4, 2026에 액세스, [https://dev.to/dangote/making-react-apps-delightful-with-confetti-effects-1ag5](https://dev.to/dangote/making-react-apps-delightful-with-confetti-effects-1ag5)  
20. 10+ Inspirational Framer Motion Examples \- ThemeSelection, 2월 4, 2026에 액세스, [https://themeselection.com/framer-motion-examples/](https://themeselection.com/framer-motion-examples/)  
21. Clunky animations with Framer Motion's AnimatePresence \- Stack Overflow, 2월 4, 2026에 액세스, [https://stackoverflow.com/questions/78016945/clunky-animations-with-framer-motions-animatepresence](https://stackoverflow.com/questions/78016945/clunky-animations-with-framer-motions-animatepresence)  
22. Confetti Success Animation in React | No More Boring Toasts\! \- YouTube, 2월 4, 2026에 액세스, [https://www.youtube.com/watch?v=VbMr3cnhFhU](https://www.youtube.com/watch?v=VbMr3cnhFhU)  
23. catdad/canvas-confetti: performant confetti animation in the browser \- GitHub, 2월 4, 2026에 액세스, [https://github.com/catdad/canvas-confetti](https://github.com/catdad/canvas-confetti)  
24. Confetti | React Components & Templates \- Magic UI, 2월 4, 2026에 액세스, [https://magicui.design/docs/components/confetti](https://magicui.design/docs/components/confetti)  
25. react-confetti \- NPM, 2월 4, 2026에 액세스, [https://www.npmjs.com/package/react-confetti](https://www.npmjs.com/package/react-confetti)  
26. How to use canvas-confetti package in react \- Stack Overflow, 2월 4, 2026에 액세스, [https://stackoverflow.com/questions/74321610/how-to-use-canvas-confetti-package-in-react](https://stackoverflow.com/questions/74321610/how-to-use-canvas-confetti-package-in-react)  
27. Animating React Components with Tailwind and Framer Motion ..., 2월 4, 2026에 액세스, [https://tryhoverify.com/blog/animating-react-components-with-tailwind-and-framer-motion/](https://tryhoverify.com/blog/animating-react-components-with-tailwind-and-framer-motion/)  
28. Create Cool Card Animation with Framer Motion \#tailwind \#coding \#react \#web \#tailwindcss \#css \#js \- YouTube, 2월 4, 2026에 액세스, [https://m.youtube.com/shorts/tQcnhBTApw4](https://m.youtube.com/shorts/tQcnhBTApw4)  
29. Advanced animation patterns with Framer Motion \- The Blog of Maxime Heckel, 2월 4, 2026에 액세스, [https://blog.maximeheckel.com/posts/advanced-animation-patterns-with-framer-motion/](https://blog.maximeheckel.com/posts/advanced-animation-patterns-with-framer-motion/)  
30. How to use the library with React? \- DiceBear, 2월 4, 2026에 액세스, [https://www.dicebear.com/guides/use-the-library-with-react/](https://www.dicebear.com/guides/use-the-library-with-react/)  
31. React Dialog Block Achievement Unlock \- shadcn.io, 2월 4, 2026에 액세스, [https://www.shadcn.io/blocks/dialog-achievement-unlock](https://www.shadcn.io/blocks/dialog-achievement-unlock)

[image1]: <data:image/png;base64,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>

[image2]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAYCAYAAADOMhxqAAAAsklEQVR4XmNgGAVYgQAQC6MLYgP8QLwCiC8C8RkoHy+YAMTPgTgaiL8CsTGqNCZ4AsR7gNgHiP8yEGHDfyBORxfEBViA+DcQ26BLoIMIBojJ6PgcsiJswBeI56AL4gNVQFyELogLgNy/Bohd0CVwAU0gfgvEvOgSuIAnA8SjRAOQ+4nWAHM/KA7wAj4gDgBiQyD+BMSTUKUxAUjBASDOZCAyoYE05ADxISAuA2JGVGl6AgDYwSDAZgR8ZQAAAABJRU5ErkJggg==>

[image3]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAaCAYAAACO5M0mAAAAyUlEQVR4Xu3RPw4BURDH8ZFQSERDRELtAiIIB9A4h1Ki0Sn0egVRE7W4gt6fSuMOJCj4jrdvM6vQacQv+WSzs2/2vdkV+edHk0IGsfcHPg1ssMcWK4zFNYapYoGEqdWxRNwXklij5QtBOujZgnZeUTA1Pd8MTVN7dT7EbEGy2Em0WfriFtpUcJFos+TETamD6HkH4hrvdpFPCTecMMQx8DFlnMV9mjC6XQ1pU/PD6TXMKChOgvu8uGkPKPpFGn1TF3NM0Zbo3/lSnpjpIM2RNUC5AAAAAElFTkSuQmCC>

[image4]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAaCAYAAACO5M0mAAAAzUlEQVR4Xu2RPwtBYRSHj6QY5c9iUhaTweprmHwO+R5GGViZDMpopkz+DBaDUswmhefc917eezIZ5akn9TtO57znivz5kjQO8Iz7eOkzD+zY0JLAGzZswZLFA5ZMHpDCPCaxjlNx+8YY4QVX4h7QFbNfEddY8bIC7sSM1S59nY+OvYo3VvfZ4D0KQlpimqPOox9CX0xz9Me5l+lZluJOU8WmhhmchQVFH6Sr6NghjrEc1oKuLU5wgTXs4Qnb4r7QCz2wnkl/FS3m3uUf4gnWGSUAYIsNpgAAAABJRU5ErkJggg==>

[image5]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABEAAAAZCAYAAADXPsWXAAABCUlEQVR4XmNgGAWjYKgCISBmReIzArEgEDMjieEFMkB8EYi/ALE7VKwGiP8DcQOUjxdwAvFyBohBT4B4IVR8EQPEEBgfL3BhgCj0AOJ/QDwJKi4MxKeAeA6UDwK1QDwLiCMZUL3O4AnEdkA8H4h/A7ENkhzI8HQoWx6IrRggYVQJxDNgipAByOmtSHxFIF7HAAlcXiA+jCQHEjuNxIcDkCEgV8FABBDXQdmSQPwQSY4HiA8g8eHgKxAbI/FBga0CZRNtCMglflA2yN9FSHJEGwICAgwQDSBFyIADiLci8dENJRpkMEDSFAjoAPFVJDmiAT8QdwCxORDvAuIsVGnigSYQuzFADByEAABx4ihj4RsyIAAAAABJRU5ErkJggg==>

[image6]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAAaCAYAAABhJqYYAAAAs0lEQVR4XmNgGAUjGAgAMQ8SnxWImZH4cKAGxE+A+D0QdwKxORBfA+ILQCyPpI6hDohjoGxTIP4GxPOBmA+I/wGxB1SOgQOIU4FYGMpPB+L/QBwN5esDMSOUjQJAgiATPzFAFOEFgkB8GopBbKwAFAIgZxgD8VcGiOkwqyOgcmAAU7ANiA8xoLqXH4j9oGy4wE4g3gLEuUBcCsRvgXgpEF9lwOI5UMCLIfFBkSPJAAmpkQMAx5QaPmOGGsEAAAAASUVORK5CYII=>

[image7]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAaCAYAAACO5M0mAAAAzUlEQVR4Xu2QPQ5BQRSFj1DoRGiERKKzBQWNgoJCayFqERvQKZUWIBqJBdiBRJDYgESUOGfGy/xEqxFf8iVv5s7ce94Af36IFM3GmzEVuqV32otqR9rSR5suaIY+6Mw7lKcX2Ebo0ibsaB3suHOo0xWiSGW6g+2SMKRTb23oIxwrtFa0AN1UjAR11oSat2cYweXL0TV9urJDxStd0gO9wf7cRwq09FZjT35R76d8euyEAWy3ibdnbp/h8lTpnm5g4wQU6ZjOaYOmw/I3eAGM5iBDpStaLgAAAABJRU5ErkJggg==>

[image8]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAmwAAAAuCAYAAACVmkVrAAAFYUlEQVR4Xu3cS4hk1RkH8BM0ohgivhMScRRBZIxZiIqPxSyyyBAiEl0IghvxRUBFiIIQaAhBFGahDBHEhRsJgoRAIgjJYnYKghjwAT4WutCFiCAoGCHx/Dn32KcvZU/VdPfYPfx+8FFVt271Ped2Q//5zr1VCgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALAd/lLro1pf1Lpy9h4AwAnh4HzDHpQ5PFfrB/M3AABOBL+db9iD/lzr7vlGAGDvOa3WLbXuL60Tc02tu6bte0XGmiXAH5c2hydLm8NWrBLYLq31eGnHjx/Wuq18P52tO2o9XWt/rY9rnbPxbQBgLzpSWifmhdJCzz9qvVrrqWGf3eznpc3hQK13SptDlgIzh5O/3Wt1qwS2f9W6ubRzl/B4a61Pa1027rTDEg5vr/WnWteWFtb+P20HAPawA2W9k5aOUIJb5B/9A9PznXR2rZ8uUT/qH1jg72V9Dhl35nBoer4Vywa2G0sLRb+q9WKtU6ftueD/4r7TNsgcf1m+O4B9VeuV4XXG8uXwenR+aV1AAGAPuHB4/kxp4WM7nFRr33zjDhm7WAlpq87h9Fq/KW1ZeKzHFmxbFJZyDrP9cGmdtS5BcrOguaq10kJZumdzCXOZ+8PDtnTY3hxedwl9/6z11/kbMw/VOmO+cRMJ/ADADsvXPyS8LDJ2jrp7S+t+zaVzk+7UMl8lsR0dti7H+3dZPId03TKHVSzbYYt01/5X1pdg85htq1gUrkYJZb+Yb5xkrPn8eL1aAtz8hoO8f7TjLGt+PABghyTc9C7buISYLtX10/MEtbX1t76Va6UWBbZYNrC9VuvDJerZaf9F0h3LHBJO+pJujJ22hLW14fUyVgls6WyN5++islp3Ko7W8dpMxjqG6jx+XeuGWg+W9Zsh0l37YHq+VRnvVq4RBACWkLCWjtTval1d1gNHOjlZDuvLf+kU5cL+ue0IbFuVOfy3tDl8Mj1G7pLMHLr3y+I5bGaVwPbr0jps/ZxlybFLaIq3SwtMWXqey7LuVfONK0g4zPVrebyk1hul3YiRoDYu0yZYZnv3+9K6dvk7yJ2uGVt+Rn6vCXqRQPxWWf97yeM43iwV31Tr3el1Pv9oacvi+X1kXPeVdh7639XL074AwBJyZ+PzpYWJ3BWaL1l9vWy8ID1dq965SRjo13P9rdadw+vxM8crsEU6cJnDdbU+K20Ofygbx7NoSfdoVglsOVaueUtQO1LrJ9P2HLMfN+NKR2rRMmKu/1q0fRXvlRbUslSZr2ZJhy3BaFxOzhjGwJhAle5kv3EiY9hX2nVyl0/75GeuTe/nHMc43vyMPD88vb6ntA5j5Bx+XlrASwe0j2W7unwAQGl3OfZ/rleMb5Td0WFbRubQryfrd5Mu4+B8wzFKSBk7Uj3MdWeW9hUkcdb4xg5IqOsdvy6dtPk1ggl9P5sqv//x9zyONwE+EsbOrXVB2RjGXiotICbQ9WvnEloT7vb3nQCArUnQyT/g/GMe70CMvRLYMoeEtsxh0V2eOymdpkOldaRyrnL8HlRyXvPVKQlzeZ4bMFYJlMcixxm/aiThKd+/N5f9Hilt/ONycs5hgnsf71ppHcR0MNOR68+7/5TWwUtI7EEuXymSJeR0ZQGAbZLlvkVBZ7PAttukc7VoDsdDP3Yex2XaXAv2x+l5rvdK7bTxpoxu0V218+XjdODGsc/Hm/mNr88rG7t2+ewpw+t06QAAdr0nyuo3QhyrdMrc1QkAsKLjHZ6yhAkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJ4BvAAD5t1I9PSmzAAAAAElFTkSuQmCC>

[image9]: <data:image/png;base64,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>