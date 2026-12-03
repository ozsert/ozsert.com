# Project: AI Software Factory  (`/projects/ai-software-factory/`)

> **Page format:** like `specs/projects/ai-code-reviewer.md`: hero → facts → chapters `c1…c6`, each with
> its own figure. Keep text short; the figures carry the story. The product the factory builds is not named:
> it is "a real product" (it reads architectural drawings and checks them against the building code).

## Homepage row

### project.ai-software-factory.title
- tr: Yapay Zekâ Yazılım Fabrikası
- en: AI Software Factory

### project.ai-software-factory.oneliner
- tr: Her rolün bir ajanı olduğu ve bir orkestratörün koordine ettiği, gerçek bir ürünü issue'dan canlıya taşıyan yazılım fabrikası.
- en: A software factory where every role is an agent and an orchestrator coordinates them, taking a real product from issue to deploy.

### project.ai-software-factory.kind
- tr: Startup
- en: Startup

### project.ai-software-factory.status
- tr: Kullanımda
- en: In use

### project.ai-software-factory.year
- tr: 2026
- en: 2026

## Hero

### project.ai-software-factory.lead
- tr: Tek kişilik bir ekip, bütün bir ürün ekibinin işini nasıl yapar? Her rolü bir ajana verdik: spec yazan, plan yapan, kodlayan, review eden, test eden. İşi ise bir pano ve ajanın değiştiremediği kontroller yönetiyor.
- en: How does a team of one do a whole product team's work? We gave every role to an agent: one writes specs, one plans, one builds, one reviews, one tests. A board and checks the agents can't edit run the work.

### project.ai-software-factory.note
- tr: sahibi telefondan onaylar.
- en: the owner approves from the phone.

### project.ai-software-factory.hero_fig
- tr: kartlar sütundan sütuna kendi kendine ilerliyor
- en: cards move from column to column on their own

> **Hero figure: the board, alive.** Five hand-drawn columns (labels from `c2.fig_cols`), each with a small
> agent badge on its header. Issue cards slide right by themselves, one column at a time (≈1.5 s per hop),
> a card occasionally pausing in "In review" with a red tag before it moves on. A loop, calm; static under
> reduced motion (cards placed across the columns).

### project.ai-software-factory.stat1
- tr: 8
- en: 8

### project.ai-software-factory.stat1_label
- tr: rol, her biri bir kelime ve bir skill
- en: roles, one word and one skill each

### project.ai-software-factory.stat2
- tr: 5
- en: 5

### project.ai-software-factory.stat2_label
- tr: pano sütunu, her birinde bir ajan
- en: board columns, an agent at each

### project.ai-software-factory.stat3
- tr: 1 komut
- en: 1 command

### project.ai-software-factory.stat3_label
- tr: "bitti"ye karar veren kapı
- en: the gate that decides "done"

### project.ai-software-factory.stat4
- tr: 2
- en: 2

### project.ai-software-factory.stat4_label
- tr: sahibin durak noktası: başlat ve riskli olanı onayla
- en: stops for the owner: start, and approve the risky

## Chapter 1: the problem

### project.ai-software-factory.c1.label
- tr: Problem
- en: The problem

### project.ai-software-factory.c1.title
- tr: Ajanlar kod yazabiliyor. "Bitti"ye kim karar veriyor?
- en: Agents can write code. Who decides it's done?

### project.ai-software-factory.c1.body
- tr: Tek bir ajan oturumu hızlıdır ama kendi işini kendisi onaylar. Bir ürün ise plan, review, test ve yayın ister; ve hepsi bir kişinin dikkatini bekler.
- en: A single agent session is fast, but it grades its own work. A product needs planning, review, testing and deploys, and all of them wait on one person's attention.

### project.ai-software-factory.c1.note
- tr: hız değil, güven darboğazdı.
- en: the bottleneck was trust, not speed.

### project.ai-software-factory.c1.fig
- tr: tek bir sohbet her şeyi yapınca
- en: when one chat does everything

### project.ai-software-factory.c1.fig_jobs
- tr: Spec|Plan|Kod|Review|Test|Yayın
- en: Spec|Plan|Code|Review|Test|Deploy

> **Figure:** one overloaded chat bubble juggling six job tags (`fig_jobs`) with a single "✓ done" stamp
> it gives itself. On scroll, the tags drop out of the bubble into six separate desks, each with its own
> stamp: the idea of the page in one gesture.

## Chapter 2: the board

### project.ai-software-factory.c2.label
- tr: Pano
- en: The board

### project.ai-software-factory.c2.title
- tr: Her sütunda bir ajan, kartlar kendiliğinden ilerler.
- en: An agent at every column; cards move on their own.

### project.ai-software-factory.c2.body
- tr: İş bir issue'dur: hedef, yapılacaklar, kabul kriterleri, bağımlılıklar. Hazır olan kartı bir sonraki sütunun ajanı alır; sahip yalnızca Todo'ya çekerek "başla" der.
- en: Work is an issue: goal, to-do, acceptance, dependencies. The next column's agent picks up a ready card; the owner only says "go" by dragging it to Todo.

### project.ai-software-factory.c2.note
- tr: bir issue, aynı anda tek bir oturumun.
- en: one issue, one session at a time.

### project.ai-software-factory.c2.fig
- tr: bir kartın yolculuğu
- en: one card's journey

### project.ai-software-factory.c2.fig_cols
- tr: Backlog|Todo|Devam ediyor|Review'da|Bitti
- en: Backlog|Todo|In progress|In review|Done

### project.ai-software-factory.c2.fig_who
- tr: issue ajanı yazar|sahip başlatır|build ajanı kodlar, PR açar, CI'ı yeşile çevirir|review ajanı inceler ve kurallara göre merge eder|merge issue'yu kapatır, sıradaki gelir
- en: the issue agent writes it|the owner starts it|the build agent codes, opens the PR, turns CI green|the review agent judges and merges by its rules|the merge closes it, the next one comes

### project.ai-software-factory.c2.fig_ready
- tr: Hazır: Todo'da, tüm bağımlılıkları kapalı, "insan kararı" etiketi yok.
- en: Ready: in Todo, every dependency closed, no "human-in-the-loop" label.

> **Figure: an interactive board.** Five columns (`fig_cols`). A single card with a short issue (goal,
> acceptance tick-boxes, "Needs #12"). "Play" moves the card column by column; at each column the agent
> badge lights and the column's line from `fig_who` appears under the board. A stepper (01–05 plus "next")
> does the same by hand. A small "Needs #12" card next to it must reach Done before the main card may
> leave Todo (`fig_ready`).

## Chapter 3: the roles

### project.ai-software-factory.c3.label
- tr: Roller
- en: The roles

### project.ai-software-factory.c3.title
- tr: Bir rol, bir kelime, bir skill.
- en: One role, one word, one skill.

### project.ai-software-factory.c3.body
- tr: Her rol yalnızca kendi satırını yapar ve yalnızca ihtiyacı olana erişir. Bir skill'in "asla" listesi ikinci korumadır; ilki erişimdir.
- en: Each role does only its own row and reaches only what it needs. A skill's "never" list is the second guard; access is the first.

### project.ai-software-factory.c3.note
- tr: kod yazan, merge edemez.
- en: whoever writes the code can't merge it.

### project.ai-software-factory.c3.fig
- tr: sekiz rol: ne yapar, asla ne yapmaz
- en: eight roles: what each does, what it never does

### project.ai-software-factory.c3.fig_roles
- tr: spec|issue|build|review|ci|qa|koordinatör|sahip
- en: spec|issue|build|review|ci|qa|coordinator|owner

### project.ai-software-factory.c3.fig_does
- tr: davranışın spec'ini yazar|planı Backlog issue'larına böler|issue'yu alır, kod + test + spec, PR, yeşil CI|PR'ı taze gözle inceler, kurallara göre merge eder|her PR'da tek kontrol komutunu çalıştırır, dev'e yayınlar|dev'de kabul kriterlerini dener, e2e testleri otomatikleştirir|döngüyü yürütür: build → review → sıradaki|başlatır, riskli değişiklikleri onaylar, canlıya alır
- en: writes the behaviour's spec|splits a plan into Backlog issues|claims the issue: code + tests + spec, the PR, green CI|judges the PR fresh, merges by its rules|runs the one check command on every PR, deploys dev|tries the acceptance on dev, automates end-to-end tests|runs the loop: build → review → next|starts work, approves the risky changes, ships to production

### project.ai-software-factory.c3.fig_never
- tr: kod|Todo'ya taşımak|merge, yayın|kod yazmak|karar vermek|kod yazmak|bir rolün işini yapmak|—
- en: code|moving to Todo|merging, deploying|writing code|judging|writing code|doing a role's work|—

> **Figure:** eight index cards on a corkboard, one per role (`fig_roles`), each with a small hand-drawn
> tool icon. Click, tap or focus a card to flip it: front = the role's word, back = "does" (`fig_does`) and
> "never" (`fig_never`, crossed out in ink). Arrow keys move between cards.

## Chapter 4: the orchestrator

### project.ai-software-factory.c4.label
- tr: Orkestratör
- en: The orchestrator

### project.ai-software-factory.c4.title
- tr: Koordinatör kod yazmaz; işi yürütür.
- en: The coordinator writes no code; it runs the work.

### project.ai-software-factory.c4.body
- tr: Hazır bir kart varken bir build oturumu başlatır, PR gelince bir review oturumu, sonra sıradakini. Takılan bir oturumu bir kez yeniden başlatır; yine olmazsa kartı sahibine bırakır.
- en: While a card is ready it starts a build session, then a review session for its PR, then the next. A stuck session gets one restart; if it stalls again, the card goes to the owner.

### project.ai-software-factory.c4.note
- tr: her oturumun linki kendi kartında.
- en: every session's link sits on its card.

### project.ai-software-factory.c4.fig
- tr: koordinatörün döngüsü
- en: the coordinator's loop

### project.ai-software-factory.c4.fig_steps
- tr: Hazır kart var mı?|Build oturumu|PR hazır|Review oturumu|Merge, geri gönder ya da sahibe|Sıradaki
- en: A ready card?|Build session|PR ready|Review session|Merge, send back, or to the owner|Next

### project.ai-software-factory.c4.fig_stuck
- tr: takıldı → bir kez yeniden başlat → yine takıldı → "insan kararı"
- en: stuck → restart once → stuck again → "human-in-the-loop"

> **Figure: a loop diagram.** A circular track of six stations (`fig_steps`) with a small token running
> around it; the coordinator sits in the centre as a conductor with a baton, never on the track. A toggle
> "a session gets stuck" sends the token into a side branch (`fig_stuck`) that ends at an "owner" inbox.

## Chapter 5: the gate

### project.ai-software-factory.c5.label
- tr: Kapı
- en: The gate

### project.ai-software-factory.c5.title
- tr: "Bitti"ye, ajanın değiştiremediği kontroller karar verir.
- en: Checks the agent can't edit decide what's done.

### project.ai-software-factory.c5.body
- tr: Tek bir komut her bileşenin testlerini ve spec'lerini çalıştırır; ajan da CI da aynısını koşar, ama yalnızca CI'ın temiz koşusu sayılır. Testler ve kayıtlar sahibinindir; değişen her biri PR'da tek tek gerekçelendirilir.
- en: One command runs every component's tests and specs; the agent and CI run the same, but only CI's clean run counts. Tests and records belong to the owner; every one a PR changes is justified line by line.

### project.ai-software-factory.c5.note
- tr: altyapı, iş akışları, migration'lar: sahibe.
- en: infra, workflows, migrations: to the owner.

### project.ai-software-factory.c5.fig
- tr: bir PR'ın geçtiği kapı
- en: the gate a PR passes

### project.ai-software-factory.c5.fig_checks
- tr: Tek komut, temiz checkout'ta yeşil|Mevcut test ve kayıtlar değişmemiş|Spec davranışla birlikte güncel|Review onayladı|Riskli klasörlere dokunmuyor
- en: One command, green on a clean checkout|No existing test or record changed|Spec updated with the behaviour|Review approves|Touches no risky folder

### project.ai-software-factory.c5.fig_outcomes
- tr: Merge|Build'e geri|Sahibe
- en: Merge|Back to build|To the owner

> **Figure:** a hand-drawn turnstile gate with five indicator lamps (`fig_checks`). Three sample PRs can be
> sent through (tabs): one lights all five and passes to "Merge"; one fails the first lamp and returns to
> "Back to build"; one touches infra and is routed to "To the owner" (`fig_outcomes`).

## Chapter 6: QA and the loop back

### project.ai-software-factory.c6.label
- tr: QA
- en: QA

### project.ai-software-factory.c6.title
- tr: Merge'ten sonra QA dener; her hata yeni bir kart olur.
- en: After the merge, QA tries it; every failure becomes a new card.

### project.ai-software-factory.c6.body
- tr: Merge dev ortamına yayınlanır ve smoke testten geçer. QA ajanı kabul kriterlerini dev'de dener, tekrarlananları uçtan uca testlere çevirir; bulduğu hata Backlog'a yeni bir issue olarak döner. Kaçan her hata bir teste, bir kurala ya da bir satırlık dokümana dönüşür.
- en: The merge deploys to dev and passes a smoke test. The QA agent tries the acceptance on dev and turns the repeatable ones into end-to-end tests; a failure goes back to the Backlog as a new issue. Every miss becomes a test, a rule or one line of docs.

### project.ai-software-factory.c6.note
- tr: fabrika kendi hatalarından öğrenir.
- en: the factory learns from its misses.

### project.ai-software-factory.c6.fig
- tr: döngü kapanıyor
- en: the loop closes

### project.ai-software-factory.c6.fig_steps
- tr: Merge|Dev'e yayın|Smoke test|QA dener|E2E testleri büyür|Hata → yeni issue
- en: Merge|Deploy to dev|Smoke test|QA tries it|E2E suite grows|Failure → new issue

> **Figure:** a closing circle drawn on scroll that joins the end of the board back to its Backlog: six
> stations (`fig_steps`). Beside it, a small "e2e suite" notebook whose page count grows by one tick each
> time the loop completes (decorative, no numbers).

## Footer

### project.ai-software-factory.stack
- tr: Claude Code (bulut oturumları, Projects, skill'ler), GitHub Issues ve Projects, GitHub Actions, REST API, Python, Terraform
- en: Claude Code (cloud sessions, Projects, skills), GitHub Issues and Projects, GitHub Actions, REST API, Python, Terraform
